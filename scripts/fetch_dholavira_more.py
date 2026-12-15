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

QUERIES = {
    "dholavira_aerial": ["Dholavira", "Dholavira ruins", "Dholavira Kutch"],
    "dholavira_reservoir": ["Dholavira reservoir", "Dholavira tank", "Dholavira water"],
    "dholavira_ruins": ["Dholavira gate", "Dholavira citadel", "Dholavira UNESCO"],
    "rann_of_kutch": ["Rann of Kutch", "White Rann", "Great Rann of Kutch"],
    "pochampally": ["Pochampally", "Pochampally saree", "Pochampally ikat"],
    "dhordo": ["Rann Utsav", "Dhordo", "Kutch tent"],
    "andhra_village": ["Araku Valley", "Lambasingi", "Andhra Pradesh hills"],
    "india_handicrafts": ["Kutch embroidery", "Gujarat handicraft", "Indian pottery"],
    "dholavira_sunset": ["Kutch sunset", "Rann sunset", "Gujarat desert sunset"],
    "harappan_heritage": ["Lothal", "Dholavira museum", "Harappan ruins"],
}

REJECT_WORDS = [
    "logo", "icon", "diagram", "chart", "map", "coat of arms", "emblem",
    "signature", "stamp", "cartoon", "drawing", "illustration", "vector",
    "signboard", "plaque", "board", "poster", "eagle", "bird", "flamingo",
    "wild ass", "pelican", "harrier", "crane", "owl", "fox", "nilgai",
    "painting", "plan", "sketch", "location",
]


def fetch_json(url: str):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8"))


def search_commons(query: str, limit: int = 18):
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
        # Prefer landscape/balanced aspect ratios
        ratio = w / float(h)
        if ratio < 0.7 or ratio > 2.4:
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
    used_titles = set()
    for key, qs in QUERIES.items():
        dest_jpg = os.path.join(BASE_DIR, f"{key}.jpg")
        found = False
        for q in qs:
            print(f"[search] {key}: '{q}'", flush=True)
            try:
                results = search_commons(q)
            except Exception as e:
                print(f"  [warn] search error: {e}", flush=True)
                results = []
            for title, dl_url, w, h in results:
                if title in used_titles:
                    continue
                print(f"  -> trying {title} ({w}x{h})", flush=True)
                if download_image(dl_url, dest_jpg):
                    used_titles.add(title)
                    print(f"  [OK] saved {key}.jpg", flush=True)
                    found = True
                    break
            if found:
                break
            time.sleep(0.35)
        if not found:
            print(f"[MISS] {key}", flush=True)


if __name__ == "__main__":
    main()
