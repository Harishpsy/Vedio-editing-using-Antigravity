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

def _video_type_profile(video_type: str = "current_affairs") -> Dict[str, str]:
    profiles = {
        "current_affairs": {
            "role": "Current Affairs Video Producer",
            "intro_title": "CURRENT AFFAIRS",
            "intro_subtitle": "EXPLAINED",
            "cta": "FOR MORE CURRENT AFFAIRS",
            "tone": "Indian competitive exam aspirants",
        },
        "explainer": {
            "role": "Explainer Video Producer",
            "intro_title": "EXPLAINER",
            "intro_subtitle": "MADE SIMPLE",
            "cta": "FOR MORE EXPLAINERS",
            "tone": "curious learners",
        },
        "announcement": {
            "role": "Announcement Video Producer",
            "intro_title": "ANNOUNCEMENT",
            "intro_subtitle": "JUST IN",
            "cta": "FOR MORE UPDATES",
            "tone": "a general audience",
        },
        "promo": {
            "role": "Promo Video Producer",
            "intro_title": "FEATURED",
            "intro_subtitle": "FROM OUR STUDIO",
            "cta": "JOIN US TODAY",
            "tone": "prospective students or customers",
        },
        "documentary": {
            "role": "Documentary Video Producer",
            "intro_title": "DOCUMENTARY",
            "intro_subtitle": "A SHORT FILM",
            "cta": "FOR MORE STORIES",
            "tone": "a general audience",
        },
        "tutorial": {
            "role": "How-to Video Producer",
            "intro_title": "HOW TO",
            "intro_subtitle": "STEP BY STEP",
            "cta": "FOR MORE HOW-TO VIDEOS",
            "tone": "people following a tutorial",
        },
        "event": {
            "role": "Event Recap Video Producer",
            "intro_title": "EVENT RECAP",
            "intro_subtitle": "HIGHLIGHTS",
            "cta": "FOR MORE EVENT RECAPS",
            "tone": "attendees and followers",
        },
        "general": {
            "role": "Short-form Video Producer",
            "intro_title": "BRIEFREEL",
            "intro_subtitle": "YOUR STORY",
            "cta": "FOR MORE VIDEOS",
            "tone": "a general audience",
        },
    }
    return profiles.get(video_type) or profiles["current_affairs"]


def build_system_instruction(
    brand_name: str = "CareersCloud",
    language: str = "en",
    voice_profile: str = "en-neerja",
    video_type: str = "current_affairs",
) -> str:
    follow_title = f"FOLLOW {brand_name.upper()}"
    profile = _video_type_profile(video_type)
    if language == "ta":
        voice_rule = (
            "Write EVERY voiceover field in natural spoken Tamil. Keep names, dates, and key terms accurate. "
            "On-screen titles may stay concise English or Tamil, but narration and closing voiceover must be Tamil."
        )
        closing_vo = (
            f"{brand_name} உடன் மேலும் நடப்பு நிகழ்வுகளுக்கு பின்தொடருங்கள்."
            if video_type == "current_affairs"
            else f"{brand_name} உடன் மேலும் வீடியோக்களுக்கு பின்தொடருங்கள்."
        )
    else:
        voice_rule = f"Write crisp, natural English voiceover sentences suitable for {profile['tone']}. Avoid abbreviations that read poorly aloud inside voiceover."
        closing_vo = (
            f"Follow {brand_name} for more current affairs."
            if video_type == "current_affairs"
            else f"Follow {brand_name} for more videos."
        )
    return f"""You are the {brand_name} {profile['role']}.
Convert the provided topic text and/or source image into a complete, strictly valid JSON object matching the `video_spec.json` format for our 9:16 vertical short-form video pipeline.
The selected video type is "{video_type}". Match the intro, tone, scene emphasis, and closing CTA to that type. Current affairs is only one possible type.

STRICT RULES:
1. Preserve EVERY important fact, name, date, number, office, and Static GK point from the input. Do NOT invent facts or alter numbers.
2. Output ONLY valid JSON (no markdown fences, no commentary).
3. Top-level required keys:
   - "slug": lowercase hyphenated URL-safe string (e.g. "india-budget-2026")
   - "title": concise title
   - "fps": 30
   - "voice_profile": "{voice_profile}"
   - "language": "{language}"
   - "keywords": {{ "gold": [...exam-relevant names/dates/places/currencies/titles...], "cyan": [...figures/counts/years/percentages...] }}
   - "assets": object mapping short snake_case asset keys to {{ "queries": ["clear Wikimedia Commons search query 1", "fallback query 2"], "skip": ["logo", "map", "cartoon", "watermark"] }}
   - "scenes": ordered array of 6-8 scenes
4. Valid scene "template" values ONLY: {sorted(VALID_TEMPLATES)}
5. Valid scene "theme" values ONLY: {sorted(VALID_THEMES)}
   IMPORTANT: Assign a DIFFERENT content-driven "theme" to consecutive scenes so the video never looks flat or repetitive.
6. Every asset key referenced in any scene ("bgAsset", "bgAssets", "heroAsset", "accentAsset", comparison.left/right.asset, facts[].asset) MUST exist in top-level "assets".
7. Structure:
   - First scene MUST use template "intro", title "{profile['intro_title']}", subtitle "{profile['intro_subtitle']}", durationSec 3.8, NO voiceover.
   - Include template "headline" for the lead story with voiceover.
   - Include appropriate middle scenes ("overview", "metrics_comparison", "process_steps", "timeline_bio") covering all facts with natural conversational voiceover sentences.
   - Include template "static_gk" (3 facts with asset keys) whenever key facts, institutions, or takeaways are present. For how-to videos, prefer "process_steps".
   - Last scene MUST use template "closing", theme "closing_finale", title "{follow_title}", ctaText "{profile['cta']}", tailPad 1.65, voiceover "{closing_vo}"
8. {voice_rule}
"""


SYSTEM_INSTRUCTION = build_system_instruction()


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


def apply_brand(spec: Dict[str, Any], brand: Optional[Dict[str, Any]]) -> Dict[str, Any]:
    if not brand:
        return spec
    name = str(brand.get("name") or "CareersCloud").strip() or "CareersCloud"
    video_type = str(spec.get("video_type") or "current_affairs")
    profile = _video_type_profile(video_type)
    brand_cta = str(brand.get("ctaText") or "").strip()
    current_affairs_ctas = {"FOR MORE CURRENT AFFAIRS", "FOR DAILY CURRENT AFFAIRS", "FOR DAILY EXAM UPDATES"}
    if video_type != "current_affairs" and (not brand_cta or brand_cta in current_affairs_ctas):
        cta_text = profile["cta"]
    else:
        cta_text = brand_cta or profile["cta"]
    kit = {
        "name": name,
        "followTitle": brand.get("followTitle") or f"FOLLOW {name.upper()}",
        "ctaText": cta_text,
        "ctaButton": brand.get("ctaButton") or "SUBSCRIBE • LIKE • SHARE",
        "accent": brand.get("accent") or "#FCD34D",
    }
    logo_dark = brand.get("logoDark") or brand.get("logo_dark")
    logo_light = brand.get("logoLight") or brand.get("logo_light")
    if logo_dark:
        kit["logoDark"] = logo_dark
    if logo_light:
        kit["logoLight"] = logo_light
    spec["brand"] = kit
    spec["video_type"] = video_type
    keywords = spec.setdefault("keywords", {})
    gold = list(keywords.get("gold") or [])
    if name not in gold:
        gold.insert(0, name)
    keywords["gold"] = gold
    scenes = spec.get("scenes") or []
    if scenes:
        intro = scenes[0]
        if intro.get("template") == "intro":
            intro["dateBadge"] = intro.get("dateBadge") or f"{name.upper()} • {profile['intro_title']}"
        closing = scenes[-1]
        if closing.get("template") == "closing":
            closing["title"] = spec["brand"]["followTitle"]
            closing["ctaText"] = spec["brand"]["ctaText"]
            closing["ctaButton"] = spec["brand"]["ctaButton"]
            if str(spec.get("language") or "en") == "ta":
                closing["voiceover"] = (
                    f"{name} உடன் மேலும் நடப்பு நிகழ்வுகளுக்கு பின்தொடருங்கள்."
                    if video_type == "current_affairs"
                    else f"{name} உடன் மேலும் வீடியோக்களுக்கு பின்தொடருங்கள்."
                )
            else:
                closing["voiceover"] = (
                    f"Follow {name} for more current affairs."
                    if video_type == "current_affairs"
                    else f"Follow {name} for more videos."
                )
    return spec


def _call_gemini(
    topic: Optional[str],
    image_path: Optional[str],
    model: str,
    retry_error: Optional[str] = None,
    brand_name: str = "CareersCloud",
    language: str = "en",
    voice_profile: str = "en-neerja",
    video_type: str = "current_affairs",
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
            system_instruction=build_system_instruction(
                brand_name,
                language=language,
                voice_profile=voice_profile,
                video_type=video_type,
            ),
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
    parser.add_argument("--brand-file", default=None, help="Optional JSON brand kit for customer-branded videos")
    parser.add_argument("--language", default="en", choices=["en", "ta"], help="Voiceover language")
    parser.add_argument(
        "--video-type",
        default="current_affairs",
        choices=["current_affairs", "explainer", "announcement", "promo", "documentary", "tutorial", "event", "general"],
        help="Video format / storyboard style",
    )
    args = parser.parse_args()

    brand: Optional[Dict[str, Any]] = None
    if args.brand_file:
        brand_path = args.brand_file if os.path.isabs(args.brand_file) else os.path.join(ROOT_DIR, args.brand_file)
        with open(brand_path, "r", encoding="utf-8") as f:
            brand = json.load(f)
    brand_name = str((brand or {}).get("name") or "CareersCloud")
    language = args.language if args.language in ("en", "ta") else "en"
    voice_profile = args.voice_profile or ("ta-pallavi" if language == "ta" else "en-neerja")

    if not args.topic and not args.image:
        parser.error("Provide at least one of --topic or --image.")

    spec: Optional[Dict[str, Any]] = None
    last_err: Optional[str] = None
    for attempt in range(2):
        print(f"[gemini] Generating video_spec.json (attempt {attempt + 1}/2, model={args.model})...", flush=True)
        try:
            candidate = _call_gemini(
                args.topic,
                args.image,
                args.model,
                retry_error=last_err,
                brand_name=brand_name,
                language=language,
                voice_profile=voice_profile,
                video_type=args.video_type,
            )
            if args.slug:
                candidate["slug"] = _slugify(args.slug)
            elif "slug" in candidate:
                candidate["slug"] = _slugify(str(candidate["slug"]))
            candidate["language"] = language
            candidate["voice_profile"] = voice_profile
            candidate["video_type"] = args.video_type
            apply_brand(candidate, brand)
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
            caption=f"✅ {spec.get('title', slug)} — {brand_name} Current Affairs",
            srt_path=srt_path,
        )
    except Exception:
        pass


if __name__ == "__main__":
    main()
