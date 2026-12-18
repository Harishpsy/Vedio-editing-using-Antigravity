import json
import os
import subprocess
import wave
import numpy as np
import imageio_ffmpeg

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(ROOT, "public", "assets", "audio", "pavan_kapoor")
OUTPUT_DIR = os.path.join(ROOT, "output", "pavan-kapoor-2026")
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
TOTAL_SECONDS = 60.0
TOTAL_FRAMES = int(TOTAL_SECONDS * FPS)  # 1800 frames
F5_SPEED = 0.96

SCENES = [
    {
        "id": "scene1",
        "wav_file": "seg_01_intro.wav",
        "startSec": 0.0,
        "endSec": 8.0,
        "lead_in": 0.30,
        "tail_pad": 0.40,
        "text": "India announces a significant diplomatic leadership appointment, with Pavan Kapoor named as its next Foreign Secretary.",
        "tts_text": "India announces a significant diplomatic leadership appointment, with Pavan Kapoor named as its next Foreign Secretary.",
        "cues": [
            ("India announces a significant diplomatic leadership appointment,", ["diplomatic leadership"]),
            ("with Pavan Kapoor named as its next Foreign Secretary.", ["Pavan Kapoor", "Foreign Secretary"]),
        ],
    },
    {
        "id": "scene2",
        "wav_file": "seg_02_appointment.wav",
        "startSec": 8.0,
        "endSec": 17.5,
        "lead_in": 0.30,
        "tail_pad": 0.40,
        "text": "Appointed by the Appointments Committee of the Cabinet, Kapoor will assume charge on 30 December 2026, succeeding Vikram Misri.",
        "tts_text": "Appointed by the Appointments Committee of the Cabinet, Kapoor will assume charge on 30 December 2026, succeeding Vikram Misri.",
        "cues": [
            ("Appointed by the Appointments Committee of the Cabinet,", ["Appointments Committee of the Cabinet"]),
            ("Kapoor will assume charge on 30 December 2026, succeeding Vikram Misri.", ["30 December 2026", "Vikram Misri"]),
        ],
    },
    {
        "id": "scene3",
        "wav_file": "seg_03_about.wav",
        "startSec": 17.5,
        "endSec": 30.0,
        "lead_in": 0.30,
        "tail_pad": 0.40,
        "text": "A 1990-batch Indian Foreign Service officer, Kapoor brings over 30 years of experience. He has also been assigned as Officer on Special Duty in the Ministry of External Affairs.",
        "tts_text": "A 1990-batch Indian Foreign Service officer, Kapoor brings over 30 years of experience. He has also been assigned as Officer on Special Duty in the Ministry of External Affairs.",
        "cues": [
            ("A 1990-batch Indian Foreign Service officer,", ["1990-batch", "Indian Foreign Service"]),
            ("Kapoor brings over 30 years of experience.", ["30 years"]),
            ("He has also been assigned as Officer on Special Duty in the Ministry of External Affairs.", ["Officer on Special Duty", "Ministry of External Affairs"]),
        ],
    },
    {
        "id": "scene4",
        "wav_file": "seg_04_africa_israel.wav",
        "startSec": 30.0,
        "endSec": 40.0,
        "lead_in": 0.30,
        "tail_pad": 0.40,
        "text": "His diplomatic assignments include serving as High Commissioner to Mozambique and Swaziland, followed by Ambassador to Israel.",
        "tts_text": "His diplomatic assignments include serving as High Commissioner to Mozambique and Swaziland, followed by Ambassador to Israel.",
        "cues": [
            ("His diplomatic assignments include serving as High Commissioner to Mozambique and Swaziland,", ["High Commissioner", "Mozambique", "Swaziland"]),
            ("followed by Ambassador to Israel.", ["Ambassador", "Israel"]),
        ],
    },
    {
        "id": "scene5",
        "wav_file": "seg_05_uae_russia.wav",
        "startSec": 40.0,
        "endSec": 50.0,
        "lead_in": 0.30,
        "tail_pad": 0.40,
        "text": "He later served as Ambassador to the United Arab Emirates from 2019 to 2021 and Russia from 2021 to 2024.",
        "tts_text": "He later served as Ambassador to the United Arab Emirates from 2019 to 2021 and Russia from 2021 to 2024.",
        "cues": [
            ("He later served as Ambassador to the United Arab Emirates from 2019 to 2021", ["United Arab Emirates", "2019 to 2021"]),
            ("and Russia from 2021 to 2024.", ["Russia", "2021 to 2024"]),
        ],
    },
    {
        "id": "scene6",
        "wav_file": "seg_06_ending.wav",
        "startSec": 50.0,
        "endSec": 60.0,
        "lead_in": 0.30,
        "tail_pad": 1.00,
        "text": "With extensive diplomatic experience across four regions, Kapoor takes on a key role in shaping India's international engagement.",
        "tts_text": "With extensive diplomatic experience across four regions, Kapoor takes on a key role in shaping India's international engagement.",
        "cues": [
            ("With extensive diplomatic experience across four regions,", ["four regions"]),
            ("Kapoor takes on a key role in shaping India's international engagement.", ["Kapoor", "India's international engagement"]),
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
    af = "silenceremove=start_periods=1:start_duration=0.05:start_threshold=-45dB"
    if abs(tempo - 1.0) > 1e-3:
        af = f"{af},atempo={tempo:.4f}"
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
    convert_to_wav(raw_wav, wav_path, tempo=1.0)
    dur = get_audio_duration(wav_path)
    max_speech = (scene["endSec"] - scene["startSec"]) - scene["lead_in"] - scene["tail_pad"]
    if dur > max_speech:
        tempo = min(1.38, max(1.02, (dur / max_speech) * 1.02))
        print(f"  [{scene['id']}] Trimming duration {dur:.2f}s -> <= {max_speech:.2f}s (atempo={tempo:.3f})")
        convert_to_wav(raw_wav, wav_path, tempo=tempo)
        dur = get_audio_duration(wav_path)

    if os.path.exists(raw_wav):
        os.remove(raw_wav)

    normalize_wav_rms(wav_path, target_rms=0.075)
    return wav_path, dur


def generate_bg_music(total_sec: float, out_wav: str, transition_marks: list[float]):
    """Gravitas-rich cinematic orchestral documentary score in D minor / F major."""
    n = int(round(total_sec * SR))
    t = np.linspace(0, total_sec, n, endpoint=False)

    # Diplomatic orchestral progression: Dm -> Bb -> F -> C -> Gm -> Dm -> A7 -> Dm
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

    # Subtle timpani / documentary newsroom pulse
    intensity = np.clip(0.48 + 0.52 * (t / total_sec), 0.48, 1.0)
    beat_t = t % 0.60
    pulse = np.exp(-beat_t * 11.0) * np.sin(2 * np.pi * 65.41 * t) * 0.18 * intensity

    # Orchestral swells at scene transitions
    swell = np.zeros_like(t)
    for mark in transition_marks:
        dist = np.abs(t - mark)
        swell += np.exp(-(dist ** 2) / 0.45) * 0.25

    mix = (strings * (0.66 + 0.16 * intensity) + pulse) * (1.0 + swell)
    fade_in = np.minimum(1.0, t / 0.8)
    fade_out = np.minimum(1.0, np.maximum(0.0, (total_sec - t) / 3.0)) ** 1.4
    mix = mix * fade_in * fade_out

    peak = np.max(np.abs(mix)) or 1.0
    mix = (mix / peak) * 0.038
    save_wav(out_wav, mix)


def generate_sfx():
    # 1. Crisp diplomatic HUD chime
    t_hud = np.linspace(0, 0.28, int(0.28 * SR), endpoint=False)
    hud = (
        0.55 * np.sin(2 * np.pi * 880.00 * t_hud)
        + 0.35 * np.sin(2 * np.pi * 1318.51 * t_hud)
    ) * np.exp(-t_hud * 14.0) * np.minimum(1.0, t_hud / 0.008)
    save_wav(os.path.join(AUDIO_DIR, "sfx_hud.wav"), hud * 0.34)

    # 2. Cinematic documentary impact
    t_imp = np.linspace(0, 0.62, int(0.62 * SR), endpoint=False)
    imp_freq = 108.0 * np.exp(-t_imp * 4.8) + 40.0
    imp_phase = 2 * np.pi * np.cumsum(imp_freq) / SR
    impact = np.sin(imp_phase) * np.exp(-t_imp * 6.0) * np.minimum(1.0, t_imp / 0.012)
    save_wav(os.path.join(AUDIO_DIR, "sfx_impact.wav"), impact * 0.56)

    # 3. Soft broadcast whoosh
    t_who = np.linspace(0, 0.42, int(0.42 * SR), endpoint=False)
    rng = np.random.default_rng(2026)
    noise = rng.normal(0, 1, len(t_who))
    kernel = np.ones(34) / 34.0
    smooth_noise = np.convolve(noise, kernel, mode="same")
    env_who = np.sin(np.pi * t_who / 0.42) ** 1.5
    whoosh = smooth_noise * env_who
    whoosh = whoosh / (np.max(np.abs(whoosh)) or 1.0) * 0.26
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

    vo_wav = os.path.join(AUDIO_DIR, "voiceover.wav")
    save_wav(vo_wav, full_vo)

    bg_wav = os.path.join(AUDIO_DIR, "bg_music.wav")
    generate_bg_music(TOTAL_SECONDS, bg_wav, [8.0, 17.5, 30.0, 40.0, 50.0])
    generate_sfx()

    srt_path = os.path.join(OUTPUT_DIR, "subtitles.srt")
    with open(srt_path, "w", encoding="utf-8") as f:
        for i, sub in enumerate(subtitles, 1):
            f.write(f"{i}\n{format_srt_time(sub['startSec'])} --> {format_srt_time(sub['endSec'])}\n{sub['text']}\n\n")

    timeline_obj = {
        "fps": FPS,
        "totalSeconds": TOTAL_SECONDS,
        "totalFrames": TOTAL_FRAMES,
        "scenes": timeline_scenes,
        "subtitles": subtitles,
    }
    ts_path = os.path.join(DATA_DIR, "pavanKapoorTimeline.ts")
    with open(ts_path, "w", encoding="utf-8") as f:
        f.write("// Auto-generated by scripts/generate_pavan_kapoor_audio.py\n")
        f.write("export const PAVAN_KAPOOR_TIMELINE = ")
        f.write(json.dumps(timeline_obj, indent=2))
        f.write(" as const;\n")

    print(f"Generated voiceover ({TOTAL_SECONDS}s), orchestral music, SFX, SRT, and {ts_path}")


if __name__ == "__main__":
    main()
