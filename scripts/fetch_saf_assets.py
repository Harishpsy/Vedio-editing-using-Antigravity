import json
import os
import time
import urllib.parse
import urllib.request
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "public", "assets", "images", "saf")
os.makedirs(OUT_DIR, exist_ok=True)

HEADERS = {
    "User-Agent": "CareersCloudSAFBot/1.0 (https://commons.wikimedia.org; media@careerscloud.in)",
    "Accept": "application/json,image/*,*/*;q=0.8",
}

TARGETS = {
    "air_india_hero": {
        "exact": [
            "File:Air India Boeing 787-8 Dreamliner VT-ANC.jpg",
            "File:Air India Boeing 777-300ER VT-ALU.jpg",
            "File:Air India A350-900 VT-JRA.jpg",
            "File:VT-ANJ Air India Boeing 787-8 Dreamliner (28308206890).jpg",
        ],
        "queries": [
            "Air India Boeing 787 takeoff",
            "Air India A350-900",
            "Air India Boeing 777 flight",
        ],
    },
    "air_india_sunset": {
        "exact": [
            "File:Air India Boeing 787-8 Dreamliner landing at Heathrow Airport.jpg",
            "File:Boeing 787 sunset flight.jpg",
        ],
        "queries": [
            "Air India Boeing 787 London Heathrow",
            "commercial airplane flying sunset clouds",
            "passenger jet above clouds sunset",
        ],
    },
    "igi_airport": {
        "exact": [
            "File:Indira Gandhi International Airport Terminal 3.jpg",
            "File:IGI Airport Terminal 3 New Delhi.jpg",
            "File:Delhi Airport Terminal 3 exterior.jpg",
        ],
        "queries": [
            "Indira Gandhi International Airport Terminal 3",
            "Delhi airport runway aircraft",
        ],
    },
    "london_heathrow": {
        "exact": [
            "File:London Heathrow Airport aerial view.jpg",
            "File:London skyline from the air.jpg",
        ],
        "queries": [
            "London Heathrow Airport Terminal 5",
            "London skyline Thames sunset aerial",
        ],
    },
    "jet_engine": {
        "exact": [
            "File:GEnx engine on Boeing 787.jpg",
            "File:Rolls-Royce Trent XWB engine.jpg",
        ],
        "queries": [
            "Boeing 787 jet engine closeup",
            "aircraft turbofan engine blades",
        ],
    },
    "panipat_refinery": {
        "exact": [
            "File:Indian Oil Panipat Refinery.jpg",
            "File:Panipat Refinery.jpg",
        ],
        "queries": [
            "Panipat refinery IndianOil",
            "oil refinery aerial twilight industrial",
            "petroleum refinery storage tanks India",
        ],
    },
    "refinery_tanks": {
        "exact": [],
        "queries": [
            "fuel storage tanks oil refinery",
            "petrochemical refinery pipes night",
        ],
    },
    "saf_biofuel_lab": {
        "exact": [],
        "queries": [
            "biofuel laboratory flask green fuel",
            "biodiesel flask laboratory sample",
            "chemical laboratory glassware amber liquid",
        ],
    },
    "cooking_oil_biomass": {
        "exact": [],
        "queries": [
            "golden cooking oil pouring glass",
            "agricultural field golden harvest aerial India",
            "wheat harvest biomass field India",
        ],
    },
    "biomass_field": {
        "exact": [],
        "queries": [
            "green agricultural fields aerial drone India",
            "sugarcane field India agriculture",
            "paddy field green India aerial",
        ],
    },
    "clouds_sky": {
        "exact": [],
        "queries": [
            "above clouds blue sky airplane window",
            "dramatic clouds sunrise aerial view",
        ],
    },
    "green_landscape_aerial": {
        "exact": [],
        "queries": [
            "green forest aerial view landscape",
            "wind turbines green field aerial sustainability",
        ],
    },
    "iocl_corporate": {
        "exact": [
            "File:Indian Oil Corporation headquarters.jpg",
            "File:Indian Oil Bhavan New Delhi.jpg",
        ],
        "queries": [
            "Indian Oil Bhavan New Delhi",
            "Indian Oil petrol pump India",
            "oil refinery India sunset",
        ],
    },
}

SVG_OR_LOGO_TARGETS = {
    "iocl_logo": [
        "File:Indian Oil Logo.svg",
        "File:Indian Oil Corporation Logo.svg",
        "File:Indian Oil logo.png",
    ],
    "flag_india": ["File:Flag of India.svg"],
    "flag_uk": ["File:Flag of the United Kingdom.svg"],
    "flag_eu": ["File:Flag of Europe.svg"],
}


def api_get(params: dict):
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8"))


def fetch_by_title(title: str, width: int = 1600):
    data = api_get({
        "action": "query",
        "format": "json",
        "titles": title,
        "prop": "imageinfo",
        "iiprop": "url|size|mime",
        "iiurlwidth": str(width),
    })
    pages = data.get("query", {}).get("pages", {})
    out = []
    for pid, page in pages.items():
        if int(pid) < 0:
            continue
        info = page.get("imageinfo", [{}])[0]
        url = info.get("thumburl") or info.get("url")
        if not url:
            continue
        out.append({
            "title": page.get("title", ""),
            "mime": info.get("mime", ""),
            "url": url,
            "width": info.get("thumbwidth") or info.get("width", 0),
            "height": info.get("thumbheight") or info.get("height", 0),
        })
    return out


def search_commons(query: str, limit: int = 10):
    data = api_get({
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
    pages = data.get("query", {}).get("pages", {})
    out = []
    for _, page in pages.items():
        info = page.get("imageinfo", [{}])[0]
        mime = info.get("mime", "")
        title = page.get("title", "")
        low = title.lower()
        if any(bad in low for bad in ("logo", "icon", "map", "chart", "diagram", "svg", "seal", "emblem", "coat of arms", "flag", "stamp", "poster", "ticket", "model", "scale")):
            continue
        if mime in ("image/jpeg", "image/png", "image/webp"):
            w = info.get("thumbwidth") or info.get("width", 0)
            h = info.get("thumbheight") or info.get("height", 0)
            if w >= 800 and h >= 500:
                out.append({
                    "title": title,
                    "mime": mime,
                    "url": info.get("thumburl") or info.get("url"),
                    "width": w,
                    "height": h,
                })
    out.sort(key=lambda r: r["width"] * r["height"], reverse=True)
    return out


def download_file(url: str, dest: str):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=30) as resp:
        data = resp.read()
    with open(dest, "wb") as f:
        f.write(data)
    if dest.lower().endswith((".jpg", ".jpeg", ".png", ".webp")):
        with Image.open(dest) as img:
            w, h = img.size
            if img.mode not in ("RGB", "RGBA"):
                img = img.convert("RGB")
            if dest.lower().endswith(".jpg"):
                if img.mode == "RGBA":
                    img = img.convert("RGB")
                img.save(dest, "JPEG", quality=92)
            return w, h
    return 0, 0


def main():
    manifest = {}

    # 1. Authentic photos
    for key, spec in TARGETS.items():
        dest = os.path.join(OUT_DIR, f"{key}.jpg")
        candidates = []
        for exact in spec.get("exact", []):
            try:
                candidates.extend(fetch_by_title(exact, 1600))
                time.sleep(0.15)
            except Exception as e:
                print(f"  exact error {exact}: {e}", flush=True)
        for q in spec.get("queries", []):
            try:
                candidates.extend(search_commons(q, 8))
                time.sleep(0.15)
            except Exception as e:
                print(f"  search error '{q}': {e}", flush=True)

        downloaded = False
        seen = set()
        for c in candidates:
            if c["url"] in seen:
                continue
            seen.add(c["url"])
            try:
                w, h = download_file(c["url"], dest)
                if w >= 700 and h >= 450:
                    manifest[key] = {"file": f"{key}.jpg", "title": c["title"], "width": w, "height": h, "url": c["url"]}
                    print(f"[OK] {key}: {c['title']} ({w}x{h})", flush=True)
                    downloaded = True
                    break
            except Exception as e:
                print(f"  retry {key} ({c['title']}): {e}", flush=True)
        if not downloaded:
            print(f"[MISS] {key}", flush=True)

    # 2. Authentic Logos & Flags (downloaded as crisp PNG via Wikimedia thumburl)
    for key, titles in SVG_OR_LOGO_TARGETS.items():
        dest = os.path.join(OUT_DIR, f"{key}.png")
        downloaded = False
        for title in titles:
            try:
                res = fetch_by_title(title, 640)
                if not res:
                    continue
                c = res[0]
                w, h = download_file(c["url"], dest)
                manifest[key] = {"file": f"{key}.png", "title": c["title"], "width": w, "height": h, "url": c["url"]}
                print(f"[OK] {key}: {c['title']} ({w}x{h})", flush=True)
                downloaded = True
                break
            except Exception as e:
                print(f"  logo error {title}: {e}", flush=True)
        if not downloaded:
            print(f"[MISS] {key}", flush=True)

    with open(os.path.join(OUT_DIR, "manifest.json"), "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
    print(f"Saved {len(manifest)} assets to {OUT_DIR}", flush=True)


if __name__ == "__main__":
    main()
