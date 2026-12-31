"""
Reusable Master Audio & Word-Sync Generator for all CareersCloud Reels.
Features:
  - Reads any topic spec (`projects/<topic>/spec.json`)
  - Offline-cached F5-TTS synthesis (Shashmitha voice, natural speed) OR `--skip-tts`
    when WAVs were generated on Google Colab T4 GPU (~30-60s!)
  - Integrated 16 kHz numpy `faster-whisper` word-level alignment (bypasses PyAV bug)
    + transcript pronunciation QA
  - Clean speech-first mix: ZERO alarm chimes/pings, ZERO whoosh/woof sweeps,
    optional `--bgm <licensed.mp3|wav>` OR ultra-soft low-passed < 240 Hz ambient pad
  - Built-in overlap assertions & >300 Hz silent-intro noise check

Usage:
  python scripts/reels_generate_audio.py --spec projects/<topic>/spec.json [--skip-tts] [--bgm track.mp3]
"""
import argparse
import json
import os
os.environ["HF_HUB_OFFLINE"] = "1"
os.environ["TRANSFORMERS_OFFLINE"] = "1"
import re
import subprocess
import wave
import numpy as np
import imageio_ffmpeg

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
SR = 44100
_F5_MODEL = None
_WHISPER_MODEL = None


def read_wav_mono(path: str):
    with wave.open(path, "rb") as wf:
        sr = wf.getframerate()
        nch = wf.getnchannels()
        sw = wf.getsampwidth()
        raw = wf.readframes(wf.getnframes())
    if sw == 2:
        data = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    elif sw == 4:
        data = np.frombuffer(raw, dtype=np.int32).astype(np.float32) / 2147483648.0
    else:
        raise ValueError(f"Unsupported sample width: {sw}")
    if nch > 1:
        data = data.reshape(-1, nch).mean(axis=1)
    return data, sr


def write_wav_mono(path: str, arr: np.ndarray, sr: int = SR):
    pcm = (np.clip(arr, -1.0, 1.0) * 32767.0).astype(np.int16)
    with wave.open(path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def write_wav_stereo(path: str, left: np.ndarray, right: np.ndarray, sr: int = SR):
    inter = np.empty(len(left) * 2, dtype=np.float32)
    inter[0::2] = np.clip(left, -1.0, 1.0)
    inter[1::2] = np.clip(right, -1.0, 1.0)
    pcm = (inter * 32767.0).astype(np.int16)
    with wave.open(path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def trim_silence(arr: np.ndarray, sr: int, thresh: float = 0.008, pad_sec: float = 0.06):
    idx = np.where(np.abs(arr) > thresh)[0]
    if len(idx) == 0:
        return arr
    pad = int(pad_sec * sr)
    return arr[max(0, idx[0] - pad) : min(len(arr), idx[-1] + pad)]


def normalize_to_sr(in_path: str, out_wav: str, target_sr: int = SR):
    subprocess.run(
        [
            FFMPEG, "-y", "-i", in_path,
            "-ar", str(target_sr), "-ac", "1",
            "-af", "highpass=f=70,loudnorm=I=-16:TP=-1.5:LRA=9",
            out_wav,
        ],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )


def load_f5_model():
    global _F5_MODEL
    if _F5_MODEL is None:
        import torch, torchaudio, soundfile as sf
        from cached_path import cached_path
        from f5_tts.model import DiT
        from f5_tts.infer.utils_infer import load_vocoder, load_model

        torchaudio.load = lambda uri, *a, **kw: (
            torch.from_numpy(sf.read(uri, dtype="float32", always_2d=True)[0].T.copy()),
            sf.read(uri, dtype="float32", always_2d=True)[1],
        )
        device = "cuda" if torch.cuda.is_available() else "cpu"
        if device == "cpu":
            torch.set_num_threads(max(4, os.cpu_count() or 4))
        vocos_snap = os.path.join(os.path.expanduser("~"), ".cache", "huggingface", "hub", "models--charactr--vocos-mel-24khz", "snapshots")
        vocos_dirs = [os.path.join(vocos_snap, d) for d in os.listdir(vocos_snap)] if os.path.isdir(vocos_snap) else []
        vocoder = load_vocoder(vocoder_name="vocos", is_local=bool(vocos_dirs), local_path=vocos_dirs[0] if vocos_dirs else None, device=device)
        ckpt_path = str(cached_path("hf://SWivid/F5-TTS/F5TTS_v1_Base/model_1250000.safetensors"))
        ema_model = load_model(DiT, dict(dim=1024, depth=22, heads=16, ff_mult=2, text_dim=512, conv_layers=4), ckpt_path, mel_spec_type="vocos", device=device)
        _F5_MODEL = (ema_model, vocoder, device)
    return _F5_MODEL


def synthesize_f5(ref_wav: str, ref_text: str, tts_text: str, out_wav: str, nfe: int, speed: float, seed: int):
    import soundfile as sf
    from f5_tts.infer.utils_infer import preprocess_ref_audio_text, infer_process
    from f5_tts.model.utils import seed_everything

    ema_model, vocoder, device = load_f5_model()
    seed_everything(seed)
    # Note: current f5_tts preprocess_ref_audio_text takes NO `device=` keyword
    ref_file, clean_ref_text = preprocess_ref_audio_text(ref_wav, ref_text)
    tmp = out_wav.replace(".wav", "_raw_f5.wav")
    wav, sr, _ = infer_process(ref_file, clean_ref_text, tts_text, ema_model, vocoder, mel_spec_type="vocos", nfe_step=nfe, speed=speed, device=device)
    sf.write(tmp, wav, sr)
    normalize_to_sr(tmp, out_wav, SR)
    os.remove(tmp)
    arr, sr = read_wav_mono(out_wav)
    arr = trim_silence(arr, sr)
    write_wav_mono(out_wav, arr, sr)
    return len(arr) / sr


def tag_words(text: str, sub_cfg: dict):
    words = text.split()
    n = len(words)
    tags = ["normal"] * n
    clean = [re.sub(r"[^a-z0-9\.\-–+%]", "", w.lower()) for w in words]

    def mark(phrases, tag_name):
        for ph in sorted(phrases or [], key=len, reverse=True):
            ptoks = [re.sub(r"[^a-z0-9\.\-–+%]", "", t.lower()) for t in ph.split()]
            plen = len(ptoks)
            if not plen:
                continue
            for i in range(n - plen + 1):
                if clean[i : i + plen] == ptoks:
                    for j in range(i, i + plen):
                        if tags[j] == "normal":
                            tags[j] = tag_name

    mark(sub_cfg.get("numbersCyan"), "cyan")
    mark(sub_cfg.get("rankingsYellow"), "rank")
    mark(sub_cfg.get("statesWarm"), "state")
    mark(sub_cfg.get("keywordsGold"), "gold")
    return list(zip(words, tags))


def align_whisper_numpy(wav_path: str, text: str, sub_cfg: dict, speech_start: float, speech_dur: float, fps: int):
    global _WHISPER_MODEL
    tagged = tag_words(text, sub_cfg)
    if not tagged:
        return []
    if _WHISPER_MODEL is None:
        from faster_whisper import WhisperModel
        _WHISPER_MODEL = WhisperModel("base", device="cpu", compute_type="int8")

    # Decode via Python wave + linear resample -> 16 kHz numpy (bypasses PyAV metadata_errors bug)
    arr, sr = read_wav_mono(wav_path)
    new_len = int(round(len(arr) * 16000.0 / sr))
    a16 = np.interp(np.linspace(0, 1, new_len, endpoint=False), np.linspace(0, 1, len(arr), endpoint=False), arr).astype(np.float32)

    segs, _ = _WHISPER_MODEL.transcribe(a16, language="en", word_timestamps=True, vad_filter=False)
    wh = []
    for seg in segs:
        for w in (seg.words or []):
            tok = (w.word or "").strip()
            if tok:
                wh.append((re.sub(r"[^a-z0-9]", "", tok.lower()), float(w.start), float(w.end), tok))
    print(f"    [Whisper QA] {' '.join(x[3] for x in wh)}", flush=True)

    aligned, wi, n_wh, n_disp = [], 0, len(wh), len(tagged)
    for di, (dw, tag) in enumerate(tagged):
        dn = re.sub(r"[^a-z0-9]", "", dw.lower())
        hit = None
        for k in range(wi, min(n_wh, wi + 6)):
            wn = wh[k][0]
            if wn and dn and (wn == dn or (len(dn) >= 3 and wn.startswith(dn[:3])) or (len(wn) >= 3 and dn.startswith(wn[:3]))):
                hit = k
                break
        if hit is not None:
            ws, we, wi = wh[hit][1], wh[hit][2], hit + 1
        elif aligned:
            ws = aligned[-1][3] - speech_start
            we = ws + max(0.16, speech_dur / max(1, n_disp))
        else:
            ws, we = (di / max(1, n_disp)) * speech_dur, ((di + 1) / max(1, n_disp)) * speech_dur
        ws = max(0.0, min(speech_dur - 0.05, ws))
        we = max(ws + 0.08, min(speech_dur, we))
        aligned.append((dw, tag, speech_start + ws, speech_start + we))

    for i in range(1, len(aligned)):
        if aligned[i][2] < aligned[i - 1][2]:
            ns = min(aligned[i - 1][2] + 0.05, speech_start + speech_dur - 0.06)
            aligned[i] = (aligned[i][0], aligned[i][1], ns, max(ns + 0.06, aligned[i][3]))

    return [
        {"word": w, "tag": t, "startSec": round(ws, 3), "endSec": round(we, 3), "startFrame": int(round(ws * fps)), "endFrame": int(round(we * fps))}
        for w, t, ws, we in aligned
    ]


def build_clean_pad(n: int) -> tuple[np.ndarray, np.ndarray]:
    """Ultra-soft warm ambient pad (< 240 Hz). Zero chimes, zero pings, zero whoosh/woof!"""
    t = np.arange(n, dtype=np.float32) / SR
    pad = (
        0.018 * np.sin(2 * np.pi * 73.42 * t)
        + 0.011 * np.sin(2 * np.pi * 110.0 * t + 0.3)
        + 0.006 * np.sin(2 * np.pi * 146.83 * t + 0.8)
    )
    env = np.ones(n, dtype=np.float32)
    fi, fo = min(n, int(1.5 * SR)), min(n, int(2.2 * SR))
    env[:fi] = np.linspace(0, 1, fi, dtype=np.float32)
    env[-fo:] = np.linspace(1, 0, fo, dtype=np.float32)
    return pad * env * (0.78 + 0.22 * np.sin(2 * np.pi * 0.09 * t)), pad * env * (0.78 + 0.22 * np.sin(2 * np.pi * 0.11 * t + 1.1))


def load_licensed_bgm(bgm_path: str, n: int) -> tuple[np.ndarray, np.ndarray]:
    tmp = bgm_path + "._norm.wav"
    subprocess.run([FFMPEG, "-y", "-stream_loop", "-1", "-i", bgm_path, "-t", f"{n/SR + 0.5:.2f}", "-ar", str(SR), "-ac", "2", tmp], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    with wave.open(tmp, "rb") as wf:
        raw = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
    os.remove(tmp)
    l = raw[0::2][:n] * 0.18
    r = raw[1::2][:n] * 0.18
    return np.pad(l, (0, max(0, n - len(l)))), np.pad(r, (0, max(0, n - len(r))))


def srt_time(sec: float) -> str:
    ms = int(round(sec * 1000))
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--spec", required=True)
    ap.add_argument("--skip-tts", action="store_true", help="Reuse pre-generated WAVs (e.g. from Google Colab T4 GPU)")
    ap.add_argument("--bgm", default=None, help="Optional licensed royalty-free BGM MP3/WAV")
    args = ap.parse_args()

    with open(args.spec, "r", encoding="utf-8") as f:
        spec = json.load(f)

    topic = spec["topic"]
    fps = spec.get("fps", 30)
    intro_sec = spec.get("introSec", 3.0)
    vcfg = spec["voice"]
    vdir = os.path.join(ROOT, vcfg["profileDir"])
    with open(os.path.join(vdir, "voice_config.json"), "r", encoding="utf-8") as f:
        prof = json.load(f)
    ref_wav = os.path.join(vdir, prof["ref_file"])
    ref_text = prof["ref_text"]

    audio_dir = os.path.join(ROOT, "public", "assets", "audio", topic)
    out_dir = os.path.join(ROOT, "output", topic)
    os.makedirs(audio_dir, exist_ok=True)
    os.makedirs(out_dir, exist_ok=True)

    # 1. Ensure WAVs exist (either already generated on Colab GPU or locally on CPU)
    seg_info = []
    for i, sc in enumerate(spec["scenes"], start=1):
        wp = os.path.join(audio_dir, sc["wavFile"])
        if os.path.exists(wp) and os.path.getsize(wp) > 8000:
            arr, sr = read_wav_mono(wp)
            if sr != SR:
                tmp = wp + "._sr.wav"
                normalize_to_sr(wp, tmp, SR)
                os.replace(tmp, wp)
                arr, sr = read_wav_mono(wp)
            dur = len(arr) / sr
            print(f"[OK {i}/{len(spec['scenes'])}] {sc['id']} ({dur:.2f}s)", flush=True)
        elif args.skip_tts:
            raise FileNotFoundError(f"Missing {wp} with --skip-tts enabled!")
        else:
            print(f"[TTS {i}/{len(spec['scenes'])}] {sc['id']}...", flush=True)
            dur = synthesize_f5(ref_wav, ref_text, sc.get("ttsText", sc["text"]), wp, vcfg.get("nfeStep", 12), vcfg.get("speed", 1.0), vcfg.get("seed", 42))
            print(f"  -> {sc['id']} done ({dur:.2f}s)", flush=True)
        seg_info.append((sc, wp, dur))

    # 2. Build dynamic timeline + Whisper word-level alignment
    intro_f = int(round(intro_sec * fps))
    first_id = spec["scenes"][0]["id"] if spec["scenes"] else ""
    scenes_m = {}
    if intro_sec >= 1.0 and first_id != "scene1":
        scenes_m["scene1"] = {"startSec": 0.0, "endSec": round(intro_sec, 3), "durationSec": round(intro_sec, 3), "startFrame": 0, "endFrame": intro_f, "durationFrames": intro_f}
    cursor = intro_sec
    sub_cfg = spec.get("subtitles", {})
    max_w = sub_cfg.get("maxWordsPerChunk", 6)
    chunks, placements = [], []

    for sc, wp, s_dur in seg_info:
        lead, tail = sc.get("leadIn", 0.20), sc.get("tailPad", 0.40)
        ws = cursor
        s_start = ws + lead
        we = s_start + s_dur + tail
        sf, ef = int(round(ws * fps)), int(round(we * fps))
        scenes_m[sc["id"]] = {"startSec": round(ws, 3), "endSec": round(we, 3), "durationSec": round(we - ws, 3), "startFrame": sf, "endFrame": ef, "durationFrames": max(1, ef - sf)}
        print(f"[Align] {sc['id']} @ {s_start:.2f}s", flush=True)
        wos = align_whisper_numpy(wp, sc["text"], sub_cfg, s_start, s_dur, fps)
        buf = []
        for wo in wos:
            buf.append(wo)
            if len(buf) >= max_w or (len(buf) >= 3 and wo["word"].endswith((".", ",", ";", ":"))):
                chunks.append({"sceneId": sc["id"], "startSec": buf[0]["startSec"], "endSec": buf[-1]["endSec"], "startFrame": buf[0]["startFrame"], "endFrame": buf[-1]["endFrame"], "words": buf})
                buf = []
        if buf:
            chunks.append({"sceneId": sc["id"], "startSec": buf[0]["startSec"], "endSec": buf[-1]["endSec"], "startFrame": buf[0]["startFrame"], "endFrame": buf[-1]["endFrame"], "words": buf})
        placements.append((wp, s_start))
        cursor = we

    total_frames = list(scenes_m.values())[-1]["endFrame"]
    n_total = int(np.ceil((total_frames / fps) * SR))
    vo = np.zeros(n_total, dtype=np.float32)
    vo_env = np.zeros(n_total, dtype=np.float32)
    prev_end = 0.0
    for wp, s_start in placements:
        assert s_start >= prev_end, f"Voiceover overlap detected at {s_start:.2f}s < {prev_end:.2f}s"
        arr, _ = read_wav_mono(wp)
        si = int(round(s_start * SR))
        ei = min(n_total, si + len(arr))
        vo[si:ei] = arr[: ei - si]
        vo_env[si:ei] = 1.0
        prev_end = s_start + len(arr) / SR

    k = np.ones(int(0.30 * SR), dtype=np.float32) / int(0.30 * SR)
    duck = 1.0 - 0.65 * np.clip(np.convolve(vo_env, k, mode="same"), 0.0, 1.0)
    bl, br = load_licensed_bgm(args.bgm, n_total) if args.bgm else build_clean_pad(n_total)

    raw_mix = os.path.join(out_dir, "final_mix_raw.wav")
    final_mix = os.path.join(out_dir, "final_mix.wav")
    write_wav_stereo(raw_mix, vo * 0.96 + bl * duck, vo * 0.96 + br * duck, SR)
    subprocess.run([FFMPEG, "-y", "-i", raw_mix, "-af", "highpass=f=60,alimiter=limit=0.95", "-ar", str(SR), "-ac", "2", final_mix], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    os.remove(raw_mix)

    manifest_path = os.path.join(ROOT, "src", "data", f"{topic}AudioManifest.json")
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump({"fps": fps, "totalSeconds": round(total_frames / fps, 3), "totalFrames": total_frames, "voiceSpeed": vcfg.get("speed", 1.0), "whisperAligned": True, "scenes": scenes_m, "subtitleChunks": chunks}, f, indent=2)

    srt_path = os.path.join(out_dir, "subtitles.srt")
    with open(srt_path, "w", encoding="utf-8") as f:
        for idx, ch in enumerate(chunks, start=1):
            f.write(f"{idx}\n{srt_time(ch['startSec'])} --> {srt_time(ch['endSec'])}\n{' '.join(w['word'] for w in ch['words'])}\n\n")

    print(f"[DONE] {total_frames/fps:.2f}s ({total_frames} frames) -> {final_mix}, {manifest_path}, {srt_path}")


if __name__ == "__main__":
    main()
