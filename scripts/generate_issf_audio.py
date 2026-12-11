import json
import math
import os
import subprocess
import wave
import numpy as np
import imageio_ffmpeg

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(ROOT, "public", "assets", "audio", "issf")
OUTPUT_DIR = os.path.join(ROOT, "output", "issf-esha-singh-2026")
DATA_DIR = os.path.join(ROOT, "src", "data")
os.makedirs(AUDIO_DIR, exist_ok=True)
os.makedirs(OUTPUT_DIR, exist_ok=True)
os.makedirs(DATA_DIR, exist_ok=True)

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
os.environ["PATH"] = os.path.dirname(FFMPEG) + os.pathsep + os.environ.get("PATH", "")
os.environ.setdefault("HF_HOME", r"E:\.hf_cache")

REF_VOICE = os.path.join(ROOT, "voices", "shashmitha", "shashmitha_ref_10s.wav")
REF_TEXT = (
    "Hello aspirants, we are having a banking awareness course which is a one-stop "
    "solution for the banking awareness as it covers both current and static banking."
)
_F5_MODEL = None

FPS = 30
SR = 44100
TOTAL_SECONDS = 45.0
TOTAL_FRAMES = int(TOTAL_SECONDS * FPS)  # 1350 frames
F5_SPEED = 1.0

SCENES = [
    {
        "id": "scene1",
        "wav_file": "seg_01_intro.wav",
        "startSec": 0.0,
        "endSec": 5.0,
        "lead_in": 0.20,
        "tail_pad": 0.20,
        "text": "Esha Singh wins big at the ISSF Awards 2026!",
        "tts_text": "Esha Singh wins big at the I-S-S-F Awards 2026!",
        "cues": [
            ("Esha Singh wins big at the ISSF Awards 2026!", ["Esha Singh", "ISSF Awards 2026"]),
        ],
    },
    {
        "id": "scene2",
        "wav_file": "seg_02_achievement.wav",
        "startSec": 5.0,
        "endSec": 12.0,
        "lead_in": 0.20,
        "tail_pad": 0.25,
        "text": "India's star shooter sweeps both Pistol Women Athlete of the Year 2026 and the People's Choice Award Women.",
        "tts_text": "India's star shooter sweeps both Pistol Women Athlete of the Year 2026 and the People's Choice Award Women.",
        "cues": [
            ("India's star shooter sweeps both Pistol Women Athlete of the Year 2026", ["Pistol Women Athlete of the Year 2026"]),
            ("and the People's Choice Award Women.", ["People's Choice Award Women"]),
        ],
    },
    {
        "id": "scene3",
        "wav_file": "seg_03_highlights.wav",
        "startSec": 12.0,
        "endSec": 20.0,
        "lead_in": 0.20,
        "tail_pad": 0.25,
        "text": "Held on 7 December 2026 at Spazio Novecento in Rome, Italy during the ISSF World Cup Final, India won three of eight awards.",
        "tts_text": "Held on 7 December 2026 at Spazio Novecento in Rome, Italy during the I-S-S-F World Cup Final, India won three of eight awards.",
        "cues": [
            ("Held on 7 December 2026 at Spazio Novecento in Rome, Italy", ["7 December 2026", "Spazio Novecento", "Rome, Italy"]),
            ("during the ISSF World Cup Final, India won three of eight awards.", ["ISSF World Cup Final", "three of eight awards"]),
        ],
    },
    {
        "id": "scene4",
        "wav_file": "seg_04_winners.wav",
        "startSec": 20.0,
        "endSec": 29.0,
        "lead_in": 0.20,
        "tail_pad": 0.25,
        "text": "Joining global champions in Rifle, Pistol, and Shotgun, Esha Singh topped Women's People's Choice with 4,164 votes, while Shahu Tushar Mane won Men's with 3,001 votes.",
        "tts_text": "Joining global champions in Rifle, Pistol, and Shotgun, Esha Singh topped Women's People's Choice with 4,164 votes, while Shahu Tushar Mane won Men's with 3,001 votes.",
        "cues": [
            ("Joining global champions in Rifle, Pistol, and Shotgun,", ["Rifle, Pistol, and Shotgun"]),
            ("Esha Singh topped Women's People's Choice with 4,164 votes,", ["Esha Singh", "4,164 votes"]),
            ("while Shahu Tushar Mane won Men's with 3,001 votes.", ["Shahu Tushar Mane", "3,001 votes"]),
        ],
    },
    {
        "id": "scene5",
        "wav_file": "seg_05_about.wav",
        "startSec": 29.0,
        "endSec": 37.0,
        "lead_in": 0.20,
        "tail_pad": 0.25,
        "text": "World Number 1 in Women's 25m Pistol, Paris 2024 Olympian, Munich World Cup gold medallist, and Arjuna Awardee, Esha holds Senior and Junior world records.",
        "tts_text": "World Number 1 in Women's 25-metre Pistol, Paris 2024 Olympian, Munich World Cup gold medallist, and Arjuna Awardee, Esha holds Senior and Junior world records.",
        "cues": [
            ("World Number 1 in Women's 25m Pistol, Paris 2024 Olympian,", ["World Number 1", "25m Pistol", "Paris 2024"]),
            ("Munich World Cup gold medallist, and Arjuna Awardee, Esha holds Senior and Junior world records.", ["Munich World Cup", "Arjuna Awardee", "world records"]),
        ],
    },
    {
        "id": "scene6",
        "wav_file": "seg_06_closing.wav",
        "startSec": 37.0,
        "endSec": 45.0,
        "lead_in": 0.20,
        "tail_pad": 0.80,
        "text": "Congratulations, Esha Singh! A truly proud moment for Indian shooting on the world stage.",
        "tts_text": "Congratulations, Esha Singh! A truly proud moment for Indian shooting on the world stage.",
        "cues": [
            ("Congratulations, Esha Singh!", ["Congratulations, Esha Singh!"]),
            ("A truly proud moment for Indian shooting on the world stage.", ["proud moment for Indian shooting"]),
        ],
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


def convert_to_wav(src_audio: str, dst_wav: str, tempo: float = 1.0):
    filters = [
        "silenceremove=start_periods=1:start_threshold=-42dB",
        "areverse",
        "silenceremove=start_periods=1:start_threshold=-42dB",
        "areverse",
        "highpass=f=85",
        "acompressor=threshold=-18dB:ratio=3:attack=5:release=80",
    ]
    if abs(tempo - 1.0) > 0.01:
        filters.append(f"atempo={tempo:.4f}")
    af = ",".join(filters)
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


def normalize_wav_rms(wav_path: str, target_rms: float = 0.075):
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
    convert_to_wav(raw_wav, wav_wav := wav_path, tempo=1.0)
    dur = get_audio_duration(wav_wav)
    max_speech = (scene["endSec"] - scene["startSec"]) - scene["lead_in"] - scene["tail_pad"]
    if dur > max_speech:
        tempo = min(1.38, max(1.02, (dur / max_speech) * 1.02))
        print(f"  [{scene['id']}] Trimming duration {dur:.2f}s -> <= {max_speech:.2f}s (atempo={tempo:.3f})")
        convert_to_wav(raw_wav, wav_wav, tempo=tempo)
        dur = get_audio_duration(wav_wav)

    if os.path.exists(raw_wav):
        os.remove(raw_wav)

    normalize_wav_rms(wav_wav, target_rms=0.075)
    return wav_wav, dur


def generate_bg_music(total_sec: float, out_wav: str, transition_marks: list[float]):
    """Uplifting cinematic sports-news orchestral + pulse score in D major / B minor."""
    n = int(round(total_sec * SR))
    t = np.linspace(0, total_sec, n, endpoint=False)

    # Heroic progression: D -> A -> Bm -> G -> D -> A -> Em7 -> A -> D
    chords = [
        (73.42, 146.83, 220.00, 293.66, 369.99),  # D
        (55.00, 110.00, 164.81, 220.00, 277.18),  # A
        (61.74, 123.47, 185.00, 246.94, 293.66),  # Bm
        (98.00, 146.83, 196.00, 246.94, 293.66),  # G
        (73.42, 146.83, 220.00, 293.66, 369.99),  # D
        (55.00, 110.00, 164.81, 220.00, 277.18),  # A
        (82.41, 164.81, 246.94, 293.66, 392.00),  # Em7
        (73.42, 146.83, 220.00, 293.66, 369.99),  # D
    ]
    chord_len = total_sec / len(chords)
    chord_idx = np.minimum((t // chord_len).astype(int), len(chords) - 1)
    local_t = t % chord_len
    env_chord = np.sin(np.pi * np.clip(local_t / chord_len, 0, 1)) ** 0.30

    freqs = [np.array([chords[k][i] for k in chord_idx]) for i in range(5)]
    phases = [2 * np.pi * np.cumsum(f) / SR for f in freqs]

    strings = (
        0.34 * np.sin(phases[0])
        + 0.28 * np.sin(phases[1])
        + 0.12 * np.sin(phases[1] * 2.0)
        + 0.24 * np.sin(phases[2])
        + 0.18 * np.sin(phases[3])
        + 0.14 * np.sin(phases[4])
    ) * env_chord

    # Energetic broadcast pulse
    intensity = np.clip(0.50 + 0.50 * (t / total_sec), 0.50, 1.0)
    beat_t = t % 0.45
    pulse = np.exp(-beat_t * 14.0) * np.sin(2 * np.pi * 73.42 * t) * 0.19 * intensity

    # Orchestral swells at scene transitions
    swell = np.zeros_like(t)
    for mark in transition_marks:
        dist = np.abs(t - mark)
        swell += np.exp(-(dist ** 2) / 0.40) * 0.24

    mix = (strings * (0.64 + 0.18 * intensity) + pulse) * (1.0 + swell)
    fade_in = np.minimum(1.0, t / 0.8)
    fade_out = np.minimum(1.0, np.maximum(0.0, (total_sec - t) / 3.0)) ** 1.4
    mix = mix * fade_in * fade_out

    peak = np.max(np.abs(mix)) or 1.0
    mix = (mix / peak) * 0.036
    save_wav(out_wav, mix)


def generate_sfx():
    # 1. Crisp trophy / HUD chime
    t_hud = np.linspace(0, 0.28, int(0.28 * SR), endpoint=False)
    hud = (
        0.55 * np.sin(2 * np.pi * 987.77 * t_hud)
        + 0.35 * np.sin(2 * np.pi * 1479.98 * t_hud)
    ) * np.exp(-t_hud * 14.0) * np.minimum(1.0, t_hud / 0.008)
    save_wav(os.path.join(AUDIO_DIR, "sfx_hud.wav"), hud * 0.36)

    # 2. Golden spotlight impact
    t_imp = np.linspace(0, 0.58, int(0.58 * SR), endpoint=False)
    imp_freq = 115.0 * np.exp(-t_imp * 5.0) + 42.0
    imp_phase = 2 * np.pi * np.cumsum(imp_freq) / SR
    impact = np.sin(imp_phase) * np.exp(-t_imp * 6.5) * np.minimum(1.0, t_imp / 0.012)
    save_wav(os.path.join(AUDIO_DIR, "sfx_impact.wav"), impact * 0.56)

    # 3. Smooth broadcast whoosh
    t_who = np.linspace(0, 0.42, int(0.42 * SR), endpoint=False)
    rng = np.random.default_rng(2026)
    noise = rng.normal(0, 1, len(t_who))
    kernel = np.ones(32) / 32.0
    smooth_noise = np.convolve(noise, kernel, mode="same")
    env_who = np.sin(np.pi * t_who / 0.42) ** 1.5
    whoosh = smooth_noise * env_who
    whoosh = whoosh / (np.max(np.abs(whoosh)) or 1.0) * 0.28
    save_wav(os.path.join(AUDIO_DIR, "sfx_whoosh.wav"), whoosh)


def format_srt_time(sec: float) -> str:
    ms = int(round((sec % 1) * 1000))
    total_s = int(sec)
    s = total_s % 60
    m = (total_s // 60) % 60
    h = total_s // 3600
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def main():
    total_samples = int(round(TOTAL_SECONDS * SR))
    full_vo = np.zeros(total_samples, dtype=np.float64)

    timeline_scenes = {}
    subtitles = []

    for sc in SCENES:
        wav_path, speech_dur = synth_scene(sc)
        with wave.open(wav_path, "rb") as w:
            seg = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768.0

        speech_start = sc["startSec"] + sc["lead_in"]
        start_sample = int(round(speech_start * SR))
        end_sample = min(total_samples, start_sample + len(seg))
        full_vo[start_sample:end_sample] += seg[: end_sample - start_sample]

        timeline_scenes[sc["id"]] = {
            "id": sc["id"],
            "startSec": sc["startSec"],
            "endSec": sc["endSec"],
            "startFrame": int(round(sc["startSec"] * FPS)),
            "endFrame": int(round(sc["endSec"] * FPS)),
            "speechDur": round(speech_dur, 3),
        }

        cues = sc["cues"]
        weights = [max(len(c[0].split()), 1) for c in cues]
        total_w = sum(weights)
        cur_t = speech_start
        for (cue_text, highlights), w in zip(cues, weights):
            cue_dur = speech_dur * (w / total_w)
            subtitles.append({
                "startSec": round(cur_t, 3),
                "endSec": round(cur_t + cue_dur, 3),
                "startFrame": int(round(cur_t * FPS)),
                "endFrame": int(round((cur_t + cue_dur) * FPS)),
                "text": cue_text,
                "highlights": highlights,
            })
            cur_t += cue_dur

    vo_path = os.path.join(AUDIO_DIR, "voiceover.wav")
    save_wav(vo_path, full_vo)
    print(f"Saved full 45s voiceover: {vo_path}")

    bg_path = os.path.join(AUDIO_DIR, "bg_music.wav")
    generate_bg_music(TOTAL_SECONDS, bg_path, [5.0, 12.0, 20.0, 29.0, 37.0])
    generate_sfx()

    srt_path = os.path.join(OUTPUT_DIR, "subtitles.srt")
    with open(srt_path, "w", encoding="utf-8") as f:
        for i, sub in enumerate(subtitles, 1):
            f.write(f"{i}\n")
            f.write(f"{format_srt_time(sub['startSec'])} --> {format_srt_time(sub['endSec'])}\n")
            f.write(f"{sub['text']}\n\n")

    timeline_obj = {
        "fps": FPS,
        "totalFrames": TOTAL_FRAMES,
        "totalSeconds": TOTAL_SECONDS,
        "scenes": timeline_scenes,
        "subtitles": subtitles,
    }
    ts_path = os.path.join(DATA_DIR, "issfTimeline.ts")
    ts_code = (
        "// Auto-generated by scripts/generate_issf_audio.py\n"
        "export interface SubtitleCue {\n"
        "  startSec: number;\n"
        "  endSec: number;\n"
        "  startFrame: number;\n"
        "  endFrame: number;\n"
        "  text: string;\n"
        "  highlights: string[];\n"
        "}\n\n"
        "export interface SceneTiming {\n"
        "  id: string;\n"
        "  startSec: number;\n"
        "  endSec: number;\n"
        "  startFrame: number;\n"
        "  endFrame: number;\n"
        "  speechDur: number;\n"
        "}\n\n"
        f"export const ISSF_TIMELINE = {json.dumps(timeline_obj, indent=2)} as const;\n"
    )
    with open(ts_path, "w", encoding="utf-8") as f:
        f.write(ts_code)
    print(f"Generated {ts_path}")


if __name__ == "__main__":
    main()
