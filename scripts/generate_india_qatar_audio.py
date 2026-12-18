import json
import os
import subprocess
import wave
import numpy as np
import imageio_ffmpeg

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(ROOT, "public", "assets", "audio", "india_qatar")
OUTPUT_DIR = os.path.join(ROOT, "output", "india-qatar-bia-2026")
DATA_DIR = os.path.join(ROOT, "src", "data")
os.makedirs(AUDIO_DIR, exist_ok=True)
os.makedirs(OUTPUT_DIR, exist_ok=True)
os.makedirs(DATA_DIR, exist_ok=True)

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
os.environ["PATH"] = os.path.dirname(FFMPEG) + os.pathsep + os.environ.get("PATH", "")
os.environ.setdefault("HF_HOME", r"E:\.hf_cache")

# Shashmitha voice profile (derived from voices/shashmitha/shashmitha_raw.wav)
REF_VOICE = os.path.join(ROOT, "voices", "shashmitha", "shashmitha_ref_10s.wav")
REF_TEXT = (
    "Hello aspirants, we are having a banking awareness course which is a one-stop "
    "solution for the banking awareness as it covers both current and static banking."
)
_F5_MODEL = None

FPS = 30
SR = 44100
F5_SPEED = 0.96

# Scene 1 is a 3.5s branded intro (no voiceover)
INTRO_DURATION_SEC = 3.5

SCENES = [
    {
        "id": "scene2",
        "wav_file": "seg_02_news_intro.wav",
        "lead_in": 0.35,
        "tail_pad": 0.55,
        "text": "India and Qatar have concluded negotiations on the Bilateral Investment Agreement during the second Joint Task Force on Investment meeting in New Delhi.",
        "tts_text": "India and Qatar have concluded negotiations on the Bilateral Investment Agreement during the second Joint Task Force on Investment meeting in New Delhi.",
        "gold_keywords": ["India", "Qatar", "Bilateral Investment Agreement", "New Delhi"],
        "cyan_keywords": ["second Joint Task Force on Investment"],
    },
    {
        "id": "scene3",
        "wav_file": "seg_03_overview.wav",
        "lead_in": 0.35,
        "tail_pad": 0.55,
        "text": "The discussions focused on the Bilateral Investment Agreement during the second India-Qatar Joint Task Force on Investment meeting, held in New Delhi, Delhi.",
        "tts_text": "The discussions focused on the Bilateral Investment Agreement during the second India Qatar Joint Task Force on Investment meeting, held in New Delhi, Delhi.",
        "gold_keywords": ["Bilateral Investment Agreement", "India-Qatar", "New Delhi", "Delhi"],
        "cyan_keywords": ["second", "Joint Task Force on Investment"],
    },
    {
        "id": "scene4",
        "wav_file": "seg_04_co_chairs.wav",
        "lead_in": 0.35,
        "tail_pad": 0.60,
        "text": "The meeting was co-chaired by India's Union Finance Minister Nirmala Sitharaman and Qatar's Minister of State for Foreign Trade Affairs, Ahmed bin Mohammed Al-Sayed.",
        "tts_text": "The meeting was co-chaired by India's Union Finance Minister Nirmala Sitharaman and Qatar's Minister of State for Foreign Trade Affairs, Ahmed bin Mohammed Al-Sayed.",
        "gold_keywords": ["Nirmala Sitharaman", "Ahmed bin Mohammed Al-Sayed", "India's", "Qatar's"],
        "cyan_keywords": ["Union Finance Minister", "Minister of State for Foreign Trade Affairs"],
    },
    {
        "id": "scene5",
        "wav_file": "seg_05_key_dev.wav",
        "lead_in": 0.35,
        "tail_pad": 0.60,
        "text": "The discussions reviewed progress since the first JTFI meeting in June 2024, introduced a Fast Track mechanism and targeted doubling bilateral trade by 2030.",
        "tts_text": "The discussions reviewed progress since the first J T F I meeting in June 2024, introduced a Fast Track mechanism and targeted doubling bilateral trade by 2030.",
        "gold_keywords": ["June 2024", "2030", "Fast Track mechanism"],
        "cyan_keywords": ["first JTFI meeting", "doubling bilateral trade"],
    },
    {
        "id": "scene6",
        "wav_file": "seg_06_relations.wav",
        "lead_in": 0.35,
        "tail_pad": 0.65,
        "text": "India and Qatar elevated their relationship to a Strategic Partnership in February 2025. Qatar's Amir announced an investment commitment of 10 billion US dollars. India also became Qatar's second-largest trading partner in 2025, with bilateral trade reaching approximately 13 billion US dollars.",
        "tts_text": "India and Qatar elevated their relationship to a Strategic Partnership in February 2025. Qatar's Amir announced an investment commitment of 10 billion US dollars. India also became Qatar's second-largest trading partner in 2025, with bilateral trade reaching approximately 13 billion US dollars.",
        "gold_keywords": ["Strategic Partnership", "February 2025", "10 billion US dollars", "13 billion US dollars", "India", "Qatar"],
        "cyan_keywords": ["second-largest trading partner", "2025", "Qatar's Amir"],
    },
    {
        "id": "scene7",
        "wav_file": "seg_07_about_qatar.wav",
        "lead_in": 0.35,
        "tail_pad": 0.60,
        "text": "Qatar's Prime Minister is Sheikh Mohammed bin Abdulrahman bin Jassim Al Thani. Its capital is Doha, and its currency is the Qatari Riyal.",
        "tts_text": "Qatar's Prime Minister is Sheikh Mohammed bin Abdulrahman bin Jassim Al Thani. Its capital is Doha, and its currency is the Qatari Riyal.",
        "gold_keywords": ["Sheikh Mohammed bin Abdulrahman bin Jassim Al Thani", "Doha", "Qatari Riyal"],
        "cyan_keywords": ["Qatar's", "Prime Minister", "capital", "currency"],
    },
    {
        "id": "scene8",
        "wav_file": "seg_08_closing.wav",
        "lead_in": 0.35,
        "tail_pad": 1.60,
        "text": "Follow CareersCloud for more current affairs.",
        "tts_text": "Follow CareersCloud for more current affairs.",
        "gold_keywords": ["CareersCloud"],
        "cyan_keywords": ["current affairs"],
    },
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


def convert_to_wav(src_audio: str, dst_wav: str):
    af = "silenceremove=start_periods=1:start_duration=0.05:start_threshold=-45dB"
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


def normalize_wav_rms(wav_path: str, target_rms: float = 0.078):
    with wave.open(wav_path, "rb") as w:
        sr = w.getframerate()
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
        w.setframerate(sr)
        w.writeframes(out_pcm.tobytes())


def get_f5_model():
    global _F5_MODEL
    if _F5_MODEL is None:
        import torch
        import torchaudio
        import soundfile as sf

        def _sf_load(uri, *args, **kwargs):
            data, sr = sf.read(str(uri), dtype="float32", always_2d=True)
            return torch.from_numpy(data.T.copy()), sr

        torchaudio.load = _sf_load
        from f5_tts.api import F5TTS
        _F5_MODEL = F5TTS(model="F5TTS_v1_Base", device="cpu")
    return _F5_MODEL


def synth_scene(scene: dict):
    wav_path = os.path.join(AUDIO_DIR, scene["wav_file"])
    raw_wav = os.path.join(AUDIO_DIR, f"{scene['id']}_f5raw.wav")

    model = get_f5_model()
    model.infer(
        ref_file=REF_VOICE,
        ref_text=REF_TEXT,
        gen_text=scene["tts_text"],
        nfe_step=24,
        speed=F5_SPEED,
        seed=42,
        file_wave=raw_wav,
    )
    convert_to_wav(raw_wav, wav_path)
    if os.path.exists(raw_wav):
        os.remove(raw_wav)

    normalize_wav_rms(wav_path, target_rms=0.078)
    dur = get_audio_duration(wav_path)
    return wav_path, dur


def generate_bg_music(total_sec: float, out_wav: str, transition_marks: list[float]):
    """Cinematic international economic & diplomatic documentary score."""
    n = int(round(total_sec * SR))
    t = np.linspace(0, total_sec, n, endpoint=False)

    chords = [
        (73.42, 146.83, 220.00, 293.66, 349.23),  # Dm
        (58.27, 116.54, 174.61, 233.08, 293.66),  # Bb
        (87.31, 130.81, 174.61, 220.00, 261.63),  # F
        (65.41, 130.81, 196.00, 261.63, 329.63),  # C
        (98.00, 146.83, 196.00, 233.08, 293.66),  # Gm
        (73.42, 146.83, 220.00, 293.66, 349.23),  # Dm
        (55.00, 110.00, 164.81, 220.00, 277.18),  # A
        (73.42, 146.83, 220.00, 293.66, 349.23),  # Dm
    ]
    chord_len = total_sec / len(chords)
    chord_idx = np.minimum((t // chord_len).astype(int), len(chords) - 1)
    local_t = t % chord_len
    env_chord = np.sin(np.pi * np.clip(local_t / chord_len, 0, 1)) ** 0.32

    freqs = [np.array([chords[k][i] for k in chord_idx]) for i in range(5)]
    phases = [2 * np.pi * np.cumsum(f) / SR for f in freqs]

    strings = (
        0.36 * np.sin(phases[0])
        + 0.28 * np.sin(phases[1])
        + 0.10 * np.sin(phases[1] * 2.0)
        + 0.24 * np.sin(phases[2])
        + 0.16 * np.sin(phases[3])
        + 0.12 * np.sin(phases[4])
    ) * env_chord

    intensity = np.clip(0.46 + 0.54 * (t / total_sec), 0.46, 1.0)
    beat_t = t % 0.60
    pulse = np.exp(-beat_t * 11.0) * np.sin(2 * np.pi * 65.41 * t) * 0.16 * intensity

    swell = np.zeros_like(t)
    for mark in transition_marks:
        dist = np.abs(t - mark)
        swell += np.exp(-(dist ** 2) / 0.55) * 0.18

    mix = (strings * (0.66 + 0.16 * intensity) + pulse) * (1.0 + swell)
    fade_in = np.minimum(1.0, t / 0.9)
    fade_out = np.minimum(1.0, np.maximum(0.0, (total_sec - t) / 3.0)) ** 1.4
    mix = mix * fade_in * fade_out

    peak = np.max(np.abs(mix)) or 1.0
    mix = (mix / peak) * 0.036
    save_wav(out_wav, mix)


def split_into_cues(text: str, max_words: int = 8) -> list[str]:
    """Split a scene's narration into crisp, readable progressive subtitle chunks."""
    import re
    # First split by sentence boundaries, then by comma/clause if needed
    sentences = [s.strip() for s in re.split(r'(?<=[.!?])\s+', text) if s.strip()]
    chunks = []
    for sent in sentences:
        words = sent.split()
        if len(words) <= max_words:
            chunks.append(sent)
        else:
            # Split at commas if balanced, else split evenly
            parts = [p.strip() for p in re.split(r'(?<=,)\s+', sent) if p.strip()]
            buf = ""
            for p in parts:
                cand = (buf + " " + p).strip() if buf else p
                if len(cand.split()) <= max_words:
                    buf = cand
                else:
                    if buf:
                        chunks.append(buf)
                    if len(p.split()) > max_words:
                        pw = p.split()
                        mid = (len(pw) + 1) // 2
                        chunks.append(" ".join(pw[:mid]))
                        buf = " ".join(pw[mid:])
                    else:
                        buf = p
            if buf:
                chunks.append(buf)
    return chunks


def format_srt_time(sec: float) -> str:
    ms = int(round((sec % 1) * 1000))
    total_s = int(sec)
    if ms >= 1000:
        ms -= 1000
        total_s += 1
    h = total_s // 3600
    m = (total_s % 3600) // 60
    s = total_s % 60
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def main():
    print("Synthesizing Shashmitha F5-TTS voiceover at natural speed (no acceleration)...")
    cur_sec = INTRO_DURATION_SEC

    scenes_meta = {
        "scene1": {
            "startSec": 0.0,
            "endSec": INTRO_DURATION_SEC,
            "startFrame": 0,
            "endFrame": int(round(INTRO_DURATION_SEC * FPS)),
        }
    }
    subtitles = []
    transition_marks = [INTRO_DURATION_SEC]

    # Collect voice tracks first so we know exact total_sec
    placements = []
    for scene in SCENES:
        wav_path, dur = synth_scene(scene)
        start_sec = round(cur_sec, 2)
        speech_start = start_sec + scene["lead_in"]
        speech_end = speech_start + dur
        end_sec = round(speech_end + scene["tail_pad"], 2)
        cur_sec = end_sec
        transition_marks.append(end_sec)

        scenes_meta[scene["id"]] = {
            "startSec": start_sec,
            "endSec": end_sec,
            "startFrame": int(round(start_sec * FPS)),
            "endFrame": int(round(end_sec * FPS)),
            "speechStartSec": round(speech_start, 3),
            "speechEndSec": round(speech_end, 3),
        }
        placements.append((wav_path, speech_start, dur))

        # Build progressive word-timed cues
        cues = split_into_cues(scene["text"], max_words=8)
        weights = [max(3, len(c.replace(" ", ""))) for c in cues]
        total_w = sum(weights)
        t_cursor = speech_start
        for cue_text, w in zip(cues, weights):
            cue_dur = dur * (w / total_w)
            c_start = t_cursor
            c_end = t_cursor + cue_dur
            t_cursor = c_end

            # Word-level timings inside cue for progressive word reveal
            words = cue_text.split()
            w_weights = [max(2, len(wd)) for wd in words]
            tw = sum(w_weights)
            wt_cursor = c_start
            word_timings = []
            for wd, ww in zip(words, w_weights):
                wd_dur = cue_dur * (ww / tw)
                word_timings.append({
                    "word": wd,
                    "startFrame": int(round(wt_cursor * FPS)),
                    "endFrame": int(round((wt_cursor + wd_dur) * FPS)),
                })
                wt_cursor += wd_dur

            subtitles.append({
                "sceneId": scene["id"],
                "text": cue_text,
                "goldHighlights": scene["gold_keywords"],
                "cyanHighlights": scene["cyan_keywords"],
                "startSec": round(c_start, 3),
                "endSec": round(c_end, 3),
                "startFrame": int(round(c_start * FPS)),
                "endFrame": int(round(c_end * FPS)),
                "words": word_timings,
            })

        print(f"  [{scene['id']}] {start_sec:.2f}s -> {end_sec:.2f}s (speech {dur:.2f}s)")

    total_sec = round(cur_sec, 2)
    total_frames = int(round(total_sec * FPS))

    # Build full voiceover WAV
    total_samples = int(round(total_sec * SR))
    voice_mix = np.zeros(total_samples, dtype=np.float64)
    for wav_path, speech_start, _ in placements:
        with wave.open(wav_path, "rb") as w:
            pcm = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768.0
        idx = int(round(speech_start * SR))
        end_idx = min(total_samples, idx + len(pcm))
        if end_idx > idx:
            voice_mix[idx:end_idx] += pcm[: end_idx - idx]

    voiceover_path = os.path.join(AUDIO_DIR, "voiceover.wav")
    save_wav(voiceover_path, voice_mix)

    bg_path = os.path.join(AUDIO_DIR, "bg_music.wav")
    generate_bg_music(total_sec, bg_path, transition_marks[:-1])

    # Write SRT
    srt_path = os.path.join(OUTPUT_DIR, "subtitles.srt")
    with open(srt_path, "w", encoding="utf-8") as f:
        for i, sub in enumerate(subtitles, 1):
            f.write(f"{i}\n{format_srt_time(sub['startSec'])} --> {format_srt_time(sub['endSec'])}\n{sub['text']}\n\n")

    # Write TypeScript timeline
    timeline_obj = {
        "fps": FPS,
        "totalSeconds": total_sec,
        "totalFrames": total_frames,
        "scenes": scenes_meta,
        "subtitles": subtitles,
    }
    ts_path = os.path.join(DATA_DIR, "indiaQatarTimeline.ts")
    with open(ts_path, "w", encoding="utf-8") as f:
        f.write("// Auto-generated by scripts/generate_india_qatar_audio.py\n")
        f.write("export const INDIA_QATAR_TIMELINE = ")
        f.write(json.dumps(timeline_obj, indent=2))
        f.write(" as const;\n")

    print(f"\nGenerated voiceover ({total_sec:.2f}s / {total_frames} frames), bg_music (NO whoosh/woop), SRT, and {ts_path}")


if __name__ == "__main__":
    main()
