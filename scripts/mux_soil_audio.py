import json
import os
import re
import subprocess
import wave
import numpy as np
import imageio_ffmpeg

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(ROOT, "public", "assets", "audio", "soil")
OUTPUT_DIR = os.path.join(ROOT, "output", "world-soil-day-2026")
TIMELINE_TS = os.path.join(ROOT, "src", "data", "soilTimeline.ts")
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
    m = re.search(r"export const SOIL_TIMELINE = (\{.*\}) as const;", text, re.S)
    timeline = json.loads(m.group(1))
    fps = timeline["fps"]
    scenes = timeline["scenes"]

    voice = load_wav_float(os.path.join(AUDIO_DIR, "voiceover.wav"))
    bg = load_wav_float(os.path.join(AUDIO_DIR, "bg_music.wav"))
    sfx_whoosh = load_wav_float(os.path.join(AUDIO_DIR, "sfx_whoosh.wav"))
    sfx_soil = load_wav_float(os.path.join(AUDIO_DIR, "sfx_soil.wav"))
    sfx_pop = load_wav_float(os.path.join(AUDIO_DIR, "sfx_pop.wav"))
    sfx_impact = load_wav_float(os.path.join(AUDIO_DIR, "sfx_impact.wav"))

    n = len(voice)
    mix = voice.copy()
    bg_len = min(n, len(bg))
    mix[:bg_len] += bg[:bg_len] * 0.60

    # Gentle whoosh transitions between scenes
    for key in ["theme", "overview", "background", "celebration", "fao", "closing"]:
        if key in scenes:
            place_sfx(mix, sfx_whoosh, max(0, scenes[key]["startFrame"] - 4), fps, 0.48)

    # Soft soil movement SFX on intro root reveal & theme split-screen
    place_sfx(mix, sfx_soil, scenes["intro"]["startFrame"] + 18, fps, 0.50)
    place_sfx(mix, sfx_soil, scenes["theme"]["startFrame"] + 20, fps, 0.45)

    # Subtle notification chimes for fact reveals
    for key, offsets in [
        ("overview", [14, 34, 54]),
        ("background", [18, 42, 62, 82]),
        ("celebration", [18, 38, 60]),
        ("fao", [16, 34, 52]),
    ]:
        if key in scenes:
            base = scenes[key]["startFrame"]
            for off in offsets:
                place_sfx(mix, sfx_pop, base + off, fps, 0.45)

    # Premium impact sounds for both International Award reveals
    awards_start = scenes["awards"]["startFrame"]
    split_frame = scenes["awards"].get("splitFrame", 150)
    place_sfx(mix, sfx_impact, awards_start, fps, 0.65)
    place_sfx(mix, sfx_impact, awards_start + split_frame, fps, 0.65)

    peak = np.max(np.abs(mix))
    if peak > 0.96:
        mix = mix * (0.96 / peak)

    master_wav = os.path.join(OUTPUT_DIR, "world_soil_day_master_audio.wav")
    pcm = np.int16(np.clip(mix, -1.0, 1.0) * 32767)
    with wave.open(master_wav, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(44100)
        w.writeframes(pcm.tobytes())

    silent_mp4 = os.path.join(OUTPUT_DIR, "world_soil_day_silent.mp4")
    final_mp4 = os.path.join(OUTPUT_DIR, "world-soil-day-2026-reel.mp4")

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
    print(f"Muxed final World Soil Day 2026 Reel: {final_mp4}")


if __name__ == "__main__":
    main()
