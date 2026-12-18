import json
import os
import re
import subprocess
import wave
import numpy as np
import imageio_ffmpeg

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(ROOT, "public", "assets", "audio", "pavan_kapoor")
OUTPUT_DIR = os.path.join(ROOT, "output", "pavan-kapoor-2026")
TIMELINE_TS = os.path.join(ROOT, "src", "data", "pavanKapoorTimeline.ts")
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()


def load_wav_float(path: str) -> np.ndarray:
    with wave.open(path, "rb") as w:
        sr = w.getframerate()
        assert sr == 44100, f"Expected 44100Hz, got {sr}"
        data = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768.0
    return data


def place_sfx(mix: np.ndarray, sfx: np.ndarray, frame_idx: int, fps: int, gain: float):
    sample_idx = max(0, int((frame_idx / fps) * 44100))
    end_idx = min(len(mix), sample_idx + len(sfx))
    if end_idx > sample_idx:
        mix[sample_idx:end_idx] += sfx[: end_idx - sample_idx] * gain


def main():
    with open(TIMELINE_TS, "r", encoding="utf-8") as f:
        text = f.read()
    m = re.search(r"export const PAVAN_KAPOOR_TIMELINE = (\{.*\}) as const;", text, re.S)
    timeline = json.loads(m.group(1))
    fps = timeline["fps"]
    scenes = timeline["scenes"]

    voice = load_wav_float(os.path.join(AUDIO_DIR, "voiceover.wav"))
    bg = load_wav_float(os.path.join(AUDIO_DIR, "bg_music.wav"))
    sfx_hud = load_wav_float(os.path.join(AUDIO_DIR, "sfx_hud.wav"))
    sfx_impact = load_wav_float(os.path.join(AUDIO_DIR, "sfx_impact.wav"))
    sfx_whoosh = load_wav_float(os.path.join(AUDIO_DIR, "sfx_whoosh.wav"))

    n = len(voice)
    mix = voice.copy()

    # Keep orchestral documentary soundtrack clearly under narration
    bg_len = min(n, len(bg))
    bg_env = np.ones(bg_len, dtype=np.float64) * 0.44
    duck_samples = min(bg_len, int(3.0 * 44100))
    bg_env[-duck_samples:] = np.linspace(0.44, 0.0, duck_samples) ** 1.4
    mix[:bg_len] += bg[:bg_len] * bg_env

    # Scene 1: Intro headline impact
    place_sfx(mix, sfx_impact, 14, fps, 0.24)

    # Scene 2: Appointment overview
    s2 = scenes["scene2"]["startFrame"]
    place_sfx(mix, sfx_whoosh, s2, fps, 0.16)
    place_sfx(mix, sfx_hud, s2 + 22, fps, 0.20)
    place_sfx(mix, sfx_hud, s2 + 80, fps, 0.18)

    # Scene 3: About & Interim Assignment
    s3 = scenes["scene3"]["startFrame"]
    place_sfx(mix, sfx_whoosh, s3, fps, 0.16)
    place_sfx(mix, sfx_hud, s3 + 25, fps, 0.20)
    place_sfx(mix, sfx_hud, s3 + 115, fps, 0.20)

    # Scene 4: Africa & Israel map routes
    s4 = scenes["scene4"]["startFrame"]
    place_sfx(mix, sfx_whoosh, s4, fps, 0.16)
    place_sfx(mix, sfx_hud, s4 + 28, fps, 0.20)
    place_sfx(mix, sfx_hud, s4 + 125, fps, 0.20)

    # Scene 5: UAE & Russia map routes
    s5 = scenes["scene5"]["startFrame"]
    place_sfx(mix, sfx_whoosh, s5, fps, 0.16)
    place_sfx(mix, sfx_hud, s5 + 28, fps, 0.20)
    place_sfx(mix, sfx_hud, s5 + 125, fps, 0.20)

    # Scene 6: Cinematic ending
    s6 = scenes["scene6"]["startFrame"]
    place_sfx(mix, sfx_whoosh, s6, fps, 0.16)
    place_sfx(mix, sfx_impact, s6 + 30, fps, 0.24)

    peak = np.max(np.abs(mix))
    if peak > 0.95:
        mix = mix * (0.95 / peak)

    master_wav = os.path.join(OUTPUT_DIR, "master_audio.wav")
    pcm = np.int16(np.clip(mix, -1.0, 1.0) * 32767)
    with wave.open(master_wav, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(44100)
        w.writeframes(pcm.tobytes())

    silent_mp4 = os.path.join(OUTPUT_DIR, "video_silent.mp4")
    final_mp4 = os.path.join(OUTPUT_DIR, "pavan-kapoor-foreign-secretary-2026-shorts.mp4")

    subprocess.run(
        [
            FFMPEG, "-y",
            "-i", silent_mp4,
            "-i", master_wav,
            "-c:v", "copy",
            "-c:a", "aac",
            "-b:a", "192k",
            "-shortest",
            "-movflags", "+faststart",
            final_mp4,
        ],
        check=True,
    )
    print(f"Muxed final 45s Pavan Kapoor Foreign Secretary Shorts: {final_mp4}")


if __name__ == "__main__":
    main()
