import json
import os
import time
import urllib.parse
import urllib.request
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE_DIR = os.path.join(ROOT, "public", "assets", "images", "dholavira")
os.makedirs(BASE_DIR, exist_ok=True)

HEADERS = {
    "User-Agent": "CareersCloudCurrentAffairsBot/1.0 (https://commons.wikimedia.org; media@careerscloud.in)",
    "Accept": "application/json,image/*,*/*;q=0.8",
}

SCENE_ASSETS = {
    "dholavira_aerial": [
        "Dholavira archaeological site wide view",
        "Dholavira Harappan city Gujarat",
        "Dholavira Kutch panoramic",
    ],
    "dholavira_reservoir": [
        "Dholavira water reservoir",
        "Dholavira eastern reservoir",
        "Dholavira stepwell tank",
    ],
    "dholavira_ruins": [
        "Dholavira North Gate",
        "Dholavira citadel ruins",
        "Dholavira excavation site Gujarat",
    ],
    "rann_of_kutch": [
        "Great Rann of Kutch white desert",
        "Rann of Kutch Gujarat landscape",
        "White Rann Kutch Gujarat",
    ],
    "buenos_aires": [
        "Buenos Aires skyline panoramic",
        "Buenos Aires Puerto Madero aerial",
        "Buenos Aires Obelisco Avenida 9 de Julio",
    ],
    "pochampally": [
        "Pochampally Telangana weaving",
        "Pochampally ikat saree loom",
        "Bhoodan Pochampally village",
    ],
    "dhordo": [
        "Dhordo Rann Utsav Gujarat",
        "Rann Utsav Kutch tents",
        "Dhordo village Kutch",
    ],
    "andhra_village": [
        "Araku Valley Andhra Pradesh village",
        "Andhra Pradesh rural village landscape",
        "Lambasingi Andhra Pradesh",
    ],
    "india_handicrafts": [
        "Kutch embroidery handicraft Gujarat",
        "Indian village pottery artisan",
        "Gujarat handicrafts textile artisan",
    ],
    "rural_village": [
        "Traditional Indian rural village landscape",
        "Rural village Gujarat India",
        "Village life Kutch Gujarat",
    ],
    "madrid_aerial": [
        "Madrid Spain skyline panoramic",
        "Madrid Gran Via sunset",
        "Madrid Plaza de Cibeles",
    ],
    "dholavira_sunset": [
        "Rann of Kutch sunset",
        "Kutch desert sunset Gujarat",
        "Dholavira sunset",
    ],
    "harappan_heritage": [
        "Dholavira Harappan architecture",
        "Lothal Harappan archaeological site Gujarat",
        "Indus Valley Civilization ruins",
    ],
}

REJECT_WORDS = [
    "logo", "icon", "diagram", "chart", "map", "coat of arms", "emblem",
    "signature", "stamp", "cartoon", "drawing", "illustration", "vector",
    "signboard", "plaque", "board", "poster",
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
        "iiurlwidth": "1400",
    })
    url = f"https://commons.wikimedia.org/w/api.php?{params}"
    data = fetch_json(url)
    pages = data.get("query", {}).get("pages", {})
    results = []
    for _, page in pages.items():
        title = page.get("title", "")
        t_low = title.lower()
        if any(rw in t_low for rw in REJECT_WORDS):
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
        dl_url = info.get("thumburl") or info.get("url")
        if dl_url:
            results.append((title, dl_url, w, h))
    results.sort(key=lambda x: x[2] * x[3], reverse=True)
    return results


def download_image(url: str, dest_path: str) -> bool:
    try:
        req = urllib.request.Request(url, headers=HEADERS)
        with urllib.request.urlopen(req, timeout=25) as resp:
            data = resp.read()
        with open(dest_path, "wb") as f:
            f.write(data)
        with Image.open(dest_path) as im:
            im.verify()
        with Image.open(dest_path) as im:
            rgb = im.convert("RGB")
            if rgb.width > 1600:
                new_h = int(rgb.height * (1600 / rgb.width))
                rgb = rgb.resize((1600, new_h), Image.Resampling.LANCZOS)
            rgb.save(dest_path, "JPEG", quality=90)
        return True
    except Exception as e:
        if os.path.exists(dest_path):
            os.remove(dest_path)
        print(f"  [warn] failed {url}: {e}", flush=True)
        return False


def main():
    manifest = {}
    used_urls = set()
    for key, queries in SCENE_ASSETS.items():
        dest_jpg = os.path.join(BASE_DIR, f"{key}.jpg")
        if os.path.exists(dest_jpg) and os.path.getsize(dest_jpg) > 15_000:
            print(f"[skip] {key}.jpg already exists", flush=True)
            manifest[key] = f"assets/images/dholavira/{key}.jpg"
            continue
        found = False
        for q in queries:
            print(f"[search] {key}: '{q}'", flush=True)
            try:
                results = search_commons(q)
            except Exception as e:
                print(f"  [warn] search error: {e}", flush=True)
                results = []
            for title, dl_url, w, h in results:
                if dl_url in used_urls:
                    continue
                print(f"  -> trying {title} ({w}x{h})", flush=True)
                if download_image(dl_url, dest_jpg):
                    used_urls.add(dl_url)
                    manifest[key] = f"assets/images/dholavira/{key}.jpg"
                    print(f"  [OK] saved {key}.jpg", flush=True)
                    found = True
                    break
            if found:
                break
            time.sleep(0.3)
        if not found:
            print(f"[MISS] Could not find image for {key}", flush=True)
    manifest_path = os.path.join(BASE_DIR, "manifest.json")
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
    print(f"\nDone! Downloaded {len(manifest)}/{len(SCENE_ASSETS)} assets.", flush=True)


if __name__ == "__main__":
    main()
