import json
import os
import time
import urllib.parse
import urllib.request
from PIL import Image

OUT_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "public", "assets", "images", "soil")
os.makedirs(OUT_DIR, exist_ok=True)

HEADERS = {
    "User-Agent": "CareersCloudEdTech/1.0 (mailto:edtech@example.org)",
    "Accept": "application/json,image/*,*/*;q=0.8",
}

QUERIES = {
    "farmer_soil": [
        "soil hands",
        "plant sprout soil",
        "agriculture soil",
    ],
    "tractor_field": [
        "tractor field",
        "John Deere tractor field",
    ],
}


def search_commons(query: str, limit: int = 8, prefer_svg: bool = False):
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
    allowed = ("image/svg+xml", "image/png", "image/jpeg") if prefer_svg else ("image/jpeg", "image/png")
    for _, page in sorted(pages.items(), key=lambda x: x[1].get("index", 999)):
        info = page.get("imageinfo", [{}])[0]
        mime = info.get("mime", "")
        if mime in allowed:
            w = info.get("thumbwidth") or info.get("width", 0)
            h = info.get("thumbheight") or info.get("height", 0)
            if w >= 400 or mime == "image/svg+xml":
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
    if not dest_path.endswith(".svg"):
        with Image.open(dest_path) as im:
            print(f"  Saved {os.path.basename(dest_path)} ({im.size[0]}x{im.size[1]}, {im.mode})")
    else:
        print(f"  Saved {os.path.basename(dest_path)} ({len(data)} bytes)")


def main():
    for name, query_list in QUERIES.items():
        prefer_svg = name.endswith("_emblem")
        downloaded = False
        for q in query_list:
            print(f"\nSearching for {name}: {q}")
            hits = search_commons(q, limit=8, prefer_svg=prefer_svg)
            if not hits:
                print(f"  No hits for query: {q}")
                continue
            for i, h in enumerate(hits[:5]):
                print(f"  [{i}] {h['title']} ({h['width']}x{h['height']}, {h['mime']})")
            for h in hits:
                url = h["url"]
                # Wikimedia renders thumburl for SVGs as PNG when iiurlwidth is passed
                if ".png" in url.lower() or "thumb" in url.lower():
                    ext = ".png"
                elif ".svg" in url.lower():
                    ext = ".svg"
                else:
                    ext = ".jpg"
                dest = os.path.join(OUT_DIR, f"{name}{ext}")
                try:
                    download_image(url, dest)
                    downloaded = True
                    break
                except Exception as e:
                    print(f"  Failed {url}: {e}")
            if downloaded:
                break
            time.sleep(0.4)


if __name__ == "__main__":
    main()
