import json
import os
import time
import urllib.parse
import urllib.request
from PIL import Image

OUT_DIR = os.path.join(
    os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
    "public",
    "assets",
    "images",
    "gaganyaan",
)
os.makedirs(OUT_DIR, exist_ok=True)

HEADERS = {
    "User-Agent": "CareersCloudDocumentaryBot/1.0 (https://commons.wikimedia.org; dev@careerscloud.in)",
    "Accept": "application/json,image/*,*/*;q=0.8",
}

TARGETS = {
    "earth_from_space": {
        "exact": [
            "File:The Blue Marble (remastered).jpg",
            "File:Earth Western Hemisphere.jpg",
            "File:ISS056-E-150583 - View of Earth.jpg",
        ],
        "queries": [
            "Blue Marble Earth",
            "Earth horizon ISS",
            "Planet Earth space",
        ],
    },
    "isro_lvm3_launch": {
        "exact": [
            "File:LVM3-M4, Chandrayaan-3 (08).jpg",
            "File:LVM3 M4 Chandrayaan 3 lift off.jpg",
            "File:GSLV-Mk III M1, Chandrayaan-2.jpg",
        ],
        "queries": [
            "Chandrayaan-3 launch",
            "GSLV Mk III",
            "ISRO rocket launch",
        ],
    },
    "isro_hq_bengaluru": {
        "exact": [
            "File:Antariksh Bhavan.jpg",
            "File:ISRO Headquarters.jpg",
        ],
        "queries": [
            "Antariksh Bhavan",
            "ISRO Bengaluru",
            "ISRO Bangalore",
        ],
    },
    "bengaluru_skyline": {
        "exact": [],
        "queries": [
            "Bengaluru skyline",
            "Bangalore skyline",
            "Vidhana Soudha Bengaluru",
        ],
    },
    "sriharikota_spaceport": {
        "exact": [],
        "queries": [
            "Satish Dhawan Space Centre",
            "Sriharikota launch pad",
        ],
    },
    "modern_parachute_test": {
        "exact": [],
        "queries": [
            "Orion parachute test",
            "Crew Dragon parachute",
            "apollo parachute landing",
        ],
    },
    "gaganyaan_module_real": {
        "exact": [
            "File:Crew Module Atmospheric Re-entry Experiment.jpg",
            "File:CARE module ISRO.jpg",
            "File:Gaganyaan TV-D1.jpg",
        ],
        "queries": [
            "Gaganyaan",
            "Crew Module Atmospheric Re-entry Experiment",
        ],
    },
}


def fetch_by_title(title: str):
    params = urllib.parse.urlencode({
        "action": "query",
        "format": "json",
        "titles": title,
        "prop": "imageinfo",
        "iiprop": "url|size|mime",
        "iiurlwidth": "1400",
    })
    url = f"https://commons.wikimedia.org/w/api.php?{params}"
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=20) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    pages = data.get("query", {}).get("pages", {})
    results = []
    for pid, page in pages.items():
        if int(pid) < 0:
            continue
        info = page.get("imageinfo", [{}])[0]
        mime = info.get("mime", "")
        if mime in ("image/jpeg", "image/png", "image/webp"):
            results.append({
                "title": page.get("title"),
                "mime": mime,
                "width": info.get("width", 0),
                "height": info.get("height", 0),
                "url": info.get("thumburl") or info.get("url"),
            })
    return results


def search_commons(query: str, limit: int = 10):
    params = urllib.parse.urlencode({
        "action": "query",
        "format": "json",
        "generator": "search",
        "gsrnamespace": "6",
        "gsrsearch": query,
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
    results = []
    for page in pages.values():
        info = page.get("imageinfo", [{}])[0]
        mime = info.get("mime", "")
        w = info.get("width", 0)
        h = info.get("height", 0)
        if mime in ("image/jpeg", "image/png", "image/webp") and w >= 700 and h >= 450:
            results.append({
                "title": page.get("title"),
                "mime": mime,
                "width": w,
                "height": h,
                "url": info.get("thumburl") or info.get("url"),
            })
    results.sort(key=lambda r: r["width"] * r["height"], reverse=True)
    return results


def download_image(url: str, dest: str) -> bool:
    for attempt in range(3):
        try:
            req = urllib.request.Request(url, headers=HEADERS)
            with urllib.request.urlopen(req, timeout=30) as resp:
                data = resp.read()
            tmp = dest + ".tmp"
            with open(tmp, "wb") as f:
                f.write(data)
            with Image.open(tmp) as im:
                im.verify()
            os.replace(tmp, dest)
            return True
        except Exception as e:
            print(f"    retry {attempt+1} failed: {e}")
            time.sleep(1.5)
    return False


def main():
    manifest_path = os.path.join(OUT_DIR, "manifest.json")
    manifest = {}
    if os.path.exists(manifest_path):
        with open(manifest_path, "r", encoding="utf-8") as f:
            manifest = json.load(f)

    for key, spec in TARGETS.items():
        print(f"=== Fetching: {key} ===")
        candidates = []
        for exact_title in spec["exact"]:
            try:
                res = fetch_by_title(exact_title)
                candidates.extend(res)
                if res:
                    break
            except Exception as e:
                print(f"  exact '{exact_title}' error: {e}")

        if not candidates:
            for q in spec["queries"]:
                try:
                    res = search_commons(q)
                    candidates.extend(res)
                    if res:
                        break
                except Exception as e:
                    print(f"  query '{q}' error: {e}")

        saved = None
        for c in candidates[:5]:
            ext = ".png" if c["mime"] == "image/png" else ".jpg"
            dest = os.path.join(OUT_DIR, f"{key}{ext}")
            print(f"  trying {c['title']} ({c['width']}x{c['height']}) -> {os.path.basename(dest)}")
            if download_image(c["url"], dest):
                with Image.open(dest) as im:
                    w, h = im.size
                saved = {"file": os.path.basename(dest), "title": c["title"], "width": w, "height": h, "url": c["url"]}
                print(f"  SAVED {saved['file']} ({w}x{h})")
                break
        if saved:
            manifest[key] = saved
        else:
            print(f"  WARNING: failed to fetch {key}")

    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
    print(f"Done. Manifest now has {len(manifest)} assets.")


if __name__ == "__main__":
    main()
