import json
import os
import re
import subprocess
import wave
import numpy as np
import imageio_ffmpeg

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(ROOT, "public", "assets", "audio")
OUTPUT_DIR = os.path.join(ROOT, "output", "sweden-pm-shorts")
TIMELINE_TS = os.path.join(ROOT, "src", "data", "timeline.ts")
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()


def load_wav_float(path: str) -> np.ndarray:
    with wave.open(path, "rb") as w:
        sr = w.getframerate()
        assert sr == 44100, f"Expected 44100Hz, got {sr}"
        data = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768.0
    return data


def main():
    with open(TIMELINE_TS, "r", encoding="utf-8") as f:
        text = f.read()
    m = re.search(r"export const TIMELINE = (\{.*\}) as const;", text, re.S)
    timeline = json.loads(m.group(1))
    fps = timeline["fps"]
    scenes = timeline["scenes"]

    voice = load_wav_float(os.path.join(AUDIO_DIR, "voiceover.wav"))
    bg = load_wav_float(os.path.join(AUDIO_DIR, "bg_music.wav"))
    sfx = load_wav_float(os.path.join(AUDIO_DIR, "sfx_whoosh.wav"))

    n = len(voice)
    mix = voice.copy()
    bg_len = min(n, len(bg))
    mix[:bg_len] += bg[:bg_len] * 0.65

    transition_keys = ["profile", "parliamentary", "coalition", "career", "sweden_gk", "outro"]
    for key in transition_keys:
        start_frame = max(0, scenes[key]["startFrame"] - 4)
        sample_idx = int((start_frame / fps) * 44100)
        end_idx = min(n, sample_idx + len(sfx))
        if end_idx > sample_idx:
            mix[sample_idx:end_idx] += sfx[: end_idx - sample_idx] * 0.5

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
    final_mp4 = os.path.join(OUTPUT_DIR, "ulf-kristersson-sweden-pm-shorts.mp4")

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
    print(f"Muxed final video: {final_mp4}")


if __name__ == "__main__":
    main()
