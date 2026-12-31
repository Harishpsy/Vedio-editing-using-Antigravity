#!/usr/bin/env python3
"""
watch_video.py — Scene-change frame extractor, OCR checker, and Faster-Whisper transcriber.

Usage:
    python scripts/watch_video.py "path/to/video.mp4" --out "output/watch_report"
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Any


def extract_scene_keyframes(
    video_path: Path,
    keyframes_dir: Path,
    threshold: float = 0.32,
    max_frames: int = 20,
) -> tuple[dict[str, Any], list[dict[str, Any]]]:
    import cv2

    cap = cv2.VideoCapture(str(video_path))
    if not cap.isOpened():
        raise RuntimeError(f"Could not open video: {video_path}")

    fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    duration = total_frames / fps if fps > 0 else 0.0

    metadata = {
        "file": str(video_path.resolve()),
        "width": width,
        "height": height,
        "fps": round(fps, 3),
        "total_frames": total_frames,
        "duration_sec": round(duration, 3),
    }

    keyframes_dir.mkdir(parents=True, exist_ok=True)
    saved: list[dict[str, Any]] = []

    prev_hist = None
    frame_idx = 0
    min_gap_frames = max(1, int(fps * 0.75))
    last_saved_idx = -min_gap_frames

    # Sample every ~0.2s for speed
    step = max(1, int(fps * 0.2))

    while True:
        ret, frame = cap.read()
        if not ret:
            break

        if frame_idx % step == 0 or frame_idx == 0:
            hsv = cv2.cvtColor(frame, cv2.COLOR_BGR2HSV)
            hist = cv2.calcHist([hsv], [0, 1], None, [32, 32], [0, 180, 0, 256])
            cv2.normalize(hist, hist, 0, 1, cv2.NORM_MINMAX)

            diff = 1.0
            if prev_hist is not None:
                corr = cv2.compareHist(prev_hist, hist, cv2.HISTCMP_CORREL)
                diff = 1.0 - float(corr)

            if (frame_idx == 0 or diff >= threshold) and (frame_idx - last_saved_idx >= min_gap_frames):
                ts = frame_idx / fps
                out_name = f"frame_{len(saved):03d}_{ts:.2f}s.png"
                out_path = keyframes_dir / out_name
                cv2.imwrite(str(out_path), frame)
                saved.append(
                    {
                        "index": len(saved),
                        "frame": frame_idx,
                        "timestamp_sec": round(ts, 2),
                        "scene_diff": round(diff, 3),
                        "image_path": str(out_path.resolve()),
                        "ocr_text": [],
                    }
                )
                last_saved_idx = frame_idx
                if len(saved) >= max_frames:
                    break

            prev_hist = hist

        frame_idx += 1

    cap.release()
    return metadata, saved


def run_ocr_on_keyframes(keyframes: list[dict[str, Any]]) -> None:
    from rapidocr_onnxruntime import RapidOCR

    ocr = RapidOCR()
    for kf in keyframes:
        result, _ = ocr(kf["image_path"])
        lines = []
        if result:
            for item in result:
                text = item[1].strip()
                conf = float(item[2])
                if text and conf >= 0.45:
                    lines.append({"text": text, "confidence": round(conf, 3)})
        kf["ocr_text"] = lines


def _decode_audio_for_whisper(video_path: Path, sample_rate: int = 16000):
    import shutil
    import subprocess
    import numpy as np

    ffmpeg_exe = shutil.which("ffmpeg")
    if not ffmpeg_exe:
        try:
            import imageio_ffmpeg

            ffmpeg_exe = imageio_ffmpeg.get_ffmpeg_exe()
        except Exception as exc:
            raise RuntimeError("No ffmpeg executable found for audio decoding.") from exc

    cmd = [
        ffmpeg_exe,
        "-nostdin",
        "-i",
        str(video_path),
        "-f",
        "f32le",
        "-ac",
        "1",
        "-acodec",
        "pcm_f32le",
        "-ar",
        str(sample_rate),
        "-loglevel",
        "error",
        "pipe:1",
    ]
    res = subprocess.run(cmd, capture_output=True, check=False)
    if res.returncode != 0:
        err = res.stderr.decode("utf-8", errors="replace").strip()
        raise RuntimeError(f"ffmpeg audio decode failed: {err}")
    if not res.stdout:
        raise RuntimeError("No audio samples decoded (missing or empty audio track).")
    return np.frombuffer(res.stdout, dtype=np.float32).copy()


def run_whisper(video_path: Path, model_size: str = "base") -> list[dict[str, Any]]:
    from faster_whisper import WhisperModel

    audio = _decode_audio_for_whisper(video_path, sample_rate=16000)
    model = WhisperModel(model_size, device="cpu", compute_type="int8")
    segments, _info = model.transcribe(audio, word_timestamps=True, vad_filter=True)

    output = []
    for seg in segments:
        words = []
        if seg.words:
            for w in seg.words:
                words.append(
                    {
                        "word": w.word.strip(),
                        "start": round(w.start, 2),
                        "end": round(w.end, 2),
                    }
                )
        output.append(
            {
                "start": round(seg.start, 2),
                "end": round(seg.end, 2),
                "text": seg.text.strip(),
                "words": words,
            }
        )
    return output


def main() -> int:
    parser = argparse.ArgumentParser(description="Analyze a video: scene frames, OCR, and Whisper.")
    parser.add_argument("video", type=Path, help="Path to input video file (MP4/MOV/MKV)")
    parser.add_argument("--out", type=Path, default=None, help="Output directory")
    parser.add_argument("--threshold", type=float, default=0.32, help="Scene-change threshold (0.1–0.8)")
    parser.add_argument("--max-frames", type=int, default=20, help="Maximum keyframes to save")
    parser.add_argument("--whisper-model", default="base", help="Faster-Whisper model size (tiny/base/small)")
    parser.add_argument("--skip-ocr", action="store_true", help="Skip OCR pass")
    parser.add_argument("--skip-whisper", action="store_true", help="Skip Whisper transcription")
    args = parser.parse_args()

    if not args.video.exists():
        print(f"ERROR: Video not found: {args.video}", file=sys.stderr)
        return 1

    out_dir = args.out or Path("output") / "watch_report" / args.video.stem
    keyframes_dir = out_dir / "keyframes"
    out_dir.mkdir(parents=True, exist_ok=True)

    print(f"[watch] Extracting scene keyframes from {args.video} ...")
    metadata, keyframes = extract_scene_keyframes(
        args.video, keyframes_dir, threshold=args.threshold, max_frames=args.max_frames
    )
    print(f"[watch] Extracted {len(keyframes)} keyframes ({metadata['width']}x{metadata['height']}, {metadata['fps']} fps, {metadata['duration_sec']}s)")

    if not args.skip_ocr and keyframes:
        print("[watch] Running RapidOCR on keyframes ...")
        try:
            run_ocr_on_keyframes(keyframes)
        except Exception as exc:
            print(f"[watch] WARNING: OCR failed: {exc}", file=sys.stderr)

    transcript: list[dict[str, Any]] = []
    if not args.skip_whisper:
        print(f"[watch] Running Faster-Whisper ({args.whisper_model}) ...")
        try:
            transcript = run_whisper(args.video, model_size=args.whisper_model)
            print(f"[watch] Transcribed {len(transcript)} segments")
        except Exception as exc:
            print(f"[watch] WARNING: Whisper failed (no audio track or missing model?): {exc}", file=sys.stderr)

    report = {
        "metadata": metadata,
        "keyframes": keyframes,
        "transcript": transcript,
    }
    report_path = out_dir / "report.json"
    report_path.write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"[watch] Report saved to {report_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
