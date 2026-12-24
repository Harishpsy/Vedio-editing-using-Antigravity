"""Local storyboard builder used when Gemini is not configured."""

from __future__ import annotations

import re
from typing import Any, Dict, List, Optional

from video_types import get_video_type


def slugify(text: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return slug[:60] or "briefreel-video"


def _lines(topic: str) -> List[str]:
    raw = [re.sub(r"^[\-\*\d\.\)\s]+", "", line).strip() for line in topic.splitlines()]
    return [line for line in raw if line]


def _title_from_topic(topic: str) -> str:
    lines = _lines(topic)
    if lines:
        return lines[0][:90]
    compact = re.sub(r"\s+", " ", topic).strip()
    return (compact[:90] or "Untitled video")


STOPWORDS = {
    "the", "and", "for", "with", "from", "that", "this", "into", "successfully",
    "tests", "test", "update", "explained", "key", "facts", "static", "gk",
    "create", "highly", "realistic", "cinematic", "video", "using", "uploaded",
    "infographic", "infog", "primary", "visual", "reference", "aspect", "ratio",
    "vertical", "resolution", "style", "premium", "voiceover", "professional",
    "natural", "background", "music", "make", "generate", "please", "short",
    "format", "a", "an", "of", "on", "to", "in", "as", "by",
}


def _search_phrase(text: str) -> str:
    first = _title_from_topic(text)
    words = [w for w in re.findall(r"[A-Za-z]+", first) if w.lower() not in STOPWORDS and len(w) > 2]
    if len(words) < 2:
        words = [w for w in re.findall(r"[A-Za-z]+", text) if w.lower() not in STOPWORDS and len(w) > 2]
    return " ".join(words[:6]) or first[:60]


def _facts(topic: str, video_type: str) -> List[str]:
    lines = _lines(topic)
    facts = [line for line in lines[1:] if len(line) > 8][:6]
    if len(facts) < 3:
        sentences = [s.strip() for s in re.split(r"(?<=[.!?])\s+", topic) if len(s.strip()) > 12]
        for sentence in sentences:
            if sentence not in facts:
                facts.append(sentence)
            if len(facts) >= 3:
                break
    filler = (
        "Revise the headline, institutions, and exam keywords from this brief."
        if video_type == "current_affairs"
        else "Keep the main names, dates, and takeaways from this brief."
    )
    while len(facts) < 3:
        facts.append(filler)
    return facts[:3]


def build_fallback_spec(
    topic: str,
    brand: Dict[str, Any],
    slug: Optional[str] = None,
    image_note: bool = False,
    language: str = "en",
    voice_profile: str = "en-neerja",
    video_type: str = "current_affairs",
    image_path: Optional[str] = None,
) -> Dict[str, Any]:
    kind = get_video_type(video_type)
    title = _title_from_topic(topic or kind["name"])
    facts = _facts(topic or title, kind["id"])
    brand_name = str(brand.get("name") or "My Studio")
    job_slug = slugify(slug or title)
    query_base = _search_phrase(topic or title)
    tamil = language == "ta"
    image_en = " The uploaded image was used as the source brief." if image_note else ""
    image_ta = " பதிவேற்றிய தகவல் படம் இந்த சுருக்கத்தின் ஆதாரமாக பயன்படுத்தப்பட்டது." if image_note else ""
    headline_vo = (
        kind["headlineVoTa"].format(title=title) + image_ta
        if tamil
        else kind["headlineVoEn"].format(title=title) + image_en
    )
    overview_vo = (
        f"நினைவில் கொள்ள வேண்டியவை: {' '.join(facts)}"
        if tamil
        else " ".join(facts)
    )
    detail_vo = (
        kind["detailVoTa"].format(title=title, fact=facts[0])
        if tamil
        else kind["detailVoEn"].format(title=title, fact=facts[0])
    )
    closing_vo = (
        kind["closingVoTa"].format(brand=brand_name)
        if tamil
        else kind["closingVoEn"].format(brand=brand_name)
    )
    fallbacks = kind["photoFallbacks"]
    detail_scene: Dict[str, Any]
    if kind["detailTemplate"] == "process_steps":
        detail_scene = {
            "id": "scene4",
            "template": "process_steps",
            "theme": "civic_process",
            "tag": kind["detailTag"],
            "bgAsset": "hero_visual",
            "title": kind["detailTitle"],
            "steps": [
                {"badge": "1", "title": "STEP 1", "detail": facts[0][:42]},
                {"badge": "2", "title": "STEP 2", "detail": facts[1][:42]},
                {"badge": "3", "title": "STEP 3", "detail": facts[2][:42]},
            ],
            "voiceover": detail_vo,
        }
    else:
        detail_scene = {
            "id": "scene4",
            "template": "static_gk",
            "theme": "static_gk" if kind["id"] == "current_affairs" else "science_tech",
            "tag": kind["detailTag"],
            "bgAsset": "hero_visual",
            "title": kind["detailTitle"],
            "subtitle": kind["detailSubtitle"],
            "facts": [
                {"label": "TOPIC", "value": title[:28], "sub": kind["name"], "asset": "topic_visual"},
                {"label": "FOCUS", "value": facts[0][:28], "sub": "Must Remember", "asset": "support_visual"},
                {"label": "NOTE", "value": facts[1][:28], "sub": facts[2][:28], "asset": "hero_visual"},
            ],
            "voiceover": detail_vo,
        }
    spec = {
        "slug": job_slug,
        "title": title,
        "fps": 30,
        "voice_profile": voice_profile,
        "language": "ta" if tamil else "en",
        "video_type": kind["id"],
        "keywords": {
            "gold": [brand_name, title.split(" ")[0], "2026"],
            "cyan": ["2026"],
        },
        "assets": {
            "hero_visual": {
                "queries": [query_base, f"{query_base} photo", fallbacks[0]],
                "skip": ["logo", "map", "cartoon"],
            },
            "support_visual": {
                "queries": [f"{query_base} detail", fallbacks[1] if len(fallbacks) > 1 else fallbacks[0]],
                "skip": ["logo"],
            },
            "topic_visual": {
                "queries": [query_base, f"{query_base} India" if kind["id"] == "current_affairs" else f"{query_base} scene", fallbacks[0]],
                "skip": ["logo", "cartoon", "watermark"],
            },
        },
        "scenes": [
            {
                "id": "scene1",
                "template": "intro",
                "theme": "sunrise_heritage",
                "durationSec": 3.8,
                "bgAssets": ["hero_visual", "support_visual"],
                "title": kind["introTitle"],
                "subtitle": kind["introSubtitle"],
                "dateBadge": f"{brand_name.upper()} • 2026",
            },
            {
                "id": "scene2",
                "template": "headline",
                "theme": "breaking_news",
                "tag": kind["headlineTag"],
                "bgAsset": "support_visual",
                "heroAsset": "hero_visual",
                "heroCaption": title,
                "heroSubcaption": kind["heroSubcaption"],
                "title": title.upper()[:48],
                "subtitle": kind["headlineSubtitle"],
                "voiceover": headline_vo,
            },
            {
                "id": "scene3",
                "template": "overview",
                "theme": "govt_architecture" if kind["id"] == "current_affairs" else "science_tech",
                "tag": "KEY FACTS",
                "bgAsset": "topic_visual",
                "title": kind["overviewTitle"],
                "subtitle": kind["overviewSubtitle"],
                "rows": [
                    {"label": "TOPIC", "value": title[:42]},
                    {"label": "POINT 1", "value": facts[0][:42]},
                    {"label": "POINT 2", "value": facts[1][:42]},
                    {"label": "POINT 3", "value": facts[2][:42]},
                ],
                "voiceover": overview_vo,
            },
            detail_scene,
            {
                "id": "scene5",
                "template": "closing",
                "theme": "closing_finale",
                "bgAsset": "hero_visual",
                "title": brand.get("followTitle") or f"FOLLOW {brand_name.upper()}",
                "ctaText": kind["closingCta"] if kind["id"] != "current_affairs" else (brand.get("ctaText") or kind["closingCta"]),
                "ctaButton": brand.get("ctaButton") or "SUBSCRIBE • LIKE • SHARE",
                "tailPad": 1.65,
                "voiceover": closing_vo,
            },
        ],
    }
    if image_path:
        spec["assets"]["hero_visual"]["local_override"] = image_path
        spec["assets"]["topic_visual"]["local_override"] = image_path
    return spec
