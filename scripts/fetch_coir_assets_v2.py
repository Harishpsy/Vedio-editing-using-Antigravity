import json
import os
import time
import urllib.parse
import urllib.request
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE_DIR = os.path.join(ROOT, "public", "assets", "images", "coir")
os.makedirs(BASE_DIR, exist_ok=True)

HEADERS = {
    "User-Agent": "CareersCloudCoirBot/2.0 (https://commons.wikimedia.org; media@careerscloud.in)",
    "Accept": "application/json,image/*,*/*;q=0.8",
}

KEEP_SLOTS = {"artisans_spinning", "coir_handicrafts", "export_containers"}

SLOTS = {
    "intro_plantation": [
        "Kerala coconut palms",
        "Coconut trees Kerala",
        "Alappuzha coconut palms",
    ],
    "intro_coir_fibre": [
        "Coconut husk fiber",
        "Coir rope",
        "Coconut coir",
    ],
    "coir_rope_mats": [
        "Coir mat",
        "Coir rope",
        "Jute coir basket",
    ],
    "govt_msme": [
        "New Parliament House India",
        "Sansad Bhavan New Delhi",
        "North Block New Delhi",
    ],
    "coir_machinery": [
        "Spinning mill India",
        "Textile weaving loom India",
        "Industrial weaving machine",
    ],
    "science_lab": [
        "Chemistry research laboratory",
        "Modern laboratory scientist",
        "CSIR laboratory India",
    ],
    "skill_training": [
        "Handloom weaving woman India",
        "Sewing training women India",
        "Craft workshop India",
    ],
    "trade_exhibition": [
        "India International Trade Fair",
        "Handicrafts exhibition India",
        "Trade fair stall India",
    ],
    "digital_monitoring": [
        "Data dashboard computer screen",
        "Analytics laptop office",
    ],
    "welfare_women": [
        "Women artisans Kerala",
        "Rural women India smiling",
        "Women empowerment India",
    ],
    "coir_board_kochi": [
        "Kochi Marine Drive Kerala",
        "Kochi Kerala building",
        "Ernakulam Kerala",
    ],
    "india_emblem": [
        "Sarnath Lion Capital India",
        "Ashoka Pillar Lion Capital",
    ],
}

BAD_KEYWORDS = [
    "logo", "icon", "svg", "diagram", "chart", "map", "flag", "stamp",
    "watermark", "shutterstock", "getty", "alamy", "istock", "123rf",
    "dreamstime", "vector", "drawing", "sketch", "1902", "1970s", "189",
]


def fetch_json(url: str):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8"))


def search_commons(query: str, limit: int = 12):
    params = urllib.parse.urlencode({
        "action": "query",
        "format": "json",
        "generator": "search",
        "gsrsearch": query,
        "gsrnamespace": "6",
        "gsrlimit": str(limit),
        "prop": "imageinfo",
        "iiprop": "url|size|mime",
        "iiurlwidth": "1200",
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
        if w < 700 or h < 450:
            continue
        img_url = info.get("thumburl") or info.get("url")
        results.append({"title": title, "url": img_url})
    return results


def search_openverse(query: str, limit: int = 8):
    params = urllib.parse.urlencode({
        "q": query,
        "page_size": str(limit),
    })
    url = f"https://api.openverse.org/v1/images/?{params}"
    data = fetch_json(url)
    results = []
    for item in data.get("results", []):
        img_url = item.get("url")
        w = item.get("width") or 0
        h = item.get("height") or 0
        if not img_url or (w and w < 700) or (h and h < 450):
            continue
        results.append({"title": item.get("title", query), "url": img_url})
    return results


def download_image(url: str, dest_path: str) -> bool:
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=20) as resp:
        data = resp.read()
    if len(data) < 15000:
        return False
    tmp_path = dest_path + ".tmp"
    with open(tmp_path, "wb") as f:
        f.write(data)
    try:
        with Image.open(tmp_path) as im:
            im = im.convert("RGB")
            w, h = im.size
            if w < 650 or h < 420:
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
    manifest = {s: f"assets/images/coir/{s}.jpg" for s in KEEP_SLOTS}

    for slot, queries in SLOTS.items():
        dest = os.path.join(BASE_DIR, f"{slot}.jpg")
        saved = False
        for q in queries:
            hits = []
            try:
                hits.extend(search_commons(q, limit=10))
            except Exception as e:
                print(f"[WARN] commons '{q}': {e}", flush=True)
            if not hits:
                try:
                    hits.extend(search_openverse(q, limit=8))
                except Exception as e:
                    print(f"[WARN] openverse '{q}': {e}", flush=True)

            for hit in hits:
                try:
                    if download_image(hit["url"], dest):
                        with Image.open(dest) as im:
                            w, h = im.size
                        print(f"[OK] {slot}.jpg ({w}x{h}) <- {hit['title'][:60]}", flush=True)
                        manifest[slot] = f"assets/images/coir/{slot}.jpg"
                        saved = True
                        break
                except Exception:
                    continue
                time.sleep(0.25)
            if saved:
                break
            time.sleep(0.4)

        if not saved:
            print(f"[MISS] {slot}", flush=True)

    out_json = os.path.join(ROOT, "src", "data", "coirAssets.json")
    with open(out_json, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
    print(f"Saved {len(manifest)}/{len(SLOTS) + len(KEEP_SLOTS)} slots -> {out_json}")


if __name__ == "__main__":
    main()
