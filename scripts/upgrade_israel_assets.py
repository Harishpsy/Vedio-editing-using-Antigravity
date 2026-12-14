import json
import os
import urllib.parse
import urllib.request
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE_DIR = os.path.join(ROOT, "public", "assets", "images", "israel")

HEADERS = {
    "User-Agent": "CareersCloudCurrentAffairsBot/1.0 (https://commons.wikimedia.org; media@careerscloud.in)",
    "Accept": "application/json,image/*,*/*;q=0.8",
}

def search_commons(query: str, limit: int = 10):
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
    url = f"https://commons.wikimedia.org/w/api.php?{params}"
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=20) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    pages = data.get("query", {}).get("pages", {})
    out = []
    for _, p in pages.items():
        title = p.get("title", "")
        infos = p.get("imageinfo", [])
        if not infos:
            continue
        info = infos[0]
        if info.get("mime") not in ("image/jpeg", "image/png", "image/webp"):
            continue
        w, h = info.get("width", 0), info.get("height", 0)
        if w < 600 or h < 400:
            continue
        out.append((title, info.get("thumburl") or info.get("url"), w, h))
    return out

def download_jpg(url: str, dest: str):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=25) as resp:
        data = resp.read()
    with open(dest, "wb") as f:
        f.write(data)
    with Image.open(dest) as im:
        rgb = im.convert("RGB")
        if rgb.width > 1600:
            rgb = rgb.resize((1600, int(rgb.height * 1600 / rgb.width)), Image.Resampling.LANCZOS)
        rgb.save(dest, "JPEG", quality=92)

TARGETS = {
    "israel_flag": ("Flag of Israel 2005", ["bird", "pikiwiki", "protest", "demonstrat"]),
    "knesset_building": ("Knesset facade Jerusalem wide", ["fence", "pikiwiki", "bw", "196"]),
    "knesset_chamber": ("Knesset plenum hall seats", ["197", "198", "196", "black", "bw", "fl63"]),
    "gadi_eisenkot_military": ("Gadi Eizenkot 2015", ["gantz", "demonstrat", "naksa"]),
    "jerusalem_night": ("Jerusalem Western Wall Dome of the Rock night", ["haifa", "port", "leon", "belz"]),
    "israel_govt_building": ("Supreme Court of Israel building Jerusalem", ["car", "street", "road"]),
}

for key, (q, skip) in TARGETS.items():
    print(f"\n=== {key} ('{q}') ===")
    res = search_commons(q, limit=12)
    picked = None
    for title, url, w, h in res:
        tl = title.lower()
        if any(s in tl for s in skip):
            continue
        print(f"  candidate: {title} ({w}x{h})")
        if not picked:
            picked = (title, url)
    if picked:
        dest = os.path.join(BASE_DIR, f"{key}.jpg")
        try:
            download_jpg(picked[1], dest)
            print(f"  [SAVED] {picked[0]} -> {key}.jpg")
        except Exception as e:
            print(f"  [ERR] {e}")
    else:
        print(f"  [NONE] no match for {key}")
