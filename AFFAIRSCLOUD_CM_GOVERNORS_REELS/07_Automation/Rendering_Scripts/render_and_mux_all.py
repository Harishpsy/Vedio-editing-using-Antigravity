"""
Renders all 4 AffairsCloud CMs & Governors Reels via Remotion (--gl=angle)
and muxes each with its stereo music track via FFmpeg into 01_Final_Videos/.
"""
import os
import subprocess
import sys
import imageio_ffmpeg

BASE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ROOT = os.path.dirname(BASE)
OUT_WORK = os.path.join(ROOT, "output", "cm_governors")
FINAL_DIR = os.path.join(BASE, "01_Final_Videos")
AUDIO_DIR = os.path.join(ROOT, "public", "assets", "audio", "cm_governors")
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()

os.makedirs(OUT_WORK, exist_ok=True)
os.makedirs(FINAL_DIR, exist_ok=True)

PARTS = [
    ("CMGovernorsPart01", "Part_01", "Final_Reel_Part_01.mp4"),
    ("CMGovernorsPart02", "Part_02", "Final_Reel_Part_02.mp4"),
    ("CMGovernorsPart03", "Part_03", "Final_Reel_Part_03.mp4"),
    ("CMGovernorsPart04", "Part_04", "Final_Reel_Part_04.mp4"),
]


def main():
    selected = sys.argv[1:] if len(sys.argv) > 1 else [p[1] for p in PARTS]
    for comp_id, part_id, final_name in PARTS:
        if part_id not in selected:
            continue
        silent_mp4 = os.path.join(OUT_WORK, f"{part_id}_silent.mp4")
        mix_wav = os.path.join(AUDIO_DIR, f"{part_id}_mix.wav")
        final_mp4 = os.path.join(FINAL_DIR, final_name)

        print(f"\n=== Rendering {comp_id} -> {silent_mp4} ===", flush=True)
        cmd_render = (
            f'npx remotion render src/index.ts {comp_id} "{silent_mp4}" '
            f"--codec=h264 --image-format=png --pixel-format=yuv420p --crf=16 --gl=angle --concurrency=4"
        )
        subprocess.run(cmd_render, cwd=ROOT, shell=True, check=True)

        print(f"=== Muxing {part_id} -> {final_mp4} ===", flush=True)
        subprocess.run(
            [
                FFMPEG, "-y",
                "-i", silent_mp4,
                "-i", mix_wav,
                "-c:v", "copy",
                "-c:a", "aac",
                "-b:a", "192k",
                "-movflags", "+faststart",
                "-shortest",
                final_mp4,
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        sz_mb = os.path.getsize(final_mp4) / (1024 * 1024)
        print(f"[DONE] {final_mp4} ({sz_mb:.2f} MB)", flush=True)


if __name__ == "__main__":
    main()
