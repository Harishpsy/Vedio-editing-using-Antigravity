"""Schema validation for CareersCloud video_spec.json files."""

import json
import os
from typing import Any, Dict, List
from themes import VALID_TEMPLATES, VALID_THEMES


class SpecValidationError(ValueError):
    pass


def load_spec(spec_path: str) -> Dict[str, Any]:
    if not os.path.exists(spec_path):
        raise FileNotFoundError(f"Spec file not found: {spec_path}")
    with open(spec_path, "r", encoding="utf-8") as f:
        spec = json.load(f)
    validate_spec(spec)
    return spec


def validate_spec(spec: Dict[str, Any]) -> None:
    errors: List[str] = []

    for req in ("slug", "title", "assets", "scenes"):
        if req not in spec:
            errors.append(f"Missing required top-level field: '{req}'")

    brand = spec.get("brand")
    if brand is not None:
        if not isinstance(brand, dict):
            errors.append("'brand' must be an object when provided.")
        elif not str(brand.get("name") or "").strip():
            errors.append("'brand.name' is required when a brand kit is provided.")

    slug = spec.get("slug", "")
    if not isinstance(slug, str) or not slug.strip() or " " in slug:
        errors.append("'slug' must be a non-empty string with no spaces (use hyphens).")

    assets = spec.get("assets", {})
    if not isinstance(assets, dict) or len(assets) == 0:
        errors.append("'assets' must be a non-empty object mapping asset keys to search configs.")
    else:
        for k, cfg in assets.items():
            if not isinstance(cfg, dict):
                errors.append(f"Asset '{k}' must be an object.")
                continue
            has_queries = isinstance(cfg.get("queries"), list) and len(cfg["queries"]) > 0
            has_override = isinstance(cfg.get("local_override"), str) and bool(cfg["local_override"])
            if not (has_queries or has_override):
                errors.append(f"Asset '{k}' must define either non-empty 'queries' or 'local_override'.")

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

            # Verify referenced asset keys exist
            bg = sc.get("bgAsset")
            if bg and bg not in assets:
                errors.append(f"Scene '{sid}' references unknown bgAsset '{bg}'.")
            for akey in sc.get("bgAssets", []) or []:
                if akey not in assets:
                    errors.append(f"Scene '{sid}' references unknown bgAssets item '{akey}'.")
            hero = sc.get("heroAsset")
            if hero and hero not in assets:
                errors.append(f"Scene '{sid}' references unknown heroAsset '{hero}'.")
            accent = sc.get("accentAsset")
            if accent and accent not in assets:
                errors.append(f"Scene '{sid}' references unknown accentAsset '{accent}'.")

    if errors:
        raise SpecValidationError("Invalid video_spec.json:\n  - " + "\n  - ".join(errors))
