"""Generic Wikimedia Commons / Wikipedia asset fetcher for CareersCloud Video Agent."""

import json
import os
import time
import urllib.parse
import urllib.request
from typing import Any, Dict, List, Optional, Tuple
from PIL import Image

HEADERS = {
    "User-Agent": "CareersCloudVideoAgent/1.0 (https://commons.wikimedia.org; media@careerscloud.in)",
    "Accept": "application/json,image/*,*/*;q=0.8",
}

DEFAULT_REJECT_WORDS = (
    "logo", "icon", "diagram", "chart", "coat of arms", "emblem",
    "signature", "stamp", "cartoon", "drawing", "illustration", "vector",
    "watermark", "flag", "crest", "ensign", "insignia", "roundel", "seal",
)

_COMMONS_SEARCH_DOWN = False


class WikimediaSearchError(RuntimeError):
    """Raised when a Wikimedia API response is an error payload instead of results."""


def _fetch_json(url: str) -> Dict[str, Any]:
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=20) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    if isinstance(data, dict) and data.get("error"):
        err = data["error"]
        code = err.get("code") or "api-error"
        info = err.get("info") or "Wikimedia API request failed"
        raise WikimediaSearchError(f"{code}: {info}")
    return data


def _abs_url(url: Optional[str]) -> Optional[str]:
    if not url:
        return None
    if url.startswith("//"):
        return "https:" + url
    return url


def _usable_image(title: str, mime: Optional[str], width: int, height: int, skip_words: Tuple[str, ...]) -> bool:
    t_low = title.lower()
    if any(w in t_low for w in skip_words):
        return False
    if mime and mime not in ("image/jpeg", "image/png", "image/webp"):
        return False
    if title.lower().endswith(".svg") or ".svg" in t_low:
        return False
    if width and height and (width < 600 or height < 400):
        return False
    return True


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
        infos = page.get("imageinfo", [])
        if not infos:
            continue
        info = infos[0]
        w = int(info.get("width", 0))
        h = int(info.get("height", 0))
        if not _usable_image(title, info.get("mime"), w, h, skip_words):
            continue
        dl_url = _abs_url(info.get("thumburl") or info.get("url"))
        if dl_url:
            results.append((title, dl_url, w, h))
    results.sort(key=lambda x: x[2] * x[3], reverse=True)
    return results


def _wikipedia_summary_image(title: str) -> Optional[Tuple[str, str, int, int]]:
    encoded = urllib.parse.quote(title.replace(" ", "_"), safe="")
    data = _fetch_json(f"https://en.wikipedia.org/api/rest_v1/page/summary/{encoded}")
    image = data.get("originalimage") or data.get("thumbnail") or {}
    source = _abs_url(image.get("source"))
    if not source:
        return None
    width = int(image.get("width") or 0)
    height = int(image.get("height") or 0)
    return (f"Wikipedia:{title}", source, width, height)


def _file_imageinfo(file_titles: List[str]) -> List[Tuple[str, str, int, int, Optional[str]]]:
    if not file_titles:
        return []
    params = urllib.parse.urlencode({
        "action": "query",
        "format": "json",
        "titles": "|".join(file_titles[:20]),
        "prop": "imageinfo",
        "iiprop": "url|size|mime",
        "iiurlwidth": "1400",
    })
    data = _fetch_json(f"https://en.wikipedia.org/w/api.php?{params}")
    pages = data.get("query", {}).get("pages", {})
    results: List[Tuple[str, str, int, int, Optional[str]]] = []
    for page in pages.values():
        title = page.get("title", "")
        infos = page.get("imageinfo") or []
        if not infos:
            continue
        info = infos[0]
        dl_url = _abs_url(info.get("thumburl") or info.get("url"))
        if not dl_url:
            continue
        results.append((
            title,
            dl_url,
            int(info.get("width") or 0),
            int(info.get("height") or 0),
            info.get("mime"),
        ))
    return results


def _wikipedia_article_photos(title: str, skip_words: Tuple[str, ...]) -> List[Tuple[str, str, int, int]]:
    params = urllib.parse.urlencode({
        "action": "query",
        "format": "json",
        "titles": title,
        "prop": "images",
        "imlimit": "30",
    })
    data = _fetch_json(f"https://en.wikipedia.org/w/api.php?{params}")
    pages = data.get("query", {}).get("pages", {})
    file_titles: List[str] = []
    for page in pages.values():
        for image in page.get("images") or []:
            file_title = str(image.get("title") or "")
            low = file_title.lower()
            if not file_title.startswith("File:"):
                continue
            if low.endswith(".svg") or any(w in low for w in skip_words):
                continue
            file_titles.append(file_title)
    photos: List[Tuple[str, str, int, int]] = []
    for file_title, dl_url, w, h, mime in _file_imageinfo(file_titles):
        if _usable_image(file_title, mime, w, h, skip_words):
            photos.append((file_title, dl_url, w, h))
    photos.sort(key=lambda item: item[2] * item[3], reverse=True)
    return photos


def _rank_wikipedia_pages(pages: List[Dict[str, Any]], query: str, skip_words: Tuple[str, ...]) -> List[str]:
    query_low = query.lower().strip()
    query_words = {w for w in query_low.replace("-", " ").split() if len(w) > 2}
    ranked: List[Tuple[int, str]] = []
    for page in pages:
        title = str(page.get("title") or "").strip()
        if not title:
            continue
        t_low = title.lower()
        if t_low.startswith("list of") or "ranks" in t_low or "insignia" in t_low:
            continue
        if any(w in t_low for w in skip_words):
            continue
        score = 0
        if t_low == query_low:
            score += 100
        elif query_low in t_low or t_low in query_low:
            score += 60
        score += 8 * len(query_words & set(t_low.replace("-", " ").split()))
        ranked.append((score, title))
    ranked.sort(key=lambda item: item[0], reverse=True)
    return [title for _, title in ranked]


def _search_wikipedia(query: str, skip_words: Tuple[str, ...], limit: int = 8) -> List[Tuple[str, str, int, int]]:
    params = urllib.parse.urlencode({"q": query, "limit": str(limit)})
    data = _fetch_json(f"https://en.wikipedia.org/w/rest.php/v1/search/page?{params}")
    results: List[Tuple[str, str, int, int]] = []
    for title in _rank_wikipedia_pages(data.get("pages") or [], query, skip_words):
        try:
            photos = _wikipedia_article_photos(title, skip_words)
        except Exception as exc:
            print(f"  [warn] wikipedia article photos failed for {title}: {exc}", flush=True)
            photos = []
        if photos:
            results.extend(photos[:4])
            break
        try:
            hit = _wikipedia_summary_image(title)
        except Exception as exc:
            print(f"  [warn] wikipedia summary failed for {title}: {exc}", flush=True)
            continue
        if not hit:
            continue
        label, dl_url, w, h = hit
        if ".svg" in dl_url.lower():
            continue
        if not _usable_image(label, None, w, h, skip_words):
            continue
        results.append((label, dl_url, w, h))
        break
    return results


def _search_wikipedia_pageimages(query: str, skip_words: Tuple[str, ...], limit: int = 8) -> List[Tuple[str, str, int, int]]:
    params = urllib.parse.urlencode({
        "action": "query",
        "format": "json",
        "generator": "search",
        "gsrsearch": query,
        "gsrlimit": str(limit),
        "prop": "pageimages",
        "piprop": "thumbnail|original|name",
        "pithumbsize": "1400",
    })
    data = _fetch_json(f"https://en.wikipedia.org/w/api.php?{params}")
    pages = data.get("query", {}).get("pages", {})
    results: List[Tuple[str, str, int, int]] = []
    ranked = sorted(pages.values(), key=lambda page: int(page.get("index") or 999))
    for page in ranked:
        title = page.get("title", "")
        image = page.get("original") or page.get("thumbnail") or {}
        source = _abs_url(image.get("source"))
        if not source or ".svg" in source.lower():
            continue
        w = int(image.get("width") or 0)
        h = int(image.get("height") or 0)
        label = f"Wikipedia:{title}"
        if not _usable_image(label, None, w, h, skip_words):
            continue
        results.append((label, source, w, h))
    return results


def _search_with_retry(
    label: str,
    search_fn,
    query: str,
    skip_words: Tuple[str, ...],
    attempts: int = 2,
) -> List[Tuple[str, str, int, int]]:
    last_exc: Optional[Exception] = None
    for attempt in range(1, attempts + 1):
        try:
            return search_fn(query, skip_words)
        except Exception as exc:
            last_exc = exc
            print(f"  [warn] {label} attempt {attempt}/{attempts} failed: {exc}", flush=True)
            time.sleep(0.6 * attempt)
    if last_exc:
        print(f"  [warn] {label} gave up: {last_exc}", flush=True)
    return []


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


def _candidates_for_query(query: str, skip_words: Tuple[str, ...]) -> List[Tuple[str, str, int, int]]:
    global _COMMONS_SEARCH_DOWN
    if not _COMMONS_SEARCH_DOWN:
        commons_failed = False
        commons: List[Tuple[str, str, int, int]] = []
        for attempt in range(1, 3):
            try:
                commons = _search_commons(query, skip_words)
                commons_failed = False
                break
            except Exception as exc:
                commons_failed = True
                print(f"  [warn] commons attempt {attempt}/2 failed: {exc}", flush=True)
                time.sleep(0.6 * attempt)
        if commons:
            return commons
        if commons_failed:
            _COMMONS_SEARCH_DOWN = True

    print(f"  [wikipedia] searching Wikipedia for '{query}'", flush=True)
    wiki = _search_with_retry("wikipedia", _search_wikipedia, query, skip_words, attempts=2)
    if wiki:
        return wiki
    return _search_with_retry("wikipedia-pageimages", _search_wikipedia_pageimages, query, skip_words, attempts=2)


def fetch_assets_for_spec(spec: Dict[str, Any], root_dir: str, force: bool = False) -> Dict[str, str]:
    global _COMMONS_SEARCH_DOWN
    _COMMONS_SEARCH_DOWN = False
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
            candidates = _candidates_for_query(query, skip_words)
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
