"""
CareersCloud Standalone Video Agent v2 — Gemini Planner (`auto_generate.py`).

Takes a raw current affairs topic text and/or an infographic image,
uses the current `google-genai` SDK (`gemini-3.8-flash`) to generate a
validated v2 `projects/<slug>/video_spec.json` + `output/<slug>/post_copy.json`
(short IG caption, hashtags, and pinned MCQ comment), and launches the
stage-gated pipeline (`plan_and_preview` by default, or `all` with `--auto`).

Usage:
  python scripts/agent/auto_generate.py --topic "Your Current Affairs Topic"
  python scripts/agent/auto_generate.py --image path/to/infographic.png --stop-after previews
  python scripts/agent/auto_generate.py --topic "Notes" --image infographic.png --auto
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

from schema import SpecValidationError, to_reels_spec, validate_spec
from themes import VALID_TEMPLATES, VALID_THEMES


def build_system_instruction(preset: str) -> str:
    if preset == "hook_first_60s":
        pacing_rule = (
            '- "preset": "hook_first_60s"\n'
            '- "introSec": 0.15\n'
            "- TOTAL NARRATION: 155 to 185 spoken words (60–72 seconds at natural 1.0× speed — MINIMUM 1 MINUTE!).\n"
            '- Scene 01 MUST have template "intro" WITH a scroll-stop spoken hook (Myth-Bust, Exam-Trap, or Shock Stat) starting at 0.15s — NO silent 3s logo intro!\n'
            "- Keep each scene punchy (2–4 second visual rhythm via rows/steps/map spotlights)."
        )
    else:
        pacing_rule = (
            '- "preset": "documentary"\n'
            '- "introSec": 3.0\n'
            "- TOTAL NARRATION: 165 to 210 spoken words (65–85 seconds at natural 1.0× speed).\n"
            '- Scene 01 uses template "intro" with NO voiceover (visual reveal during introSec: 3.0s).'
        )

    return f"""You are the CareersCloud Current Affairs Video Producer (Agent v2).
Convert the provided topic text and/or news infographic image into a complete, strictly valid JSON object matching `video_spec.json` for our 9:16 vertical (`1080×1920`, `30 FPS`) Instagram Reels pipeline.

STRICT RULES:
1. Preserve EVERY important fact, name, date, number, ranking, score, institution, and Static GK point from the input. Do NOT invent facts or alter numbers.
2. Output ONLY valid JSON (no markdown fences, no commentary).
3. Top-level required keys:
   - "slug": lowercase hyphenated URL-safe string (e.g. "india-budget-2026")
   - "title": concise topic title (<= 48 chars)
   - "eyebrow": short source / ministry / organizer / date badge (e.g. "MoTA • IHD REPORT 2025")
   - "heroMetric": single most memorable stat/date/rank for intro & cover thumbnail (e.g. "0.89", "₹48.2L Cr", "15% OFF", "9th")
   - "heroMetricLabel": 2–4 word label for heroMetric (e.g. "SIKKIM TOP SCORE")
   - "introSec": 0.15 (for hook_first_60s) or 3.0 (for documentary)
   - "fps": 30
   - "voice_profile": "shashmitha"
   - "subtitles": {{
       "maxWordsPerChunk": 6,
       "keywordsGold": [...important keywords, schemes, institutions, concepts...],
       "numbersCyan": [...numbers, scores, years, amounts, percentages...],
       "statesWarm": [...states, cities, countries, locations...],
       "rankingsYellow": [...rankings, positions, titles like "1st", "9th", "top position"...]
     }}
   - "assets": object mapping short snake_case asset keys to:
     {{
       "category": "Exact Wikimedia Commons Category name if confident (e.g. Gangtok or Reserve Bank of India) or omit",
       "queries": ["specific authentic Wikimedia search query 1", "fallback query 2"],
       "requireAny": ["token1", "token2"],
       "minW": 850
     }}
   - "scenes": ordered array of 6–8 scenes (ids: "scene1", "scene2", ..., "sceneN")
   - "postCopy": {{
       "title": "Short punchy IG cover title (<= 45 chars)",
       "caption": "Short high-retention IG Reels caption (2–3 crisp lines + question hook)",
       "hashtags": ["#CareersCloud", "#CurrentAffairs", ...3 targeted niche hashtags (total 5)],
       "pinnedMcq": {{
         "question": "1 exam-style MCQ based strictly on the facts in the video",
         "options": ["A) ...", "B) ...", "C) ...", "D) ..."],
         "answer": "B",
         "explanation": "1-line factual explanation"
       }}
     }}

4. Pacing & Preset:
{pacing_rule}

5. Valid scene "template" values ONLY: {sorted(VALID_TEMPLATES)}
6. Valid scene "theme" values ONLY: {sorted(VALID_THEMES)}
   Assign a DIFFERENT content-driven "theme" to consecutive scenes so the video never looks flat or repetitive.
7. Every asset key referenced anywhere ("bgAsset", "bgAssets", "heroAsset", "accentAsset", comparison.left/right.asset, facts[].asset, pillars[].asset) MUST exist in top-level "assets".
8. Scene-Specific Rules:
   - FIRST scene ("scene1", template "intro"):
     NEVER use "CURRENT AFFAIRS" / "EXPLAINED"!
     Use the exact topic headline split cleanly across "title" (3–5 bold words, White) and "subtitle" (3–6 words, Gold), plus "eyebrow", "heroMetric", "heroMetricLabel", and 2 distinct photos in "bgAssets".
   - Use template "ranking_map" whenever the topic has Indian states/UTs, rankings, scores, or geographic focus!
     Include "mapConfig": {{
       "mode": "india" | "region" | "state-zoom" | "northeast",
       "focusState": "Exact State Name (for state-zoom)",
       "regionStates": ["State1", "State2", ...] (for region),
       "coverageStates": [...],
       "pinState": "Delhi" (optional HQ pin),
       "pinLabel": "NEW DELHI HQ" (optional),
       "items": [{{ "rank": 1, "name": "Sikkim", "value": "0.89", "numericValue": 0.89, "maxValue": 1.0, "color": "#FCD34D", "spotlightKeyword": "sikkim" }}]
     }}
     NOTE: NEVER show a small state alone as a tiny dot inside full India — use "state-zoom" for single-state spotlights! And if items include ANY state outside Northeast India (e.g. Himachal Pradesh, Rajasthan, Madhya Pradesh), ALWAYS use mode "india" (never "northeast").
   - Use template "overview" with "bgAsset" and "rows": [{{ "label", "value", "spotlightKeyword" }}] (3–5 concise rows max so everything fits cleanly above y=1390px!).
   - Use template "metrics_comparison" with "bgAsset" and EXACTLY this "metrics" structure (NOT "comparison"):
     "metrics": {{ "mode": "gauge", "max": 100, "left": {{ "value": 79.2, "label": "HEALTH SCORE", "sublabel": "Out of 100", "decimals": 1, "color": "#22C55E" }}, "right": {{ "value": 79.8, "label": "LIVELIHOOD SCORE", "sublabel": "Out of 100", "decimals": 1, "color": "#38BDF8" }} }},
     "summaryTitle": "EDUCATION RANK", "summaryText": "9th among 31 States & UTs"
   - Use template "process_steps" with "bgAsset" and "pillars": [{{ "title", "detail", "asset", "spotlightKeyword" }}] (3 cards) OR "steps" (3–4 items).
   - Use template "static_gk" with "bgAsset" and "facts": [{{ "label", "value", "sub", "asset", "spotlightKeyword" }}] (3 concise facts with asset keys).
   - EVERY scene (including "closing") MUST set "bgAsset" (or "bgAssets" on intro) so every frame has an authentic cinematic backdrop!
   - LAST scene (template "closing", theme "closing_finale"):
     "title": "FOLLOW CAREERSCLOUD",
     "ctaText": "FOR MORE CURRENT AFFAIRS",
     "commentCta": "Comment your answer to the quiz below!",
     "ctaButton": "SAVE FOR EXAM REVISION",
     "voiceover": "Follow CareersCloud for more current affairs, save this for revision, and drop your answer below.",
     "tailPad": 1.5
9. Write crisp, natural English in "voiceover", and add "ttsText" whenever an acronym, currency symbol, or date needs pronunciation-friendly spelling (e.g., "ST-HDR" -> "S T H D R", "2019–21" -> "2019 to 2021").
10. Keep on-screen text mobile-first and concise (no paragraphs, <= 5 rows per scene) so cards always stay cleanly above the top: 1490px subtitle pill!
"""


def _slugify(text: str) -> str:
    s = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return s[:60] or "current-affairs-video"


def _load_dotenv(root_dir: str) -> None:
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
    preset: str,
    edit_instruction: Optional[str] = None,
    existing_spec: Optional[Dict[str, Any]] = None,
    retry_error: Optional[str] = None,
) -> Dict[str, Any]:
    _load_dotenv(ROOT_DIR)
    api_key = os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY")
    if not api_key:
        raise EnvironmentError(
            "Missing GEMINI_API_KEY environment variable. Add GEMINI_API_KEY=... to your local .env file."
        )

    from google import genai
    from google.genai import types
    from PIL import Image

    client = genai.Client(api_key=api_key)
    contents: List[Any] = []

    prompt_parts = []
    if existing_spec and edit_instruction:
        prompt_parts.append(
            "EXISTING SPEC JSON:\n" + json.dumps(existing_spec, indent=2)
            + f"\n\nAPPLY THIS EDIT STRICTLY (keep all other verified facts intact):\n{edit_instruction}"
        )
    else:
        if topic:
            prompt_parts.append(f"TOPIC / BRIEF:\n{topic}")
        if image_path:
            prompt_parts.append(
                "Extract EVERY fact, date, figure, name, ranking, score, and Static GK detail from the attached infographic image."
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
            system_instruction=build_system_instruction(preset),
            response_mime_type="application/json",
            temperature=0.28,
        ),
    )

    raw_text = (response.text or "").strip()
    if raw_text.startswith("```"):
        raw_text = re.sub(r"^```(?:json)?\s*", "", raw_text)
        raw_text = re.sub(r"\s*```$", "", raw_text)
    return json.loads(raw_text)


def save_spec_bundle(spec: Dict[str, Any], root_dir: str) -> Dict[str, str]:
    slug = spec["slug"]
    proj_dir = os.path.join(root_dir, "projects", slug)
    out_dir = os.path.join(root_dir, "output", slug)
    os.makedirs(proj_dir, exist_ok=True)
    os.makedirs(out_dir, exist_ok=True)

    spec_path = os.path.join(proj_dir, "video_spec.json")
    with open(spec_path, "w", encoding="utf-8") as f:
        json.dump(spec, f, indent=2, ensure_ascii=False)

    reels_spec_path = os.path.join(proj_dir, "spec.json")
    with open(reels_spec_path, "w", encoding="utf-8") as f:
        json.dump(to_reels_spec(spec), f, indent=2, ensure_ascii=False)

    post_copy_path = os.path.join(out_dir, "post_copy.json")
    if spec.get("postCopy"):
        with open(post_copy_path, "w", encoding="utf-8") as f:
            json.dump(spec["postCopy"], f, indent=2, ensure_ascii=False)

    return {"spec_path": spec_path, "reels_spec_path": reels_spec_path, "post_copy_path": post_copy_path}


def generate_spec(
    topic: Optional[str] = None,
    image_path: Optional[str] = None,
    slug_override: Optional[str] = None,
    model: str = "gemini-3.8-flash",
    preset: str = "hook_first_60s",
    edit_instruction: Optional[str] = None,
    existing_spec: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    spec: Optional[Dict[str, Any]] = None
    last_err: Optional[str] = None
    for attempt in range(2):
        print(
            f"[gemini] Generating v2 video_spec.json (attempt {attempt + 1}/2, model={model}, preset={preset})...",
            flush=True,
        )
        try:
            candidate = _call_gemini(
                topic=topic,
                image_path=image_path,
                model=model,
                preset=preset,
                edit_instruction=edit_instruction,
                existing_spec=existing_spec,
                retry_error=last_err,
            )
            candidate.setdefault("preset", preset)
            if slug_override:
                candidate["slug"] = _slugify(slug_override)
            elif existing_spec and existing_spec.get("slug"):
                candidate["slug"] = existing_spec["slug"]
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
    return spec


def main() -> None:
    parser = argparse.ArgumentParser(
        description="CareersCloud Reels Agent v2 — Gemini Spec Generator + Gated Pipeline"
    )
    parser.add_argument("--topic", default=None, help="Raw current affairs topic text or brief")
    parser.add_argument("--image", default=None, help="Path to infographic image (PNG/JPG/WEBP)")
    parser.add_argument("--slug", default=None, help="Optional override slug for output folder")
    parser.add_argument("--edit-spec", default=None, help="Path to existing video_spec.json to modify")
    parser.add_argument("--edit-instruction", default=None, help="Edit instruction when using --edit-spec")
    parser.add_argument("--model", default="gemini-3.8-flash", help="Gemini model ID")
    parser.add_argument("--preset", default="hook_first_60s", choices=["hook_first_60s", "documentary"])
    parser.add_argument("--spec-only", action="store_true", help="Only generate & validate JSON files")
    parser.add_argument("--auto", action="store_true", help="Run full pipeline without pausing at Preview Gate")
    parser.add_argument("--stop-after", choices=["spec", "previews"], default="previews")
    parser.add_argument("--skip-tts", action="store_true", help="Reuse pre-generated Colab T4 WAVs")
    parser.add_argument("--no-vision-qa", action="store_true", help="Disable Gemini Vision photo QA")
    parser.add_argument("--dry-run-audio", action="store_true", help="Use estimated silence instead of F5-TTS")
    parser.add_argument("--bgm", default=None, help="Optional licensed royalty-free BGM MP3/WAV")
    parser.add_argument("--voice-profile", default=None, help="Optional voice profile under voices/")
    args = parser.parse_args()

    existing_spec = None
    if args.edit_spec:
        with open(args.edit_spec, "r", encoding="utf-8") as f:
            existing_spec = json.load(f)
        if not args.edit_instruction:
            parser.error("--edit-spec requires --edit-instruction.")
    elif not args.topic and not args.image:
        parser.error("Provide at least one of --topic, --image, or --edit-spec.")

    spec = generate_spec(
        topic=args.topic,
        image_path=args.image,
        slug_override=args.slug,
        model=args.model,
        preset=existing_spec.get("preset", args.preset) if existing_spec else args.preset,
        edit_instruction=args.edit_instruction,
        existing_spec=existing_spec,
    )
    paths = save_spec_bundle(spec, ROOT_DIR)
    slug = spec["slug"]
    print(
        f"[OK] Saved v2 spec (slug={slug}): {paths['spec_path']} "
        f"({len(spec['scenes'])} scenes, {len(spec['assets'])} assets)",
        flush=True,
    )
    if os.path.exists(paths["post_copy_path"]):
        print(f"[OK] Saved post copy & MCQ: {paths['post_copy_path']}", flush=True)

    if args.spec_only or (not args.auto and args.stop_after == "spec"):
        return

    stage = "all" if args.auto else "plan_and_preview"
    cmd = [sys.executable, os.path.join(SCRIPT_DIR, "run_pipeline.py"), "--spec", paths["spec_path"], "--stage", stage]
    if args.skip_tts:
        cmd.append("--skip-tts")
    if args.no_vision_qa:
        cmd.append("--no-vision-qa")
    if args.dry_run_audio:
        cmd.append("--dry-run-audio")
    if args.bgm:
        cmd.extend(["--bgm", args.bgm])
    if args.voice_profile:
        cmd.extend(["--voice-profile", args.voice_profile])

    print(f"[pipeline] Launching: {' '.join(cmd)}", flush=True)
    subprocess.run(cmd, cwd=ROOT_DIR, check=True)


if __name__ == "__main__":
    main()
