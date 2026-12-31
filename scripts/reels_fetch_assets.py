"""
Reusable config-driven Wikimedia Commons asset fetcher (`Category:` first + keyword fallback).
Rejects logos/icons/watermarks/portraits, deduplicates titles, and builds a single contact sheet
(`public/assets/images/<topic>/assets_contact_sheet.png`) for fast one-pass visual QA.

Usage:
  python scripts/reels_fetch_assets.py --spec projects/<topic>/spec.json
"""
import argparse
import json
import os
import time
import urllib.parse
import urllib.request
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HEADERS = {"User-Agent": "CareersCloudEduBot/2.0 (https://careerscloud.in; team@careerscloud.in)"}
BAD_WORDS = [
    "logo", "icon", "svg", "flag_of", "coat_of_arms", "seal", "stamp", "signature",
    "cartoon", "drawing", "sketch", "painting", "watermark", "placeholder", "grave",
    "cemetery", "plaque", "poster", "screenshot", "pdf", "scan", "engraving", "etching",
    "monochrome", "black_and_white",
]


def api_get(params: dict) -> dict:
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=25) as resp:
        return json.loads(resp.read().decode("utf-8"))


def fetch_candidates_from_category(cat: str, limit: int = 25):
    data = api_get({
        "action": "query",
        "format": "json",
        "generator": "categorymembers",
        "gcmtitle": cat if cat.startswith("Category:") else f"Category:{cat}",
        "gcmtype": "file",
        "gcmlimit": str(limit),
        "prop": "imageinfo",
        "iiprop": "url|size|mime",
        "iiurlwidth": "1400",
    })
    return list(data.get("query", {}).get("pages", {}).values())


def fetch_candidates_from_search(query: str, limit: int = 16):
    data = api_get({
        "action": "query",
        "format": "json",
        "generator": "search",
        "gsrsearch": f"{query} filetype:bitmap",
        "gsrnamespace": "6",
        "gsrlimit": str(limit),
        "prop": "imageinfo",
        "iiprop": "url|size|mime",
        "iiurlwidth": "1400",
    })
    return list(data.get("query", {}).get("pages", {}).values())


def pick_best(pages: list, min_w: int, req_any: list[str], used: set):
    cands = []
    for p in pages:
        title = p.get("title") or ""
        if title in used:
            continue
        tl = title.lower()
        if any(b in tl for b in BAD_WORDS):
            continue
        if req_any and not any(r.lower() in tl for r in req_any):
            continue
        infos = p.get("imageinfo") or []
        if not infos:
            continue
        info = infos[0]
        if (info.get("mime") or "").lower() not in ("image/jpeg", "image/png", "image/webp"):
            continue
        w, h = info.get("width", 0), info.get("height", 0)
        if w < min_w or h < 450:
            continue
        ratio = w / max(1, h)
        if ratio > 2.3 or ratio < 0.50:
            continue
        dl_url = info.get("thumburl") if w > 1800 else info.get("url")
        if not dl_url:
            continue
        score = min(w, 1600) * min(h, 1600) * (1.3 if 0.7 <= ratio <= 1.65 else 1.0)
        cands.append({"url": dl_url, "title": title, "w": w, "h": h, "score": score})
    cands.sort(key=lambda c: c["score"], reverse=True)
    return cands[0] if cands else None


def build_contact_sheet(out_dir: str, files: list[tuple[str, str]]):
    if not files:
        return
    cols = min(4, len(files))
    rows = (len(files) + cols - 1) // cols
    tw, th, pad, hh = 360, 270, 14, 34
    grid = Image.new("RGB", (cols * tw + (cols + 1) * pad, rows * (th + hh) + (rows + 1) * pad), (14, 16, 20))
    draw = ImageDraw.Draw(grid)
    try:
        font = ImageFont.truetype("segoeuib.ttf", 14)
    except Exception:
        font = ImageFont.load_default()
    for i, (fpath, name) in enumerate(files):
        r, c = divmod(i, cols)
        x = pad + c * (tw + pad)
        y = pad + r * (th + hh + pad)
        draw.rectangle([x, y, x + tw, y + hh - 2], fill=(28, 32, 42))
        draw.text((x + 8, y + 8), name[:38], fill=(252, 211, 77), font=font)
        im = Image.open(fpath).convert("RGB")
        im.thumbnail((tw, th), Image.Resampling.LANCZOS)
        grid.paste(im, (x + (tw - im.width) // 2, y + hh + (th - im.height) // 2))
    out_sheet = os.path.join(out_dir, "assets_contact_sheet.png")
    grid.save(out_sheet, "PNG", optimize=True)
    print(f"[SHEET] {out_sheet}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--spec", required=True)
    args = ap.parse_args()

    with open(args.spec, "r", encoding="utf-8") as f:
        spec = json.load(f)
    topic = spec["topic"]
    out_dir = os.path.join(ROOT, "public", "assets", "images", topic)
    os.makedirs(out_dir, exist_ok=True)

    used, saved, report = set(), [], {}
    for asset in spec.get("assets", []):
        fname = asset["filename"]
        dest = os.path.join(out_dir, fname)
        if os.path.exists(dest) and os.path.getsize(dest) > 15000:
            print(f"[SKIP] {fname}")
            saved.append((dest, fname))
            continue

        found = None
        min_w = asset.get("minW", 800)
        req_any = asset.get("requireAny", [])

        # Category first (cleaner, higher-precision Wikimedia hits)
        if asset.get("category"):
            try:
                found = pick_best(fetch_candidates_from_category(asset["category"]), min_w, req_any, used)
            except Exception as e:
                print(f"  [cat err] {asset['category']}: {e}")
            time.sleep(0.6)

        if not found:
            for q in asset.get("queries", []):
                try:
                    found = pick_best(fetch_candidates_from_search(q), min_w, req_any, used)
                    if found:
                        break
                except Exception as e:
                    print(f"  [search err] {q}: {e}")
                time.sleep(0.6)

        if not found:
            print(f"[MISS] {fname}")
            report[fname] = {"status": "missing"}
            continue

        req = urllib.request.Request(found["url"], headers=HEADERS)
        with urllib.request.urlopen(req, timeout=30) as resp:
            data = resp.read()
        with open(dest, "wb") as f:
            f.write(data)
        used.add(found["title"])
        saved.append((dest, fname))
        report[fname] = {"status": "ok", "title": found["title"], "w": found["w"], "h": found["h"], "bytes": len(data)}
        print(f"[OK]   {fname} ({len(data)//1024} KB, {found['w']}x{found['h']}) <- {found['title']}", flush=True)
        time.sleep(0.8)

    with open(os.path.join(out_dir, "fetch_report.json"), "w", encoding="utf-8") as f:
        json.dump(report, f, indent=2)
    build_contact_sheet(out_dir, saved)


if __name__ == "__main__":
    main()
