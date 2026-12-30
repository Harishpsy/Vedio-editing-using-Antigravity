import os
import subprocess
import imageio_ffmpeg

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "output", "air-india-saf-2026")
SILENT_MP4 = os.path.join(OUT_DIR, "video_silent.mp4")
MIX_WAV = os.path.join(OUT_DIR, "final_mix.wav")
FINAL_MP4 = os.path.join(OUT_DIR, "AirIndia_IOCL_SAF_2026_Final.mp4")

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()


def main():
    if not os.path.exists(SILENT_MP4):
        raise FileNotFoundError(f"Missing silent video: {SILENT_MP4}")
    if not os.path.exists(MIX_WAV):
        raise FileNotFoundError(f"Missing mixed audio: {MIX_WAV}")

    cmd = [
        FFMPEG,
        "-y",
        "-i", SILENT_MP4,
        "-i", MIX_WAV,
        "-c:v", "copy",
        "-c:a", "aac",
        "-b:a", "192k",
        "-movflags", "+faststart",
        "-shortest",
        FINAL_MP4,
    ]
    subprocess.run(cmd, check=True)
    size_mb = os.path.getsize(FINAL_MP4) / (1024 * 1024)
    print(f"Muxed final MP4: {FINAL_MP4} ({size_mb:.2f} MB)", flush=True)


if __name__ == "__main__":
    main()
