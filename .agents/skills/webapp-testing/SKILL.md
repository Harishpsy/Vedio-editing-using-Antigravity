---
name: webapp-testing
description: Run automated Playwright UI, layout, console-error, and visual screenshot checks on Remotion Studio previews, dashboards, or rendered HTML overlays. Use to verify safe zones, typography rendering, missing assets, and responsive framing before final renders.
---

# Webapp Testing Skill (Playwright UI & Visual Checks)

Use `scripts/visual_check.py` to launch headless Chromium via Playwright, load a local URL (such as Remotion Studio or dashboard server) or local HTML file, assert there are zero console/page errors, and save desktop + 9:16 mobile screenshots.

## Dependencies Installed
- `playwright` (Python) + Chromium browser

## Usage
```powershell
python scripts/visual_check.py "http://localhost:3000" --out "output/visual_checks" --viewport 1080x1920
```

### Options
- `--out <dir>`: Directory for screenshots and `check_report.json` (default: `output/visual_checks`)
- `--viewport <WxH>`: Viewport size (default: `1080x1920`; use `1920x1080` for YouTube landscape)
- `--wait <ms>`: Extra wait after networkidle for animations/fonts to settle (default: `1500`)
- `--full-page`: Capture full scrollable page screenshot

## Output
- `screenshot_<WxH>.png`: Visual capture to inspect with `read_file`.
- `check_report.json`: HTTP status, page title, console errors, failed network requests, and detected broken `<img>` elements.
