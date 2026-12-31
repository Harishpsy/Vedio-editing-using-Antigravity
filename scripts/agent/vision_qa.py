"""Optional Gemini Vision QA for downloaded Wikimedia Commons photos.

Checks for watermarks, copyright text overlays, logos/screenshots, wrong subjects,
or blurry/low-quality images. Fails open cleanly if no API key or quota issue.
"""

import json
import os
import re
from typing import Any, Dict, Optional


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


def inspect_photo(
    image_path: str,
    expected_subject: str,
    root_dir: str,
    model: str = "gemini-3.8-flash",
) -> Dict[str, Any]:
    """Return {'ok': bool, 'reason': str, 'altQuery': Optional[str], 'skipped': bool}."""
    _load_dotenv(root_dir)
    api_key = os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY")
    if not api_key or not os.path.exists(image_path):
        return {"ok": True, "reason": "vision_qa_skipped", "altQuery": None, "skipped": True}

    try:
        from google import genai
        from google.genai import types
        from PIL import Image

        client = genai.Client(api_key=api_key)
        im = Image.open(image_path).convert("RGB")
        im.thumbnail((768, 768))

        prompt = (
            f"You are a photo QA reviewer for an educational documentary.\n"
            f"Expected subject/context: {expected_subject}\n"
            f"Reject (ok=false) ONLY if the photo has:\n"
            f"- visible watermark, copyright stamp, photographer signature, or news ticker\n"
            f"- logo, chart, map screenshot, PDF scan, poster, or pure text slide\n"
            f"- clearly unrelated/wrong subject\n"
            f"- severely blurry or corrupted image\n"
            f'Return strict JSON: {{"ok": true/false, "reason": "short note", "altQuery": "better Wikimedia search query if rejected else empty"}}'
        )
        resp = client.models.generate_content(
            model=model,
            contents=[prompt, im],
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                temperature=0.1,
            ),
        )
        raw = (resp.text or "").strip()
        if raw.startswith("```"):
            raw = re.sub(r"^```(?:json)?\s*", "", raw)
            raw = re.sub(r"\s*```$", "", raw)
        parsed = json.loads(raw)
        return {
            "ok": bool(parsed.get("ok", True)),
            "reason": str(parsed.get("reason", "")),
            "altQuery": (parsed.get("altQuery") or "").strip() or None,
            "skipped": False,
        }
    except Exception as exc:
        print(f"  [vision-qa] skipped ({exc})", flush=True)
        return {"ok": True, "reason": f"error: {exc}", "altQuery": None, "skipped": True}
