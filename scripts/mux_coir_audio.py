import os
import subprocess
import imageio_ffmpeg

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
OUT_DIR = os.path.join(ROOT, "output", "coir-vikas-yojana-2026")
SILENT_MP4 = os.path.join(OUT_DIR, "video_silent.mp4")
AUDIO_WAV = os.path.join(OUT_DIR, "final_mix.wav")
FINAL_MP4 = os.path.join(OUT_DIR, "coir_vikas_yojana_final.mp4")


def main():
    if not os.path.exists(SILENT_MP4):
        raise FileNotFoundError(f"Missing {SILENT_MP4}")
    if not os.path.exists(AUDIO_WAV):
        raise FileNotFoundError(f"Missing {AUDIO_WAV}")

    subprocess.run(
        [
            FFMPEG, "-y",
            "-i", SILENT_MP4,
            "-i", AUDIO_WAV,
            "-c:v", "copy",
            "-c:a", "aac",
            "-b:a", "192k",
            "-movflags", "+faststart",
            "-shortest",
            FINAL_MP4,
        ],
        check=True,
    )
    print("Muxed final video:", FINAL_MP4)


if __name__ == "__main__":
    main()
