import json
import os
import time
import urllib.parse
import urllib.request
from PIL import Image

OUT_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "public", "assets", "images", "plfs")
os.makedirs(OUT_DIR, exist_ok=True)

HEADERS = {
    "User-Agent": "CareersCloudPLFSBot/1.0 (https://commons.wikimedia.org; media@example.org)",
    "Accept": "application/json,image/*,*/*;q=0.8",
}

EXACT_FILES = {
    "urban_office": [
        "File:Infosys Building at Electronics City.jpg",
        "File:Infosys Mysore campus.jpg",
        "File:DLF Cyber City Gurgaon.jpg",
        "File:TCS Siruseri.jpg",
    ],
    "women_workforce_urban": [
        "File:Woman working on laptop.jpg",
        "File:Indian woman working on laptop.jpg",
        "File:Female engineer at work.jpg",
    ],
}

QUERIES = {
    "urban_office": [
        "Infosys Electronics City",
        "Software technology park India",
        "Corporate office building India",
    ],
    "women_workforce_urban": [
        "Woman working on laptop office",
        "Female software engineer",
        "Indian woman scientist",
    ],
}


def fetch_by_title(title: str):
    params = urllib.parse.urlencode({
        "action": "query",
        "format": "json",
        "titles": title,
        "prop": "imageinfo",
        "iiprop": "url|size|mime",
        "iiurlwidth": "1600",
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
        "gsrsearch": query,
        "gsrnamespace": "6",
        "gsrlimit": str(limit),
        "prop": "imageinfo",
        "iiprop": "url|size|mime",
        "iiurlwidth": "1600",
    })
    url = f"https://commons.wikimedia.org/w/api.php?{params}"
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=20) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    pages = data.get("query", {}).get("pages", {})
    results = []
    for _, page in pages.items():
        info = page.get("imageinfo", [{}])[0]
        mime = info.get("mime", "")
        title = page.get("title", "")
        low = title.lower()
        if any(bad in low for bad in ("logo", "icon", "map", "chart", "diagram", "svg", "seal", "emblem", "flag")):
            continue
        if mime in ("image/jpeg", "image/png", "image/webp"):
            w = info.get("thumbwidth") or info.get("width", 0)
            h = info.get("thumbheight") or info.get("height", 0)
            if w >= 700 and h >= 500:
                results.append({
                    "title": title,
                    "mime": mime,
                    "url": info.get("thumburl") or info.get("url"),
                    "width": w,
                    "height": h,
                })
    results.sort(key=lambda r: r["width"] * r["height"], reverse=True)
    return results


def download_image(url: str, dest_path: str):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=30) as resp:
        data = resp.read()
    with open(dest_path, "wb") as f:
        f.write(data)
    with Image.open(dest_path) as im:
        im.verify()
    with Image.open(dest_path) as im:
        rgb = im.convert("RGB")
        rgb.save(dest_path, format="JPEG", quality=92)
        return rgb.size


def main():
    manifest = {}
    all_keys = list(dict.fromkeys(list(EXACT_FILES.keys()) + list(QUERIES.keys())))
    for key in all_keys:
        dest = os.path.join(OUT_DIR, f"{key}.jpg")
        downloaded = False

        if key in EXACT_FILES:
            for title in EXACT_FILES[key]:
                try:
                    res = fetch_by_title(title)
                    for item in res:
                        try:
                            size = download_image(item["url"], dest)
                            manifest[key] = {
                                "file": f"assets/images/plfs/{key}.jpg",
                                "title": item["title"],
                                "size": size,
                            }
                            print(f"[OK EXACT] {key}: {item['title']} -> {size}", flush=True)
                            downloaded = True
                            break
                        except Exception as e:
                            print(f"  download err ({title}): {e}", flush=True)
                    if downloaded:
                        break
                except Exception as e:
                    print(f"  title err ({title}): {e}", flush=True)
                time.sleep(0.3)

        if not downloaded and key in QUERIES:
            for q in QUERIES[key]:
                try:
                    res = search_commons(q, limit=8)
                    for item in res:
                        try:
                            size = download_image(item["url"], dest)
                            manifest[key] = {
                                "file": f"assets/images/plfs/{key}.jpg",
                                "title": item["title"],
                                "size": size,
                            }
                            print(f"[OK SEARCH] {key} ({q}): {item['title']} -> {size}", flush=True)
                            downloaded = True
                            break
                        except Exception as e:
                            print(f"  download err ({item['title']}): {e}", flush=True)
                    if downloaded:
                        break
                except Exception as e:
                    print(f"  search err ({q}): {e}", flush=True)
                time.sleep(0.3)

        if not downloaded:
            print(f"[FAIL] {key}: no image downloaded", flush=True)

    with open(os.path.join(OUT_DIR, "manifest.json"), "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
    print(f"Done. Downloaded {len(manifest)}/{len(all_keys)} images.", flush=True)


if __name__ == "__main__":
    main()
