#!/usr/bin/env python3
"""
build_fullscreen_tracked_reel.py — Two-pass pipeline:
  --pass assemble : Build true full-screen 1080x1920 (9:16) pan-and-scan MP4
                    from superman_train.mp4 + save grid reference frames per shot.
  --pass track    : Run OpenCV TrackerCSRT frame-by-frame across every shot,
                    smooth trajectories, export src/data/superheroTracks.json,
                    and save tracking_qa.jpg showing start/mid/end anchor positions.
"""
from __future__ import annotations

import argparse
import json
import math
from pathlib import Path

import cv2
import numpy as np

SRC = Path(r"e:\Vedio editing using Antigravity\public\assets\videos\superman_train.mp4")
OUT_VIDEO = Path(r"e:\Vedio editing using Antigravity\public\assets\videos\superman_fullscreen.mp4")
OUT_TRACKS = Path(r"e:\Vedio editing using Antigravity\src\data\superheroTracks.json")
SCRATCH = Path(r"C:\Users\Lenovo Desktop 03\.gemini\antigravity\brain\54196685-7d13-4a84-a4e3-4a2db36ce50b\scratch\superman_v3")

OUT_W, OUT_H, FPS = 1080, 1920, 30

# (id, src_start_sec, out_frames, playback_rate, cx_start, cx_end)
SHOTS = [
    ("S0_tunnel", 9.60, 45, 0.82, 0.50, 0.50),
    ("S1_train_head", 0.43, 42, 0.52, 0.52, 0.50),
    ("S2_passenger", 19.12, 63, 0.64, 0.46, 0.54),
    ("S3_hero_fly", 20.65, 48, 0.96, 0.50, 0.50),
    ("S4_standoff", 28.00, 42, 0.58, 0.25, 0.58),
    ("S5_impact", 31.33, 60, 0.95, 0.25, 0.42),
    ("S6_brace", 40.68, 48, 0.98, 0.46, 0.48),
    ("S7_stopped", 49.60, 57, 1.00, 0.47, 0.47),
    ("S8_saved", 62.80, 75, 1.00, 0.36, 0.50),
    ("S9_tail", 64.50, 66, 0.40, 0.45, 0.45),
]


def smoothstep(p: float) -> float:
    p = max(0.0, min(1.0, p))
    return p * p * (3.0 - 2.0 * p)


def pass_assemble() -> None:
    SCRATCH.mkdir(parents=True, exist_ok=True)
    cap = cv2.VideoCapture(str(SRC))
    src_fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    src_w = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    src_h = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    crop_w = int(round(src_h * 9.0 / 16.0))  # 405 px for 720p

    # Write intermediate lossless/high-quality video then transcode with ffmpeg for H.264 compatibility
    tmp_avi = SCRATCH / "fullscreen_raw.mp4"
    writer = cv2.VideoWriter(str(tmp_avi), cv2.VideoWriter_fourcc(*"mp4v"), FPS, (OUT_W, OUT_H))

    seed_tiles = []
    global_f = 0
    shot_ranges = []

    for shot_id, s_start, n_frames, rate, cx0, cx1 in SHOTS:
        start_g = global_f
        for i in range(n_frames):
            t_src = s_start + (i / FPS) * rate
            src_idx = max(0, int(round(t_src * src_fps)))
            cap.set(cv2.CAP_PROP_POS_FRAMES, src_idx)
            ret, frame = cap.read()
            if not ret:
                frame = np.zeros((src_h, src_w, 3), dtype=np.uint8)
            p = i / max(1, n_frames - 1)
            cx_frac = cx0 + (cx1 - cx0) * smoothstep(p)
            cx = int(round(cx_frac * src_w))
            x0 = max(0, min(src_w - crop_w, cx - crop_w // 2))
            crop = frame[:, x0 : x0 + crop_w]
            resized = cv2.resize(crop, (OUT_W, OUT_H), interpolation=cv2.INTER_CUBIC)
            # Subtle cinema sharpening + contrast pop for full-screen mobile punch
            blur = cv2.GaussianBlur(resized, (0, 0), 1.4)
            sharp = cv2.addWeighted(resized, 1.24, blur, -0.24, 0)
            sharp = np.clip(sharp.astype(np.float32) * 1.04 + 2.0, 0, 255).astype(np.uint8)
            writer.write(sharp)

            if shot_id != "S9_tail" and i in (0, n_frames // 2, n_frames - 1):
                tile = cv2.resize(sharp, (270, 480))
                # Draw 10% coordinate grid (every 108px X, 192px Y)
                for g in range(1, 10):
                    gx = int(270 * g / 10)
                    gy = int(480 * g / 10)
                    col = (0, 255, 255) if g == 5 else (140, 140, 140)
                    cv2.line(tile, (gx, 0), (gx, 480), col, 1)
                    cv2.line(tile, (0, gy), (270, gy), col, 1)
                cv2.rectangle(tile, (0, 0), (270, 28), (0, 0, 0), -1)
                tag = "start" if i == 0 else ("mid" if i == n_frames // 2 else "end")
                cv2.putText(tile, f"{shot_id} {tag} f={global_f}", (6, 20), cv2.FONT_HERSHEY_SIMPLEX, 0.43, (0, 255, 255), 1)
                seed_tiles.append(tile)
            global_f += 1
        shot_ranges.append({"id": shot_id, "startFrame": start_g, "endFrame": global_f - 1, "frames": n_frames})

    cap.release()
    writer.release()

    # Re-encode cleanly with libx264 (-g 15, yuv420p, crf 15)
    import shutil, subprocess, os
    ffmpeg_exe = shutil.which("ffmpeg")
    if not ffmpeg_exe:
        import imageio_ffmpeg
        ffmpeg_exe = imageio_ffmpeg.get_ffmpeg_exe()
    subprocess.run(
        [ffmpeg_exe, "-y", "-i", str(tmp_avi), "-c:v", "libx264", "-preset", "fast", "-crf", "15", "-g", "15", "-pix_fmt", "yuv420p", "-an", str(OUT_VIDEO), "-loglevel", "error"],
        check=True,
    )
    (SCRATCH / "shot_ranges.json").write_text(json.dumps(shot_ranges, indent=2), encoding="utf-8")

    # Arrange 9 shots x 3 tiles (start/mid/end) = 27 tiles -> 3 rows of 9? Better: 5 rows? Make 6 cols x 5 rows? Wait: 9 rows of 3 too tall. Do 3 rows of 9 -> 2430x1440!
    rows = []
    for r in range(0, len(seed_tiles), 9):
        chunk = seed_tiles[r : r + 9]
        while len(chunk) < 9:
            chunk.append(np.zeros((480, 270, 3), dtype=np.uint8))
        rows.append(np.hstack(chunk))
    sheet = np.vstack(rows)
    sheet_path = SCRATCH / "seed_grid.jpg"
    cv2.imwrite(str(sheet_path), sheet)
    print(f"ASSEMBLED: {OUT_VIDEO} ({global_f} frames) | SEED_GRID: {sheet_path} {sheet.shape}")


def smooth_points(pts: list[tuple[float, float]], window: int = 7) -> list[tuple[int, int]]:
    arr = np.array(pts, dtype=np.float64)
    n = len(arr)
    if n < 3:
        return [(int(round(x)), int(round(y))) for x, y in arr]
    pad = window // 2
    out = []
    for i in range(n):
        a = max(0, i - pad)
        b = min(n, i + pad + 1)
        out.append((int(round(arr[a:b, 0].mean())), int(round(arr[a:b, 1].mean()))))
    return out


def clamp_xy(x: float, y: float, margin_x: int = 175, min_y: int = 430, max_y: int = 1400) -> tuple[float, float]:
    return (max(margin_x, min(OUT_W - margin_x, x)), max(min_y, min(max_y, y)))


def pass_track() -> None:
    """
    Runs OpenCV TrackerCSRT per-frame on verified target bounding boxes
    inside superman_fullscreen.mp4 (1080x1920) and saves smoothed anchor coordinates.
    """
    config_path = SCRATCH / "track_seeds.json"
    if not config_path.exists():
        raise FileNotFoundError(f"Missing {config_path}; inspect seed_grid.jpg and write verified seeds first.")
    specs = json.loads(config_path.read_text(encoding="utf-8"))

    cap = cv2.VideoCapture(str(OUT_VIDEO))
    frames = []
    while True:
        ret, f = cap.read()
        if not ret:
            break
        frames.append(f)
    cap.release()
    print(f"LOADED {len(frames)} frames from {OUT_VIDEO}")

    tracks_out = []
    qa_tiles = []

    for spec in specs:
        sf = int(spec["startFrame"])
        ef = int(spec["endFrame"])
        # bbox in [x, y, w, h] on 1080x1920
        bx, by, bw, bh = spec["bbox"]
        ox, oy = spec.get("offset", [0, 0])
        track_scale = 0.5  # Track at 540x960 for blazing speed & identical accuracy!

        tracker = cv2.TrackerCSRT_create() if hasattr(cv2, "TrackerCSRT_create") else cv2.legacy.TrackerCSRT_create()
        f0 = cv2.resize(frames[sf], (int(OUT_W * track_scale), int(OUT_H * track_scale)))
        init_box = (int(bx * track_scale), int(by * track_scale), int(bw * track_scale), int(bh * track_scale))
        tracker.init(f0, init_box)

        raw_pts = []
        raw_boxes = []
        last_box = init_box
        for fi in range(sf, ef + 1):
            if fi == sf:
                box = init_box
            else:
                small = cv2.resize(frames[fi], (int(OUT_W * track_scale), int(OUT_H * track_scale)))
                ok, nb = tracker.update(small)
                box = nb if ok else last_box
                if ok:
                    last_box = nb
            rx, ry, rw, rh = [v / track_scale for v in box]
            cx = rx + rw / 2.0 + ox
            cy = ry + rh / 2.0 + oy
            raw_pts.append(clamp_xy(cx, cy))
            raw_boxes.append((int(rx), int(ry), int(rw), int(rh)))

        smoothed = smooth_points(raw_pts, window=spec.get("smoothWindow", 9))
        tracks_out.append({
            "id": spec["id"],
            "text": spec["text"],
            "subtext": spec.get("subtext"),
            "style": spec["style"],
            "pointer": spec.get("pointer", "down"),
            "showLogo": spec.get("showLogo", False),
            "scale": spec.get("scale", 0.9),
            "startFrame": sf,
            "endFrame": ef,
            "points": smoothed,  # [[x, y], ...] length = ef - sf + 1
        })

        # Draw start/mid/end QA tiles
        for idx in (0, len(smoothed) // 2, len(smoothed) - 1):
            fi = sf + idx
            vis = frames[fi].copy()
            rx, ry, rw, rh = raw_boxes[idx]
            ax, ay = smoothed[idx]
            cv2.rectangle(vis, (rx, ry), (rx + rw, ry + rh), (0, 255, 0), 5)
            cv2.circle(vis, (ax, ay), 16, (0, 0, 255), -1)
            cv2.line(vis, (rx + rw // 2, ry + rh // 2), (ax, ay), (255, 255, 0), 4)
            tile = cv2.resize(vis, (240, 427))
            cv2.rectangle(tile, (0, 0), (240, 26), (0, 0, 0), -1)
            cv2.putText(tile, f"{spec['id']} f={fi}", (5, 19), cv2.FONT_HERSHEY_SIMPLEX, 0.42, (0, 255, 255), 1)
            qa_tiles.append(tile)

    OUT_TRACKS.parent.mkdir(parents=True, exist_ok=True)
    OUT_TRACKS.write_text(json.dumps({"totalFrames": len(frames), "fps": FPS, "width": OUT_W, "height": OUT_H, "tracks": tracks_out}, indent=1), encoding="utf-8")

    # Pack QA tiles into 6-column grid
    cols = 6
    rows = []
    for r in range(0, len(qa_tiles), cols):
        chunk = qa_tiles[r : r + cols]
        while len(chunk) < cols:
            chunk.append(np.zeros((427, 240, 3), dtype=np.uint8))
        rows.append(np.hstack(chunk))
    qa_path = SCRATCH / "tracking_qa.jpg"
    cv2.imwrite(str(qa_path), np.vstack(rows))
    print(f"TRACKED {len(tracks_out)} objects -> {OUT_TRACKS} | QA: {qa_path}")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--pass", dest="mode", choices=["assemble", "track"], required=True)
    args = ap.parse_args()
    if args.mode == "assemble":
        pass_assemble()
    else:
        pass_track()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
