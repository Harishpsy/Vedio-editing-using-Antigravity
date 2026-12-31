"""Schema validation and v2 Reels spec conversion for CareersCloud video_spec.json files."""

import json
import os
import re
from typing import Any, Dict, List
from themes import VALID_PRESETS, VALID_TEMPLATES, VALID_THEMES


class SpecValidationError(ValueError):
    pass


def _safe_filename(key: str) -> str:
    clean = re.sub(r"[^a-z0-9_]+", "_", key.lower()).strip("_") or "asset"
    return clean if clean.endswith((".jpg", ".jpeg", ".png", ".webp")) else f"{clean}.jpg"


def load_spec(spec_path: str) -> Dict[str, Any]:
    if not os.path.exists(spec_path):
        raise FileNotFoundError(f"Spec file not found: {spec_path}")
    with open(spec_path, "r", encoding="utf-8") as f:
        spec = json.load(f)
    validate_spec(spec)
    return spec


def _check_asset_ref(errors: List[str], sid: str, assets: Dict[str, Any], key: Any, field: str) -> None:
    if key and (not isinstance(key, str) or key not in assets):
        errors.append(f"Scene '{sid}' references unknown {field} '{key}'.")


def validate_spec(spec: Dict[str, Any]) -> None:
    errors: List[str] = []

    for req in ("slug", "title", "assets", "scenes"):
        if req not in spec:
            errors.append(f"Missing required top-level field: '{req}'")

    slug = spec.get("slug", "")
    if not isinstance(slug, str) or not slug.strip() or " " in slug:
        errors.append("'slug' must be a non-empty string with no spaces (use hyphens).")

    preset = spec.get("preset", "hook_first_60s")
    if preset not in VALID_PRESETS:
        errors.append(f"'preset' must be one of {sorted(VALID_PRESETS)}, got {preset!r}.")

    assets = spec.get("assets", {})
    if not isinstance(assets, dict) or len(assets) == 0:
        errors.append("'assets' must be a non-empty object mapping asset keys to search configs.")
    else:
        for k, cfg in assets.items():
            if not isinstance(cfg, dict):
                errors.append(f"Asset '{k}' must be an object.")
                continue
            has_queries = isinstance(cfg.get("queries"), list) and len(cfg["queries"]) > 0
            has_cat = isinstance(cfg.get("category"), str) and bool(cfg["category"].strip())
            has_override = isinstance(cfg.get("local_override"), str) and bool(cfg["local_override"])
            if not (has_queries or has_cat or has_override):
                errors.append(f"Asset '{k}' must define 'category', non-empty 'queries', or 'local_override'.")

    # Support either v2 `subtitles` dict or legacy v1 `keywords` dict
    sub_cfg = spec.get("subtitles")
    if sub_cfg is not None and not isinstance(sub_cfg, dict):
        errors.append("'subtitles' must be an object with keyword arrays.")
    elif isinstance(sub_cfg, dict):
        for bucket in ("keywordsGold", "numbersCyan", "statesWarm", "rankingsYellow"):
            val = sub_cfg.get(bucket)
            if val is not None and not isinstance(val, list):
                errors.append(f"'subtitles.{bucket}' must be a list of strings.")

    scenes = spec.get("scenes", [])
    if not isinstance(scenes, list) or len(scenes) < 2:
        errors.append("'scenes' must be a list of at least 2 scenes.")
    else:
        seen_ids = set()
        for idx, sc in enumerate(scenes):
            sid = sc.get("id")
            if not sid or sid in seen_ids:
                errors.append(f"Scene #{idx + 1} has missing or duplicate 'id': {sid!r}")
            seen_ids.add(sid)

            tmpl = sc.get("template")
            if tmpl not in VALID_TEMPLATES:
                errors.append(f"Scene '{sid}' has invalid template '{tmpl}'. Valid: {sorted(VALID_TEMPLATES)}")

            theme = sc.get("theme")
            if theme not in VALID_THEMES:
                errors.append(f"Scene '{sid}' has invalid theme '{theme}'. Valid: {sorted(VALID_THEMES)}")

            _check_asset_ref(errors, str(sid), assets, sc.get("bgAsset"), "bgAsset")
            for akey in sc.get("bgAssets", []) or []:
                _check_asset_ref(errors, str(sid), assets, akey, "bgAssets[]")
            _check_asset_ref(errors, str(sid), assets, sc.get("heroAsset"), "heroAsset")
            _check_asset_ref(errors, str(sid), assets, sc.get("accentAsset"), "accentAsset")

            comp = sc.get("comparison")
            if isinstance(comp, dict):
                for side in ("left", "right"):
                    s_obj = comp.get(side)
                    if isinstance(s_obj, dict):
                        _check_asset_ref(errors, str(sid), assets, s_obj.get("asset"), f"comparison.{side}.asset")

            for f_idx, fact in enumerate(sc.get("facts", []) or []):
                if isinstance(fact, dict):
                    _check_asset_ref(errors, str(sid), assets, fact.get("asset"), f"facts[{f_idx}].asset")

            for p_idx, pillar in enumerate(sc.get("pillars", []) or []):
                if isinstance(pillar, dict):
                    _check_asset_ref(errors, str(sid), assets, pillar.get("asset"), f"pillars[{p_idx}].asset")

            # Enforce non-generic topic-first intro title warning-free check
            if tmpl == "intro":
                t_up = str(sc.get("title", "")).strip().upper()
                s_up = str(sc.get("subtitle", "")).strip().upper()
                if t_up == "CURRENT AFFAIRS" and s_up == "EXPLAINED":
                    errors.append(
                        f"Scene '{sid}' uses generic 'CURRENT AFFAIRS / EXPLAINED' intro. "
                        "Use the exact topic headline instead."
                    )

            # Enforce metrics_comparison contract so RadialGauge/stat cards always render
            if tmpl == "metrics_comparison" and not isinstance(sc.get("metrics"), dict):
                errors.append(
                    f"Scene '{sid}' (metrics_comparison) must define 'metrics': {{ mode, max, left, right }} "
                    "(not 'comparison')."
                )

            # Enforce mapConfig mode validity
            mc = sc.get("mapConfig")
            if mc is not None:
                if not isinstance(mc, dict):
                    errors.append(f"Scene '{sid}' mapConfig must be an object.")
                elif mc.get("mode") not in ("india", "region", "state-zoom", "northeast"):
                    errors.append(
                        f"Scene '{sid}' mapConfig.mode must be one of india|region|state-zoom|northeast."
                    )

    if errors:
        raise SpecValidationError("Invalid video_spec.json:\n  - " + "\n  - ".join(errors))


def get_subtitles_config(spec: Dict[str, Any]) -> Dict[str, Any]:
    """Normalize v2 `subtitles` or legacy v1 `keywords` into the 4 highlight buckets."""
    sub = spec.get("subtitles") or {}
    kw = spec.get("keywords") or {}
    return {
        "maxWordsPerChunk": int(sub.get("maxWordsPerChunk", 6)),
        "keywordsGold": list(sub.get("keywordsGold") or kw.get("gold") or []),
        "numbersCyan": list(sub.get("numbersCyan") or kw.get("cyan") or []),
        "statesWarm": list(sub.get("statesWarm") or []),
        "rankingsYellow": list(sub.get("rankingsYellow") or []),
    }


def to_reels_spec(spec: Dict[str, Any]) -> Dict[str, Any]:
    """Convert validated `video_spec.json` into reusable `scripts/reels_*.py` spec format."""
    slug = spec["slug"]
    preset = spec.get("preset", "hook_first_60s")
    default_intro = 0.15 if preset == "hook_first_60s" else 3.0
    first_has_vo = bool((spec["scenes"][0].get("voiceover") or "").strip()) if spec.get("scenes") else False
    intro_sec = float(spec.get("introSec", 0.15 if first_has_vo else default_intro))

    reels_assets: List[Dict[str, Any]] = []
    for key, cfg in spec.get("assets", {}).items():
        entry: Dict[str, Any] = {
            "key": key,
            "filename": cfg.get("filename") or _safe_filename(key),
            "queries": list(cfg.get("queries") or []),
            "minW": int(cfg.get("minW", 850)),
        }
        if cfg.get("category"):
            entry["category"] = cfg["category"]
        if cfg.get("requireAny"):
            entry["requireAny"] = list(cfg["requireAny"])
        if cfg.get("local_override"):
            entry["local_override"] = cfg["local_override"]
        reels_assets.append(entry)

    reels_scenes: List[Dict[str, Any]] = []
    for idx, sc in enumerate(spec.get("scenes", []), start=1):
        vo = (sc.get("voiceover") or "").strip()
        if not vo:
            continue
        is_last = idx == len(spec["scenes"])
        is_first = idx == 1
        reels_scenes.append({
            "id": sc["id"],
            "wavFile": f"seg_{idx:02d}_{re.sub(r'[^a-z0-9_]+', '_', sc['id'].lower()).strip('_')}.wav",
            "leadIn": float(sc.get("leadIn", 0.0 if (is_first and intro_sec < 1.0) else 0.20)),
            "tailPad": float(sc.get("tailPad", 1.50 if is_last else 0.35)),
            "text": vo,
            "ttsText": (sc.get("ttsText") or vo).strip(),
        })

    return {
        "topic": slug,
        "compositionId": "DynamicCurrentAffairs",
        "fps": int(spec.get("fps", 30)),
        "preset": preset,
        "introSec": intro_sec,
        "outputFile": f"{slug}.mp4",
        "voice": {
            "profileDir": spec.get("voiceProfileDir") or f"voices/{spec.get('voice_profile', 'shashmitha')}",
            "speed": float(spec.get("voiceSpeed", 1.0)),
            "nfeStep": int(spec.get("nfeStep", 12)),
            "seed": int(spec.get("seed", 42)),
        },
        "subtitles": get_subtitles_config(spec),
        "assets": reels_assets,
        "scenes": reels_scenes,
    }
