import json
import os
import re
import subprocess
import wave
import numpy as np
import imageio_ffmpeg

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(ROOT, "public", "assets", "audio", "plfs")
OUTPUT_DIR = os.path.join(ROOT, "output", "plfs-nov-2026")
DATA_DIR = os.path.join(ROOT, "src", "data")
os.makedirs(AUDIO_DIR, exist_ok=True)
os.makedirs(OUTPUT_DIR, exist_ok=True)
os.makedirs(DATA_DIR, exist_ok=True)

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
os.environ["PATH"] = os.path.dirname(FFMPEG) + os.pathsep + os.environ.get("PATH", "")
os.environ.setdefault("HF_HOME", r"E:\.hf_cache")

VOICE_DIR = os.path.join(ROOT, "voices", "shashmitha")
CFG_PATH = os.path.join(VOICE_DIR, "voice_config.json")
with open(CFG_PATH, "r", encoding="utf-8") as f:
    VOICE_CFG = json.load(f)

REF_10S = os.path.join(VOICE_DIR, VOICE_CFG["ref_file"])
REF_RAW = os.path.join(VOICE_DIR, VOICE_CFG["raw_file"])
REF_VOICE = REF_10S if os.path.exists(REF_10S) else REF_RAW
REF_TEXT = VOICE_CFG["ref_text"]

# Reduced speed for clear, natural, easily understandable narration
F5_SPEED = 0.90
F5_NFE = 12
_F5_MODEL = None

FPS = 30
SR = 44100

# Scene 1 is pure cinematic CareersCloud intro (3.2s, no voiceover needed)
INTRO_SEC = 3.2

SCENES = [
    {
        "id": "scene2",
        "wav_file": "seg_02_headline.wav",
        "lead_in": 0.35,
        "tail_pad": 0.65,
        "text": "India's unemployment rate has fallen to a 12-month low of 4.7% in November 2026.",
        "tts_text": "India's unemployment rate has fallen to a 12-month low of 4.7 percent in November 2026.",
    },
    {
        "id": "scene3",
        "wav_file": "seg_03_highlights.wav",
        "lead_in": 0.35,
        "tail_pad": 0.65,
        "text": "The NSO's November bulletin covers people aged 15 and above, using the Current Weekly Status methodology, with a sample of over 3.7 lakh individuals.",
        "tts_text": "The N-S-O's November bulletin covers people aged 15 and above, using the Current Weekly Status methodology, with a sample of over 3.7 lakh individuals.",
    },
    {
        "id": "scene4",
        "wav_file": "seg_04_unemployment.wav",
        "lead_in": 0.35,
        "tail_pad": 0.65,
        "text": "The rate declined from 4.9% in October to 4.7% in November. Male unemployment stood at 4.6%, female unemployment at 4.7%, rural unemployment at 3.9%, and urban unemployment at 6.3%.",
        "tts_text": "The rate declined from 4.9 percent in October to 4.7 percent in November. Male unemployment stood at 4.6 percent, female unemployment at 4.7 percent, rural unemployment at 3.9 percent, and urban unemployment at 6.3 percent.",
    },
    {
        "id": "scene5",
        "wav_file": "seg_05_lfpr.wav",
        "lead_in": 0.35,
        "tail_pad": 0.65,
        "text": "Labour force participation reached 56.3%, increasing by 0.6 percentage points monthly. Female participation reached a 12-month high of 36.1%.",
        "tts_text": "Labour force participation reached 56.3 percent, increasing by 0.6 percentage points monthly. Female participation reached a 12-month high of 36.1 percent.",
    },
    {
        "id": "scene6",
        "wav_file": "seg_06_wpr.wav",
        "lead_in": 0.35,
        "tail_pad": 0.65,
        "text": "The Worker Population Ratio increased from 53% to 53.7%, with female WPR reaching a 12-month high of 34.4%.",
        "tts_text": "The Worker Population Ratio increased from 53 percent to 53.7 percent, with female W-P-R reaching a 12-month high of 34.4 percent.",
    },
    {
        "id": "scene7",
        "wav_file": "seg_07_terms_mospi.wav",
        "lead_in": 0.35,
        "tail_pad": 0.65,
        "text": "UR measures unemployment in the labour force, LFPR measures labour force participation, and WPR measures employment in the population. MoSPI's Minister of State is Rao Inderjit Singh.",
        "tts_text": "U-R measures unemployment in the labour force, L-F-P-R measures labour force participation, and W-P-R measures employment in the population. Mospi's Minister of State is Rao Inderjit Singh.",
    },
    {
        "id": "scene8",
        "wav_file": "seg_08_closing.wav",
        "lead_in": 0.35,
        "tail_pad": 1.65,
        "text": "Follow CareersCloud for more current affairs.",
        "tts_text": "Follow CareersCloud for more current affairs.",
    },
]

PRIMARY_GOLD_PHRASES = [
    "november 2026",
    "12-month low",
    "12-month high",
    "nso's",
    "nso",
    "mospi's",
    "mospi",
    "current weekly status",
    "rao inderjit singh",
    "worker population ratio",
    "labour force participation",
    "ur",
    "lfpr",
    "wpr",
    "careerscloud",
]

SECONDARY_CYAN_PHRASES = [
    "4.7%",
    "4.9%",
    "4.6%",
    "3.9%",
    "6.3%",
    "56.3%",
    "0.6 percentage points",
    "36.1%",
    "53%",
    "53.7%",
    "34.4%",
    "3.7 lakh",
    "15",
    "october",
    "november",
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
        from f5_tts.api import F5TTS

        def _sf_load(uri, *args, **kwargs):
            data, sr = sf.read(uri, dtype="float32", always_2d=True)
            # soundfile returns (frames, channels); torchaudio expects (channels, frames)
            return torch.from_numpy(data.T.copy()), sr

        torchaudio.load = _sf_load

        device = "cuda" if torch.cuda.is_available() else "cpu"
        print(f"Loading F5-TTS Shashmitha voice model on {device} (speed={F5_SPEED}, nfe={F5_NFE})...", flush=True)
        _F5_MODEL = F5TTS(model="F5TTS_v1_Base", device=device)
    return _F5_MODEL


def synth_f5_tts(text: str, out_wav: str) -> float:
    import soundfile as sf

    model = get_f5_model()
    raw_tmp = out_wav.replace(".wav", "_raw.wav")
    wav, sr, _ = model.infer(
        ref_file=REF_VOICE,
        ref_text=REF_TEXT,
        gen_text=text,
        nfe_step=F5_NFE,
        speed=F5_SPEED,
        seed=42,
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


def build_news_bgm(total_sec: float, out_wav: str):
    """Subtle, warm broadcast newsroom underscore bed."""
    n = int(total_sec * SR)
    t = np.linspace(0, total_sec, n, endpoint=False)

    # Subtle pulsing broadcast bed (C minor / Eb major news pad)
    pad = (
        0.16 * np.sin(2 * np.pi * 130.81 * t)
        + 0.12 * np.sin(2 * np.pi * 196.00 * t)
        + 0.09 * np.sin(2 * np.pi * 233.08 * t)
        + 0.06 * np.sin(2 * np.pi * 311.13 * t)
    )
    pulse = 0.72 + 0.28 * np.sin(2 * np.pi * 1.25 * t)
    tick = np.zeros_like(t)
    beat_samples = int(0.5 * SR)
    for i in range(0, n, beat_samples):
        end = min(n, i + int(0.03 * SR))
        env = np.exp(-np.linspace(0, 8, end - i))
        tick[i:end] += 0.05 * np.sin(2 * np.pi * 880 * t[: end - i]) * env

    bed = (pad * pulse + tick) * 0.28
    fade_in = np.minimum(1.0, t / 1.2)
    fade_out = np.minimum(1.0, np.maximum(0.0, (total_sec - t) / 1.8))
    bed = bed * fade_in * fade_out
    save_wav(out_wav, bed)


def classify_words(text: str):
    words = text.split()
    tags = ["normal"] * len(words)
    lowered = [re.sub(r"[^a-z0-9%.']", "", w.lower()) for w in words]

    def apply_phrases(phrases, tag_name):
        for phrase in phrases:
            p_tokens = phrase.split()
            plen = len(p_tokens)
            for i in range(len(lowered) - plen + 1):
                if lowered[i : i + plen] == p_tokens:
                    for j in range(i, i + plen):
                        if tags[j] == "normal":
                            tags[j] = tag_name

    apply_phrases(PRIMARY_GOLD_PHRASES, "gold")
    apply_phrases(SECONDARY_CYAN_PHRASES, "cyan")

    for i, tok in enumerate(lowered):
        if tags[i] == "normal" and re.match(r"^\d+(\.\d+)?%?$", tok):
            tags[i] = "cyan"

    return list(zip(words, tags))


def chunk_words(tagged_words, max_words=9):
    chunks = []
    cur = []
    for w, tag in tagged_words:
        cur.append((w, tag))
        if len(cur) >= max_words or w.endswith((".", "!", "?", ";")):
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

    # Assemble voiceover track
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
    build_news_bgm(total_sec, bgm_wav)

    final_mix = os.path.join(OUTPUT_DIR, "final_mix.wav")
    subprocess.run(
        [
            FFMPEG, "-y",
            "-i", voice_wav,
            "-i", bgm_wav,
            "-filter_complex",
            "[1:a]volume=0.35[bgm];[0:a][bgm]amix=inputs=2:duration=first:dropout_transition=2,alimiter=limit=0.95[out]",
            "-map", "[out]",
            "-ar", str(SR), "-ac", "1",
            final_mix,
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    # Build progressive word-by-word subtitle chunks
    subtitle_chunks = []
    srt_lines = []
    srt_idx = 1

    for rec in seg_records:
        sc = rec["scene"]
        tagged = classify_words(sc["text"])
        chunks = chunk_words(tagged, max_words=9)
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

    manifest_path = os.path.join(DATA_DIR, "plfsAudioManifest.json")
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)

    srt_path = os.path.join(OUTPUT_DIR, "subtitles.srt")
    with open(srt_path, "w", encoding="utf-8") as f:
        f.write("\n".join(srt_lines))

    print(f"Wrote {manifest_path}, {srt_path}, and {final_mix}", flush=True)


if __name__ == "__main__":
    main()
