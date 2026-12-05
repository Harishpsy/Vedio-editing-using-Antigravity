import json
import os
import time
import urllib.parse
import urllib.request
from PIL import Image

OUT_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "public", "assets", "images")
os.makedirs(OUT_DIR, exist_ok=True)

HEADERS = {
    "User-Agent": "AntigravityEdTech/1.0 (mailto:edtech@example.org)",
    "Accept": "application/json,image/*,*/*;q=0.8",
}

QUERIES = {
    "riksdag_chamber": "Plenisalen Riksdagen",
    "stockholm_waterfront": "Gamla Stan Stockholm",
}

def search_commons(query: str, limit: int = 5):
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
            results.append({
                "title": page.get("title"),
                "url": info.get("thumburl") or info.get("url"),
                "width": info.get("thumbwidth") or info.get("width", 0),
                "height": info.get("thumbheight") or info.get("height", 0),
            })
    return results

def download_image(url: str, dest_path: str):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=30) as resp:
        with open(dest_path, "wb") as f:
            f.write(resp.read())
    with Image.open(dest_path) as im:
        print(f"Saved {dest_path} ({im.size[0]}x{im.size[1]}, {im.mode})")

def main():
    for name, q in QUERIES.items():
        print(f"\nSearching for {name}: {q}")
        hits = search_commons(q, limit=6)
        if not hits:
            print(f"  No hits for {name}")
            continue
        for i, h in enumerate(hits):
            print(f"  [{i}] {h['title']} ({h['width']}x{h['height']})")
        chosen = hits[1] if name == "ulf_kristersson" and len(hits) > 1 else hits[0]
        ext = ".png" if chosen["url"].lower().endswith(".png") else ".jpg"
        dest = os.path.join(OUT_DIR, f"{name}{ext}")
        try:
            download_image(chosen["url"], dest)
        except Exception as e:
            print(f"  Error downloading {chosen['url']}: {e}")
        time.sleep(0.5)

if __name__ == "__main__":
    main()
