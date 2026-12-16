import argparse
import json
import os
import re
import wave
import numpy as np
from scipy.signal import butter, sosfiltfilt

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRIPT_PATH = os.path.join(ROOT, "youtube-videos", "projects", "color-economies-2026", "script.json")
AUDIO_DIR = os.path.join(ROOT, "public", "assets", "audio", "color_economies")
MANIFEST_PATH = os.path.join(ROOT, "src", "data", "colorEconomiesAudioManifest.json")
VOICE_DIR = os.path.join(ROOT, "voices", "shashmitha")

import imageio_ffmpeg
os.environ.setdefault("HF_HOME", r"E:\.hf_cache")
os.environ["PATH"] = os.path.dirname(imageio_ffmpeg.get_ffmpeg_exe()) + os.pathsep + os.environ.get("PATH", "")
SR = 44100
FPS = 30


def split_sentences(text: str):
    parts = re.split(r"(?<=[.!?])\s+", text.strip())
    out = []
    for p in parts:
        p = p.strip()
        if not p:
            continue
        if len(p) > 220:
            sub = re.split(r"(?<=[;:])\s+", p)
            out.extend([s.strip() for s in sub if s.strip()])
        else:
            out.append(p)
    return out


def build_word_timings(text: str, start_offset: float, speech_dur: float):
    words = text.split()
    if not words:
        return []
    weights = [max(2, len(re.sub(r"[^a-zA-Z0-9]", "", w))) + (2.5 if w.endswith((".", "!", "?", ";")) else 0.8 if w.endswith(",") else 0) for w in words]
    total_w = sum(weights)
    timings = []
    t = start_offset
    for w, wt in zip(words, weights):
        dur = speech_dur * (wt / total_w)
        timings.append({"word": w, "start": round(t, 3), "end": round(t + dur, 3)})
        t += dur
    return timings


def write_wav(path: str, data: np.ndarray, sr: int = SR):
    data = np.clip(data, -0.98, 0.98)
    pcm = (data * 32767.0).astype(np.int16)
    with wave.open(path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def read_wav(path: str):
    with wave.open(path, "rb") as wf:
        sr = wf.getframerate()
        n = wf.getnframes()
        raw = wf.readframes(n)
        ch = wf.getnchannels()
    arr = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    if ch > 1:
        arr = arr.reshape(-1, ch).mean(axis=1)
    if sr != SR:
        new_len = int(len(arr) * SR / sr)
        arr = np.interp(np.linspace(0, len(arr) - 1, new_len), np.arange(len(arr)), arr).astype(np.float32)
    return arr


def master_voice(arr: np.ndarray):
    if len(arr) < 100:
        return arr
    sos = butter(2, 75.0 / (SR / 2.0), btype="highpass", output="sos")
    arr = sosfiltfilt(sos, arr).astype(np.float32)
    # Trim leading/trailing dead air lightly
    peak = np.max(np.abs(arr)) + 1e-8
    rms = np.sqrt(np.mean(arr ** 2)) + 1e-8
    target_rms = 0.145
    gain = min(target_rms / rms, 0.92 / peak)
    return (arr * gain).astype(np.float32)


def generate_ambient_music(total_sec: float, dest: str):
    n = int(total_sec * SR)
    t = np.arange(n, dtype=np.float32) / SR
    # Warm calm documentary chord bed (C - Am - F - G)
    chords = [
        [130.81, 196.00, 261.63, 329.63],
        [110.00, 164.81, 220.00, 261.63],
        [174.61, 220.00, 261.63, 349.23],
        [196.00, 246.94, 293.66, 392.00],
    ]
    seg_len = int(8.0 * SR)
    music = np.zeros(n, dtype=np.float32)
    for start in range(0, n, seg_len):
        end = min(n, start + seg_len)
        ch = chords[(start // seg_len) % len(chords)]
        lt = t[start:end] - t[start]
        pad = np.zeros(end - start, dtype=np.float32)
        for freq in ch:
            pad += 0.22 * np.sin(2 * np.pi * freq * lt) + 0.06 * np.sin(2 * np.pi * freq * 2.0 * lt)
        env = np.ones(end - start, dtype=np.float32)
        fade = min(len(env) // 3, int(1.6 * SR))
        if fade > 0:
            env[:fade] = np.linspace(0.25, 1.0, fade)
            env[-fade:] = np.linspace(1.0, 0.25, fade)
        music[start:end] = pad * env
    sos = butter(3, 950.0 / (SR / 2.0), btype="lowpass", output="sos")
    music = sosfiltfilt(sos, music).astype(np.float32)
    peak = np.max(np.abs(music)) + 1e-8
    music = music * (0.42 / peak)
    write_wav(dest, music, SR)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--preview", action="store_true", help="Write estimated timing manifest without running F5-TTS")
    parser.add_argument("--only", type=str, default="", help="Comma-separated segment IDs to synthesize")
    parser.add_argument("--merge-only", action="store_true", help="Rebuild manifest & bg_music from cached WAVs without running TTS")
    parser.add_argument("--nfe", type=int, default=10, help="F5-TTS nfe_step (default 10 for fast CPU synthesis)")
    args = parser.parse_args()

    os.makedirs(AUDIO_DIR, exist_ok=True)
    os.makedirs(os.path.dirname(MANIFEST_PATH), exist_ok=True)

    with open(SCRIPT_PATH, "r", encoding="utf-8") as f:
        script = json.load(f)

    if args.preview:
        cur_frame = 0
        out_segs = []
        for seg in script["segments"]:
            wcount = len(seg["text"].split())
            dur_sec = max(5.0, round(wcount / 2.25 + 1.4, 2))
            dur_frames = int(round(dur_sec * FPS))
            out_segs.append({
                "id": seg["id"],
                "chapter": seg["chapter"],
                "label": seg["label"],
                "accent": seg["accent"],
                "wavFile": "",
                "startFrame": cur_frame,
                "durationFrames": dur_frames,
                "durationSec": dur_sec,
                "text": seg["text"],
                "keywords": seg.get("keywords", []),
                "words": build_word_timings(seg["text"], 0.4, max(1.0, dur_sec - 1.1)),
            })
            cur_frame += dur_frames
        manifest = {
            "fps": FPS,
            "totalFrames": cur_frame,
            "totalDurationSec": round(cur_frame / FPS, 2),
            "bgMusicFile": "",
            "segments": out_segs,
        }
        with open(MANIFEST_PATH, "w", encoding="utf-8") as f:
            json.dump(manifest, f, indent=2)
        print(f"[PREVIEW] Wrote manifest: {cur_frame} frames ({cur_frame / FPS / 60:.2f} min)")
        return

    with open(os.path.join(VOICE_DIR, "voice_config.json"), "r", encoding="utf-8") as f:
        cfg = json.load(f)
    ref_file = os.path.join(VOICE_DIR, cfg["ref_file"])
    ref_text = cfg["ref_text"]
    speed = float(cfg["recommended_params"].get("speed", 0.96))

    only_ids = {s.strip() for s in args.only.split(",") if s.strip()}
    target_segs = [s for s in script["segments"] if not only_ids or s["id"] in only_ids]

    if not args.merge_only:
        import soundfile as sf
        import torch
        import torchaudio

        def _sf_load(uri, *args, **kwargs):
            data, sr = sf.read(uri, dtype="float32", always_2d=True)
            return torch.from_numpy(data.T), sr

        torchaudio.load = _sf_load

        from f5_tts.api import F5TTS
        print(f"Loading F5-TTS model on CPU (nfe_step={args.nfe}, segments={len(target_segs)})...", flush=True)
        tts = F5TTS(model=cfg["model"], device="cpu")

        for seg in target_segs:
            seg_wav = os.path.join(AUDIO_DIR, f"{seg['id']}.wav")
            lead_in = 0.45
            tail_pad = 0.85

            if os.path.exists(seg_wav) and os.path.getsize(seg_wav) > 20000:
                print(f"[CACHED] {seg['id']}", flush=True)
                continue
            print(f"[TTS] Synthesizing {seg['id']}...", flush=True)
            chunks = [np.zeros(int(lead_in * SR), dtype=np.float32)]
            sents = split_sentences(seg["text"])
            for idx, sent in enumerate(sents):
                tmp_wav = os.path.join(AUDIO_DIR, f"_tmp_{seg['id']}_{idx}.wav")
                tts.infer(
                    ref_file=ref_file,
                    ref_text=ref_text,
                    gen_text=sent,
                    nfe_step=args.nfe,
                    speed=speed,
                    seed=42 + idx,
                    file_wave=tmp_wav,
                )
                wav_arr = read_wav(tmp_wav)
                chunks.append(wav_arr)
                chunks.append(np.zeros(int(0.28 * SR), dtype=np.float32))
                try:
                    os.remove(tmp_wav)
                except OSError:
                    pass
            chunks.append(np.zeros(int(tail_pad * SR), dtype=np.float32))
            full = master_voice(np.concatenate(chunks))
            write_wav(seg_wav, full, SR)
            print(f"[SAVED] {seg['id']} ({len(full)/SR:.1f}s)", flush=True)

        if only_ids:
            print(f"[BATCH DONE] Completed requested segments: {sorted(only_ids)}", flush=True)
            return

    cur_frame = 0
    out_segs = []
    for seg in script["segments"]:
        seg_wav = os.path.join(AUDIO_DIR, f"{seg['id']}.wav")
        rel_wav = f"assets/audio/color_economies/{seg['id']}.wav"
        lead_in = 0.45
        tail_pad = 0.85
        if not os.path.exists(seg_wav):
            print(f"[MISSING] {seg['id']} — skipping merge until synthesized", flush=True)
            continue
        full = read_wav(seg_wav)
        dur_sec = len(full) / SR
        dur_frames = int(round(dur_sec * FPS))
        out_segs.append({
            "id": seg["id"],
            "chapter": seg["chapter"],
            "label": seg["label"],
            "accent": seg["accent"],
            "wavFile": rel_wav,
            "startFrame": cur_frame,
            "durationFrames": dur_frames,
            "durationSec": round(dur_sec, 3),
            "text": seg["text"],
            "keywords": seg.get("keywords", []),
            "words": build_word_timings(seg["text"], lead_in, max(1.0, dur_sec - lead_in - tail_pad)),
        })
        cur_frame += dur_frames

    total_sec = cur_frame / FPS
    bg_path = os.path.join(AUDIO_DIR, "bg_music.wav")
    if not os.path.exists(bg_path):
        print("Generating ambient documentary background music...")
        generate_ambient_music(total_sec + 3.0, bg_path)

    manifest = {
        "fps": FPS,
        "totalFrames": cur_frame,
        "totalDurationSec": round(total_sec, 2),
        "bgMusicFile": "assets/audio/color_economies/bg_music.wav",
        "segments": out_segs,
    }
    with open(MANIFEST_PATH, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
    print(f"Done! Total: {total_sec:.1f}s ({total_sec/60:.2f} min), {cur_frame} frames")


if __name__ == "__main__":
    main()
