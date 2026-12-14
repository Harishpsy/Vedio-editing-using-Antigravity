"""Generic Wikimedia Commons asset fetcher for CareersCloud Video Agent."""

import json
import os
import shutil
import time
import urllib.parse
import urllib.request
from typing import Any, Dict, List, Tuple
from PIL import Image

HEADERS = {
    "User-Agent": "CareersCloudVideoAgent/1.0 (https://commons.wikimedia.org; media@careerscloud.in)",
    "Accept": "application/json,image/*,*/*;q=0.8",
}

DEFAULT_REJECT_WORDS = (
    "logo", "icon", "diagram", "chart", "coat of arms", "emblem",
    "signature", "stamp", "cartoon", "drawing", "illustration", "vector",
    "watermark",
)


def _fetch_json(url: str) -> Dict[str, Any]:
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8"))


def _search_commons(query: str, skip_words: Tuple[str, ...], limit: int = 12) -> List[Tuple[str, str, int, int]]:
    params = urllib.parse.urlencode({
        "action": "query",
        "format": "json",
        "generator": "search",
        "gsrsearch": query,
        "gsrnamespace": "6",
        "gsrlimit": str(limit),
        "prop": "imageinfo",
        "iiprop": "url|size|mime",
        "iiurlwidth": "1400",
    })
    data = _fetch_json(f"https://commons.wikimedia.org/w/api.php?{params}")
    pages = data.get("query", {}).get("pages", {})
    results: List[Tuple[str, str, int, int]] = []
    for _, page in pages.items():
        title = page.get("title", "")
        t_low = title.lower()
        if any(w in t_low for w in skip_words):
            continue
        infos = page.get("imageinfo", [])
        if not infos:
            continue
        info = infos[0]
        if info.get("mime") not in ("image/jpeg", "image/png", "image/webp"):
            continue
        w = int(info.get("width", 0))
        h = int(info.get("height", 0))
        if w < 600 or h < 400:
            continue
        dl_url = info.get("thumburl") or info.get("url")
        if dl_url:
            results.append((title, dl_url, w, h))
    results.sort(key=lambda x: x[2] * x[3], reverse=True)
    return results


def _normalize_and_save(src_path: str, dest_jpg: str) -> None:
    with Image.open(src_path) as im:
        rgb = im.convert("RGB")
        if rgb.width > 1600:
            new_h = int(rgb.height * (1600 / rgb.width))
            rgb = rgb.resize((1600, new_h), Image.Resampling.LANCZOS)
        rgb.save(dest_jpg, "JPEG", quality=92)


def _download_image(url: str, dest_jpg: str) -> bool:
    tmp_path = dest_jpg + ".tmp"
    try:
        req = urllib.request.Request(url, headers=HEADERS)
        with urllib.request.urlopen(req, timeout=25) as resp:
            with open(tmp_path, "wb") as f:
                f.write(resp.read())
        with Image.open(tmp_path) as im:
            im.verify()
        _normalize_and_save(tmp_path, dest_jpg)
        return True
    except Exception as exc:
        print(f"  [warn] failed {url}: {exc}", flush=True)
        return False
    finally:
        if os.path.exists(tmp_path):
            os.remove(tmp_path)


def fetch_assets_for_spec(spec: Dict[str, Any], root_dir: str, force: bool = False) -> Dict[str, str]:
    slug = spec["slug"]
    out_dir = os.path.join(root_dir, "public", "assets", "images", slug)
    os.makedirs(out_dir, exist_ok=True)
    manifest: Dict[str, str] = {}

    for key, cfg in spec["assets"].items():
        dest_jpg = os.path.join(out_dir, f"{key}.jpg")
        rel_path = f"assets/images/{slug}/{key}.jpg"

        # Support local file override
        local_override = cfg.get("local_override")
        if local_override:
            abs_override = local_override if os.path.isabs(local_override) else os.path.join(root_dir, local_override)
            if os.path.exists(abs_override):
                _normalize_and_save(abs_override, dest_jpg)
                manifest[key] = rel_path
                print(f"[local] {key} <- {abs_override}", flush=True)
                continue
            print(f"[warn] local_override not found for {key}: {abs_override}", flush=True)

        if not force and os.path.exists(dest_jpg) and os.path.getsize(dest_jpg) > 15_000:
            print(f"[skip] {key}.jpg already exists", flush=True)
            manifest[key] = rel_path
            continue

        skip_words = tuple(w.lower() for w in DEFAULT_REJECT_WORDS) + tuple(w.lower() for w in cfg.get("skip", []))
        found = False
        for query in cfg.get("queries", []):
            print(f"[search] {key}: '{query}'", flush=True)
            try:
                candidates = _search_commons(query, skip_words)
            except Exception as exc:
                print(f"  [warn] search error: {exc}", flush=True)
                candidates = []
            for title, dl_url, w, h in candidates:
                print(f"  -> trying {title} ({w}x{h})", flush=True)
                if _download_image(dl_url, dest_jpg):
                    manifest[key] = rel_path
                    print(f"  [OK] saved {key}.jpg", flush=True)
                    found = True
                    break
            if found:
                break
            time.sleep(0.35)
        if not found:
            print(f"[MISS] No authentic image found for '{key}'", flush=True)

    manifest_path = os.path.join(out_dir, "manifest.json")
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
    print(f"Assets manifest written: {manifest_path} ({len(manifest)}/{len(spec['assets'])})", flush=True)
    return manifest
