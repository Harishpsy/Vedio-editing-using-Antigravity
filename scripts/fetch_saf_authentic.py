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
    "User-Agent": "CareersCloudCurrentAffairs/2.0 (https://commons.wikimedia.org; educational-documentary)",
    "Accept": "application/json,image/*,*/*;q=0.8",
}

def api_get(params: dict):
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8"))

def search_files(query: str, limit: int = 12):
    data = api_get({
        "action": "query",
        "format": "json",
        "list": "search",
        "srsearch": query,
        "srnamespace": "6",
        "srlimit": str(limit),
    })
    titles = [item["title"] for item in data.get("query", {}).get("search", [])]
    if not titles:
        return []
    info_data = api_get({
        "action": "query",
        "format": "json",
        "titles": "|".join(titles[:10]),
        "prop": "imageinfo",
        "iiprop": "url|size|mime",
        "iiurlwidth": "1400",
    })
    out = []
    for pid, page in info_data.get("query", {}).get("pages", {}).items():
        if int(pid) < 0:
            continue
        title = page.get("title", "")
        low = title.lower()
        if any(b in low for b in ("logo", "icon", "map", "chart", "diagram", "svg", "seal", "emblem", "flag", "stamp", "poster", "ticket", "crash", "accident", "wreck")):
            continue
        info = page.get("imageinfo", [{}])[0]
        mime = info.get("mime", "")
        if mime not in ("image/jpeg", "image/png", "image/webp"):
            continue
        url = info.get("thumburl") or info.get("url")
        w = info.get("thumbwidth") or info.get("width", 0)
        h = info.get("thumbheight") or info.get("height", 0)
        if url and w >= 700 and h >= 450:
            out.append({"title": title, "url": url, "width": w, "height": h, "mime": mime})
    out.sort(key=lambda x: x["width"] * x["height"], reverse=True)
    return out

def fetch_category(cat: str, limit: int = 15):
    data = api_get({
        "action": "query",
        "format": "json",
        "generator": "categorymembers",
        "gcmtitle": f"Category:{cat}",
        "gcmtype": "file",
        "gcmlimit": str(limit),
        "prop": "imageinfo",
        "iiprop": "url|size|mime",
        "iiurlwidth": "1400",
    })
    out = []
    for pid, page in data.get("query", {}).get("pages", {}).items():
        if int(pid) < 0:
            continue
        title = page.get("title", "")
        low = title.lower()
        if any(b in low for b in ("logo", "icon", "map", "chart", "diagram", "svg", "flag", "crash", "accident", "interior", "cabin", "seat", "meal", "ticket")):
            continue
        info = page.get("imageinfo", [{}])[0]
        mime = info.get("mime", "")
        if mime not in ("image/jpeg", "image/png", "image/webp"):
            continue
        url = info.get("thumburl") or info.get("url")
        w = info.get("thumbwidth") or info.get("width", 0)
        h = info.get("thumbheight") or info.get("height", 0)
        if url and w >= 700 and h >= 450:
            out.append({"title": title, "url": url, "width": w, "height": h, "mime": mime})
    out.sort(key=lambda x: x["width"] * x["height"], reverse=True)
    return out

def download_jpg(url: str, dest: str):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=30) as resp:
        raw = resp.read()
    tmp = dest + ".tmp"
    with open(tmp, "wb") as f:
        f.write(raw)
    with Image.open(tmp) as im:
        w, h = im.size
        if im.mode != "RGB":
            im = im.convert("RGB")
        im.save(dest, "JPEG", quality=91)
    os.remove(tmp)
    return w, h

JOBS = {
    "air_india_hero": {
        "cats": ["Boeing 787-8 of Air India", "Airbus A350-900 of Air India", "Boeing 777-300ER of Air India"],
        "queries": ["Air India Boeing 787", "Air India aircraft takeoff", "Air India A350"],
    },
    "air_india_flight": {
        "cats": ["Air India aircraft at London Heathrow Airport", "Boeing 787-8 of Air India"],
        "queries": ["Air India Heathrow", "Air India Dreamliner landing"],
    },
    "london_heathrow": {
        "cats": ["London Heathrow Airport aerial views", "Aerial photographs of London"],
        "queries": ["London skyline aerial Thames", "Heathrow Airport Terminal 5"],
    },
    "jet_engine": {
        "cats": ["General Electric GEnx", "Rolls-Royce Trent XWB", "Turbofan engines"],
        "queries": ["GEnx engine", "turbofan engine blades"],
    },
    "panipat_refinery": {
        "cats": ["Indian Oil Corporation refineries", "Oil refineries in India"],
        "queries": ["Panipat refinery", "Indian oil refinery", "oil refinery night India"],
    },
    "refinery_tanks": {
        "cats": ["Oil refineries at night", "Oil storage tanks"],
        "queries": ["petroleum refinery sunset", "industrial refinery tanks"],
    },
    "saf_biofuel_lab": {
        "cats": ["Biodiesel", "Biofuels"],
        "queries": ["biodiesel sample", "biofuel laboratory flask", "cooking oil biodiesel"],
    },
    "biomass_field": {
        "cats": ["Wheat fields in India", "Agriculture in Haryana", "Agriculture in Punjab, India"],
        "queries": ["wheat harvest field", "agricultural field aerial India"],
    },
    "green_aviation": {
        "cats": ["Airplanes above clouds", "Wind farms in India"],
        "queries": ["airplane sunset clouds", "passenger jet above clouds"],
    },
    "sunset_aircraft": {
        "cats": ["Aircraft at sunset", "Sunsets from aircraft"],
        "queries": ["airplane silhouette sunset", "jet aircraft sunset sky"],
    },
}

def main():
    manifest_path = os.path.join(OUT_DIR, "manifest.json")
    manifest = {}
    if os.path.exists(manifest_path):
        with open(manifest_path, "r", encoding="utf-8") as f:
            manifest = json.load(f)

    used_titles = {v.get("title", "") for v in manifest.values()}

    for key, spec in JOBS.items():
        dest = os.path.join(OUT_DIR, f"{key}.jpg")
        candidates = []
        for cat in spec.get("cats", []):
            try:
                res = fetch_category(cat, 15)
                print(f"  cat '{cat}' -> {len(res)}", flush=True)
                candidates.extend(res)
                time.sleep(0.25)
            except Exception as e:
                print(f"  cat err '{cat}': {e}", flush=True)
        if not candidates:
            for q in spec.get("queries", []):
                try:
                    res = search_files(q, 10)
                    print(f"  search '{q}' -> {len(res)}", flush=True)
                    candidates.extend(res)
                    time.sleep(0.25)
                except Exception as e:
                    print(f"  search err '{q}': {e}", flush=True)

        ok = False
        for c in candidates:
            if c["title"] in used_titles:
                continue
            try:
                w, h = download_jpg(c["url"], dest)
                manifest[key] = {"file": f"{key}.jpg", "title": c["title"], "width": w, "height": h}
                used_titles.add(c["title"])
                print(f"[OK] {key}: {c['title']} ({w}x{h})", flush=True)
                ok = True
                break
            except Exception as e:
                print(f"  dl err {key} ({c['title']}): {e}", flush=True)
                time.sleep(0.4)
        if not ok:
            print(f"[MISS] {key}", flush=True)

    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
    print(f"DONE. Total manifest assets: {len(manifest)}", flush=True)

if __name__ == "__main__":
    main()
