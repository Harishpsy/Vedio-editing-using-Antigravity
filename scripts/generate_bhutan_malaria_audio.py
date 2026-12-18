import json
import os
import re
import subprocess
import wave
import numpy as np
import imageio_ffmpeg

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(ROOT, "public", "assets", "audio", "bhutan_malaria")
OUTPUT_DIR = os.path.join(ROOT, "output", "bhutan-malaria-free-2026")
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
INTRO_DURATION_SEC = 3.5

SCENES = [
    {
        "id": "scene2",
        "wav_file": "seg_02_news_intro.wav",
        "lead_in": 0.35,
        "tail_pad": 0.55,
        "text": "The World Health Organization has certified Bhutan as malaria-free on 16 December 2026, marking a historic achievement after six decades of sustained efforts.",
        "tts_text": "The World Health Organization has certified Bhutan as malaria-free on 16 December 2026, marking a historic achievement after six decades of sustained efforts.",
        "gold_keywords": ["World Health Organization", "Bhutan", "malaria-free", "16 December 2026"],
        "cyan_keywords": ["six decades"],
    },
    {
        "id": "scene3",
        "wav_file": "seg_03_overview.wav",
        "lead_in": 0.35,
        "tail_pad": 0.55,
        "text": "Bhutan received malaria-free certification on 16 December 2026. It became the 48th country globally and the fourth in the WHO South-East Asia Region to achieve this status. The country's last recorded malaria case was in November 2021.",
        "tts_text": "Bhutan received malaria-free certification on 16 December 2026. It became the 48th country globally and the fourth in the W H O South-East Asia Region to achieve this status. The country's last recorded malaria case was in November 2021.",
        "gold_keywords": ["Bhutan", "16 December 2026", "48th", "November 2021"],
        "cyan_keywords": ["fourth", "WHO South-East Asia Region", "malaria-free"],
    },
    {
        "id": "scene4",
        "wav_file": "seg_04_collab.wav",
        "lead_in": 0.35,
        "tail_pad": 0.55,
        "text": "Bhutan's Ministry of Health and Vector-borne Disease Control Programme led the initiative, with support from the Global Fund and WHO. Certification required at least three consecutive years without indigenous transmission. The assessment included pre-validation in June 2025 and an expert assessment from 24 to 31 August 2026.",
        "tts_text": "Bhutan's Ministry of Health and Vector-borne Disease Control Programme led the initiative, with support from the Global Fund and W H O. Certification required at least three consecutive years without indigenous transmission. The assessment included pre-validation in June 2025 and an expert assessment from 24 to 31 August 2026.",
        "gold_keywords": ["Ministry of Health", "three consecutive years", "June 2025", "24 to 31 August 2026"],
        "cyan_keywords": ["Vector-borne Disease Control Programme", "Global Fund", "WHO"],
    },
    {
        "id": "scene5",
        "wav_file": "seg_05_timeline.wav",
        "lead_in": 0.35,
        "tail_pad": 0.55,
        "text": "Bhutan's malaria elimination journey spans six decades. The National Malaria Eradication Programme began in 1964. Cases peaked at nearly 40,000 in 1994. A national strategy was adopted in 2010, and the last indigenous case was recorded in 2021.",
        "tts_text": "Bhutan's malaria elimination journey spans six decades. The National Malaria Eradication Programme began in 1964. Cases peaked at nearly 40,000 in 1994. A national strategy was adopted in 2010, and the last indigenous case was recorded in 2021.",
        "gold_keywords": ["1964", "40,000", "1994", "2010", "2021"],
        "cyan_keywords": ["National Malaria Eradication Programme", "six decades"],
    },
    {
        "id": "scene6",
        "wav_file": "seg_06_response.wav",
        "lead_in": 0.35,
        "tail_pad": 0.55,
        "text": "Bhutan's response framework follows a 1-2-3 approach, combining free treatment, household screening on Day One, and investigations within one to three days, with screening activities scheduled within 24 to 48 hours. Its future roadmap is guided by the National Strategic Plan for 2026 to 2030.",
        "tts_text": "Bhutan's response framework follows a 1 2 3 approach, combining free treatment, household screening on Day One, and investigations within one to three days, with screening activities scheduled within 24 to 48 hours. Its future roadmap is guided by the National Strategic Plan for 2026 to 2030.",
        "gold_keywords": ["1-2-3", "24 to 48 hours", "2026 to 2030", "National Strategic Plan"],
        "cyan_keywords": ["free treatment", "Day One", "one to three days"],
    },
    {
        "id": "scene7",
        "wav_file": "seg_07_malaria.wav",
        "lead_in": 0.35,
        "tail_pad": 0.55,
        "text": "Malaria is caused by Plasmodium parasites transmitted through the bites of infected female Anopheles mosquitoes. World Malaria Day is observed on 25 April.",
        "tts_text": "Malaria is caused by Plasmodium parasites transmitted through the bites of infected female Anopheles mosquitoes. World Malaria Day is observed on 25 April.",
        "gold_keywords": ["Plasmodium", "Anopheles", "25 April"],
        "cyan_keywords": ["Malaria", "World Malaria Day"],
    },
    {
        "id": "scene8",
        "wav_file": "seg_08_who.wav",
        "lead_in": 0.35,
        "tail_pad": 0.55,
        "text": "The World Health Organization was established in 1948 and is headquartered in Geneva, Switzerland. Its Director-General is Dr. Tedros Adhanom Ghebreyesus.",
        "tts_text": "The World Health Organization was established in 1948 and is headquartered in Geneva, Switzerland. Its Director-General is Doctor Tedros Adhanom Ghebreyesus.",
        "gold_keywords": ["1948", "Geneva, Switzerland", "Tedros Adhanom Ghebreyesus"],
        "cyan_keywords": ["World Health Organization", "Director-General"],
    },
    {
        "id": "scene9",
        "wav_file": "seg_09_closing.wav",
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
        [FFMPEG, "-y", "-i", src_audio, "-af", af, "-ar", str(SR), "-ac", "1", "-c:a", "pcm_s16le", dst_wav],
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
    return wav_path, get_audio_duration(wav_path)


def generate_bg_music(total_sec: float, out_wav: str, transition_marks: list[float]):
    """Uplifting international public health & science documentary score (no whoosh/woop)."""
    n = int(round(total_sec * SR))
    t = np.linspace(0, total_sec, n, endpoint=False)
    chords = [
        (65.41, 130.81, 196.00, 261.63, 329.63),  # C
        (55.00, 110.00, 164.81, 220.00, 261.63),  # Am
        (87.31, 130.81, 174.61, 220.00, 261.63),  # F
        (98.00, 146.83, 196.00, 246.94, 293.66),  # G
        (73.42, 146.83, 220.00, 261.63, 329.63),  # Dm7
        (58.27, 116.54, 174.61, 233.08, 293.66),  # Bb
        (87.31, 130.81, 174.61, 220.00, 261.63),  # F
        (65.41, 130.81, 196.00, 261.63, 329.63),  # C
    ]
    chord_len = total_sec / len(chords)
    chord_idx = np.minimum((t // chord_len).astype(int), len(chords) - 1)
    local_t = t % chord_len
    env_chord = np.sin(np.pi * np.clip(local_t / chord_len, 0, 1)) ** 0.34

    freqs = [np.array([chords[k][i] for k in chord_idx]) for i in range(5)]
    phases = [2 * np.pi * np.cumsum(f) / SR for f in freqs]

    strings = (
        0.34 * np.sin(phases[0])
        + 0.28 * np.sin(phases[1])
        + 0.10 * np.sin(phases[1] * 2.0)
        + 0.22 * np.sin(phases[2])
        + 0.16 * np.sin(phases[3])
        + 0.12 * np.sin(phases[4])
    ) * env_chord

    intensity = np.clip(0.45 + 0.55 * (t / total_sec), 0.45, 1.0)
    beat_t = t % 0.65
    pulse = np.exp(-beat_t * 10.5) * np.sin(2 * np.pi * 65.41 * t) * 0.14 * intensity

    swell = np.zeros_like(t)
    for mark in transition_marks:
        dist = np.abs(t - mark)
        swell += np.exp(-(dist ** 2) / 0.60) * 0.16

    mix = (strings * (0.68 + 0.15 * intensity) + pulse) * (1.0 + swell)
    fade_in = np.minimum(1.0, t / 0.9)
    fade_out = np.minimum(1.0, np.maximum(0.0, (total_sec - t) / 3.0)) ** 1.4
    mix = mix * fade_in * fade_out
    peak = np.max(np.abs(mix)) or 1.0
    mix = (mix / peak) * 0.034
    save_wav(out_wav, mix)


def split_into_cues(text: str, max_words: int = 8) -> list[str]:
    sentences = [s.strip() for s in re.split(r'(?<=[.!?])\s+', text) if s.strip()]
    chunks = []
    for sent in sentences:
        words = sent.split()
        if len(words) <= max_words:
            chunks.append(sent)
        else:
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
    h, m, s = total_s // 3600, (total_s % 3600) // 60, total_s % 60
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def main():
    print("Synthesizing Shashmitha F5-TTS voiceover for Bhutan Malaria-Free...")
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

        cues = split_into_cues(scene["text"], max_words=8)
        weights = [max(3, len(c.replace(" ", ""))) for c in cues]
        total_w = sum(weights)
        t_cursor = speech_start
        for cue_text, w in zip(cues, weights):
            cue_dur = dur * (w / total_w)
            c_start, c_end = t_cursor, t_cursor + cue_dur
            t_cursor = c_end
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
    total_samples = int(round(total_sec * SR))
    voice_mix = np.zeros(total_samples, dtype=np.float64)
    for wav_path, speech_start, _ in placements:
        with wave.open(wav_path, "rb") as w:
            pcm = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768.0
        idx = int(round(speech_start * SR))
        end_idx = min(total_samples, idx + len(pcm))
        if end_idx > idx:
            voice_mix[idx:end_idx] += pcm[: end_idx - idx]

    save_wav(os.path.join(AUDIO_DIR, "voiceover.wav"), voice_mix)
    generate_bg_music(total_sec, os.path.join(AUDIO_DIR, "bg_music.wav"), transition_marks[:-1])

    with open(os.path.join(OUTPUT_DIR, "subtitles.srt"), "w", encoding="utf-8") as f:
        for i, sub in enumerate(subtitles, 1):
            f.write(f"{i}\n{format_srt_time(sub['startSec'])} --> {format_srt_time(sub['endSec'])}\n{sub['text']}\n\n")

    timeline_obj = {
        "fps": FPS,
        "totalSeconds": total_sec,
        "totalFrames": total_frames,
        "scenes": scenes_meta,
        "subtitles": subtitles,
    }
    ts_path = os.path.join(DATA_DIR, "bhutanMalariaTimeline.ts")
    with open(ts_path, "w", encoding="utf-8") as f:
        f.write("// Auto-generated by scripts/generate_bhutan_malaria_audio.py\n")
        f.write("export const BHUTAN_MALARIA_TIMELINE = ")
        f.write(json.dumps(timeline_obj, indent=2))
        f.write(" as const;\n")

    print(f"\nGenerated Bhutan Malaria voiceover ({total_sec:.2f}s / {total_frames} frames), bg_music, SRT, and {ts_path}")


if __name__ == "__main__":
    main()
