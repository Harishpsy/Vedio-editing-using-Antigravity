import json
import math
import os
import subprocess
import wave
import numpy as np
import imageio_ffmpeg

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(ROOT, "public", "assets", "audio", "defence")
OUTPUT_DIR = os.path.join(ROOT, "output", "drdo-srijan-2026")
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
F5_SPEED = 0.92  # Constant uniform speaking speed across all scenes

SCENES = [
    {
        "id": "scene1",
        "wav_file": "seg_01_intro.wav",
        "lead_in": 0.35,
        "tail_pad": 0.55,
        "text": "India takes another major step towards defence innovation and technological self-reliance!",
        "tts_text": "India takes another major step towards defence innovation and technological self-reliance!",
        "cues": [
            ("India takes another major step towards", ["India"]),
            ("defence innovation and technological self-reliance!", ["defence innovation", "self-reliance"]),
        ],
    },
    {
        "id": "scene2",
        "wav_file": "seg_02_inauguration.wav",
        "lead_in": 0.35,
        "tail_pad": 0.55,
        "text": "Union Minister Rajnath Singh inaugurated the SRIJAN Start-up Village in Hyderabad.",
        "tts_text": "Union Minister Rajnath Singh inaugurated the SRIJAN Start-up Village in Hyderabad.",
        "cues": [
            ("Union Minister Rajnath Singh inaugurated", ["Rajnath Singh"]),
            ("the SRIJAN Start-up Village in Hyderabad.", ["SRIJAN Start-up Village", "Hyderabad"]),
        ],
    },
    {
        "id": "scene3",
        "wav_file": "seg_03_wind_tunnels.wav",
        "lead_in": 0.35,
        "tail_pad": 0.55,
        "has_split": True,
        "text": "The facility features two advanced wind tunnels: a High-Dynamic Pressure Wind Tunnel and a Subsonic Wind Tunnel, strengthening India's aerospace testing capabilities.",
        "tts_text": "The facility features two advanced wind tunnels: a High-Dynamic Pressure Wind Tunnel and a Subsonic Wind Tunnel, strengthening India's aerospace testing capabilities.",
        "cues": [
            ("The facility features two advanced wind tunnels:", ["two advanced wind tunnels"]),
            ("a High-Dynamic Pressure Wind Tunnel and a Subsonic Wind Tunnel,", ["High-Dynamic Pressure Wind Tunnel", "Subsonic Wind Tunnel"]),
            ("strengthening India's aerospace testing capabilities.", ["aerospace testing"]),
        ],
    },
    {
        "id": "scene4",
        "wav_file": "seg_04_srijan.wav",
        "lead_in": 0.35,
        "tail_pad": 0.55,
        "text": "The SRIJAN initiative promotes indigenous defence innovation, featuring 19 start-up-led projects, 67 technology transfer agreements and participation from 21 or more Indian industries.",
        "tts_text": "The SRIJAN initiative promotes indigenous defence innovation, featuring 19 start-up-led projects, 67 technology transfer agreements and participation from 21 or more Indian industries.",
        "cues": [
            ("The SRIJAN initiative promotes indigenous defence innovation,", ["SRIJAN", "indigenous defence innovation"]),
            ("featuring 19 start-up-led projects, 67 technology transfer agreements", ["19", "67"]),
            ("and participation from 21 or more Indian industries.", ["21 or more Indian industries"]),
        ],
    },
    {
        "id": "scene5",
        "wav_file": "seg_05_production_exports.wav",
        "lead_in": 0.35,
        "tail_pad": 0.55,
        "text": "India's defence production has grown from Rs. 46,000 crore in 2014 to Rs. 1.78 lakh crore in FY26, while defence exports reached Rs. 38,424 crore.",
        "tts_text": "India's defence production has grown from Rupees 46,000 crore in 2014 to Rupees 1.78 lakh crore in FY26, while defence exports reached Rupees 38,424 crore.",
        "cues": [
            ("India's defence production has grown from Rs. 46,000 crore in 2014", ["Rs. 46,000 crore", "2014"]),
            ("to Rs. 1.78 lakh crore in FY26,", ["Rs. 1.78 lakh crore", "FY26"]),
            ("while defence exports reached Rs. 38,424 crore.", ["Rs. 38,424 crore"]),
        ],
    },
    {
        "id": "scene6",
        "wav_file": "seg_06_ending.wav",
        "lead_in": 0.35,
        "tail_pad": 1.60,
        "text": "With a defence production target of 32.35 billion US dollars by 2029, India continues its journey towards defence self-reliance. CareersCloud: Stay Updated. Stay Ahead.",
        "tts_text": "With a defence production target of 32.35 billion US dollars by 2029, India continues its journey towards defence self-reliance. CareersCloud: Stay Updated, Stay Ahead.",
        "cues": [
            ("With a defence production target of 32.35 billion US dollars by 2029,", ["32.35 billion US dollars", "2029"]),
            ("India continues its journey towards defence self-reliance.", ["defence self-reliance"]),
            ("CareersCloud: Stay Updated. Stay Ahead.", ["CareersCloud", "Stay Updated", "Stay Ahead"]),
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


def convert_to_wav(src_audio: str, dst_wav: str):
    """Trim silence and normalize dynamics at constant tempo=1.0 (no speed warping)."""
    af = (
        "silenceremove=start_periods=1:start_threshold=-42dB,"
        "areverse,silenceremove=start_periods=1:start_threshold=-42dB,areverse,"
        "highpass=f=85,acompressor=threshold=-18dB:ratio=3:attack=5:release=80"
    )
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


def normalize_wav_rms(wav_path: str, target_rms: float = 0.068):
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

    normalize_wav_rms(wav_path, target_rms=0.068)
    return wav_path, get_audio_duration(wav_path)


def generate_bg_music(total_sec: float, out_wav: str, transition_marks: list[float]):
    """Subtle cinematic orchestral/hybrid bed in D minor for defence & aerospace."""
    n = int(round(total_sec * SR))
    t = np.linspace(0, total_sec, n, endpoint=False)

    chords = [
        (73.42, 146.83, 220.00, 261.63, 349.23),
        (58.27, 116.54, 174.61, 233.08, 293.66),
        (98.00, 146.83, 196.00, 233.08, 293.66),
        (110.00, 164.81, 220.00, 293.66, 329.63),
        (73.42, 146.83, 220.00, 293.66, 349.23),
        (65.41, 130.81, 196.00, 261.63, 329.63),
        (58.27, 116.54, 174.61, 233.08, 349.23),
        (110.00, 164.81, 220.00, 277.18, 329.63),
    ]
    chord_len = total_sec / len(chords)
    chord_idx = np.minimum((t // chord_len).astype(int), len(chords) - 1)
    local_t = t % chord_len
    env_chord = np.sin(np.pi * np.clip(local_t / chord_len, 0, 1)) ** 0.35

    freqs = [np.array([chords[k][i] for k in chord_idx]) for i in range(5)]
    phases = [2 * np.pi * np.cumsum(f) / SR for f in freqs]

    strings = (
        0.36 * np.sin(phases[0])
        + 0.28 * np.sin(phases[1])
        + 0.10 * np.sin(phases[1] * 2.0)
        + 0.24 * np.sin(phases[2])
        + 0.18 * np.sin(phases[3])
        + 0.14 * np.sin(phases[4])
    ) * env_chord

    beat_t = t % 0.5
    pulse = np.exp(-beat_t * 16.0) * np.sin(2 * np.pi * 55.0 * t) * 0.20

    swell = np.zeros_like(t)
    for mark in transition_marks:
        dist = np.abs(t - mark)
        swell += np.exp(-(dist ** 2) / 0.40) * 0.24

    mix = (strings * 0.65 + pulse) * (1.0 + swell)
    fade_in = np.minimum(1.0, t / 1.2)
    fade_out = np.minimum(1.0, np.maximum(0.0, (total_sec - t) / 4.8)) ** 1.5
    mix = mix * fade_in * fade_out

    peak = np.max(np.abs(mix)) or 1.0
    mix = (mix / peak) * 0.14
    save_wav(out_wav, mix)


def generate_sfx():
    # Pure-tone HUD accent only (no noise/whoosh/turbine/impact breath-like SFX)
    dur_h = 0.35
    nh = int(SR * dur_h)
    th = np.linspace(0, dur_h, nh, endpoint=False)
    ping1 = np.sin(2 * np.pi * 1320.0 * th) * np.exp(-th * 26.0)
    ping2_t = np.maximum(0.0, th - 0.08)
    ping2 = np.where(th >= 0.08, np.sin(2 * np.pi * 1760.0 * ping2_t) * np.exp(-ping2_t * 22.0), 0.0)
    hud = 0.55 * ping1 + 0.65 * ping2
    hud = hud / (np.max(np.abs(hud)) or 1.0) * 0.50
    save_wav(os.path.join(AUDIO_DIR, "sfx_hud.wav"), hud)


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
    assert os.path.exists(REF_VOICE), f"Missing Shashmitha reference voice: {REF_VOICE}"

    # Remove any cached seg_*.wav so all 6 scenes regenerate freshly
    for fn in os.listdir(AUDIO_DIR):
        if fn.startswith("seg_") and fn.endswith(".wav"):
            os.remove(os.path.join(AUDIO_DIR, fn))

    # Synthesize all 6 scenes at constant speed and compute dynamic contiguous frame timings
    synthesized = []
    cursor_frame = 0
    scenes_dict = {}
    subtitle_cues = []

    for idx, scene in enumerate(SCENES):
        wav_path, speech_dur = synth_scene(scene)
        s_frame = cursor_frame
        start_sec = round(s_frame / FPS, 3)
        speech_start_sec = start_sec + scene["lead_in"]
        raw_end_sec = speech_start_sec + speech_dur + scene["tail_pad"]
        e_frame = int(math.ceil(raw_end_sec * FPS))
        end_sec = round(e_frame / FPS, 3)
        cursor_frame = e_frame

        synthesized.append((idx, scene, wav_path, speech_dur, speech_start_sec))

        cues = scene["cues"]
        total_chars = sum(len(c[0]) for c in cues)
        cue_cursor = speech_start_sec
        for text, highlights in cues:
            frac = len(text) / total_chars
            c_dur = speech_dur * frac
            subtitle_cues.append({
                "startSec": round(cue_cursor, 3),
                "endSec": round(cue_cursor + c_dur, 3),
                "startFrame": int(round(cue_cursor * FPS)),
                "endFrame": int(round((cue_cursor + c_dur) * FPS)),
                "text": text,
                "highlights": highlights,
            })
            cue_cursor += c_dur

        entry = {
            "id": scene["id"],
            "startSec": start_sec,
            "endSec": end_sec,
            "startFrame": s_frame,
            "endFrame": e_frame,
            "speechDur": round(speech_dur, 3),
        }
        if scene.get("has_split"):
            entry["splitFrame"] = (e_frame - s_frame) // 2
        scenes_dict[scene["id"]] = entry

    total_frames = cursor_frame
    total_seconds = round(total_frames / FPS, 3)
    total_samples = int(round(total_seconds * SR))
    full_voice = np.zeros(total_samples, dtype=np.int16)

    for idx, scene, wav_path, speech_dur, speech_start_sec in synthesized:
        with wave.open(wav_path, "rb") as w:
            pcm = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16)
        start_sample = int(round(speech_start_sec * SR))
        end_sample = min(total_samples, start_sample + len(pcm))
        seg_len = end_sample - start_sample
        seg_pcm = pcm[:seg_len].astype(np.float64)
        if idx == len(SCENES) - 1 and seg_len > int(0.85 * SR):
            fade_n = int(0.85 * SR)
            seg_pcm[-fade_n:] *= np.linspace(1.0, 0.0, fade_n) ** 1.4
        full_voice[start_sample:end_sample] = np.int16(np.clip(seg_pcm, -32768, 32767))

    voice_wav = os.path.join(AUDIO_DIR, "voiceover.wav")
    with wave.open(voice_wav, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(full_voice.tobytes())

    transition_marks = [max(0.5, s["startSec"]) for s in scenes_dict.values()]
    generate_bg_music(total_seconds, os.path.join(AUDIO_DIR, "bg_music.wav"), transition_marks)
    generate_sfx()

    srt_path = os.path.join(OUTPUT_DIR, "subtitles.srt")
    with open(srt_path, "w", encoding="utf-8") as f:
        for i, cue in enumerate(subtitle_cues, 1):
            f.write(f"{i}\n")
            f.write(f"{format_srt_time(cue['startSec'])} --> {format_srt_time(cue['endSec'])}\n")
            f.write(f"{cue['text']}\n\n")

    payload = {
        "fps": FPS,
        "totalFrames": total_frames,
        "totalSeconds": total_seconds,
        "scenes": scenes_dict,
        "subtitles": subtitle_cues,
    }
    ts_path = os.path.join(DATA_DIR, "defenceTimeline.ts")
    with open(ts_path, "w", encoding="utf-8") as f:
        f.write("// Auto-generated by scripts/generate_defence_audio.py\n")
        f.write("export interface SubtitleCue {\n")
        f.write("  startSec: number;\n  endSec: number;\n  startFrame: number;\n  endFrame: number;\n  text: string;\n  highlights: string[];\n}\n\n")
        f.write("export interface SceneTiming {\n")
        f.write("  id: string;\n  startSec: number;\n  endSec: number;\n  startFrame: number;\n  endFrame: number;\n  speechDur: number;\n  splitFrame?: number;\n}\n\n")
        f.write(f"export const DEFENCE_TIMELINE = {json.dumps(payload, indent=2)} as const;\n")

    print(f"Generated Shashmitha constant-speed defence audio: {total_seconds:.2f}s ({total_frames} frames @ {FPS}fps)")
    for k, s in scenes_dict.items():
        slot = s["endSec"] - s["startSec"]
        print(f"  {k:8s}: {s['startFrame']:4d} -> {s['endFrame']:4d} ({s['startSec']:.2f}s - {s['endSec']:.2f}s), speech={s['speechDur']:.2f}s / {slot:.2f}s")


if __name__ == "__main__":
    main()
