"""Generic FFmpeg muxer for CareersCloud Video Agent."""

import os
import subprocess
import imageio_ffmpeg


def mux_video_and_audio(silent_mp4: str, audio_wav: str, final_mp4: str) -> str:
    if not os.path.exists(silent_mp4):
        raise FileNotFoundError(f"Missing silent video: {silent_mp4}")
    if not os.path.exists(audio_wav):
        raise FileNotFoundError(f"Missing audio mix: {audio_wav}")

    os.makedirs(os.path.dirname(final_mp4), exist_ok=True)
    ffmpeg_exe = imageio_ffmpeg.get_ffmpeg_exe()
    subprocess.run(
        [
            ffmpeg_exe, "-y",
            "-i", silent_mp4,
            "-i", audio_wav,
            "-c:v", "copy",
            "-c:a", "aac",
            "-b:a", "192k",
            "-movflags", "+faststart",
            "-shortest",
            final_mp4,
        ],
        check=True,
    )
    size_mb = os.path.getsize(final_mp4) / (1024 * 1024)
    print(f"Muxed final video: {final_mp4} ({size_mb:.2f} MB)", flush=True)
    return final_mp4
