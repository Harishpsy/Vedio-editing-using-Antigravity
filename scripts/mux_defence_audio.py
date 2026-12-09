import json
import os
import re
import shutil
import subprocess
import wave
import numpy as np
import imageio_ffmpeg

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(ROOT, "public", "assets", "audio", "defence")
OUTPUT_DIR = os.path.join(ROOT, "output", "drdo-srijan-2026")
TIMELINE_TS = os.path.join(ROOT, "src", "data", "defenceTimeline.ts")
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
    m = re.search(r"export const DEFENCE_TIMELINE = (\{.*\}) as const;", text, re.S)
    timeline = json.loads(m.group(1))
    fps = timeline["fps"]
    scenes = timeline["scenes"]

    voice = load_wav_float(os.path.join(AUDIO_DIR, "voiceover.wav"))
    bg = load_wav_float(os.path.join(AUDIO_DIR, "bg_music.wav"))
    sfx_hud = load_wav_float(os.path.join(AUDIO_DIR, "sfx_hud.wav"))

    n = len(voice)
    mix = voice.copy()
    bg_len = min(n, len(bg))
    bg_env = np.ones(bg_len, dtype=np.float64) * 0.56
    duck_samples = min(bg_len, int(4.8 * 44100))
    bg_env[-duck_samples:] = np.linspace(0.56, 0.0, duck_samples) ** 1.5
    mix[:bg_len] += bg[:bg_len] * bg_env

    # Subtle pure-tone HUD accents only (no noise/whoosh/turbine/breath SFX)
    place_sfx(mix, sfx_hud, 45, fps, 0.25)

    s2 = scenes["scene2"]["startFrame"]
    place_sfx(mix, sfx_hud, s2 + 12, fps, 0.25)

    s3 = scenes["scene3"]["startFrame"]
    place_sfx(mix, sfx_hud, s3 + 6, fps, 0.25)

    s4 = scenes["scene4"]["startFrame"]
    place_sfx(mix, sfx_hud, s4 + 24, fps, 0.25)
    place_sfx(mix, sfx_hud, s4 + 90, fps, 0.25)
    place_sfx(mix, sfx_hud, s4 + 150, fps, 0.25)

    s5 = scenes["scene5"]["startFrame"]
    place_sfx(mix, sfx_hud, s5 + 15, fps, 0.25)

    s6 = scenes["scene6"]["startFrame"]
    place_sfx(mix, sfx_hud, s6 + 120, fps, 0.25)

    peak = np.max(np.abs(mix))
    if peak > 0.96:
        mix = mix * (0.96 / peak)

    master_wav = os.path.join(OUTPUT_DIR, "master_audio.wav")
    pcm = np.int16(np.clip(mix, -1.0, 1.0) * 32767)
    with wave.open(master_wav, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(44100)
        w.writeframes(pcm.tobytes())

    silent_mp4 = os.path.join(OUTPUT_DIR, "video_silent.mp4")
    final_mp4_v2 = os.path.join(OUTPUT_DIR, "drdo-srijan-2026-reel-v2.mp4")
    final_mp4 = os.path.join(OUTPUT_DIR, "drdo-srijan-2026-reel.mp4")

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
            final_mp4_v2,
        ],
        check=True,
    )
    print(f"Muxed final 60s DRDO SRIJAN 2026 Reel: {final_mp4_v2}")

    try:
        shutil.copy2(final_mp4_v2, final_mp4)
        print(f"Updated {final_mp4}")
    except (PermissionError, OSError) as exc:
        print(f"Skipped updating {final_mp4} (locked by another process: {exc})")


if __name__ == "__main__":
    main()
