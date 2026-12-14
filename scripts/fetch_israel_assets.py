import json
import os
import time
import urllib.parse
import urllib.request
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE_DIR = os.path.join(ROOT, "public", "assets", "images", "israel")
os.makedirs(BASE_DIR, exist_ok=True)

HEADERS = {
    "User-Agent": "CareersCloudCurrentAffairsBot/1.0 (https://commons.wikimedia.org; media@careerscloud.in)",
    "Accept": "application/json,image/*,*/*;q=0.8",
}

SCENE_ASSETS = {
    "jerusalem_aerial": [
        "Jerusalem Old City aerial view sunset",
        "Jerusalem skyline panoramic view",
        "Jerusalem aerial view Dome of the Rock",
    ],
    "israel_flag": [
        "Flag of Israel waving sky",
        "Israeli flag flying wind",
        "Flag of Israel Knesset",
    ],
    "knesset_building": [
        "Knesset building Jerusalem",
        "Knesset exterior Israel parliament",
        "The Knesset Jerusalem",
    ],
    "knesset_chamber": [
        "Knesset plenum hall Jerusalem",
        "Knesset assembly chamber Israel",
        "Knesset interior plenum",
    ],
    "gadi_eisenkot_portrait": [
        "Gadi Eisenkot official portrait",
        "Gadi Eizenkot portrait",
        "Gadi Eisenkot Knesset",
        "Gadi Eisenkot",
    ],
    "gadi_eisenkot_military": [
        "Gadi Eisenkot IDF Chief of Staff",
        "Gadi Eizenkot IDF",
        "Gadi Eisenkot military",
        "Israel Defense Forces ceremony",
    ],
    "benjamin_netanyahu": [
        "Benjamin Netanyahu official portrait",
        "Benjamin Netanyahu 2023",
        "Benjamin Netanyahu Knesset",
    ],
    "isaac_herzog": [
        "Isaac Herzog official portrait",
        "President Isaac Herzog Israel",
        "Isaac Herzog 2022",
    ],
    "israel_govt_building": [
        "Prime Minister Office Jerusalem",
        "Supreme Court of Israel Jerusalem",
        "Government complex Jerusalem",
        "Kiryat HaMemshala Jerusalem",
    ],
    "israel_election": [
        "Israel election ballot box",
        "Israeli legislative election voting",
        "Knesset election polling station",
        "Ballot box voting Israel",
    ],
    "jerusalem_night": [
        "Jerusalem night skyline lights",
        "Jerusalem Old City night",
        "Jerusalem evening view",
    ],
    "israel_shekel": [
        "Israeli new shekel banknotes",
        "New Israeli Shekel currency",
        "200 new shekel banknote",
    ],
}

REJECT_WORDS = [
    "logo", "icon", "diagram", "chart", "map", "coat of arms", "emblem",
    "signature", "stamp", "cartoon", "drawing", "illustration", "vector",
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
        if w < 500 or h < 400:
            continue
        dl_url = info.get("thumburl") or info.get("url")
        if dl_url:
            results.append((title, dl_url, w, h))
    # Sort largest area first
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
        # Re-open and convert to clean RGB JPEG if large/non-RGB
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
        print(f"  [warn] failed {url}: {e}")
        return False


def main():
    manifest = {}
    for key, queries in SCENE_ASSETS.items():
        dest_jpg = os.path.join(BASE_DIR, f"{key}.jpg")
        if os.path.exists(dest_jpg) and os.path.getsize(dest_jpg) > 15_000:
            print(f"[skip] {key}.jpg already exists")
            manifest[key] = f"assets/images/israel/{key}.jpg"
            continue
        found = False
        for q in queries:
            print(f"[search] {key}: '{q}'")
            try:
                results = search_commons(q)
            except Exception as e:
                print(f"  [warn] search error: {e}")
                results = []
            for title, dl_url, w, h in results:
                print(f"  -> trying {title} ({w}x{h})")
                if download_image(dl_url, dest_jpg):
                    manifest[key] = f"assets/images/israel/{key}.jpg"
                    print(f"  [OK] saved {key}.jpg")
                    found = True
                    break
            if found:
                break
            time.sleep(0.35)
        if not found:
            print(f"[MISS] Could not find image for {key}")
    manifest_path = os.path.join(BASE_DIR, "manifest.json")
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
    print("\nDone! Manifest written to", manifest_path)
    print(f"Downloaded {len(manifest)}/{len(SCENE_ASSETS)} assets.")


if __name__ == "__main__":
    main()
