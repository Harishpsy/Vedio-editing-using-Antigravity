import json
import os
import re
import subprocess
import wave
import numpy as np
import imageio_ffmpeg

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(ROOT, "public", "assets", "audio", "chess2026")
OUTPUT_DIR = os.path.join(ROOT, "output", "chess-2026")
TIMELINE_TS = os.path.join(ROOT, "src", "data", "chessTimeline.ts")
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
    m = re.search(r"export const CHESS_TIMELINE = (\{.*\}) as const;", text, re.S)
    timeline = json.loads(m.group(1))
    fps = timeline["fps"]
    scenes = timeline["scenes"]

    voice = load_wav_float(os.path.join(AUDIO_DIR, "voiceover.wav"))
    bg = load_wav_float(os.path.join(AUDIO_DIR, "bg_music.wav"))
    sfx_move = load_wav_float(os.path.join(AUDIO_DIR, "sfx_chess_move.wav"))
    sfx_hud = load_wav_float(os.path.join(AUDIO_DIR, "sfx_hud.wav"))
    sfx_impact = load_wav_float(os.path.join(AUDIO_DIR, "sfx_impact.wav"))
    sfx_whoosh = load_wav_float(os.path.join(AUDIO_DIR, "sfx_whoosh.wav"))

    n = len(voice)
    mix = voice.copy()

    # Keep chess documentary soundtrack clearly below narration
    bg_len = min(n, len(bg))
    bg_env = np.ones(bg_len, dtype=np.float64) * 0.42
    # Slightly lift BG music during silent intro
    intro_end = min(bg_len, int((scenes["scene1"]["endSec"]) * 44100))
    bg_env[:intro_end] = 0.72
    duck_samples = min(bg_len, int(2.8 * 44100))
    bg_env[-duck_samples:] = np.linspace(0.42, 0.0, duck_samples) ** 1.4
    mix[:bg_len] += bg[:bg_len] * bg_env

    # Scene 1: Intro logo reveal + chess pieces moving
    place_sfx(mix, sfx_impact, 12, fps, 0.28)
    place_sfx(mix, sfx_move, 32, fps, 0.22)
    place_sfx(mix, sfx_move, 58, fps, 0.20)
    place_sfx(mix, sfx_move, 82, fps, 0.22)

    # Scene 2: Championship Introduction
    s2 = scenes["scene2"]["startFrame"]
    place_sfx(mix, sfx_whoosh, s2, fps, 0.18)
    place_sfx(mix, sfx_impact, s2 + 18, fps, 0.22)

    # Scene 3: Key Highlights
    s3 = scenes["scene3"]["startFrame"]
    place_sfx(mix, sfx_whoosh, s3, fps, 0.16)
    place_sfx(mix, sfx_hud, s3 + 22, fps, 0.18)
    place_sfx(mix, sfx_move, s3 + 95, fps, 0.16)

    # Scene 4: Historic Achievements (Panel 02)
    s4 = scenes["scene4"]["startFrame"]
    place_sfx(mix, sfx_whoosh, s4, fps, 0.16)
    place_sfx(mix, sfx_hud, s4 + 24, fps, 0.18)

    # Scene 5: World Chess Rankings (Panel 03)
    s5 = scenes["scene5"]["startFrame"]
    place_sfx(mix, sfx_whoosh, s5, fps, 0.16)
    place_sfx(mix, sfx_hud, s5 + 22, fps, 0.18)
    place_sfx(mix, sfx_hud, s5 + 75, fps, 0.16)

    # Scene 6: Total Prize Fund
    s6 = scenes["scene6"]["startFrame"]
    place_sfx(mix, sfx_whoosh, s6, fps, 0.16)
    place_sfx(mix, sfx_impact, s6 + 18, fps, 0.22)

    # Scene 7: FIDE Organisation (Panel 05)
    s7 = scenes["scene7"]["startFrame"]
    place_sfx(mix, sfx_whoosh, s7, fps, 0.16)
    place_sfx(mix, sfx_hud, s7 + 22, fps, 0.18)

    # Scene 8: CareersCloud Ending
    s8 = scenes["scene8"]["startFrame"]
    place_sfx(mix, sfx_whoosh, s8, fps, 0.16)
    place_sfx(mix, sfx_impact, s8 + 20, fps, 0.24)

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
    final_mp4 = os.path.join(OUTPUT_DIR, "world-chess-championship-2026-shorts.mp4")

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
    print(f"Muxed final World Chess Championship 2026 video: {final_mp4}")


if __name__ == "__main__":
    main()
