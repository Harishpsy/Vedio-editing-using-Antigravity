import json
import os
import re
import subprocess
import wave
import numpy as np
import imageio_ffmpeg

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(ROOT, "public", "assets", "audio", "coir")
OUTPUT_DIR = os.path.join(ROOT, "output", "coir-vikas-yojana-2026")
DATA_DIR = os.path.join(ROOT, "src", "data")
os.makedirs(AUDIO_DIR, exist_ok=True)
os.makedirs(OUTPUT_DIR, exist_ok=True)
os.makedirs(DATA_DIR, exist_ok=True)

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
os.environ["PATH"] = os.path.dirname(FFMPEG) + os.pathsep + os.environ.get("PATH", "")

VOICE_DIR = os.path.join(ROOT, "voices", "shashmitha")
CFG_PATH = os.path.join(VOICE_DIR, "voice_config.json")
with open(CFG_PATH, "r", encoding="utf-8") as f:
    VOICE_CFG = json.load(f)

REF_10S = os.path.join(VOICE_DIR, VOICE_CFG["ref_file"])
REF_RAW = os.path.join(VOICE_DIR, VOICE_CFG["raw_file"])
REF_VOICE = REF_10S if os.path.exists(REF_10S) else REF_RAW
REF_TEXT = VOICE_CFG["ref_text"]

F5_SPEED = 0.96
F5_NFE = 12
_F5_MODEL = None

FPS = 30
SR = 44100
INTRO_SEC = 3.0

SCENES = [
    {
        "id": "scene2",
        "wav_file": "seg_02_announcement.wav",
        "lead_in": 0.30,
        "tail_pad": 0.55,
        "text": "The Government of India has approved the continuation of the Coir Vikas Yojana with a budget of Rs. 459.03 crore until financial year 2031, supporting the sustainable development of India's coir industry.",
        "tts_text": "The Government of India has approved the continuation of the Coir Vikas Yojana with a budget of 459.03 crore rupees until financial year 2031, supporting the sustainable development of India's coir industry.",
    },
    {
        "id": "scene3",
        "wav_file": "seg_03_highlights.wav",
        "lead_in": 0.30,
        "tail_pad": 0.55,
        "text": "Approved in December 2026, the scheme covers the FY27 to FY31 period under the 16th Finance Commission cycle. It is a Central Sector Scheme implemented by the Coir Board under the Ministry of MSME, with revised guidelines issued on 1st December 2026.",
        "tts_text": "Approved in December 2026, the scheme covers the F-Y-27 to F-Y-31 period under the 16th Finance Commission cycle. It is a Central Sector Scheme implemented by the Coir Board under the Ministry of M-S-M-E, with revised guidelines issued on 1st December 2026.",
    },
    {
        "id": "scene4",
        "wav_file": "seg_04_components.wav",
        "lead_in": 0.30,
        "tail_pad": 0.55,
        "text": "The scheme has six major components: science and technology, skill development, market promotion, digitalisation and research, infrastructure support, and welfare measures for coir workers.",
        "tts_text": "The scheme has six major components: science and technology, skill development, market promotion, digitalisation and research, infrastructure support, and welfare measures for coir workers.",
    },
    {
        "id": "scene5",
        "wav_file": "seg_05_achievements.wav",
        "lead_in": 0.30,
        "tail_pad": 0.55,
        "text": "The scheme has trained over 18,000 artisans. Coir exports increased from Rs. 3,778.98 crore in FY21 to Rs. 6,614.40 crore in FY26. More than 2,270 exporters registered, while 292 exporters received exhibition support. Over 80 new machines and technologies were introduced, alongside Rs. 33.89 crore in financial assistance and 330 domestic exhibitions.",
        "tts_text": "The scheme has trained over 18,000 artisans. Coir exports increased from 3,778.98 crore rupees in F-Y-21 to 6,614.40 crore rupees in F-Y-26. More than 2,270 exporters registered, while 292 exporters received exhibition support. Over 80 new machines and technologies were introduced, alongside 33.89 crore rupees in financial assistance and 330 domestic exhibitions.",
    },
    {
        "id": "scene6",
        "wav_file": "seg_06_industry.wav",
        "lead_in": 0.30,
        "tail_pad": 0.55,
        "text": "Coir is a natural fibre extracted from coconut husk. India is the world's largest producer and exporter of coir, accounting for nearly two-thirds of global production, with an industry turnover of approximately Rs. 16,000 crore.",
        "tts_text": "Coir is a natural fibre extracted from coconut husk. India is the world's largest producer and exporter of coir, accounting for nearly two-thirds of global production, with an industry turnover of approximately 16,000 crore rupees.",
    },
    {
        "id": "scene7",
        "wav_file": "seg_07_coir_board.wav",
        "lead_in": 0.30,
        "tail_pad": 0.55,
        "text": "The Coir Board is a statutory body established under the Coir Industry Act of 1953. It is headquartered in Kochi, Kerala, and is chaired by Keshvendra Kumar.",
        "tts_text": "The Coir Board is a statutory body established under the Coir Industry Act of 1953. It is headquartered in Kochi, Kerala, and is chaired by Keshvendra Kumar.",
    },
    {
        "id": "scene8",
        "wav_file": "seg_08_outro.wav",
        "lead_in": 0.30,
        "tail_pad": 1.65,
        "text": "Follow CareersCloud for more current affairs.",
        "tts_text": "Follow CareersCloud for more current affairs.",
    },
]

PRIMARY_GOLD_PHRASES = [
    "coir vikas yojana",
    "coir board",
    "ministry of msme",
    "central sector scheme",
    "16th finance commission",
    "december 2026",
    "1st december 2026",
    "six major components",
    "coir industry act",
    "keshvendra kumar",
    "kochi",
    "kerala",
    "careerscloud",
]

SECONDARY_CYAN_PHRASES = [
    "rs. 459.03 crore",
    "459.03 crore",
    "fy27",
    "fy31",
    "2031",
    "18,000",
    "rs. 3,778.98 crore",
    "3,778.98 crore",
    "rs. 6,614.40 crore",
    "6,614.40 crore",
    "fy21",
    "fy26",
    "2,270",
    "292",
    "80",
    "rs. 33.89 crore",
    "33.89 crore",
    "330",
    "two-thirds",
    "rs. 16,000 crore",
    "16,000 crore",
    "1953",
]


def save_wav(path: str, samples: np.ndarray):
    pcm = np.int16(np.clip(samples, -1.0, 1.0) * 32767)
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def get_audio_duration(path: str) -> float:
    with wave.open(path, "rb") as w:
        return w.getnframes() / float(w.getframerate())


def trim_silence(samples: np.ndarray, sr: int, threshold: float = 0.008) -> np.ndarray:
    abs_s = np.abs(samples)
    window = int(sr * 0.02)
    if len(abs_s) < window:
        return samples
    env = np.convolve(abs_s, np.ones(window) / window, mode="same")
    idx = np.where(env > threshold)[0]
    if len(idx) == 0:
        return samples
    start = max(0, idx[0] - int(sr * 0.04))
    end = min(len(samples), idx[-1] + int(sr * 0.08))
    return samples[start:end]


def get_f5_model():
    global _F5_MODEL
    if _F5_MODEL is None:
        import torch
        import torchaudio
        import soundfile as sf
        from cached_path import cached_path
        from f5_tts.model import DiT
        from f5_tts.infer.utils_infer import load_vocoder, load_model, load_checkpoint

        def _sf_load(uri, *args, **kwargs):
            data, sr = sf.read(uri, dtype="float32", always_2d=True)
            return torch.from_numpy(data.T.copy()), sr

        torchaudio.load = _sf_load
        device = "cuda" if torch.cuda.is_available() else "cpu"
        print(f"Loading F5-TTS Shashmitha voice on {device} (speed={F5_SPEED}, nfe={F5_NFE})...", flush=True)
        vocoder = load_vocoder(vocoder_name="vocos", is_local=False, device=device)
        ckpt_file = str(cached_path("hf://SWivid/F5-TTS/F5TTS_Base/model_1200000.safetensors"))
        vocab_file = str(cached_path("hf://SWivid/F5-TTS/F5TTS_Base/vocab.txt"))
        model_cfg = dict(dim=1024, depth=22, heads=16, ff_mult=2, text_dim=512, conv_layers=4)
        ema_model = load_model(DiT, model_cfg, mel_spec_type="vocos", vocab_file=vocab_file, device=device)
        ema_model = load_checkpoint(ema_model, ckpt_file, device=device, use_ema=True)
        _F5_MODEL = (ema_model, vocoder, device)
    return _F5_MODEL


def synth_f5_tts(text: str, out_wav: str) -> float:
    import soundfile as sf
    from f5_tts.infer.utils_infer import preprocess_ref_audio_text, infer_process
    from f5_tts.model.utils import seed_everything

    ema_model, vocoder, device = get_f5_model()
    seed_everything(42)
    ref_file, ref_text = preprocess_ref_audio_text(REF_VOICE, REF_TEXT, device=device)
    raw_tmp = out_wav.replace(".wav", "_raw.wav")
    wav, sr, _ = infer_process(
        ref_file,
        ref_text,
        text,
        ema_model,
        vocoder,
        mel_spec_type="vocos",
        nfe_step=F5_NFE,
        speed=F5_SPEED,
        device=device,
    )
    sf.write(raw_tmp, wav, sr)

    subprocess.run(
        [
            FFMPEG, "-y", "-i", raw_tmp,
            "-af", "highpass=f=75,acompressor=threshold=-20dB:ratio=2.5:attack=10:release=120,loudnorm=I=-16:TP=-1.5:LRA=8",
            "-ar", str(SR), "-ac", "1", out_wav,
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    if os.path.exists(raw_tmp):
        os.remove(raw_tmp)

    with wave.open(out_wav, "rb") as w:
        raw = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32767.0
    trimmed = trim_silence(raw, SR)
    save_wav(out_wav, trimmed)
    return len(trimmed) / float(SR)


def build_indian_doc_bgm(total_sec: float, out_wav: str):
    """Warm Indian documentary-style instrumental underscore (D-drone + pentatonic sitar-like plucks + soft pulse)."""
    n = int(total_sec * SR)
    t = np.linspace(0, total_sec, n, endpoint=False)

    # Warm tanpura-inspired D2/A2/D3 harmonic drone
    drone = (
        0.18 * np.sin(2 * np.pi * 73.42 * t)
        + 0.13 * np.sin(2 * np.pi * 110.00 * t)
        + 0.10 * np.sin(2 * np.pi * 146.83 * t)
        + 0.05 * np.sin(2 * np.pi * 220.00 * t)
    )
    drone *= 0.78 + 0.22 * np.sin(2 * np.pi * 0.35 * t)

    # Gentle Indian pentatonic plucked motif (D4, E4, F#4, A4, B4, D5)
    notes = [293.66, 329.63, 369.99, 440.00, 493.88, 587.33, 440.00, 369.99]
    plucks = np.zeros_like(t)
    step_sec = 0.75
    step_samples = int(step_sec * SR)
    for idx_n, start in enumerate(range(0, n, step_samples)):
        freq = notes[idx_n % len(notes)]
        dur = min(n - start, int(0.65 * SR))
        lt = np.linspace(0, dur / SR, dur, endpoint=False)
        env = np.exp(-lt * 5.2) * (1.0 - np.exp(-lt * 120.0))
        sig = (0.65 * np.sin(2 * np.pi * freq * lt) + 0.25 * np.sin(2 * np.pi * freq * 2 * lt)) * env
        plucks[start : start + dur] += 0.11 * sig

    bed = (drone + plucks) * 0.30
    fade_in = np.minimum(1.0, t / 1.0)
    fade_out = np.minimum(1.0, np.maximum(0.0, (total_sec - t) / 1.8))
    bed = bed * fade_in * fade_out
    save_wav(out_wav, bed)


def classify_words(text: str):
    words = text.split()
    tags = ["normal"] * len(words)
    lowered = [re.sub(r"[^a-z0-9%.]", "", w.lower()) for w in words]

    def apply_phrases(phrases, tag_name):
        for phrase in phrases:
            p_tokens = [re.sub(r"[^a-z0-9%.]", "", p.lower()) for p in phrase.split()]
            plen = len(p_tokens)
            for i in range(len(lowered) - plen + 1):
                if lowered[i : i + plen] == p_tokens:
                    for j in range(i, i + plen):
                        if tags[j] == "normal":
                            tags[j] = tag_name

    apply_phrases(SECONDARY_CYAN_PHRASES, "cyan")
    apply_phrases(PRIMARY_GOLD_PHRASES, "gold")

    for i, tok in enumerate(lowered):
        if tags[i] == "normal" and re.match(r"^\d+([.,]\d+)?%?$", tok):
            tags[i] = "cyan"

    return list(zip(words, tags))


def chunk_words(tagged_words, max_words=8):
    chunks = []
    cur = []
    for w, tag in tagged_words:
        cur.append((w, tag))
        if len(cur) >= max_words or w.endswith((".", "!", "?", ";", ":")):
            chunks.append(cur)
            cur = []
    if cur:
        chunks.append(cur)
    return chunks


def format_srt_time(sec: float) -> str:
    ms = int(round(sec * 1000))
    h = ms // 3600000
    ms %= 3600000
    m = ms // 60000
    ms %= 60000
    s = ms // 1000
    ms %= 1000
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def main():
    scene_windows = {
        "scene1": {
            "startSec": 0.0,
            "endSec": round(INTRO_SEC, 3),
            "durationSec": round(INTRO_SEC, 3),
            "startFrame": 0,
            "endFrame": int(round(INTRO_SEC * FPS)),
            "durationFrames": int(round(INTRO_SEC * FPS)),
        }
    }

    cursor_sec = INTRO_SEC
    seg_records = []

    for sc in SCENES:
        wav_path = os.path.join(AUDIO_DIR, sc["wav_file"])
        if os.path.exists(wav_path) and os.path.getsize(wav_path) > 10000:
            dur = get_audio_duration(wav_path)
            print(f"[{sc['id']}] reusing cached {sc['wav_file']} ({dur:.2f}s)", flush=True)
        else:
            dur = synth_f5_tts(sc["tts_text"], wav_path)

        start_sec = cursor_sec
        speech_start = start_sec + sc["lead_in"]
        speech_end = speech_start + dur
        end_sec = speech_end + sc["tail_pad"]

        start_frame = int(round(start_sec * FPS))
        end_frame = int(round(end_sec * FPS))

        scene_windows[sc["id"]] = {
            "startSec": round(start_sec, 3),
            "endSec": round(end_sec, 3),
            "durationSec": round(end_sec - start_sec, 3),
            "startFrame": start_frame,
            "endFrame": end_frame,
            "durationFrames": end_frame - start_frame,
        }
        seg_records.append({
            "scene": sc,
            "wav_path": wav_path,
            "speech_start": speech_start,
            "speech_end": speech_end,
            "dur": dur,
        })
        print(f"[{sc['id']}] speech={dur:.2f}s | window={start_sec:.2f}s -> {end_sec:.2f}s ({end_frame - start_frame}f)", flush=True)
        cursor_sec = end_sec

    total_sec = cursor_sec
    total_frames = int(round(total_sec * FPS))
    print(f"Total dynamic duration: {total_sec:.2f}s ({total_frames} frames @ {FPS} FPS)", flush=True)

    voice_mix = np.zeros(int(np.ceil(total_sec * SR)), dtype=np.float32)
    for rec in seg_records:
        with wave.open(rec["wav_path"], "rb") as w:
            samples = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32767.0
        idx = int(round(rec["speech_start"] * SR))
        end_idx = min(len(voice_mix), idx + len(samples))
        voice_mix[idx:end_idx] += samples[: end_idx - idx]

    voice_wav = os.path.join(OUTPUT_DIR, "voiceover_only.wav")
    save_wav(voice_wav, voice_mix)

    bgm_wav = os.path.join(OUTPUT_DIR, "bgm_bed.wav")
    build_indian_doc_bgm(total_sec, bgm_wav)

    final_mix = os.path.join(OUTPUT_DIR, "final_mix.wav")
    subprocess.run(
        [
            FFMPEG, "-y",
            "-i", voice_wav,
            "-i", bgm_wav,
            "-filter_complex",
            "[1:a]volume=0.32[bgm];[0:a][bgm]amix=inputs=2:duration=first:dropout_transition=2,alimiter=limit=0.95[out]",
            "-map", "[out]",
            "-ar", str(SR), "-ac", "1",
            final_mix,
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    subtitle_chunks = []
    srt_lines = []
    srt_idx = 1

    for rec in seg_records:
        sc = rec["scene"]
        tagged = classify_words(sc["text"])
        chunks = chunk_words(tagged, max_words=8)
        total_chars = sum(max(2, len(w)) for w, _ in tagged)
        t_cur = rec["speech_start"]
        span = rec["dur"]

        for ch in chunks:
            ch_words = []
            ch_start = t_cur
            for w, tag in ch:
                w_dur = span * (max(2, len(w)) / float(total_chars))
                w_start = t_cur
                w_end = t_cur + w_dur
                ch_words.append({
                    "word": w,
                    "tag": tag,
                    "startSec": round(w_start, 3),
                    "endSec": round(w_end, 3),
                    "startFrame": int(round(w_start * FPS)),
                    "endFrame": int(round(w_end * FPS)),
                })
                t_cur = w_end

            ch_end = t_cur
            subtitle_chunks.append({
                "sceneId": sc["id"],
                "startSec": round(ch_start, 3),
                "endSec": round(ch_end, 3),
                "startFrame": int(round(ch_start * FPS)),
                "endFrame": int(round(ch_end * FPS)),
                "words": ch_words,
            })

            srt_lines.append(f"{srt_idx}")
            srt_lines.append(f"{format_srt_time(ch_start)} --> {format_srt_time(ch_end)}")
            srt_lines.append(" ".join(w for w, _ in ch))
            srt_lines.append("")
            srt_idx += 1

    manifest = {
        "fps": FPS,
        "totalSeconds": round(total_sec, 3),
        "totalFrames": total_frames,
        "voiceSpeed": F5_SPEED,
        "scenes": scene_windows,
        "subtitleChunks": subtitle_chunks,
    }

    manifest_path = os.path.join(DATA_DIR, "coirAudioManifest.json")
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)

    srt_path = os.path.join(OUTPUT_DIR, "subtitles.srt")
    with open(srt_path, "w", encoding="utf-8") as f:
        f.write("\n".join(srt_lines))

    print(f"Wrote {manifest_path}, {srt_path}, and {final_mix}", flush=True)


if __name__ == "__main__":
    main()
