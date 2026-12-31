"""
Generates natural-speed Shashmitha F5-TTS voiceover, Whisper exact word-level
subtitle alignment, dynamic manifest src/data/pinakaAudioManifest.json,
output/pinaka-lrgr-2026/subtitles.srt, and clean speech-first final_mix.wav
for the DRDO Pinaka Long Range Guided Rocket (LRGR-120) documentary.

Run ONLY after user approves the preview frames!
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
AUDIO_DIR = os.path.join(ROOT, "public", "assets", "audio", "pinaka")
OUT_DIR = os.path.join(ROOT, "output", "pinaka-lrgr-2026")
MANIFEST_PATH = os.path.join(ROOT, "src", "data", "pinakaAudioManifest.json")
os.makedirs(AUDIO_DIR, exist_ok=True)
os.makedirs(OUT_DIR, exist_ok=True)

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
os.environ["PATH"] = os.path.dirname(FFMPEG) + os.pathsep + os.environ.get("PATH", "")

VOICE_DIR = os.path.join(ROOT, "voices", "shashmitha")
with open(os.path.join(VOICE_DIR, "voice_config.json"), "r", encoding="utf-8") as f:
    VOICE_CFG = json.load(f)

REF_10S = os.path.join(VOICE_DIR, VOICE_CFG["ref_file"])
REF_RAW = os.path.join(VOICE_DIR, VOICE_CFG["raw_file"])
REF_VOICE = REF_10S if os.path.exists(REF_10S) else REF_RAW
REF_TEXT = VOICE_CFG["ref_text"]

FPS = 30
SR = 44100
INTRO_SEC = 3.0
F5_SPEED = 1.0  # Normal natural speaking speed (never accelerated)
F5_NFE = 14     # Crisp quality, fast CPU synthesis

CYAN_WORDS = {
    "120", "kilometres", "120-kilometre", "60-kilometre", "60", "4.8", "metres",
    "300-millimetre", "300", "535", "kilograms", "110", "30", "under", "1958",
    "2025", "2026", "29", "november", "december", "july",
}
ORG_WORDS = {
    "drdo", "odisha", "chandipur", "pune", "hyderabad", "delhi", "new",
    "india's", "armament", "integrated", "range", "proof", "experimental",
    "establishment", "careerscloud", "lord", "shiva's", "defence",
    "research", "development", "organisation",
}
GOLD_WORDS = {
    "pinaka", "long", "guided", "rocket", "balasya", "mulam", "vigyanam",
    "multi-barrel", "launcher", "warhead", "accuracy", "flight-tested",
    "successfully", "divine", "bow",
}


def tag_word(w: str) -> str:
    clean = re.sub(r"[^a-z0-9\-']", "", w.lower())
    if clean in CYAN_WORDS or any(ch.isdigit() for ch in clean):
        return "cyan"
    if clean in ORG_WORDS:
        return "org"
    if clean in GOLD_WORDS:
        return "gold"
    return "normal"


def chunk_words(words, max_chars=34, max_words=5):
    chunks, cur, cur_len = [], [], 0
    for w in words:
        add = len(w) + (1 if cur else 0)
        if cur and (len(cur) >= max_words or cur_len + add > max_chars):
            chunks.append(cur)
            cur, cur_len = [w], len(w)
        else:
            cur.append(w)
            cur_len += add
    if cur:
        chunks.append(cur)
    return chunks


def get_scenes(use_pib_dec2025: bool):
    trial_display = "December 29, 2025" if use_pib_dec2025 else "November 2025"
    trial_tts = "December twenty nine, twenty twenty five" if use_pib_dec2025 else "November twenty twenty five"
    return [
        {
            "id": "scene2",
            "wav": "seg_02_announcement.wav",
            "lead_in": 0.20,
            "tail_pad": 0.35,
            "text": "India's Defence Research and Development Organisation has successfully flight-tested its advanced Pinaka Long Range Guided Rocket at Chandipur in Odisha.",
            "tts_text": "India's Defence Research and Development Organisation has successfully flight-tested its advanced Pinaka Long Range Guided Rocket at Chandipur in Odisha.",
        },
        {
            "id": "scene3",
            "wav": "seg_03_overview.wav",
            "lead_in": 0.20,
            "tail_pad": 0.35,
            "text": "The trial was conducted at the Integrated Test Range in Chandipur, Odisha, in coordination with the Proof and Experimental Establishment. The rocket demonstrated its intended long-range capability exceeding 120 kilometres.",
            "tts_text": "The trial was conducted at the Integrated Test Range in Chandipur, Odisha, in coordination with the Proof and Experimental Establishment. The rocket demonstrated its intended long-range capability exceeding one hundred and twenty kilometres.",
        },
        {
            "id": "scene4",
            "wav": "seg_04_labs.wav",
            "lead_in": 0.20,
            "tail_pad": 0.35,
            "text": "The rocket was developed under the leadership of the Armament Research and Development Establishment, supported by specialised DRDO laboratories in Pune and Hyderabad.",
            "tts_text": "The rocket was developed under the leadership of the Armament Research and Development Establishment, supported by specialised D R D O laboratories in Pune and Hyderabad.",
        },
        {
            "id": "scene5",
            "wav": "seg_05_specs.wav",
            "lead_in": 0.20,
            "tail_pad": 0.35,
            "text": "The rocket measures 4.8 metres in length, with a 300-millimetre calibre and a total weight of 535 kilograms. Its warhead weighs 110 kilograms, with an expected accuracy of under 30 metres.",
            "tts_text": "The rocket measures four point eight metres in length, with a three hundred millimetre calibre and a total weight of five hundred and thirty five kilograms. Its warhead weighs one hundred and ten kilograms, with an expected accuracy of under thirty metres.",
        },
        {
            "id": "scene6",
            "wav": "seg_06_trials.wav",
            "lead_in": 0.20,
            "tail_pad": 0.35,
            "text": f"The system uses the Pinaka Multi-Barrel Rocket Launcher, named after Lord Shiva's divine bow. Earlier trials included a 120-kilometre flight test {'on ' if use_pib_dec2025 else 'in '}{trial_display} and validation of the 60-kilometre minimum range in July 2026.",
            "tts_text": f"The system uses the Pinaka Multi-Barrel Rocket Launcher, named after Lord Shiva's divine bow. Earlier trials included a one hundred and twenty kilometre flight test on {trial_tts} and validation of the sixty kilometre minimum range in July twenty twenty six.",
        },
        {
            "id": "scene7",
            "wav": "seg_07_drdo.wav",
            "lead_in": 0.20,
            "tail_pad": 0.35,
            "text": "Established in 1958, DRDO is headquartered in New Delhi. Its motto, Balasya Mulam Vigyanam, highlights the importance of science in building strength.",
            "tts_text": "Established in nineteen fifty eight, D R D O is headquartered in New Delhi. Its motto, Balasya Mulam Vigyanam, highlights the importance of science in building strength.",
        },
        {
            "id": "scene8",
            "wav": "seg_08_outro.wav",
            "lead_in": 0.20,
            "tail_pad": 1.80,
            "text": "Follow CareersCloud for more current affairs.",
            "tts_text": "Follow CareersCloud for more current affairs.",
        },
    ]


def read_wav_mono(path: str):
    with wave.open(path, "rb") as wf:
        sr = wf.getframerate()
        nch = wf.getnchannels()
        raw = wf.readframes(wf.getnframes())
    data = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    if nch > 1:
        data = data.reshape(-1, nch).mean(axis=1)
    return data, sr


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


def trim_silence(arr: np.ndarray, sr: int, thresh: float = 0.008, pad_sec: float = 0.06) -> np.ndarray:
    idx = np.where(np.abs(arr) > thresh)[0]
    if len(idx) == 0:
        return arr
    pad = int(pad_sec * sr)
    return arr[max(0, idx[0] - pad) : min(len(arr), idx[-1] + pad)]


def write_wav_mono(path: str, arr: np.ndarray, sr: int = SR):
    pcm = (np.clip(arr, -1.0, 1.0) * 32767.0).astype(np.int16)
    with wave.open(path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def synthesize_segments(scenes):
    missing = [sc for sc in scenes if not os.path.exists(os.path.join(AUDIO_DIR, sc["wav"]))]
    if not missing:
        print("[SKIP] All 7 Shashmitha WAVs already exist — skipping F5-TTS model load!", flush=True)
        return
    import torch
    import torchaudio
    import soundfile as sf
    from cached_path import cached_path
    from f5_tts.model import DiT
    from f5_tts.infer.utils_infer import load_vocoder, load_model, preprocess_ref_audio_text, infer_process
    from f5_tts.model.utils import seed_everything

    # Bypass torchcodec on PyTorch 2.15 CPU using soundfile
    def _sf_load(uri, *args, **kwargs):
        data, sr = sf.read(uri, dtype="float32", always_2d=True)
        return torch.from_numpy(data.T.copy()), sr

    torchaudio.load = _sf_load
    device = "cuda" if torch.cuda.is_available() else "cpu"
    if device == "cpu":
        n_threads = max(4, (os.cpu_count() or 4))
        torch.set_num_threads(n_threads)
        print(f"Configured PyTorch CPU threads={n_threads}", flush=True)

    print(f"Loading F5-TTS Shashmitha voice on {device} (speed={F5_SPEED}, nfe={F5_NFE}, offline)...", flush=True)
    vocos_snap = os.path.join(
        os.path.expanduser("~"),
        ".cache", "huggingface", "hub", "models--charactr--vocos-mel-24khz", "snapshots",
    )
    vocos_dirs = [os.path.join(vocos_snap, d) for d in os.listdir(vocos_snap)] if os.path.isdir(vocos_snap) else []
    if vocos_dirs:
        vocoder = load_vocoder(vocoder_name="vocos", is_local=True, local_path=vocos_dirs[0], device=device)
    else:
        vocoder = load_vocoder(vocoder_name="vocos", is_local=False, device=device)
    ckpt_path = str(cached_path("hf://SWivid/F5-TTS/F5TTS_v1_Base/model_1250000.safetensors"))
    model_cfg = dict(dim=1024, depth=22, heads=16, ff_mult=2, text_dim=512, conv_layers=4)
    ema_model = load_model(DiT, model_cfg, ckpt_path, mel_spec_type="vocos", device=device)

    for sc in scenes:
        raw_out = os.path.join(AUDIO_DIR, sc["wav"] + ".raw.wav")
        final_out = os.path.join(AUDIO_DIR, sc["wav"])
        if os.path.exists(final_out):
            print(f"[SKIP] {sc['wav']} already exists", flush=True)
            continue
        print(f"[TTS] {sc['id']}: {sc['tts_text'][:72]}...", flush=True)
        seed_everything(42)
        ref_file, ref_text = preprocess_ref_audio_text(REF_VOICE, REF_TEXT)
        wav, sr, _ = infer_process(
            ref_file,
            ref_text,
            sc["tts_text"],
            ema_model,
            vocoder,
            mel_spec_type="vocos",
            nfe_step=F5_NFE,
            speed=F5_SPEED,
            device=device,
        )
        sf.write(raw_out, wav, sr)
        subprocess.run(
            [
                FFMPEG, "-y", "-i", raw_out,
                "-af", "highpass=f=75,loudnorm=I=-16:TP=-1.5:LRA=9",
                "-ar", str(SR), "-ac", "1",
                final_out,
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        if os.path.exists(raw_out):
            os.remove(raw_out)
        arr, sr = read_wav_mono(final_out)
        arr = trim_silence(arr, sr)
        write_wav_mono(final_out, arr, sr)
        print(f"  -> {sc['wav']} ({len(arr)/sr:.2f}s)", flush=True)


def align_with_whisper(whisper_model, wav_path: str, display_text: str, abs_start: float):
    # Decode to 16kHz float32 numpy directly (avoids PyAV metadata_errors mismatch in faster-whisper)
    arr_44, sr_44 = read_wav_mono(wav_path)
    if sr_44 != 16000:
        n_16 = max(1, int(round(len(arr_44) * 16000.0 / sr_44)))
        x_old = np.linspace(0.0, 1.0, len(arr_44), dtype=np.float32)
        x_new = np.linspace(0.0, 1.0, n_16, dtype=np.float32)
        arr_16 = np.interp(x_new, x_old, arr_44).astype(np.float32)
    else:
        arr_16 = arr_44.astype(np.float32)
    segs, _ = whisper_model.transcribe(arr_16, language="en", word_timestamps=True)
    w_tokens = []
    transcript = []
    for s in segs:
        transcript.append(s.text.strip())
        for w in (s.words or []):
            w_tokens.append((w.word.strip(), float(w.start), float(w.end)))
    print(f"  [WHISPER] {' '.join(transcript)}")

    disp_words = display_text.split()
    arr, sr = read_wav_mono(wav_path)
    dur = len(arr) / sr

    if not w_tokens:
        total_chars = max(1, sum(len(w) for w in disp_words))
        cur = 0.0
        out = []
        for w in disp_words:
            wd = dur * (len(w) / total_chars)
            out.append((w, abs_start + cur, abs_start + cur + wd))
            cur += wd
        return out

    # Proportional monotonic mapping over detected Whisper word span
    span_s = w_tokens[0][1]
    span_e = max(span_s + 0.1, w_tokens[-1][2])
    out = []
    n_d = len(disp_words)
    n_w = len(w_tokens)
    for i, w in enumerate(disp_words):
        wi0 = min(n_w - 1, int(i * n_w / n_d))
        wi1 = min(n_w - 1, max(wi0, int((i + 1) * n_w / n_d) - 1))
        ts = w_tokens[wi0][1]
        te = max(ts + 0.06, w_tokens[wi1][2])
        if i > 0 and ts < out[-1][2] - abs_start:
            ts = out[-1][2] - abs_start
            te = max(ts + 0.05, te)
        out.append((w, abs_start + min(span_e, ts), abs_start + min(dur, te)))
    return out


def defence_ambient_bed(n: int) -> tuple[np.ndarray, np.ndarray]:
    """
    Ultra-gentle warm low-frequency documentary bed (< 230 Hz ONLY):
    D2 (73.42 Hz) + A2 (110 Hz) + D3 (146.83 Hz) + faint C3 tension swell (130.81 Hz).
    Zero high-freq chimes, zero pings, zero white-noise whoosh/woof sweeps!
    """
    t = np.arange(n, dtype=np.float32) / SR
    lfo_l = 0.78 + 0.22 * np.sin(2 * np.pi * 0.08 * t)
    lfo_r = 0.78 + 0.22 * np.sin(2 * np.pi * 0.10 * t + 1.0)
    pad = (
        0.022 * np.sin(2 * np.pi * 73.42 * t)
        + 0.014 * np.sin(2 * np.pi * 110.0 * t + 0.35)
        + 0.008 * np.sin(2 * np.pi * 146.83 * t + 0.7)
        + 0.004 * np.sin(2 * np.pi * 98.0 * t + 0.2) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.04 * t))
    )
    fi = min(n, int(1.4 * SR))
    fo = min(n, int(2.2 * SR))
    env = np.ones(n, dtype=np.float32)
    env[:fi] = np.linspace(0.0, 1.0, fi, dtype=np.float32)
    env[-fo:] = np.linspace(1.0, 0.0, fo, dtype=np.float32)
    return pad * lfo_l * env, pad * lfo_r * env


def fmt_srt(sec: float) -> str:
    ms = int(round(sec * 1000))
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--use-pib-dec2025", action="store_true", help="Use PIB-verified 'December 2025' instead of 'November 2025'")
    args = ap.parse_args()

    scenes_cfg = get_scenes(args.use_pib_dec2025)
    synthesize_segments(scenes_cfg)

    from faster_whisper import WhisperModel
    print("Loading faster-whisper (base, int8 CPU)...")
    wm = WhisperModel("base", device="cpu", compute_type="int8")

    scenes_out = {
        "scene1": {
            "startSec": 0.0,
            "endSec": INTRO_SEC,
            "durationSec": INTRO_SEC,
            "startFrame": 0,
            "endFrame": int(round(INTRO_SEC * FPS)),
            "durationFrames": int(round(INTRO_SEC * FPS)),
        }
    }
    chunks_out = []
    cursor_sec = INTRO_SEC
    clips = []

    for sc in scenes_cfg:
        wav_path = os.path.join(AUDIO_DIR, sc["wav"])
        arr, sr = read_wav_mono(wav_path)
        assert sr == SR
        dur = len(arr) / SR
        st = cursor_sec
        en = st + sc["lead_in"] + dur + sc["tail_pad"]
        sf = int(round(st * FPS))
        ef = int(round(en * FPS))
        scenes_out[sc["id"]] = {
            "startSec": round(st, 3),
            "endSec": round(ef / FPS, 3),
            "durationSec": round((ef - sf) / FPS, 3),
            "startFrame": sf,
            "endFrame": ef,
            "durationFrames": ef - sf,
        }
        speak_start = st + sc["lead_in"]
        clips.append((sc["id"], arr, speak_start))
        aligned = align_with_whisper(wm, wav_path, sc["text"], speak_start)

        groups = chunk_words([x[0] for x in aligned])
        idx = 0
        for g in groups:
            sub = aligned[idx : idx + len(g)]
            idx += len(g)
            w_objs = []
            for word, ws, we in sub:
                w_objs.append({
                    "word": word,
                    "tag": tag_word(word),
                    "startSec": round(ws, 3),
                    "endSec": round(we, 3),
                    "startFrame": int(round(ws * FPS)),
                    "endFrame": int(round(we * FPS)),
                })
            chunks_out.append({
                "sceneId": sc["id"],
                "startSec": w_objs[0]["startSec"],
                "endSec": w_objs[-1]["endSec"],
                "startFrame": w_objs[0]["startFrame"],
                "endFrame": w_objs[-1]["endFrame"],
                "words": w_objs,
            })
        cursor_sec = ef / FPS

    # Enforce strict zero overlap across consecutive subtitle chunks
    for i in range(1, len(chunks_out)):
        if chunks_out[i]["startSec"] < chunks_out[i - 1]["endSec"]:
            mid = round(max(chunks_out[i - 1]["startSec"] + 0.05, chunks_out[i]["startSec"] - 0.02), 3)
            chunks_out[i - 1]["endSec"] = mid
            chunks_out[i - 1]["endFrame"] = int(round(mid * FPS))

    total_frames = list(scenes_out.values())[-1]["endFrame"]
    total_sec = round(total_frames / FPS, 3)

    manifest = {
        "topic": "DRDO Pinaka Long Range Guided Rocket (LRGR-120)",
        "provisional": False,
        "usePibDec2025": args.use_pib_dec2025,
        "fps": FPS,
        "totalSeconds": total_sec,
        "totalFrames": total_frames,
        "voiceSpeed": F5_SPEED,
        "scenes": scenes_out,
        "subtitleChunks": chunks_out,
    }
    with open(MANIFEST_PATH, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)

    # Export SRT
    srt_path = os.path.join(OUT_DIR, "subtitles.srt")
    with open(srt_path, "w", encoding="utf-8") as f:
        for i, c in enumerate(chunks_out, 1):
            f.write(f"{i}\n{fmt_srt(c['startSec'])} --> {fmt_srt(c['endSec'])}\n")
            f.write(" ".join(w["word"] for w in c["words"]) + "\n\n")

    # Build final clean audio mix
    n_total = int(np.ceil((total_frames / FPS) * SR))
    vo = np.zeros(n_total, dtype=np.float32)
    vo_env = np.zeros(n_total, dtype=np.float32)
    for sid, arr, s_sec in clips:
        si = int(round(s_sec * SR))
        ei = min(n_total, si + len(arr))
        vo[si:ei] = arr[: ei - si]
        vo_env[si:ei] = 1.0

    k = np.ones(int(0.30 * SR), dtype=np.float32) / int(0.30 * SR)
    smooth = np.convolve(vo_env, k, mode="same")
    pad_gain = 1.0 - 0.65 * np.clip(smooth, 0.0, 1.0)
    pad_l, pad_r = defence_ambient_bed(n_total)

    mix_l = np.clip(vo * 0.96 + pad_l * pad_gain, -0.98, 0.98)
    mix_r = np.clip(vo * 0.96 + pad_r * pad_gain, -0.98, 0.98)

    tmp_raw = os.path.join(OUT_DIR, "final_mix_raw.wav")
    final_wav = os.path.join(OUT_DIR, "final_mix.wav")
    write_wav_stereo(tmp_raw, mix_l, mix_r, SR)
    subprocess.run(
        [
            FFMPEG, "-y", "-i", tmp_raw,
            "-af", "highpass=f=60,alimiter=limit=0.95",
            "-ar", str(SR), "-ac", "2",
            final_wav,
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    os.remove(tmp_raw)
    print(f"\nDONE! Total: {total_sec:.2f}s ({total_frames} frames) | Mix: {final_wav}")


if __name__ == "__main__":
    main()
