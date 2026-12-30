import json
import os
import re
import time
import urllib.parse
import urllib.request
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE_DIR = os.path.join(ROOT, "public", "assets", "images", "coir")
os.makedirs(BASE_DIR, exist_ok=True)

HEADERS = {
    "User-Agent": "CareersCloudCoirBot/1.0 (https://commons.wikimedia.org; media@careerscloud.in)",
    "Accept": "application/json,image/*,*/*;q=0.8",
}

ASSET_QUERIES = {
    "intro_plantation": [
        "Coconut plantation Kerala",
        "Coconut palms Kerala backwaters",
        "Cocos nucifera plantation India",
    ],
    "intro_coir_fibre": [
        "Coir fibre coconut husk",
        "Coconut coir fiber",
        "Coir pith coconut husk",
    ],
    "artisans_spinning": [
        "Coir spinning Kerala",
        "Coir making Kerala",
        "Women coir worker Kerala",
        "Coir industry Alappuzha",
    ],
    "coir_rope_mats": [
        "Coir rope India",
        "Coir mat doormat",
        "Coir yarn Kerala",
    ],
    "coir_handicrafts": [
        "Coir basket handicraft",
        "Coir carpet mat",
        "Coconut shell coir craft",
    ],
    "govt_msme": [
        "Udyog Bhawan New Delhi",
        "Parliament House New Delhi",
        "Kartavya Path New Delhi government",
    ],
    "coir_machinery": [
        "Coir defibering machine",
        "Textile spinning machine India",
        "Coir loom weaving",
    ],
    "science_lab": [
        "Textile testing laboratory",
        "Research laboratory India scientist",
        "Material testing lab",
    ],
    "skill_training": [
        "Women skill training workshop India",
        "Handloom weaving training India",
        "Artisan training India",
    ],
    "trade_exhibition": [
        "Pragati Maidan exhibition India",
        "India International Trade Fair handicrafts",
        "Handicrafts exhibition stall India",
    ],
    "digital_monitoring": [
        "Data analytics dashboard laptop office",
        "Digital India technology office",
    ],
    "welfare_women": [
        "Self help group women India",
        "Rural women artisans India",
    ],
    "export_containers": [
        "Cochin Port container terminal",
        "Vallarpadam container terminal Kochi",
        "Cargo ship containers port India",
    ],
    "coir_board_kochi": [
        "Coir Board Kochi",
        "Kochi Kerala skyline building",
        "Ernakulam Kochi",
    ],
    "india_emblem": [
        "State Emblem of India gold",
        "Ashoka Pillar Sarnath Lion Capital",
    ],
}

BAD_KEYWORDS = [
    "logo", "icon", "svg", "diagram", "chart", "map", "flag", "stamp",
    "watermark", "shutterstock", "getty", "alamy", "istock", "123rf",
    "dreamstime", "vector", "drawing", "sketch", "coat_of_arms", "seal_of",
]


def fetch_json(url: str):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8"))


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
    data = fetch_json(url)
    pages = data.get("query", {}).get("pages", {})
    results = []
    for _, page in pages.items():
        title = page.get("title", "")
        t_low = title.lower()
        if any(bad in t_low for bad in BAD_KEYWORDS):
            continue
        infos = page.get("imageinfo", [])
        if not infos:
            continue
        info = infos[0]
        mime = info.get("mime", "")
        if mime not in ("image/jpeg", "image/png", "image/webp"):
            continue
        w = info.get("width", 0)
        h = info.get("height", 0)
        if w < 600 or h < 400:
            continue
        img_url = info.get("thumburl") or info.get("url")
        results.append({
            "title": title,
            "url": img_url,
            "orig_url": info.get("url"),
            "width": w,
            "height": h,
            "mime": mime,
        })
    return results


def download_image(url: str, dest_path: str) -> bool:
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=25) as resp:
        data = resp.read()
    if len(data) < 12000:
        return False
    tmp_path = dest_path + ".tmp"
    with open(tmp_path, "wb") as f:
        f.write(data)
    try:
        with Image.open(tmp_path) as im:
            im = im.convert("RGB")
            w, h = im.size
            if w < 500 or h < 350:
                os.remove(tmp_path)
                return False
            im.save(dest_path, "JPEG", quality=92)
        os.remove(tmp_path)
        return True
    except Exception:
        if os.path.exists(tmp_path):
            os.remove(tmp_path)
        return False


def main():
    manifest = {}
    for slot, queries in ASSET_QUERIES.items():
        dest = os.path.join(BASE_DIR, f"{slot}.jpg")
        if os.path.exists(dest) and os.path.getsize(dest) > 15000:
            print(f"[SKIP] {slot}.jpg already exists", flush=True)
            manifest[slot] = f"assets/images/coir/{slot}.jpg"
            continue

        saved = False
        for q in queries:
            try:
                hits = search_commons(q, limit=10)
            except Exception as e:
                print(f"[WARN] {slot} query '{q}' failed: {e}", flush=True)
                continue
            for hit in hits:
                try:
                    if download_image(hit["url"], dest):
                        with Image.open(dest) as im:
                            w, h = im.size
                        print(f"[OK] {slot}.jpg ({w}x{h}) <- {hit['title']}", flush=True)
                        manifest[slot] = f"assets/images/coir/{slot}.jpg"
                        saved = True
                        break
                except Exception as e:
                    continue
            if saved:
                break
            time.sleep(0.3)

        if not saved:
            print(f"[MISS] Could not fetch {slot}", flush=True)

    out_json = os.path.join(ROOT, "src", "data", "coirAssets.json")
    with open(out_json, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
    print(f"Saved asset manifest ({len(manifest)}/{len(ASSET_QUERIES)} slots) -> {out_json}")


if __name__ == "__main__":
    main()
