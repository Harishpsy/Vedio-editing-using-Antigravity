import json
import os
import re
import subprocess
import wave
import numpy as np
import imageio_ffmpeg

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(ROOT, "public", "assets", "audio", "israel")
OUTPUT_DIR = os.path.join(ROOT, "output", "israel-pm-2026")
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
F5_SPEED = float(VOICE_CFG["recommended_params"].get("speed", 0.96))
F5_NFE = 12  # Balanced speed & natural voice quality on CPU (2x faster than 24)
_F5_MODEL = None

FPS = 30
SR = 44100

# Scene 1 is pure cinematic CareersCloud intro (3.8s, no voiceover needed)
INTRO_SEC = 3.8

SCENES = [
    {
        "id": "scene2",
        "wav_file": "seg_02_headline.wav",
        "lead_in": 0.35,
        "tail_pad": 0.55,
        "text": "Gadi Eisenkot has been sworn in as Israel's 15th Prime Minister, marking a significant development in the country's political leadership.",
    },
    {
        "id": "scene3",
        "wav_file": "seg_03_appointment.wav",
        "lead_in": 0.30,
        "tail_pad": 0.55,
        "text": "Eisenkot's appointment took place on 10 December 2026. He represents the Yashar Party and succeeded Benjamin Netanyahu, Israel's longest-serving Prime Minister.",
    },
    {
        "id": "scene4",
        "wav_file": "seg_04_government.wav",
        "lead_in": 0.30,
        "tail_pad": 0.55,
        "text": "His government became Israel's 38th government, securing parliamentary approval with 58 votes in favour and 50 against. It operates as a minority government with external support from the Arab Ra'am Party.",
    },
    {
        "id": "scene5",
        "wav_file": "seg_05_election.wav",
        "lead_in": 0.30,
        "tail_pad": 0.55,
        "text": "Israel's Knesset has 120 members, elected through proportional representation, normally every four years. Government formation requires a presidential mandate and Knesset confidence.",
    },
    {
        "id": "scene6",
        "wav_file": "seg_06_biography.wav",
        "lead_in": 0.30,
        "tail_pad": 0.55,
        "text": "Eisenkot joined the Israel Defense Forces in 1978 and served as Chief of General Staff from 2015 to 2019. After 41 years of military service, he entered politics and founded the Yashar Party in 2025.",
    },
    {
        "id": "scene7",
        "wav_file": "seg_07_static_gk.wav",
        "lead_in": 0.30,
        "tail_pad": 0.55,
        "text": "Israel's President is Isaac Herzog, its capital is Jerusalem, and its currency is the New Israeli Shekel.",
    },
    {
        "id": "scene8",
        "wav_file": "seg_08_closing.wav",
        "lead_in": 0.35,
        "tail_pad": 1.65,
        "text": "Follow CareersCloud for more current affairs.",
    },
]

# Keywords for progressive subtitle coloring
PRIMARY_GOLD_PHRASES = [
    "gadi eisenkot",
    "15th prime minister",
    "10 december 2026",
    "new israeli shekel",
    "yashar party",
    "benjamin netanyahu",
    "arab ra'am party",
    "isaac herzog",
    "jerusalem",
    "knesset",
    "careerscloud",
    "eisenkot's",
    "eisenkot",
]

SECONDARY_CYAN_PHRASES = [
    "58 votes in favour",
    "50 against",
    "58 votes",
    "120 members",
    "41 years",
    "2015 to 2019",
    "four years",
    "38th",
    "1978",
    "2015",
    "2019",
    "2022",
    "2025",
    "58",
    "50",
    "120",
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


def clean_wav(src_audio: str, dst_wav: str):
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
            FFMPEG, "-y", "-i", src_audio,
            "-af", af,
            "-ar", str(SR), "-ac", "1", "-c:a", "pcm_s16le", dst_wav,
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )


def normalize_wav_rms(wav_path: str, target_rms: float = 0.088):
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


def get_f5_model():
    global _F5_MODEL
    if _F5_MODEL is None:
        import soundfile as sf
        import torch
        import torchaudio

        def _sf_load(uri, *args, **kwargs):
            data, sr = sf.read(uri, dtype="float32", always_2d=True)
            return torch.from_numpy(data.T), sr

        torchaudio.load = _sf_load
        from f5_tts.api import F5TTS
        dev = "cuda" if torch.cuda.is_available() else "cpu"
        print(f"Loading F5-TTS model ({dev}, nfe_step={F5_NFE}) with voice: {REF_VOICE}", flush=True)
        _F5_MODEL = F5TTS(model="F5TTS_v1_Base", device=dev)
    return _F5_MODEL


def synthesize_voice(text: str, out_wav: str):
    if os.path.exists(out_wav) and os.path.getsize(out_wav) > 10_000:
        print(f"  [skip] reusing existing {os.path.basename(out_wav)}", flush=True)
        return
    raw_wav = out_wav.replace(".wav", ".raw.wav")
    model = get_f5_model()
    model.infer(
        ref_file=REF_VOICE,
        ref_text=REF_TEXT,
        gen_text=text,
        file_wave=raw_wav,
        speed=F5_SPEED,
        nfe_step=F5_NFE,
        seed=42,
        cfg_strength=2.0,
    )
    clean_wav(raw_wav, out_wav)
    if os.path.exists(raw_wav):
        os.remove(raw_wav)


def generate_news_documentary_bed(duration_sec: float, voice_envelope: np.ndarray) -> np.ndarray:
    """Subtle international news documentary orchestral bed with gentle ducking under speech."""
    n = int(duration_sec * SR)
    t = np.linspace(0.0, duration_sec, n, endpoint=False)
    # Serious diplomatic D-minor / C-major evolving chord pad
    pad_freqs = [73.42, 110.0, 146.83, 174.61, 220.0, 261.63]
    bed = np.zeros(n, dtype=np.float64)
    for i, f in enumerate(pad_freqs):
        lfo = 0.65 + 0.35 * np.sin(2 * np.pi * (0.055 + i * 0.017) * t + i * 0.9)
        bed += (0.20 / (i + 1.0)) * np.sin(2 * np.pi * f * t) * lfo

    # Subtle newsroom heartbeat pulse (72 BPM = 1.2 Hz)
    beat_phase = (t * 1.2) % 1.0
    pulse_env = np.exp(-beat_phase * 14.0)
    pulse = 0.065 * np.sin(2 * np.pi * 65.41 * t) * pulse_env

    # Gentle shimmer high pad
    shimmer = 0.02 * np.sin(2 * np.pi * 587.33 * t) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.14 * t))

    music = bed + pulse + shimmer

    # Fade in (1.2s) & Fade out (2.2s)
    fade_in = min(n, int(1.2 * SR))
    fade_out = min(n, int(2.2 * SR))
    music[:fade_in] *= np.linspace(0.0, 1.0, fade_in)
    music[-fade_out:] *= np.linspace(1.0, 0.0, fade_out)

    # Smooth ducking under voiceover (0.085 during speech, 0.18 during intro/outro/gaps)
    duck = 0.18 - 0.105 * voice_envelope
    return music * duck


def compute_word_timings(text: str, start_sec: float, duration_sec: float):
    """Estimate natural word-level timings weighted by word length & punctuation pauses."""
    raw_words = text.split()
    weights = []
    for w in raw_words:
        base = max(1.0, len(re.sub(r"[^A-Za-z0-9]", "", w)) * 0.65 + 1.2)
        if w.endswith((".", "!", "?")):
            base += 2.6
        elif w.endswith((",", ";", ":")):
            base += 1.4
        weights.append(base)
    total_w = sum(weights) or 1.0

    # Determine color tag for each word by checking multi-word phrases
    clean_words = [re.sub(r"[^a-z0-9'’\-]", "", w.lower()) for w in raw_words]
    tags = ["normal"] * len(raw_words)

    def mark_phrases(phrases, tag_name):
        for phrase in phrases:
            p_tokens = [re.sub(r"[^a-z0-9'’\-]", "", tok.lower()) for tok in phrase.split()]
            plen = len(p_tokens)
            for i in range(len(clean_words) - plen + 1):
                if clean_words[i : i + plen] == p_tokens:
                    for j in range(i, i + plen):
                        if tags[j] == "normal":
                            tags[j] = tag_name

    mark_phrases(PRIMARY_GOLD_PHRASES, "gold")
    mark_phrases(SECONDARY_CYAN_PHRASES, "cyan")

    words_out = []
    cur = start_sec
    for i, w in enumerate(raw_words):
        wdur = duration_sec * (weights[i] / total_w)
        words_out.append({
            "word": w,
            "tag": tags[i],
            "startSec": round(cur, 3),
            "endSec": round(cur + wdur, 3),
            "startFrame": int(round(cur * FPS)),
            "endFrame": int(round((cur + wdur) * FPS)),
        })
        cur += wdur
    return words_out


def chunk_words_for_subtitles(words_out, max_words=6):
    """Group word list into short readable phrases so subtitles appear progressively per chunk."""
    chunks = []
    buf = []
    for idx, w in enumerate(words_out):
        buf.append(w)
        ends_sentence = w["word"].endswith((".", "!", "?"))
        ends_comma = w["word"].endswith((",", ";", ":"))
        if len(buf) >= max_words or ends_sentence or (ends_comma and len(buf) >= 3) or idx == len(words_out) - 1:
            chunks.append({
                "startFrame": buf[0]["startFrame"],
                "endFrame": buf[-1]["endFrame"],
                "startSec": buf[0]["startSec"],
                "endSec": buf[-1]["endSec"],
                "words": buf,
            })
            buf = []
    return chunks


def format_srt_time(sec: float) -> str:
    ms = int(round(sec * 1000))
    hrs, ms = divmod(ms, 3_600_000)
    mins, ms = divmod(ms, 60_000)
    secs, ms = divmod(ms, 1000)
    return f"{hrs:02d}:{mins:02d}:{secs:02d},{ms:03d}"


def main():
    scene_timings = {}
    cursor_sec = 0.0

    # Scene 1: CareersCloud Intro
    scene_timings["scene1"] = {
        "startSec": 0.0,
        "endSec": INTRO_SEC,
        "durationSec": INTRO_SEC,
        "startFrame": 0,
        "endFrame": int(round(INTRO_SEC * FPS)),
        "durationFrames": int(round(INTRO_SEC * FPS)),
    }
    cursor_sec = INTRO_SEC

    # Synthesize all scene voiceovers first to measure exact durations
    loaded_pcms = {}
    all_chunks = []
    srt_lines = []
    srt_idx = 1

    for sc in SCENES:
        wav_path = os.path.join(AUDIO_DIR, sc["wav_file"])
        print(f"Processing {sc['id']}: {sc['text'][:60]}...", flush=True)
        synthesize_voice(sc["text"], wav_path)
        normalize_wav_rms(wav_path, target_rms=0.088)
        dur = get_audio_duration(wav_path)
        print(f"  -> {sc['id']} voice duration: {dur:.2f}s (natural speed)", flush=True)

        scene_start = cursor_sec
        vo_start = scene_start + sc["lead_in"]
        scene_dur = sc["lead_in"] + dur + sc["tail_pad"]
        scene_end = scene_start + scene_dur

        scene_timings[sc["id"]] = {
            "startSec": round(scene_start, 3),
            "endSec": round(scene_end, 3),
            "durationSec": round(scene_dur, 3),
            "voStartSec": round(vo_start, 3),
            "voDurationSec": round(dur, 3),
            "startFrame": int(round(scene_start * FPS)),
            "endFrame": int(round(scene_end * FPS)),
            "durationFrames": int(round(scene_end * FPS)) - int(round(scene_start * FPS)),
        }

        with wave.open(wav_path, "rb") as w:
            pcm = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768.0
        loaded_pcms[sc["id"]] = (vo_start, pcm)

        words = compute_word_timings(sc["text"], vo_start, dur)
        chunks = chunk_words_for_subtitles(words, max_words=6)
        for ch in chunks:
            ch["sceneId"] = sc["id"]
            all_chunks.append(ch)
            txt = " ".join(x["word"] for x in ch["words"])
            srt_lines.append(
                f"{srt_idx}\n{format_srt_time(ch['startSec'])} --> {format_srt_time(ch['endSec'])}\n{txt}\n"
            )
            srt_idx += 1

        cursor_sec = scene_end

    total_sec = round(cursor_sec, 3)
    total_frames = int(round(total_sec * FPS))
    total_samples = int(round(total_sec * SR))

    voice_mix = np.zeros(total_samples, dtype=np.float64)
    voice_env = np.zeros(total_samples, dtype=np.float64)
    for sc_id, (vo_start, pcm) in loaded_pcms.items():
        s_idx = int(round(vo_start * SR))
        e_idx = min(total_samples, s_idx + len(pcm))
        voice_mix[s_idx:e_idx] += pcm[: e_idx - s_idx]
        # Smooth duck envelope padded by 0.25s around speech
        es = max(0, s_idx - int(0.25 * SR))
        ee = min(total_samples, e_idx + int(0.25 * SR))
        voice_env[es:ee] = 1.0

    # Simple moving-average smoothing on ducking envelope
    win = int(0.18 * SR)
    if win > 1:
        kernel = np.ones(win) / win
        voice_env = np.convolve(voice_env, kernel, mode="same")

    voice_out = os.path.join(AUDIO_DIR, "voice_track.wav")
    save_wav(voice_out, voice_mix)

    bed = generate_news_documentary_bed(total_sec, voice_env)
    final_mix = np.clip(voice_mix + bed, -0.96, 0.96)
    final_out = os.path.join(AUDIO_DIR, "final_mix.wav")
    save_wav(final_out, final_mix)

    srt_path = os.path.join(OUTPUT_DIR, "subtitles.srt")
    with open(srt_path, "w", encoding="utf-8") as f:
        f.write("\n".join(srt_lines))

    manifest = {
        "fps": FPS,
        "totalSeconds": total_sec,
        "totalFrames": total_frames,
        "scenes": scene_timings,
        "subtitleChunks": all_chunks,
    }
    manifest_path = os.path.join(DATA_DIR, "israelAudioManifest.json")
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)

    print(f"\nDONE! Total video duration: {total_sec:.2f}s ({total_frames} frames @ {FPS} fps)")
    print("  Final mix:", final_out)
    print("  Manifest:", manifest_path)
    print("  Subtitles:", srt_path)


if __name__ == "__main__":
    main()
