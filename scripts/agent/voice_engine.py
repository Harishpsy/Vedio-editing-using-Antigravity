"""Reusable Shashmitha F5-TTS voiceover, dynamic timing, and progressive subtitle engine."""

import asyncio
import json
import os
import re
import subprocess
import wave
from typing import Any, Dict, List, Tuple
import numpy as np
import imageio_ffmpeg

SR = 44100
_F5_MODEL_CACHE: Dict[str, Any] = {}


def _save_wav(path: str, samples: np.ndarray) -> None:
    pcm = np.int16(np.clip(samples, -1.0, 1.0) * 32767)
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def _get_wav_duration(path: str) -> float:
    with wave.open(path, "rb") as w:
        return w.getnframes() / float(w.getframerate())


def _clean_wav(ffmpeg_exe: str, src_audio: str, dst_wav: str) -> None:
    af = ",".join([
        "silenceremove=start_periods=1:start_threshold=-42dB",
        "areverse",
        "silenceremove=start_periods=1:start_threshold=-42dB",
        "areverse",
        "highpass=f=85",
        "lowpass=f=11000",
        "acompressor=threshold=-18dB:ratio=2.8:attack=5:release=90",
    ])
    subprocess.run(
        [
            ffmpeg_exe, "-y", "-i", src_audio,
            "-af", af,
            "-ar", str(SR), "-ac", "1", "-c:a", "pcm_s16le", dst_wav,
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )


def _normalize_rms(wav_path: str, target_rms: float = 0.088) -> None:
    with wave.open(wav_path, "rb") as w:
        pcm = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768.0
    rms = float(np.sqrt(np.mean(pcm ** 2))) or 1.0
    scaled = pcm * (target_rms / rms)
    peak = float(np.max(np.abs(scaled)))
    if peak > 0.92:
        scaled = scaled * (0.92 / peak)
    out_pcm = np.int16(np.clip(scaled, -1.0, 1.0) * 32767)
    with wave.open(wav_path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(out_pcm.tobytes())


def _edge_tts_to_wav(text: str, voice: str, rate: str, pitch: str, mp3_path: str, wav_path: str, ffmpeg_exe: str) -> None:
    import edge_tts

    async def _run() -> None:
        communicate = edge_tts.Communicate(text, voice=voice, rate=rate or "+0%", pitch=pitch or "+0Hz")
        await communicate.save(mp3_path)

    asyncio.run(_run())
    subprocess.run(
        [ffmpeg_exe, "-y", "-i", mp3_path, "-ar", str(SR), "-ac", "1", "-c:a", "pcm_s16le", wav_path],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )


def _get_f5_model(model_name: str):
    if model_name in _F5_MODEL_CACHE:
        return _F5_MODEL_CACHE[model_name]
    import soundfile as sf
    import torch
    import torchaudio

    def _sf_load(uri, *args, **kwargs):
        data, sr = sf.read(str(uri), dtype="float32", always_2d=True)
        return torch.from_numpy(data.T.copy()), sr

    torchaudio.load = _sf_load
    from f5_tts.api import F5TTS

    device = "cuda" if torch.cuda.is_available() else "cpu"
    print(f"Loading F5-TTS ({model_name}) on {device}...", flush=True)
    model = F5TTS(model=model_name, device=device)
    _F5_MODEL_CACHE[model_name] = (model, device)
    return model, device


def _generate_documentary_bed(duration_sec: float, voice_env: np.ndarray) -> np.ndarray:
    n = int(round(duration_sec * SR))
    t = np.linspace(0.0, duration_sec, n, endpoint=False)
    pad_freqs = [73.42, 110.0, 146.83, 174.61, 220.0, 261.63]
    bed = np.zeros(n, dtype=np.float64)
    for i, f in enumerate(pad_freqs):
        lfo = 0.65 + 0.35 * np.sin(2 * np.pi * (0.055 + i * 0.017) * t + i * 0.9)
        bed += (0.20 / (i + 1.0)) * np.sin(2 * np.pi * f * t) * lfo

    beat_phase = (t * 1.2) % 1.0
    pulse = 0.065 * np.sin(2 * np.pi * 65.41 * t) * np.exp(-beat_phase * 14.0)
    shimmer = 0.02 * np.sin(2 * np.pi * 587.33 * t) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.14 * t))
    music = bed + pulse + shimmer

    fade_in = min(n, int(1.2 * SR))
    fade_out = min(n, int(2.2 * SR))
    music[:fade_in] *= np.linspace(0.0, 1.0, fade_in)
    music[-fade_out:] *= np.linspace(1.0, 0.0, fade_out)

    # Match length strictly to voice_env
    if len(voice_env) != n:
        voice_env = np.resize(voice_env, n)
    duck = 0.18 - 0.105 * voice_env
    return music * duck


def _word_timings(
    text: str,
    start_sec: float,
    duration_sec: float,
    fps: int,
    gold_phrases: List[str],
    cyan_phrases: List[str],
) -> List[Dict[str, Any]]:
    raw_words = text.split()
    weights = []
    for w in raw_words:
        base = max(1.0, len(re.sub(r"[^\w]", "", w, flags=re.UNICODE)) * 0.65 + 1.2)
        if w.endswith((".", "!", "?")):
            base += 2.6
        elif w.endswith((",", ";", ":")):
            base += 1.4
        weights.append(base)
    total_w = sum(weights) or 1.0

    clean_words = [re.sub(r"[^\w'’\-]", "", w.lower(), flags=re.UNICODE) for w in raw_words]
    tags = ["normal"] * len(raw_words)

    def mark(phrases: List[str], tag_name: str) -> None:
        for phrase in phrases:
            toks = [re.sub(r"[^\w'’\-]", "", t.lower(), flags=re.UNICODE) for t in phrase.split()]
            plen = len(toks)
            if plen == 0:
                continue
            for i in range(len(clean_words) - plen + 1):
                if clean_words[i : i + plen] == toks:
                    for j in range(i, i + plen):
                        if tags[j] == "normal":
                            tags[j] = tag_name

    mark(gold_phrases, "gold")
    mark(cyan_phrases, "cyan")

    out = []
    cur = start_sec
    for i, w in enumerate(raw_words):
        wdur = duration_sec * (weights[i] / total_w)
        out.append({
            "word": w,
            "tag": tags[i],
            "startSec": round(cur, 3),
            "endSec": round(cur + wdur, 3),
            "startFrame": int(round(cur * fps)),
            "endFrame": int(round((cur + wdur) * fps)),
        })
        cur += wdur
    return out


def _chunk_words(words: List[Dict[str, Any]], max_words: int = 6) -> List[Dict[str, Any]]:
    chunks = []
    buf: List[Dict[str, Any]] = []
    for idx, w in enumerate(words):
        buf.append(w)
        if (
            len(buf) >= max_words
            or w["word"].endswith((".", "!", "?"))
            or (w["word"].endswith((",", ";", ":")) and len(buf) >= 3)
            or idx == len(words) - 1
        ):
            chunks.append({
                "startFrame": buf[0]["startFrame"],
                "endFrame": buf[-1]["endFrame"],
                "startSec": buf[0]["startSec"],
                "endSec": buf[-1]["endSec"],
                "words": buf,
            })
            buf = []
    return chunks


def _fmt_srt(sec: float) -> str:
    ms = int(round(sec * 1000))
    hrs, ms = divmod(ms, 3_600_000)
    mins, ms = divmod(ms, 60_000)
    secs, ms = divmod(ms, 1000)
    return f"{hrs:02d}:{mins:02d}:{secs:02d},{ms:03d}"


def build_audio_and_manifest(
    spec: Dict[str, Any],
    root_dir: str,
    voice_profile: str = None,
    dry_run: bool = False,
) -> Dict[str, Any]:
    slug = spec["slug"]
    fps = int(spec.get("fps", 30))
    profile = voice_profile or spec.get("voice_profile", "shashmitha")

    ffmpeg_exe = imageio_ffmpeg.get_ffmpeg_exe()
    os.environ["PATH"] = os.path.dirname(ffmpeg_exe) + os.pathsep + os.environ.get("PATH", "")
    os.environ.setdefault("HF_HOME", r"E:\.hf_cache")

    voice_dir = os.path.join(root_dir, "voices", profile)
    with open(os.path.join(voice_dir, "voice_config.json"), "r", encoding="utf-8") as f:
        vcfg = json.load(f)

    engine = str(vcfg.get("engine") or "f5").lower()
    ref_voice = ""
    ref_text = ""
    speed = 0.96
    seed = 42
    model_name = "F5TTS_v1_Base"
    if engine != "edge":
        ref_10s = os.path.join(voice_dir, vcfg.get("ref_file") or "")
        ref_raw = os.path.join(voice_dir, vcfg.get("raw_file") or "")
        ref_voice = ref_10s if os.path.exists(ref_10s) else ref_raw
        ref_text = vcfg["ref_text"]
        speed = float(vcfg.get("recommended_params", {}).get("speed", 0.96))
        seed = int(vcfg.get("recommended_params", {}).get("seed", 42))
        model_name = vcfg.get("model", "F5TTS_v1_Base")

    audio_dir = os.path.join(root_dir, "public", "assets", "audio", slug)
    out_dir = os.path.join(root_dir, "output", slug)
    proj_dir = os.path.join(root_dir, "projects", slug)
    os.makedirs(audio_dir, exist_ok=True)
    os.makedirs(out_dir, exist_ok=True)
    os.makedirs(proj_dir, exist_ok=True)

    kw = spec.get("keywords", {})
    gold_kw = list(kw.get("gold", []))
    cyan_kw = list(kw.get("cyan", []))

    scene_timings: Dict[str, Dict[str, Any]] = {}
    loaded_pcms: List[Tuple[float, np.ndarray]] = []
    all_chunks: List[Dict[str, Any]] = []
    srt_lines: List[str] = []
    srt_idx = 1
    cursor_sec = 0.0

    for sc in spec["scenes"]:
        sid = sc["id"]
        vo_text = (sc.get("voiceover") or "").strip()
        lead_in = float(sc.get("leadIn", 0.30))
        tail_pad = float(sc.get("tailPad", 0.55))

        if not vo_text:
            dur_sec = float(sc.get("durationSec", 3.8))
            scene_timings[sid] = {
                "startSec": round(cursor_sec, 3),
                "endSec": round(cursor_sec + dur_sec, 3),
                "durationSec": round(dur_sec, 3),
                "startFrame": int(round(cursor_sec * fps)),
                "endFrame": int(round((cursor_sec + dur_sec) * fps)),
                "durationFrames": int(round((cursor_sec + dur_sec) * fps)) - int(round(cursor_sec * fps)),
            }
            cursor_sec += dur_sec
            continue

        wav_path = os.path.join(audio_dir, f"seg_{sid}.wav")
        voice_stamp = os.path.join(audio_dir, f"seg_{sid}.voice")
        if dry_run:
            est_dur = max(2.2, len(vo_text.split()) / 2.4)
            _save_wav(wav_path, np.zeros(int(est_dur * SR), dtype=np.float64))
            print(f"[dry-run] {sid}: estimated {est_dur:.2f}s", flush=True)
        else:
            cached_voice = ""
            if os.path.exists(voice_stamp):
                with open(voice_stamp, "r", encoding="utf-8") as vf:
                    cached_voice = vf.read().strip()
            cache_ok = os.path.exists(wav_path) and os.path.getsize(wav_path) > 10_000 and cached_voice == profile
            if not cache_ok:
                print(f"[tts] {sid} [{profile}]: {vo_text[:60]}...", flush=True)
                if engine == "edge":
                    mp3_path = wav_path.replace(".wav", ".mp3")
                    raw_wav = wav_path.replace(".wav", ".raw.wav")
                    _edge_tts_to_wav(
                        vo_text,
                        vcfg.get("edge_voice"),
                        vcfg.get("rate") or "+0%",
                        vcfg.get("pitch") or "+0Hz",
                        mp3_path,
                        raw_wav,
                        ffmpeg_exe,
                    )
                    _clean_wav(ffmpeg_exe, raw_wav, wav_path)
                    if os.path.exists(raw_wav):
                        os.remove(raw_wav)
                    if os.path.exists(mp3_path):
                        os.remove(mp3_path)
                else:
                    model, device = _get_f5_model(model_name)
                    nfe = 24 if device == "cuda" else 12
                    raw_wav = wav_path.replace(".wav", ".raw.wav")
                    model.infer(
                        ref_file=ref_voice,
                        ref_text=ref_text,
                        gen_text=vo_text,
                        file_wave=raw_wav,
                        speed=speed,
                        nfe_step=nfe,
                        seed=seed,
                        cfg_strength=2.0,
                    )
                    _clean_wav(ffmpeg_exe, raw_wav, wav_path)
                    if os.path.exists(raw_wav):
                        os.remove(raw_wav)
                with open(voice_stamp, "w", encoding="utf-8") as vf:
                    vf.write(profile)
            else:
                print(f"[skip] reusing cached {os.path.basename(wav_path)}", flush=True)
            _normalize_rms(wav_path, target_rms=0.088)

        vo_dur = _get_wav_duration(wav_path)
        vo_start = cursor_sec + lead_in
        scene_dur = lead_in + vo_dur + tail_pad

        scene_timings[sid] = {
            "startSec": round(cursor_sec, 3),
            "endSec": round(cursor_sec + scene_dur, 3),
            "durationSec": round(scene_dur, 3),
            "voStartSec": round(vo_start, 3),
            "voDurationSec": round(vo_dur, 3),
            "startFrame": int(round(cursor_sec * fps)),
            "endFrame": int(round((cursor_sec + scene_dur) * fps)),
            "durationFrames": int(round((cursor_sec + scene_dur) * fps)) - int(round(cursor_sec * fps)),
        }

        with wave.open(wav_path, "rb") as w:
            pcm = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768.0
        loaded_pcms.append((vo_start, pcm))

        words = _word_timings(vo_text, vo_start, vo_dur, fps, gold_kw, cyan_kw)
        for ch in _chunk_words(words, max_words=6):
            ch["sceneId"] = sid
            all_chunks.append(ch)
            txt = " ".join(x["word"] for x in ch["words"])
            srt_lines.append(f"{srt_idx}\n{_fmt_srt(ch['startSec'])} --> {_fmt_srt(ch['endSec'])}\n{txt}\n")
            srt_idx += 1

        cursor_sec += scene_dur

    total_sec = round(cursor_sec, 3)
    total_frames = int(round(total_sec * fps))
    total_samples = int(round(total_sec * SR))

    voice_mix = np.zeros(total_samples, dtype=np.float64)
    voice_env = np.zeros(total_samples, dtype=np.float64)
    for vo_start, pcm in loaded_pcms:
        s_idx = int(round(vo_start * SR))
        e_idx = min(total_samples, s_idx + len(pcm))
        voice_mix[s_idx:e_idx] += pcm[: e_idx - s_idx]
        es = max(0, s_idx - int(0.25 * SR))
        ee = min(total_samples, e_idx + int(0.25 * SR))
        voice_env[es:ee] = 1.0

    win = int(0.18 * SR)
    if win > 1:
        voice_env = np.convolve(voice_env, np.ones(win) / win, mode="same")

    _save_wav(os.path.join(audio_dir, "voice_track.wav"), voice_mix)
    bed = _generate_documentary_bed(total_sec, voice_env)
    final_mix = np.clip(voice_mix + bed, -0.96, 0.96)
    final_out = os.path.join(audio_dir, "final_mix.wav")
    _save_wav(final_out, final_mix)

    srt_path = os.path.join(out_dir, "subtitles.srt")
    with open(srt_path, "w", encoding="utf-8") as f:
        f.write("\n".join(srt_lines))

    manifest = {
        "fps": fps,
        "totalSeconds": total_sec,
        "totalFrames": total_frames,
        "scenes": scene_timings,
        "subtitleChunks": all_chunks,
    }
    manifest_path = os.path.join(proj_dir, "audio_manifest.json")
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)

    print(f"Audio built: {total_sec:.2f}s ({total_frames} frames @ {fps} fps)", flush=True)
    print(f"  Mix: {final_out}", flush=True)
    print(f"  Manifest: {manifest_path}", flush=True)
    return manifest
