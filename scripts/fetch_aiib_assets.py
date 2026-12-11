import json
import os
import time
import urllib.parse
import urllib.request
from PIL import Image

OUT_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "public", "assets", "images", "aiib")
os.makedirs(OUT_DIR, exist_ok=True)

HEADERS = {
    "User-Agent": "AIIBClimateShortsBot/1.0 (https://commons.wikimedia.org; media@example.org)",
    "Accept": "application/json,image/*,*/*;q=0.8",
}

EXACT_FILES = {
    "aiib_hq_beijing": [
        "File:AIIB headquarters in Beijing.jpg",
        "File:Asian Infrastructure Investment Bank headquarters.jpg",
        "File:AIIB Headquarters.jpg",
        "File:Asian Infrastructure Investment Bank Beijing.jpg",
    ],
    "aiib_logo": [
        "File:Asian Infrastructure Investment Bank logo.svg",
        "File:AIIB logo.png",
        "File:Asian Infrastructure Investment Bank.png",
    ],
}

QUERIES = {
    "india_green_landscape": [
        "India solar power plant aerial",
        "Bhadla Solar Park",
        "Kurnool Ultra Mega Solar Park",
        "renewable energy India landscape",
    ],
    "solar_plant_india": [
        "solar power plant India",
        "photovoltaic solar farm panels",
        "Pavagada Solar Park",
        "solar panels sunset",
    ],
    "wind_turbines_india": [
        "wind farm India",
        "Muppandal wind farm",
        "wind turbines green hills",
        "wind power turbines sky",
    ],
    "bess_facility": [
        "battery energy storage system",
        "grid battery storage facility",
        "lithium ion battery storage container",
        "electrical substation transformers",
    ],
    "electric_bus_india": [
        "electric bus India",
        "Olectra electric bus",
        "BEST electric bus Mumbai",
        "DTC electric bus Delhi",
        "electric city bus charging",
    ],
    "indian_banking_hq": [
        "Bandra Kurla Complex Mumbai",
        "Mumbai financial district skyline",
        "Reserve Bank of India Mumbai",
        "modern glass bank building",
    ],
    "aiib_hq_beijing": [
        "Asian Infrastructure Investment Bank Beijing",
        "AIIB Beijing",
        "Beijing Olympic Green architecture",
        "Beijing CBD skyline modern",
    ],
    "green_city_infra": [
        "Delhi Metro modern station",
        "green urban infrastructure India",
        "sustainable city skyline",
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
        if mime in ("image/jpeg", "image/png", "image/webp", "image/svg+xml"):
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
    for pid, page in pages.items():
        info = page.get("imageinfo", [{}])[0]
        mime = info.get("mime", "")
        w = info.get("thumbwidth") or info.get("width", 0)
        h = info.get("thumbheight") or info.get("height", 0)
        if mime in ("image/jpeg", "image/png", "image/webp") and w >= 700 and h >= 450:
            results.append({
                "title": page.get("title"),
                "mime": mime,
                "url": info.get("thumburl") or info.get("url"),
                "width": w,
                "height": h,
            })
    results.sort(key=lambda r: r["width"] * r["height"], reverse=True)
    return results


def download_image(url: str, dst_path: str) -> bool:
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=30) as resp:
        raw = resp.read()
    with open(dst_path, "wb") as f:
        f.write(raw)
    if dst_path.endswith(".svg"):
        return os.path.getsize(dst_path) > 200
    try:
        with Image.open(dst_path) as im:
            im.verify()
        with Image.open(dst_path) as im:
            w, h = im.size
            if w < 400 or h < 300:
                return False
            if dst_path.lower().endswith(".jpg") and im.mode != "RGB":
                im.convert("RGB").save(dst_path, "JPEG", quality=92)
        return True
    except Exception as exc:
        print(f"  Verify failed for {dst_path}: {exc}")
        return False


def main():
    manifest = {}

    for key, titles in EXACT_FILES.items():
        ext = ".png" if "logo" in key else ".jpg"
        dst = os.path.join(OUT_DIR, f"{key}{ext}")
        if os.path.exists(dst) and os.path.getsize(dst) > 2000:
            print(f"[SKIP] {key} already exists")
            manifest[key] = dst
            continue
        found = False
        for t in titles:
            try:
                res = fetch_by_title(t)
                for item in res:
                    target_ext = ".svg" if item["mime"] == "image/svg+xml" and "thumburl" not in item["url"] else ext
                    dst_use = os.path.join(OUT_DIR, f"{key}{target_ext}")
                    print(f"[EXACT] {key} <- {item['title']} ({item['width']}x{item['height']})")
                    if download_image(item["url"], dst_use):
                        manifest[key] = dst_use
                        found = True
                        break
            except Exception as exc:
                print(f"  Error fetching {t}: {exc}")
            if found:
                break
            time.sleep(0.3)

    for key, query_list in QUERIES.items():
        if key in manifest:
            continue
        dst = os.path.join(OUT_DIR, f"{key}.jpg")
        if os.path.exists(dst) and os.path.getsize(dst) > 5000:
            print(f"[SKIP] {key} already exists")
            manifest[key] = dst
            continue
        found = False
        for q in query_list:
            try:
                res = search_commons(q)
                for item in res:
                    print(f"[SEARCH:{q}] {key} <- {item['title']} ({item['width']}x{item['height']})")
                    if download_image(item["url"], dst):
                        manifest[key] = dst
                        found = True
                        break
            except Exception as exc:
                print(f"  Search error '{q}': {exc}")
            if found:
                break
            time.sleep(0.35)
        if not found:
            print(f"[WARN] Could not find image for {key}")

    manifest_path = os.path.join(OUT_DIR, "manifest.json")
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
    print(f"Done. Downloaded {len(manifest)} assets to {OUT_DIR}")


if __name__ == "__main__":
    main()
