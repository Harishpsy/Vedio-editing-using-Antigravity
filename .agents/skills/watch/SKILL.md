---
name: watch
description: Inspect rendered videos by extracting scene-change keyframes, running OCR to verify on-screen text/spelling/safe zones, and transcribing audio with Faster-Whisper word timestamps. Use after rendering any MP4 or to audit existing footage.
---

# Watch Skill (Scene Frames, OCR & Whisper)

Use `scripts/watch_video.py` to inspect any video file automatically and emit a structured JSON report + keyframe PNGs.

## Dependencies Installed
- `opencv-python-headless` (frame extraction & scene-change detection)
- `rapidocr-onnxruntime` (fast CPU OCR on extracted keyframes)
- `faster-whisper` (CPU Whisper transcription with timestamps)

## Usage
```powershell
python scripts/watch_video.py "path/to/video.mp4" --out "output/watch_report" --whisper-model base
```

### Options
- `--out <dir>`: Output directory for keyframes and `report.json` (default: `output/watch_report/<video_stem>`)
- `--threshold <float>`: Scene-change sensitivity (default: `0.32`, lower = more keyframes)
- `--max-frames <int>`: Maximum keyframes to extract (default: `20`)
- `--skip-whisper`: Skip audio transcription (faster visual/OCR check)
- `--skip-ocr`: Skip OCR text check
- `--whisper-model <size>`: `tiny`, `base`, `small` (default: `base`)

## Output Artifacts
- `keyframes/frame_000_0.00s.png` ... scene-change stills ready to visually inspect via `read_file`.
- `report.json`: Video metadata (resolution, fps, duration), detected scenes, OCR text per frame, and Whisper transcript segments with timestamps.

## Recommended QA Checklist
1. Verify resolution/fps match target (`1080×1920` or `1920×1080`, `30 fps`).
2. Check OCR output for typos, clipped headlines, or missing BrandLogo.
3. Compare Whisper transcript timestamps against intended subtitle cues and check pacing.
4. Visually open 2–4 extracted keyframes to judge lighting, contrast, typography, and safe zones.
