import json
import os
import re
import subprocess
import wave
import numpy as np
import imageio_ffmpeg

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(ROOT, "public", "assets", "audio", "snow_leopard")
OUTPUT_DIR = os.path.join(ROOT, "output", "snow-leopard-2026")
TIMELINE_TS = os.path.join(ROOT, "src", "data", "snowLeopardTimeline.ts")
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
    m = re.search(r"export const SNOW_LEOPARD_TIMELINE = (\{.*\}) as const;", text, re.S)
    timeline = json.loads(m.group(1))
    fps = timeline["fps"]
    scenes = timeline["scenes"]

    voice = load_wav_float(os.path.join(AUDIO_DIR, "voiceover.wav"))
    bg = load_wav_float(os.path.join(AUDIO_DIR, "bg_music.wav"))
    sfx_pop = load_wav_float(os.path.join(AUDIO_DIR, "sfx_pop.wav"))
    sfx_impact = load_wav_float(os.path.join(AUDIO_DIR, "sfx_impact.wav"))
    sfx_wind = load_wav_float(os.path.join(AUDIO_DIR, "sfx_wind.wav"))

    n = len(voice)
    mix = voice.copy()
    bg_len = min(n, len(bg))
    bg_env = np.ones(bg_len, dtype=np.float64) * 0.55
    duck_samples = min(bg_len, int(4.5 * 44100))
    bg_env[-duck_samples:] = np.linspace(0.55, 0.0, duck_samples) ** 1.5
    mix[:bg_len] += bg[:bg_len] * bg_env

    # Scene 1: Dramatic opening impact + mountain wind
    place_sfx(mix, sfx_impact, 10, fps, 0.52)
    place_sfx(mix, sfx_wind, 4, fps, 0.35)

    # Subtle stat pops for key numbers
    s2 = scenes["scene2"]["startFrame"]
    place_sfx(mix, sfx_pop, s2 + 12, fps, 0.32)
    place_sfx(mix, sfx_pop, s2 + 46, fps, 0.32)
    place_sfx(mix, sfx_pop, s2 + 82, fps, 0.32)

    s3 = scenes["scene3"]["startFrame"]
    place_sfx(mix, sfx_pop, s3 + 16, fps, 0.32)
    place_sfx(mix, sfx_pop, s3 + 38, fps, 0.32)
    place_sfx(mix, sfx_impact, s3 + 148, fps, 0.40)

    s4 = scenes["scene4"]["startFrame"]
    place_sfx(mix, sfx_wind, s4 + 6, fps, 0.30)
    place_sfx(mix, sfx_pop, s4 + 58, fps, 0.30)

    s6 = scenes["scene6"]["startFrame"]
    place_sfx(mix, sfx_pop, s6 + 26, fps, 0.34)

    s7 = scenes["scene7"]["startFrame"]
    place_sfx(mix, sfx_impact, s7 + 8, fps, 0.42)

    peak = np.max(np.abs(mix))
    if peak > 0.96:
        mix = mix * (0.96 / peak)

    master_wav = os.path.join(OUTPUT_DIR, "snow_leopard_master_audio.wav")
    pcm = np.int16(np.clip(mix, -1.0, 1.0) * 32767)
    with wave.open(master_wav, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(44100)
        w.writeframes(pcm.tobytes())

    silent_mp4 = os.path.join(OUTPUT_DIR, "snow_leopard_silent.mp4")
    final_mp4 = os.path.join(OUTPUT_DIR, "snow-leopard-iucn-2026-reel.mp4")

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
    print(f"Muxed final Snow Leopard IUCN 2026 Reel: {final_mp4}")


if __name__ == "__main__":
    main()
