"""
100% Standalone CareersCloud Video Generator (No Antigravity Required).

Takes a raw current affairs topic text and/or an infographic image,
uses the Google Gemini API (current `google-genai` SDK) to generate a
validated `projects/<slug>/video_spec.json`, and optionally runs the
entire pipeline (fetch -> audio -> bundle -> previews -> render -> mux).

Usage:
  $env:GEMINI_API_KEY = "YOUR_KEY"
  python scripts/agent/auto_generate.py --topic "Your Current Affairs Topic"
  python scripts/agent/auto_generate.py --image path/to/infographic.png
  python scripts/agent/auto_generate.py --topic "Optional notes" --image path/to/infographic.png --spec-only
"""

import argparse
import json
import os
import re
import subprocess
import sys
from typing import Any, Dict, List, Optional

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(os.path.dirname(SCRIPT_DIR))
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

from schema import SpecValidationError, validate_spec
from themes import VALID_TEMPLATES, VALID_THEMES

SYSTEM_INSTRUCTION = f"""You are the CareersCloud Current Affairs Video Producer.
Convert the provided topic text and/or news infographic image into a complete, strictly valid JSON object matching the `video_spec.json` format for our 9:16 vertical news documentary pipeline.

STRICT RULES:
1. Preserve EVERY important fact, name, date, number, office, and Static GK point from the input. Do NOT invent facts or alter numbers.
2. Output ONLY valid JSON (no markdown fences, no commentary).
3. Top-level required keys:
   - "slug": lowercase hyphenated URL-safe string (e.g. "india-budget-2026")
   - "title": concise title
   - "fps": 30
   - "voice_profile": "shashmitha"
   - "keywords": {{ "gold": [...exam-relevant names/dates/places/currencies/titles...], "cyan": [...figures/counts/years/percentages...] }}
   - "assets": object mapping short snake_case asset keys to {{ "queries": ["clear Wikimedia Commons search query 1", "fallback query 2"], "skip": ["logo", "map", "cartoon", "watermark"] }}
   - "scenes": ordered array of 6-8 scenes
4. Valid scene "template" values ONLY: {sorted(VALID_TEMPLATES)}
5. Valid scene "theme" values ONLY: {sorted(VALID_THEMES)}
   IMPORTANT: Assign a DIFFERENT content-driven "theme" to consecutive scenes so the video never looks flat or repetitive.
6. Every asset key referenced in any scene ("bgAsset", "bgAssets", "heroAsset", "accentAsset", comparison.left/right.asset, facts[].asset) MUST exist in top-level "assets".
7. Structure:
   - First scene MUST use template "intro", title "CURRENT AFFAIRS", subtitle "EXPLAINED", durationSec 3.8, NO voiceover.
   - Include template "headline" for the lead breaking news story with voiceover.
   - Include appropriate middle scenes ("overview", "metrics_comparison", "process_steps", "timeline_bio") covering all facts with natural conversational voiceover sentences.
   - Include template "static_gk" (3 facts with asset keys) whenever static GK / country / institution facts are present.
   - Last scene MUST use template "closing", theme "closing_finale", title "FOLLOW CAREERSCLOUD", ctaText "FOR MORE CURRENT AFFAIRS", tailPad 1.65, voiceover "Follow CareersCloud for more current affairs."
8. Write crisp, natural English voiceover sentences suitable for Indian competitive exam aspirants. Avoid abbreviations that read poorly aloud inside voiceover.
"""


def _slugify(text: str) -> str:
    s = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return s[:60] or "current-affairs-video"


def _load_dotenv(root_dir: str) -> None:
    """Load key=value pairs from .env if present (never overrides existing env vars)."""
    env_path = os.path.join(root_dir, ".env")
    if not os.path.exists(env_path):
        return
    with open(env_path, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            k = k.strip()
            v = v.strip().strip('"').strip("'")
            if k and k not in os.environ:
                os.environ[k] = v


def _call_gemini(
    topic: Optional[str],
    image_path: Optional[str],
    model: str,
    retry_error: Optional[str] = None,
) -> Dict[str, Any]:
    _load_dotenv(ROOT_DIR)
    api_key = os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY")
    if not api_key:
        raise EnvironmentError(
            "Missing GEMINI_API_KEY environment variable. "
            "Add GEMINI_API_KEY=... to your local .env file or run: $env:GEMINI_API_KEY='your_api_key'"
        )

    from google import genai
    from google.genai import types
    from PIL import Image

    client = genai.Client(api_key=api_key)
    contents: List[Any] = []

    prompt_parts = []
    if topic:
        prompt_parts.append(f"TOPIC / BRIEF:\n{topic}")
    if image_path:
        prompt_parts.append(
            "Extract EVERY fact, date, figure, name, and Static GK detail from the attached infographic image."
        )
    if retry_error:
        prompt_parts.append(
            f"Your previous JSON failed schema validation with these errors:\n{retry_error}\n"
            "Fix ALL errors and return a complete valid JSON object."
        )
    contents.append("\n\n".join(prompt_parts))

    if image_path:
        if not os.path.exists(image_path):
            raise FileNotFoundError(f"Infographic image not found: {image_path}")
        contents.append(Image.open(image_path).convert("RGB"))

    response = client.models.generate_content(
        model=model,
        contents=contents,
        config=types.GenerateContentConfig(
            system_instruction=SYSTEM_INSTRUCTION,
            response_mime_type="application/json",
            temperature=0.3,
        ),
    )

    raw_text = (response.text or "").strip()
    # Strip accidental code fences if any
    if raw_text.startswith("```"):
        raw_text = re.sub(r"^```(?:json)?\s*", "", raw_text)
        raw_text = re.sub(r"\s*```$", "", raw_text)
    return json.loads(raw_text)


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Standalone Gemini API -> video_spec.json -> Final MP4 generator"
    )
    parser.add_argument("--topic", default=None, help="Raw current affairs topic text or brief")
    parser.add_argument("--image", default=None, help="Path to infographic image (PNG/JPG/WEBP)")
    parser.add_argument("--slug", default=None, help="Optional override slug for output folder")
    parser.add_argument("--model", default="gemini-3.8-flash", help="Gemini model ID (default: gemini-3.8-flash)")
    parser.add_argument("--spec-only", action="store_true", help="Only generate & validate video_spec.json")
    parser.add_argument("--skip-previews", action="store_true", help="Skip preview stills when running pipeline")
    parser.add_argument("--dry-run-audio", action="store_true", help="Pass --dry-run-audio to pipeline")
    parser.add_argument("--voice-profile", default=None, help="Optional voice profile under voices/")
    args = parser.parse_args()

    if not args.topic and not args.image:
        parser.error("Provide at least one of --topic or --image.")

    spec: Optional[Dict[str, Any]] = None
    last_err: Optional[str] = None
    for attempt in range(2):
        print(f"[gemini] Generating video_spec.json (attempt {attempt + 1}/2, model={args.model})...", flush=True)
        try:
            candidate = _call_gemini(args.topic, args.image, args.model, retry_error=last_err)
            if args.slug:
                candidate["slug"] = _slugify(args.slug)
            elif "slug" in candidate:
                candidate["slug"] = _slugify(str(candidate["slug"]))
            validate_spec(candidate)
            spec = candidate
            break
        except (SpecValidationError, json.JSONDecodeError) as exc:
            last_err = str(exc)
            print(f"[warn] Validation attempt {attempt + 1} failed: {exc}", flush=True)

    if spec is None:
        raise RuntimeError(f"Failed to generate valid video_spec.json after 2 attempts: {last_err}")

    slug = spec["slug"]
    proj_dir = os.path.join(ROOT_DIR, "projects", slug)
    os.makedirs(proj_dir, exist_ok=True)
    spec_path = os.path.join(proj_dir, "video_spec.json")
    with open(spec_path, "w", encoding="utf-8") as f:
        json.dump(spec, f, indent=2)
    print(f"[OK] Saved validated spec: {spec_path} ({len(spec['scenes'])} scenes, {len(spec['assets'])} assets)", flush=True)

    if args.spec_only:
        return

    cmd = [sys.executable, os.path.join(SCRIPT_DIR, "run_pipeline.py"), "--spec", spec_path, "--stage", "all"]
    if args.skip_previews:
        cmd.append("--skip-previews")
    if args.dry_run_audio:
        cmd.append("--dry-run-audio")
    if args.voice_profile:
        cmd.extend(["--voice-profile", args.voice_profile])

    print(f"[pipeline] Launching: {' '.join(cmd)}", flush=True)
    subprocess.run(cmd, cwd=ROOT_DIR, check=True)
    final_mp4 = os.path.join(ROOT_DIR, "output", slug, f"{slug}.mp4")
    print(f"\n[DONE] Final video ready: {final_mp4}", flush=True)

    # Optional auto-delivery if TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID are set in .env
    try:
        from telegram_notify import notify_channel_video
        srt_path = os.path.join(ROOT_DIR, "output", slug, "subtitles.srt")
        notify_channel_video(
            ROOT_DIR,
            final_mp4,
            caption=f"✅ {spec.get('title', slug)} — CareersCloud Current Affairs",
            srt_path=srt_path,
        )
    except Exception:
        pass


if __name__ == "__main__":
    main()
