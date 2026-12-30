import json
import os
import re
import subprocess
import wave
import numpy as np
import imageio_ffmpeg

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(ROOT, "public", "assets", "audio", "saf")
OUTPUT_DIR = os.path.join(ROOT, "output", "air-india-saf-2026")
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

# Use shashmitha_raw.wav directly as requested (fallback to ref_10s if needed)
REF_RAW = os.path.join(VOICE_DIR, VOICE_CFG["raw_file"])
REF_10S = os.path.join(VOICE_DIR, VOICE_CFG["ref_file"])
REF_VOICE = REF_10S if os.path.exists(REF_10S) else REF_RAW
REF_TEXT = VOICE_CFG["ref_text"]

# Normal, natural speaking speed (no artificial acceleration)
F5_SPEED = 0.98
F5_NFE = 12
_F5_MODEL = None

FPS = 30
SR = 44100

# Scene 01: Branded Intro (2.0s exact per storyboard)
INTRO_SEC = 2.0

SCENES = [
    {
        "id": "scene2",
        "wav_file": "seg_02_announcement.wav",
        "lead_in": 0.25,
        "tail_pad": 0.35,
        "text": "Air India and IndianOil operated India's first international commercial flight using a 1% indigenous Sustainable Aviation Fuel blend.",
        "tts_text": "Air India and IndianOil operated India's first international commercial flight using a one percent indigenous Sustainable Aviation Fuel blend.",
    },
    {
        "id": "scene3",
        "wav_file": "seg_03_production.wav",
        "lead_in": 0.25,
        "tail_pad": 0.35,
        "text": "Produced at IndianOil's Panipat Refinery using used cooking oil, SAF is a renewable aviation fuel that can reduce lifecycle greenhouse gas emissions by up to 80%.",
        "tts_text": "Produced at IndianOil's Panipat Refinery using used cooking oil, S-A-F is a renewable aviation fuel that can reduce lifecycle greenhouse gas emissions by up to 80 percent.",
    },
    {
        "id": "scene4",
        "wav_file": "seg_04_milestones.wav",
        "lead_in": 0.25,
        "tail_pad": 0.35,
        "text": "India's SAF journey progressed from a demonstration flight in 2018 to AirAsia India's commercial flight in 2023 and an Air India–IndianOil agreement in 2025.",
        "tts_text": "India's S-A-F journey progressed from a demonstration flight in 2018 to AirAsia India's commercial flight in 2023 and an Air India and IndianOil agreement in 2025.",
    },
    {
        "id": "scene5",
        "wav_file": "seg_05_potential.wav",
        "lead_in": 0.25,
        "tail_pad": 0.35,
        "text": "India's production potential includes 84.76 crore litres of annual SAF and over 750 million tonnes of available biomass.",
        "tts_text": "India's production potential includes 84.76 crore litres of annual S-A-F and over 750 million tonnes of available biomass.",
    },
    {
        "id": "scene6",
        "wav_file": "seg_06_targets.wav",
        "lead_in": 0.25,
        "tail_pad": 0.35,
        "text": "India's indicative SAF blending targets are 1% in 2027, 2% in 2028 and 5% by 2030, alongside international aviation sustainability requirements.",
        "tts_text": "India's indicative S-A-F blending targets are one percent in 2027, two percent in 2028 and five percent by 2030, alongside international aviation sustainability requirements.",
    },
    {
        "id": "scene7",
        "wav_file": "seg_07_indianoil.wav",
        "lead_in": 0.25,
        "tail_pad": 0.35,
        "text": "IndianOil is a Maharatna public sector enterprise headquartered in New Delhi, established on 1 September 1964.",
        "tts_text": "IndianOil is a Maharatna public sector enterprise headquartered in New Delhi, established on first September 1964.",
    },
    {
        "id": "scene8",
        "wav_file": "seg_08_outro.wav",
        "lead_in": 0.20,
        "tail_pad": 1.10,
        "text": "Follow CareersCloud for more current affairs.",
        "tts_text": "Follow CareersCloud for more current affairs.",
    },
]

PRIMARY_GOLD_PHRASES = [
    "air india",
    "indianoil",
    "indianoil's",
    "airasia india's",
    "air india–indianoil",
    "first international commercial flight",
    "indigenous sustainable aviation fuel",
    "sustainable aviation fuel",
    "used cooking oil",
    "panipat refinery",
    "corsia",
    "maharatna",
    "new delhi",
    "1 september 1964",
    "careerscloud",
    "saf",
    "biomass",
    "demonstration flight",
    "commercial flight",
]

SECONDARY_CYAN_PHRASES = [
    "1%",
    "2%",
    "5%",
    "80%",
    "up to 80%",
    "2018",
    "2023",
    "2025",
    "2027",
    "2028",
    "2030",
    "2050",
    "84.76 crore litres",
    "750 million tonnes",
    "750+",
    "1964",
    "ai2015",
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
    start = max(0, idx[0] - int(sr * 0.03))
    end = min(len(samples), idx[-1] + int(sr * 0.06))
    return samples[start:end]


def get_f5_model():
    global _F5_MODEL
    if _F5_MODEL is None:
        import torch
        import torchaudio
        import soundfile as sf
        from f5_tts.model import DiT
        from f5_tts.infer.utils_infer import load_vocoder, load_model, load_checkpoint

        def _sf_load(uri, *args, **kwargs):
            data, sr = sf.read(uri, dtype="float32", always_2d=True)
            return torch.from_numpy(data.T.copy()), sr

        torchaudio.load = _sf_load

        device = "cuda" if torch.cuda.is_available() else "cpu"
        local_ckpt = r"D:\.hf_cache\F5TTS_Base\model_1200000.safetensors"
        local_vocab = r"D:\.hf_cache\F5TTS_Base\vocab.txt"
        print(f"Loading F5-TTS Shashmitha directly on {device} from {local_ckpt} (speed={F5_SPEED}, nfe={F5_NFE})...", flush=True)
        vocoder = load_vocoder(vocoder_name="vocos", is_local=False, local_path=None, device=device)
        model_cfg = dict(dim=1024, depth=22, heads=16, ff_mult=2, text_dim=512, conv_layers=4)
        model = load_model(DiT, model_cfg, mel_spec_type="vocos", vocab_file=local_vocab, ode_method="euler", use_ema=True, device=device)
        model = load_checkpoint(model, local_ckpt, device=device, use_ema=True)
        _F5_MODEL = (model, vocoder, device)
    return _F5_MODEL


def synth_f5_tts(text: str, out_wav: str) -> float:
    import soundfile as sf
    import torch
    from f5_tts.infer.utils_infer import infer_process

    model, vocoder, device = get_f5_model()
    torch.manual_seed(42)
    raw_tmp = out_wav.replace(".wav", "_raw.wav")
    wav, sr, _ = infer_process(
        REF_VOICE,
        REF_TEXT,
        text,
        model,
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
            "-af", "highpass=f=75,acompressor=threshold=-20dB:ratio=2.4:attack=10:release=110,loudnorm=I=-16:TP=-1.5:LRA=8",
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


def build_aviation_bgm(total_sec: float, out_wav: str):
    """Premium cinematic aviation & technology documentary underscore."""
    n = int(total_sec * SR)
    t = np.linspace(0, total_sec, n, endpoint=False)

    # Chord progression: Dm -> Bb -> F -> C (soaring documentary feel)
    chords = [
        (146.83, 220.00, 293.66, 349.23),  # Dm
        (116.54, 174.61, 233.08, 293.66),  # Bb
        (174.61, 261.63, 349.23, 440.00),  # F
        (130.81, 196.00, 261.63, 329.63),  # C
    ]
    bar_sec = total_sec / 8.0
    pad = np.zeros_like(t)
    for i, f_arr in enumerate(chords * 2):
        s_idx = int(i * bar_sec * SR)
        e_idx = min(n, int((i + 1) * bar_sec * SR))
        if s_idx >= n:
            break
        seg_t = t[s_idx:e_idx]
        env_len = e_idx - s_idx
        fade = np.minimum(1.0, np.arange(env_len) / (SR * 0.45)) * np.minimum(
            1.0, np.arange(env_len)[::-1] / (SR * 0.45)
        )
        ch = (
            0.14 * np.sin(2 * np.pi * (f_arr[0] * 0.5) * seg_t)
            + 0.11 * np.sin(2 * np.pi * f_arr[0] * seg_t)
            + 0.08 * np.sin(2 * np.pi * f_arr[1] * seg_t)
            + 0.06 * np.sin(2 * np.pi * f_arr[2] * seg_t)
            + 0.04 * np.sin(2 * np.pi * f_arr[3] * seg_t)
        )
        pad[s_idx:e_idx] += ch * fade

    # Subtle rhythmic aviation pulse (120 BPM eighth-note shimmer)
    pulse = 0.72 + 0.28 * np.sin(2 * np.pi * 2.0 * t)
    arp = np.zeros_like(t)
    step = int(0.25 * SR)
    notes = [293.66, 440.00, 523.25, 440.00, 349.23, 523.25, 587.33, 440.00]
    for idx_i, pos in enumerate(range(0, n, step)):
        end = min(n, pos + int(0.18 * SR))
        nt = notes[idx_i % len(notes)]
        lt = t[: end - pos]
        env = np.exp(-lt * 14.0)
        arp[pos:end] += 0.032 * np.sin(2 * np.pi * nt * lt) * env

    # Subtle jet air-whoosh bed
    rng = np.random.default_rng(42)
    noise = rng.normal(0, 0.015, n).astype(np.float32)
    kernel = np.ones(45) / 45.0
    air = np.convolve(noise, kernel, mode="same")

    bed = (pad * pulse + arp + air) * 0.42
    fade_in = np.minimum(1.0, t / 0.8)
    fade_out = np.minimum(1.0, np.maximum(0.0, (total_sec - t) / 1.4))
    bed = bed * fade_in * fade_out
    save_wav(out_wav, bed)


def classify_words(text: str):
    words = text.split()
    tags = ["normal"] * len(words)
    lowered = [re.sub(r"[^a-z0-9%.'–-]", "", w.lower()) for w in words]

    def apply_phrases(phrases, tag_name):
        for phrase in phrases:
            p_tokens = phrase.split()
            plen = len(p_tokens)
            for i in range(len(lowered) - plen + 1):
                if lowered[i : i + plen] == p_tokens:
                    for j in range(i, i + plen):
                        if tags[j] == "normal":
                            tags[j] = tag_name

    apply_phrases(SECONDARY_CYAN_PHRASES, "cyan")
    apply_phrases(PRIMARY_GOLD_PHRASES, "gold")

    for i, tok in enumerate(lowered):
        if tags[i] == "normal" and re.match(r"^\d+(\.\d+)?%?$", tok):
            tags[i] = "cyan"

    return list(zip(words, tags))


def chunk_words(tagged_words, max_words=6):
    chunks = []
    cur = []
    for w, tag in tagged_words:
        cur.append((w, tag))
        if len(cur) >= max_words or w.endswith((".", "!", "?", ";", ",")):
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
    print(f"Total natural duration: {total_sec:.2f}s ({total_frames} frames @ {FPS} FPS)", flush=True)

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
    build_aviation_bgm(total_sec, bgm_wav)

    final_mix = os.path.join(OUTPUT_DIR, "final_mix.wav")
    subprocess.run(
        [
            FFMPEG, "-y",
            "-i", voice_wav,
            "-i", bgm_wav,
            "-filter_complex",
            "[1:a]volume=0.28[bgm];[0:a][bgm]amix=inputs=2:duration=first:dropout_transition=2,alimiter=limit=0.95[out]",
            "-map", "[out]",
            "-ar", str(SR), "-ac", "1",
            final_mix,
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    # Progressive word-by-word subtitle chunks
    subtitle_chunks = []
    srt_lines = []
    srt_idx = 1

    for rec in seg_records:
        sc = rec["scene"]
        tagged = classify_words(sc["text"])
        chunks = chunk_words(tagged, max_words=6)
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

    manifest_path = os.path.join(DATA_DIR, "safAudioManifest.json")
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)

    srt_path = os.path.join(OUTPUT_DIR, "subtitles.srt")
    with open(srt_path, "w", encoding="utf-8") as f:
        f.write("\n".join(srt_lines))

    print(f"Wrote {manifest_path}, {srt_path}, and {final_mix}", flush=True)


if __name__ == "__main__":
    main()
