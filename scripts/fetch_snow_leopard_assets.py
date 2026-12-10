import json
import os
import time
import urllib.parse
import urllib.request
from PIL import Image

OUT_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "public", "assets", "images", "snow_leopard")
os.makedirs(OUT_DIR, exist_ok=True)

HEADERS = {
    "User-Agent": "CareersCloudEdTech/1.0 (mailto:edtech@example.org)",
    "Accept": "application/json,image/*,*/*;q=0.8",
}

QUERIES = {
    "snow_leopard_portrait": ["Panthera uncia snow leopard", "Snow leopard winter"],
    "himalaya_peaks": ["Himalayas snow mountain peak", "Ladakh mountains snow"],
    "glacier_himalaya": ["Himalayan glacier", "Gangotri glacier"],
    "ladakh_landscape": ["Ladakh valley mountains", "Spiti valley snow"],
}


def search_commons(query: str, limit: int = 6):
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
            if w >= 600:
                results.append({
                    "title": page.get("title"),
                    "url": info.get("thumburl") or info.get("url"),
                    "width": w,
                })
    return results


def download_image(url: str, dest_path: str):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=30) as resp:
        data = resp.read()
    with open(dest_path, "wb") as f:
        f.write(data)
    with Image.open(dest_path) as im:
        print(f"  Saved {os.path.basename(dest_path)} ({im.size[0]}x{im.size[1]})")


def main():
    for name, query_list in QUERIES.items():
        downloaded = False
        for q in query_list:
            print(f"Searching {name}: {q}")
            hits = search_commons(q)
            for h in hits:
                ext = ".png" if ".png" in h["url"].lower() else ".jpg"
                dest = os.path.join(OUT_DIR, f"{name}{ext}")
                try:
                    download_image(h["url"], dest)
                    downloaded = True
                    break
                except Exception as e:
                    print(f"  Failed {h['url']}: {e}")
            if downloaded:
                break
            time.sleep(0.3)


if __name__ == "__main__":
    main()
