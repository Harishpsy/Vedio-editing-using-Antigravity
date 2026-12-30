import json
import os
import time
import urllib.parse
import urllib.request
from PIL import Image, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE_DIR = os.path.join(ROOT, "public", "assets", "images", "coir")

HEADERS = {
    "User-Agent": "CareersCloudCoirBot/3.0 (https://commons.wikimedia.org; media@careerscloud.in)",
    "Accept": "application/json,image/*,*/*;q=0.8",
}

# Rotate coir_rope_mats.jpg 90 degrees clockwise so mats hang vertically
mats_path = os.path.join(BASE_DIR, "coir_rope_mats.jpg")
if os.path.exists(mats_path):
    with Image.open(mats_path) as im:
        im = ImageOps.exif_transpose(im)
        if im.width > im.height:
            im = im.rotate(-90, expand=True)
        im.thumbnail((1600, 1600), Image.LANCZOS)
        im.save(mats_path, "JPEG", quality=92)
        print(f"[FIXED] coir_rope_mats.jpg -> {im.size}")

FIX_SLOTS = {
    "intro_coir_fibre": [
        "Coconut husk",
        "Cocos nucifera husk",
        "Coir",
    ],
    "science_lab": [
        "Scientist microscope laboratory India",
        "Indian Institute of Science laboratory",
        "Biotechnology laboratory India",
    ],
    "skill_training": [
        "Women weaving India",
        "Handicraft artisan India",
        "Tailoring training India",
    ],
    "digital_monitoring": [
        "Indian IT office",
        "Control room India",
        "Laptop data chart",
    ],
    "welfare_women": [
        "Kerala backwaters boat",
        "Coconut harvest Kerala",
        "Women weaver Kerala",
    ],
    "coir_board_kochi": [
        "Marine Drive Kochi",
        "Kochi skyline",
        "Infopark Kochi",
    ],
}

BAD = [
    "logo", "icon", "svg", "diagram", "chart", "map", "flag", "stamp",
    "watermark", "church", "cathedral", "temple", "mosque", "190", "1970",
    "nokia", "caledos", "geograph.org.uk",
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
        if any(b in t_low for b in BAD):
            continue
        infos = page.get("imageinfo", [])
        if not infos:
            continue
        info = infos[0]
        if info.get("mime", "") not in ("image/jpeg", "image/png", "image/webp"):
            continue
        if info.get("width", 0) < 700 or info.get("height", 0) < 450:
            continue
        results.append({"title": title, "url": info.get("thumburl") or info.get("url")})
    return results


def download_image(url: str, dest_path: str) -> bool:
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=20) as resp:
        data = resp.read()
    if len(data) < 15000:
        return False
    tmp = dest_path + ".tmp"
    with open(tmp, "wb") as f:
        f.write(data)
    try:
        with Image.open(tmp) as im:
            im = im.convert("RGB")
            if im.width < 650 or im.height < 420:
                os.remove(tmp)
                return False
            im.save(dest_path, "JPEG", quality=92)
        os.remove(tmp)
        return True
    except Exception:
        if os.path.exists(tmp):
            os.remove(tmp)
        return False


def main():
    manifest_path = os.path.join(ROOT, "src", "data", "coirAssets.json")
    with open(manifest_path, "r", encoding="utf-8") as f:
        manifest = json.load(f)

    for slot, queries in FIX_SLOTS.items():
        dest = os.path.join(BASE_DIR, f"{slot}.jpg")
        saved = False
        for q in queries:
            try:
                hits = search_commons(q, limit=12)
            except Exception as e:
                print(f"[WARN] {q}: {e}")
                continue
            for hit in hits:
                try:
                    if download_image(hit["url"], dest):
                        with Image.open(dest) as im:
                            sz = im.size
                        print(f"[OK] {slot}.jpg {sz} <- {hit['title'][:65]}", flush=True)
                        manifest[slot] = f"assets/images/coir/{slot}.jpg"
                        saved = True
                        break
                except Exception:
                    continue
                time.sleep(0.2)
            if saved:
                break
            time.sleep(0.3)
        if not saved:
            print(f"[MISS] {slot}")

    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
    print("Updated manifest:", len(manifest), "slots")


if __name__ == "__main__":
    main()
