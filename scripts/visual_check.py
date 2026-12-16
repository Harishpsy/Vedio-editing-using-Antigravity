#!/usr/bin/env python3
"""
visual_check.py — Headless Playwright UI, console-error, broken-image, and screenshot check.

Usage:
    python scripts/visual_check.py "http://localhost:3000" --viewport 1080x1920 --out "output/visual_checks"
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path


def parse_viewport(raw: str) -> tuple[int, int]:
    parts = raw.lower().split("x")
    if len(parts) != 2:
        raise ValueError(f"Invalid viewport '{raw}', expected WxH (e.g. 1080x1920)")
    return int(parts[0]), int(parts[1])


def main() -> int:
    parser = argparse.ArgumentParser(description="Playwright visual & console check for web/Remotion previews.")
    parser.add_argument("target", help="URL (http://...) or local HTML file path")
    parser.add_argument("--out", type=Path, default=Path("output") / "visual_checks", help="Output directory")
    parser.add_argument("--viewport", default="1080x1920", help="Viewport WxH (default: 1080x1920)")
    parser.add_argument("--wait", type=int, default=1500, help="Extra wait ms after load")
    parser.add_argument("--full-page", action="store_true", help="Capture full scrollable page")
    args = parser.parse_args()

    width, height = parse_viewport(args.viewport)
    url = args.target
    if not url.startswith(("http://", "https://", "file://")):
        url = Path(url).resolve().as_uri()

    args.out.mkdir(parents=True, exist_ok=True)
    screenshot_path = args.out / f"screenshot_{width}x{height}.png"

    from playwright.sync_api import sync_playwright

    console_errors: list[str] = []
    page_errors: list[str] = []
    failed_requests: list[str] = []

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context(viewport={"width": width, "height": height})
        page = context.new_page()

        page.on("console", lambda msg: console_errors.append(msg.text) if msg.type == "error" else None)
        page.on("pageerror", lambda err: page_errors.append(str(err)))
        page.on("requestfailed", lambda req: failed_requests.append(f"{req.url} ({req.failure})"))

        resp = page.goto(url, wait_until="networkidle", timeout=30000)
        status = resp.status if resp else None
        if args.wait > 0:
            page.wait_for_timeout(args.wait)

        broken_images = page.evaluate(
            """() => Array.from(document.querySelectorAll('img'))
                .filter(img => !img.complete || img.naturalWidth === 0)
                .map(img => img.src)"""
        )
        title = page.title()
        page.screenshot(path=str(screenshot_path), full_page=args.full_page)
        browser.close()

    report = {
        "url": url,
        "status": status,
        "title": title,
        "viewport": f"{width}x{height}",
        "screenshot": str(screenshot_path.resolve()),
        "console_errors": console_errors,
        "page_errors": page_errors,
        "failed_requests": failed_requests,
        "broken_images": broken_images,
        "ok": not console_errors and not page_errors and not broken_images,
    }
    report_path = args.out / "check_report.json"
    report_path.write_text(json.dumps(report, indent=2), encoding="utf-8")

    print(f"[visual_check] Screenshot: {screenshot_path}")
    print(f"[visual_check] Status: {status} | Console errors: {len(console_errors)} | Page errors: {len(page_errors)} | Broken images: {len(broken_images)}")
    print(f"[visual_check] Report: {report_path}")
    return 0 if report["ok"] else 2


if __name__ == "__main__":
    raise SystemExit(main())
