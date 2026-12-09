import json
import os
import time
import urllib.parse
import urllib.request
from PIL import Image

OUT_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "public", "assets", "images", "defence")
os.makedirs(OUT_DIR, exist_ok=True)

HEADERS = {
    "User-Agent": "CurrentAffairsVideoBot/1.0 (https://commons.wikimedia.org; edtech@example.org)",
    "Accept": "application/json,image/*,*/*;q=0.8",
}

EXACT_FILES = {
    "rajnath_singh": [
        "File:The official portrait of Shri Rajnath Singh (2023).jpg",
        "File:The official portrait of Defence Minister Shri Rajnath Singh.jpg",
    ],
    "drdo_emblem": [
        "File:DRDO Seal.png",
        "File:DRDO logo.png",
        "File:Defence Research and Development Organisation Logo.png",
    ],
}

QUERIES = {
    "hyderabad_aerial": [
        "Hyderabad aerial skyline HITEC City",
        "Hyderabad Genome Valley OR research campus",
        "Hyderabad aerial view",
    ],
    "srijan_building": [
        "modern glass research building India",
        "T-Hub Hyderabad",
        "aerospace research center building",
    ],
    "wind_tunnel_high": [
        "supersonic wind tunnel",
        "wind tunnel aerospace testing",
        "NASA wind tunnel",
    ],
    "wind_tunnel_subsonic": [
        "subsonic wind tunnel",
        "wind tunnel fan",
        "aerodynamic wind tunnel aircraft",
    ],
    "aircraft_model": [
        "HAL Tejas",
        "wind tunnel aircraft model",
        "fighter jet hangar",
    ],
    "defence_lab": [
        "aerospace engineering laboratory",
        "drone prototype electronics lab",
        "avionic electronics laboratory",
    ],
    "defence_manufacturing": [
        "aircraft assembly line manufacturing",
        "aerospace manufacturing facility",
        "HAL Bangalore OR aircraft factory",
    ],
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
                "url": info.get("thumburl") or info.get("url"),
                "width": info.get("thumbwidth") or info.get("width", 0),
                "height": info.get("thumbheight") or info.get("height", 0),
            })
    return results


def search_commons(query: str, limit: int = 8):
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
    for _, page in sorted(pages.items(), key=lambda x: x[1].get("index", 999)):
        info = page.get("imageinfo", [{}])[0]
        mime = info.get("mime", "")
        if mime in ("image/jpeg", "image/png"):
            w = info.get("thumbwidth") or info.get("width", 0)
            h = info.get("thumbheight") or info.get("height", 0)
            if w >= 600:
                results.append({
                    "title": page.get("title"),
                    "mime": mime,
                    "url": info.get("thumburl") or info.get("url"),
                    "width": w,
                    "height": h,
                })
    return results


def download_image(url: str, dest_path: str):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=30) as resp:
        data = resp.read()
    with open(dest_path, "wb") as f:
        f.write(data)
    with Image.open(dest_path) as im:
        print(f"  Saved {os.path.basename(dest_path)} ({im.size[0]}x{im.size[1]}, {im.mode})")


def try_save_hits(name: str, hits: list) -> bool:
    for h in hits:
        url = h["url"]
        ext = ".png" if h["mime"] == "image/png" or ".png" in url.lower() else ".jpg"
        dest = os.path.join(OUT_DIR, f"{name}{ext}")
        try:
            download_image(url, dest)
            return True
        except Exception as e:
            print(f"  Failed {h['title']}: {e}")
    return False


def main():
    for name, titles in EXACT_FILES.items():
        print(f"\n=== Exact lookup: {name} ===")
        saved = False
        for t in titles:
            hits = fetch_by_title(t)
            if hits and try_save_hits(name, hits):
                saved = True
                break
            time.sleep(0.4)
        if not saved:
            print(f"  WARNING: Could not fetch exact file for {name}")

    for name, query_list in QUERIES.items():
        print(f"\n=== Searching: {name} ===")
        saved = False
        for q in query_list:
            hits = search_commons(q, limit=8)
            if not hits:
                continue
            for i, h in enumerate(hits[:4]):
                print(f"  [{i}] {h['title']} ({h['width']}x{h['height']})")
            if try_save_hits(name, hits):
                saved = True
                break
            time.sleep(0.4)
        if not saved:
            print(f"  WARNING: Could not fetch image for {name}")


if __name__ == "__main__":
    main()
