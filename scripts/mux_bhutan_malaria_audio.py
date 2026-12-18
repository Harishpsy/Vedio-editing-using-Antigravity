import os
import subprocess
import wave
import numpy as np
import imageio_ffmpeg

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(ROOT, "public", "assets", "audio", "bhutan_malaria")
OUTPUT_DIR = os.path.join(ROOT, "output", "bhutan-malaria-free-2026")
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()


def load_wav_float(path: str) -> np.ndarray:
    with wave.open(path, "rb") as w:
        assert w.getframerate() == 44100
        return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768.0


def main():
    voice = load_wav_float(os.path.join(AUDIO_DIR, "voiceover.wav"))
    bg = load_wav_float(os.path.join(AUDIO_DIR, "bg_music.wav"))

    n = len(voice)
    mix = voice.copy()
    bg_len = min(n, len(bg))
    bg_env = np.ones(bg_len, dtype=np.float64) * 0.40
    duck_samples = min(bg_len, int(3.0 * 44100))
    bg_env[-duck_samples:] = np.linspace(0.40, 0.0, duck_samples) ** 1.4
    mix[:bg_len] += bg[:bg_len] * bg_env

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
    final_mp4 = os.path.join(OUTPUT_DIR, "bhutan-malaria-free-2026-shorts.mp4")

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
    print(f"Muxed final Bhutan Malaria-Free Shorts: {final_mp4}")


if __name__ == "__main__":
    main()
