import os
import subprocess
import imageio_ffmpeg

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
SILENT_MP4 = os.path.join(ROOT, "output", "dholavira-2026", "video_short_silent.mp4")
AUDIO_WAV = os.path.join(ROOT, "public", "assets", "audio", "dholavira_short", "final_mix.wav")
FINAL_MP4 = os.path.join(ROOT, "output", "dholavira-2026", "dholavira-best-tourism-village-2026-short.mp4")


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
    size_mb = os.path.getsize(FINAL_MP4) / (1024 * 1024)
    print(f"Muxed short Reel video: {FINAL_MP4} ({size_mb:.2f} MB)")


if __name__ == "__main__":
    main()
