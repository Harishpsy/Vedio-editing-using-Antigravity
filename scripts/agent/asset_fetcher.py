"""CareersCloud Agent v2 Asset Fetcher.

Delegates Wikimedia Commons Category-first + search lookups & contact sheet generation
to `scripts/reels_fetch_assets.py`, adds optional Gemini Vision watermark/subject QA
with automatic alternate-candidate retry, and supports single-asset swaps.
"""

import json
import os
import re
import shutil
import sys
import time
import urllib.request
from typing import Any, Dict, List, Optional, Set, Tuple

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
SCRIPTS_DIR = os.path.dirname(SCRIPT_DIR)
if SCRIPTS_DIR not in sys.path:
    sys.path.insert(0, SCRIPTS_DIR)
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

import reels_fetch_assets as rfa
from vision_qa import inspect_photo


def _safe_filename(key: str, cfg: Dict[str, Any]) -> str:
    if cfg.get("filename"):
        return str(cfg["filename"])
    clean = re.sub(r"[^a-z0-9_]+", "_", key.lower()).strip("_") or "asset"
    return clean if clean.endswith((".jpg", ".jpeg", ".png", ".webp")) else f"{clean}.jpg"


def _download_bytes(url: str, dest: str) -> int:
    req = urllib.request.Request(url, headers=rfa.HEADERS)
    with urllib.request.urlopen(req, timeout=30) as resp:
        data = resp.read()
    with open(dest, "wb") as f:
        f.write(data)
    return len(data)


def _gather_candidates(cfg: Dict[str, Any], min_w: int, req_any: List[str], used: Set[str], extra_query: Optional[str] = None) -> List[Dict[str, Any]]:
    pages: List[dict] = []
    if extra_query:
        try:
            pages.extend(rfa.fetch_candidates_from_search(extra_query, limit=18))
        except Exception as e:
            print(f"  [search err] {extra_query}: {e}", flush=True)
        time.sleep(0.5)
    elif cfg.get("category"):
        try:
            pages.extend(rfa.fetch_candidates_from_category(cfg["category"], limit=25))
        except Exception as e:
            print(f"  [cat err] {cfg['category']}: {e}", flush=True)
        time.sleep(0.5)

    for q in cfg.get("queries", []) or []:
        try:
            pages.extend(rfa.fetch_candidates_from_search(q, limit=14))
        except Exception as e:
            print(f"  [search err] {q}: {e}", flush=True)
        time.sleep(0.4)

    # Filter & rank using same rules as reels_fetch_assets.pick_best
    cands: List[Dict[str, Any]] = []
    seen_titles: Set[str] = set(used)
    for p in pages:
        title = p.get("title") or ""
        if not title or title in seen_titles:
            continue
        tl = title.lower()
        if any(b in tl for b in rfa.BAD_WORDS):
            continue
        if req_any and not extra_query and not any(r.lower() in tl for r in req_any):
            continue
        infos = p.get("imageinfo") or []
        if not infos:
            continue
        info = infos[0]
        if (info.get("mime") or "").lower() not in ("image/jpeg", "image/png", "image/webp"):
            continue
        w, h = int(info.get("width", 0)), int(info.get("height", 0))
        if w < min_w or h < 450:
            continue
        ratio = w / max(1, h)
        if ratio > 2.3 or ratio < 0.50:
            continue
        dl_url = info.get("thumburl") if w > 1800 else info.get("url")
        if not dl_url:
            continue
        seen_titles.add(title)
        score = min(w, 1600) * min(h, 1600) * (1.3 if 0.7 <= ratio <= 1.65 else 1.0)
        cands.append({"url": dl_url, "title": title, "w": w, "h": h, "score": score})

    cands.sort(key=lambda c: c["score"], reverse=True)
    return cands


def _fetch_one_with_qa(
    key: str,
    cfg: Dict[str, Any],
    dest: str,
    used: Set[str],
    root_dir: str,
    enable_vision_qa: bool,
    extra_query: Optional[str] = None,
    max_attempts: int = 3,
) -> Optional[Dict[str, Any]]:
    min_w = int(cfg.get("minW", 800))
    req_any = list(cfg.get("requireAny") or [])
    expected = f"{key.replace('_', ' ')} ({', '.join(cfg.get('queries') or [cfg.get('category', '')])})"
    candidates = _gather_candidates(cfg, min_w, req_any, used, extra_query=extra_query)
    if not candidates and req_any:
        # Soften requireAny once if category/query returned strict-miss
        candidates = _gather_candidates(cfg, min_w, [], used, extra_query=extra_query)

    for attempt_idx, cand in enumerate(candidates[:max_attempts]):
        try:
            nbytes = _download_bytes(cand["url"], dest)
        except Exception as exc:
            print(f"  [dl err] {key}: {exc}", flush=True)
            continue
        used.add(cand["title"])

        if enable_vision_qa:
            qa = inspect_photo(dest, expected, root_dir)
            if not qa["ok"]:
                print(f"  [QA REJECT] {key} ({cand['title']}): {qa['reason']}", flush=True)
                # If Vision gave a sharper alternate query on the last attempt, try it once
                if attempt_idx == len(candidates[:max_attempts]) - 1 and qa.get("altQuery"):
                    alt_cands = _gather_candidates(cfg, min_w, [], used, extra_query=qa["altQuery"])
                    if alt_cands:
                        alt = alt_cands[0]
                        try:
                            nbytes = _download_bytes(alt["url"], dest)
                            used.add(alt["title"])
                            return {"title": alt["title"], "w": alt["w"], "h": alt["h"], "bytes": nbytes, "qa": "alt_retry"}
                        except Exception:
                            pass
                continue
            return {
                "title": cand["title"],
                "w": cand["w"],
                "h": cand["h"],
                "bytes": nbytes,
                "qa": "skipped" if qa.get("skipped") else "passed",
            }
        return {"title": cand["title"], "w": cand["w"], "h": cand["h"], "bytes": nbytes, "qa": "disabled"}

    return None


def fetch_assets_for_spec(
    spec: Dict[str, Any],
    root_dir: str,
    force: bool = False,
    enable_vision_qa: bool = True,
) -> Dict[str, str]:
    slug = spec["slug"]
    out_dir = os.path.join(root_dir, "public", "assets", "images", slug)
    os.makedirs(out_dir, exist_ok=True)
    report_path = os.path.join(out_dir, "fetch_report.json")
    manifest_path = os.path.join(out_dir, "manifest.json")

    asset_map: Dict[str, str] = {}
    report: Dict[str, Any] = {}
    if os.path.exists(report_path) and not force:
        try:
            with open(report_path, "r", encoding="utf-8") as f:
                report = json.load(f)
        except Exception:
            report = {}

    used: Set[str] = {str(v.get("title", "")) for v in report.values() if isinstance(v, dict) and v.get("title")}
    saved_sheet: List[Tuple[str, str]] = []

    for key, cfg in spec.get("assets", {}).items():
        fname = _safe_filename(key, cfg)
        dest = os.path.join(out_dir, fname)
        rel_src = f"assets/images/{slug}/{fname}"

        override = cfg.get("local_override")
        if override:
            src_abs = override if os.path.isabs(override) else os.path.join(root_dir, override)
            if os.path.exists(src_abs):
                shutil.copy2(src_abs, dest)
                asset_map[key] = rel_src
                saved_sheet.append((dest, f"{key} (local)"))
                report[key] = {"status": "local", "filename": fname, "src": override}
                print(f"[local] {key} -> {fname}", flush=True)
                continue

        if not force and os.path.exists(dest) and os.path.getsize(dest) > 15000:
            asset_map[key] = rel_src
            saved_sheet.append((dest, key))
            print(f"[skip] {key} (cached)", flush=True)
            continue

        print(f"[search] {key} (cat={cfg.get('category') or '-'}, qa={enable_vision_qa})...", flush=True)
        hit = _fetch_one_with_qa(key, cfg, dest, used, root_dir, enable_vision_qa=enable_vision_qa)
        if hit:
            asset_map[key] = rel_src
            saved_sheet.append((dest, f"{key} [{hit['qa']}]"))
            report[key] = {"status": "ok", "filename": fname, **hit}
            print(f"[OK]   {key} ({hit['bytes']//1024} KB, {hit['w']}x{hit['h']}, qa={hit['qa']}) <- {hit['title']}", flush=True)
        else:
            report[key] = {"status": "missing", "filename": fname}
            print(f"[MISS] {key}", flush=True)

    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(asset_map, f, indent=2)
    with open(report_path, "w", encoding="utf-8") as f:
        json.dump(report, f, indent=2)
    rfa.build_contact_sheet(out_dir, saved_sheet)
    print(f"Assets manifest written: {manifest_path} ({len(asset_map)}/{len(spec.get('assets', {}))})", flush=True)
    return asset_map


def swap_asset(
    spec: Dict[str, Any],
    asset_key: str,
    new_query: str,
    root_dir: str,
    enable_vision_qa: bool = True,
) -> Dict[str, Any]:
    """Replace a single asset photo using a new search query and rebuild contact sheet."""
    slug = spec["slug"]
    assets = spec.get("assets", {})
    if asset_key not in assets:
        raise KeyError(f"Unknown asset key '{asset_key}'. Valid: {sorted(assets.keys())}")

    out_dir = os.path.join(root_dir, "public", "assets", "images", slug)
    os.makedirs(out_dir, exist_ok=True)
    manifest_path = os.path.join(out_dir, "manifest.json")
    report_path = os.path.join(out_dir, "fetch_report.json")

    report = {}
    if os.path.exists(report_path):
        with open(report_path, "r", encoding="utf-8") as f:
            report = json.load(f)
    used: Set[str] = {str(v.get("title", "")) for v in report.values() if isinstance(v, dict) and v.get("title")}

    cfg = dict(assets[asset_key])
    fname = _safe_filename(asset_key, cfg)
    dest = os.path.join(out_dir, fname)

    hit = _fetch_one_with_qa(
        asset_key, cfg, dest, used, root_dir, enable_vision_qa=enable_vision_qa, extra_query=new_query, max_attempts=4
    )
    if not hit:
        raise RuntimeError(f"No suitable image found for '{asset_key}' with query '{new_query}'.")

    asset_map = {}
    if os.path.exists(manifest_path):
        with open(manifest_path, "r", encoding="utf-8") as f:
            asset_map = json.load(f)
    asset_map[asset_key] = f"assets/images/{slug}/{fname}"
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(asset_map, f, indent=2)

    report[asset_key] = {"status": "swapped", "filename": fname, "query": new_query, **hit}
    with open(report_path, "w", encoding="utf-8") as f:
        json.dump(report, f, indent=2)

    saved_sheet = [
        (os.path.join(root_dir, "public", rel), k)
        for k, rel in asset_map.items()
        if os.path.exists(os.path.join(root_dir, "public", rel))
    ]
    rfa.build_contact_sheet(out_dir, saved_sheet)
    return {"ok": True, "assetKey": asset_key, "filename": fname, **hit}
