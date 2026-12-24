"""Apply size and position to a finished MP4 without a Remotion re-render."""

from __future__ import annotations

import os
import subprocess
from typing import Any, Dict

import imageio_ffmpeg

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

DEFAULT_LAYOUT = {"scale": 1.0, "x": 0.0, "y": 0.0}


def normalize_layout(raw: Any) -> Dict[str, float]:
    data = raw if isinstance(raw, dict) else {}
    scale = float(data.get("scale") or 1.0)
    x = float(data.get("x") or 0.0)
    y = float(data.get("y") or 0.0)
    scale = min(1.8, max(0.4, scale))
    x = min(45.0, max(-45.0, x))
    y = min(45.0, max(-45.0, y))
    return {"scale": round(scale, 3), "x": round(x, 2), "y": round(y, 2)}


def original_video_path(slug: str) -> str:
    return os.path.join(ROOT_DIR, "output", slug, f"{slug}.mp4")


def layout_video_path(slug: str) -> str:
    return os.path.join(ROOT_DIR, "output", slug, f"{slug}_layout.mp4")


def is_identity(layout: Dict[str, float]) -> bool:
    layout = normalize_layout(layout)
    return abs(layout["scale"] - 1.0) < 0.001 and abs(layout["x"]) < 0.01 and abs(layout["y"]) < 0.01


def resolve_source(job: Dict[str, Any]) -> tuple[str, str]:
    slug = str(job.get("slug") or "")
    source_url = str(job.get("sourceVideoUrl") or job.get("videoUrl") or "")
    showcase = os.path.join(ROOT_DIR, "output", "air-india-saf-2026", "AirIndia_IOCL_SAF_2026_Final.mp4")
    if source_url == "/media/showcase.mp4" or slug == "air-india-saf-2026":
        if os.path.exists(showcase):
            return showcase, "/media/showcase.mp4"
    original = original_video_path(slug)
    if os.path.exists(original):
        return original, f"/media/output/{slug}/{slug}.mp4"
    raise FileNotFoundError("Original rendered video was not found.")


def layout_public_url(slug: str) -> str:
    return f"/media/output/{slug}/{slug}_layout.mp4"


def probe_size(video_path: str) -> tuple[int, int]:
    ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
    proc = subprocess.run(
        [ffmpeg, "-i", video_path],
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
        encoding="utf-8",
        errors="replace",
    )
    import re

    match = re.search(r"Video:.*?(\d{2,5})x(\d{2,5})", proc.stderr or "")
    if not match:
        return 1080, 1920
    return int(match.group(1)), int(match.group(2))


def export_layout(src_mp4: str, dest_mp4: str, layout: Dict[str, float]) -> str:
    if not os.path.exists(src_mp4):
        raise FileNotFoundError("Original rendered video was not found.")
    layout = normalize_layout(layout)
    width, height = probe_size(src_mp4)
    scale = layout["scale"]
    offset_x = int(round(width * layout["x"] / 100.0))
    offset_y = int(round(height * layout["y"] / 100.0))
    scaled_w = max(2, int(round(width * scale)) // 2 * 2)
    scaled_h = max(2, int(round(height * scale)) // 2 * 2)
    overlay_x = int(round((width - scaled_w) / 2.0 + offset_x))
    overlay_y = int(round((height - scaled_h) / 2.0 + offset_y))
    ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
    os.makedirs(os.path.dirname(dest_mp4), exist_ok=True)
    cmd = [
        ffmpeg, "-y",
        "-i", src_mp4,
        "-f", "lavfi", "-i", f"color=c=black:s={width}x{height}:r=30",
        "-filter_complex",
        f"[0:v]scale={scaled_w}:{scaled_h}:flags=lanczos,setsar=1[v];"
        f"[1:v][v]overlay={overlay_x}:{overlay_y}:shortest=1[outv]",
        "-map", "[outv]",
        "-map", "0:a?",
        "-c:v", "libx264",
        "-preset", "veryfast",
        "-crf", "18",
        "-pix_fmt", "yuv420p",
        "-c:a", "aac",
        "-b:a", "192k",
        "-movflags", "+faststart",
        "-shortest",
        dest_mp4,
    ]
    proc = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, encoding="utf-8", errors="replace")
    if proc.returncode != 0 or not os.path.exists(dest_mp4):
        raise RuntimeError(proc.stderr[-800:] if proc.stderr else "Could not apply video size and position.")
    return dest_mp4
