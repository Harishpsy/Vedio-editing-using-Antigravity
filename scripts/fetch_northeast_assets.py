import json
import os
import time
import urllib.parse
import urllib.request
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE_DIR = os.path.join(ROOT, "public", "assets", "images", "northeast")
os.makedirs(BASE_DIR, exist_ok=True)

HEADERS = {
    "User-Agent": "NorthEastDevShortsBot/1.0 (https://commons.wikimedia.org; media@example.org)",
    "Accept": "application/json,image/*,*/*;q=0.8",
}

# Scene-organized image queries (Wikimedia Commons)
SCENE_ASSETS = {
    "scene01": {
        "meghalaya_landscape": [
            "Meghalaya hills green valley",
            "Nohkalikai Falls Meghalaya",
            "Shillong Meghalaya landscape",
        ],
        "bogibeel_bridge": [
            "Bogibeel Bridge Assam",
            "Dhola Sadiya Bridge",
            "Brahmaputra bridge Assam",
        ],
    },
    "scene02": {
        "parliament_india": [
            "Sansad Bhavan New Delhi",
            "New Parliament Building India",
            "Rashtrapati Bhavan New Delhi",
        ],
    },
    "scene03": {
        "ne_highway": [
            "Arunachal Pradesh highway mountain road",
            "Sela Pass Arunachal Pradesh road",
            "Northeast India highway",
        ],
        "ne_hospital_edu": [
            "AIIMS Guwahati",
            "IIT Guwahati campus",
            "NEIGRIHMS Shillong",
        ],
        "ne_railway_bridge": [
            "Northeast Frontier Railway bridge",
            "Lumding Silchar railway",
            "Sivok Rangpo railway",
        ],
    },
    "scene04": {
        "assam_river_infra": [
            "Brahmaputra River Guwahati",
            "Saraighat Bridge Guwahati",
            "Assam tea garden landscape",
        ],
        "sikkim_arunachal": [
            "Sikkim mountains landscape",
            "Tawang Arunachal Pradesh",
            "Gangtok Sikkim",
        ],
    },
    "scene05": {
        "ne_agriculture_tea": [
            "Assam tea plantation",
            "Mizoram hills landscape",
            "Nagaland Dzukou Valley",
        ],
        "ne_power_digital": [
            "Subansiri hydroelectric",
            "Loktak Lake Manipur",
            "Tripura Neermahal",
        ],
    },
    "scene06": {
        "pm_modi": [
            "Narendra Modi official portrait",
            "Prime Minister Narendra Modi",
        ],
        "jyotiraditya_scindia": [
            "Jyotiraditya Scindia",
            "Jyotiraditya M Scindia",
        ],
        "sukanta_majumdar": [
            "Sukanta Majumdar",
            "Dr. Sukanta Majumdar",
        ],
    },
}


def fetch_json(url: str):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8"))


def search_commons(query: str, limit: int = 8):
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
        return True
    except Exception as e:
        if os.path.exists(dest_path):
            os.remove(dest_path)
        print(f"  [warn] failed {url}: {e}")
        return False


def main():
    manifest = {}
    for scene_id, items in SCENE_ASSETS.items():
        scene_dir = os.path.join(BASE_DIR, scene_id)
        os.makedirs(scene_dir, exist_ok=True)
        manifest[scene_id] = {}
        for key, queries in items.items():
            dest_jpg = os.path.join(scene_dir, f"{key}.jpg")
            if os.path.exists(dest_jpg) and os.path.getsize(dest_jpg) > 10_000:
                print(f"[skip] {scene_id}/{key}.jpg already exists")
                manifest[scene_id][key] = f"assets/images/northeast/{scene_id}/{key}.jpg"
                continue
            found = False
            for q in queries:
                print(f"[search] {scene_id}/{key}: '{q}'")
                try:
                    results = search_commons(q)
                except Exception as e:
                    print(f"  [warn] search error: {e}")
                    results = []
                for title, dl_url, w, h in results:
                    print(f"  -> trying {title} ({w}x{h})")
                    if download_image(dl_url, dest_jpg):
                        manifest[scene_id][key] = f"assets/images/northeast/{scene_id}/{key}.jpg"
                        found = True
                        break
                if found:
                    break
                time.sleep(0.4)
            if not found:
                print(f"[MISS] Could not find image for {scene_id}/{key}")
    manifest_path = os.path.join(BASE_DIR, "manifest.json")
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
    print("Done! Manifest written to", manifest_path)


if __name__ == "__main__":
    main()
