import json
import os
import time
import urllib.parse
import requests
from PIL import Image
from io import BytesIO

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "public", "assets", "images", "color_economies")
MANIFEST_PATH = os.path.join(ROOT, "src", "data", "colorEconomiesImages.json")

HEADERS = {
    "User-Agent": "CareersCloudEduDocumentary/1.0 (https://careerscloud.in; contact@careerscloud.in)"
}

SLOTS = {
    "intro_study": [
        "students library studying",
        "classroom students laptops",
    ],
    "orange_1": ["artist painting canvas studio", "painters studio easel"],
    "orange_2": ["film set camera crew", "cinema production camera"],
    "orange_3": ["graphic designer desk", "video game development"],
    "purple_1": ["wheelchair ramp accessible building entrance", "accessibility ramp public building"],
    "purple_2": ["kindergarten children teacher", "nurse elderly care"],
    "purple_3": ["cultural diversity festival performers", "diverse people cultural celebration"],
    "green_1": ["solar power plant", "solar panels field"],
    "green_2": ["wind turbines renewable energy landscape", "offshore wind farm turbines"],
    "green_3": ["green forest sustainable landscape sunrise", "hydroelectric green energy dam"],
    "blue_1": ["aerial ocean coastline", "blue sea coast"],
    "blue_2": ["coral reef underwater", "fishing boats harbour"],
    "blue_3": ["container port maritime shipping harbor", "seaport ships aerial"],
    "white_1": ["modern hospital building", "hospital interior corridor"],
    "white_2": ["pharmaceutical laboratory scientist microscope", "medical research lab"],
    "white_3": ["MRI scanner hospital", "doctor stethoscope patient"],
    "silver_1": ["senior couple park", "elderly people walking"],
    "silver_2": ["nursing home building", "senior center"],
    "silver_3": ["elderly care nurse", "older man reading"],
    "yellow_1": ["Sahara sand dunes", "desert dunes sunset"],
    "yellow_2": ["solar power plant desert landscape", "desert solar farm"],
    "yellow_3": ["camels desert tourism", "greenhouse agriculture"],
    "red_1": ["steel mill furnace", "industrial factory interior"],
    "red_2": ["automobile factory assembly", "manufacturing plant robots"],
    "red_3": ["shipping containers warehouse logistics", "industrial refinery pipes factory"],
    "grey_1": ["street market vendor India", "local bazaar market stalls"],
    "grey_2": ["Indian rupee banknotes", "street market cash"],
    "grey_3": ["Street food vendor in Yangon", "artisan workshop small business"],
    "black_1": ["customs inspection border container", "night dark city alley shadow"],
    "black_2": ["financial graph dark", "night port containers"],
    "gold_1": ["gold bullion bars vault", "gold bars stack macro"],
    "gold_2": ["Mumbai financial district", "luxury store interior"],
    "gold_3": ["New York Stock Exchange", "financial district skyscrapers"],
    "brown_1": ["open pit coal mine excavation", "coal mining truck industrial"],
    "brown_2": ["oil refinery night industrial plant", "petroleum oil rig pumpjack"],
    "brown_3": ["coal power plant smokestacks", "power plant cooling towers"],
    "promo_park": ["Jim Corbett National Park landscape India", "Bengal tiger forest wildlife India"],
    "promo_dam": ["Bhakra Dam", "Tehri Dam"],
    "promo_un": ["United Nations headquarters New York building", "Geneva Palais des Nations"],
}


def search_wikimedia(query: str, limit: int = 8):
    params = {
        "action": "query",
        "format": "json",
        "generator": "search",
        "gsrnamespace": "6",
        "gsrsearch": f"{query} filetype:bitmap",
        "gsrlimit": str(limit),
        "prop": "imageinfo",
        "iiprop": "url|size|mime|extmetadata",
        "iiurlwidth": "1600",
    }
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    r = requests.get(url, headers=HEADERS, timeout=20)
    r.raise_for_status()
    data = r.json()
    pages = list(data.get("query", {}).get("pages", {}).values())
    candidates = []
    for p in pages:
        ii_list = p.get("imageinfo", [])
        if not ii_list:
            continue
        ii = ii_list[0]
        mime = ii.get("mime", "")
        if mime not in ("image/jpeg", "image/png"):
            continue
        w = ii.get("width", 0)
        h = ii.get("height", 0)
        if w < 1000 or h < 560:
            continue
        ratio = w / max(1, h)
        if ratio < 1.2 or ratio > 2.2:
            continue
        title = p.get("title", "").lower()
        if any(bad in title for bad in ("logo", "icon", "map", "chart", "diagram", "coat of arms", "flag", "stamp", "svg")):
            continue
        img_url = ii.get("thumburl") or ii.get("url")
        if img_url:
            candidates.append((abs(ratio - 16 / 9), -w, img_url, p.get("title", ""), w, h))
    candidates.sort()
    return candidates


def download_and_resize(url: str, dest: str) -> bool:
    r = requests.get(url, headers=HEADERS, timeout=25)
    r.raise_for_status()
    im = Image.open(BytesIO(r.content)).convert("RGB")
    w, h = im.size
    if w < 900 or h < 500:
        return False
    # Smart center crop to 16:9 and save max 1920x1080 JPEG
    target_ratio = 16 / 9
    cur_ratio = w / h
    if cur_ratio > target_ratio:
        new_w = int(h * target_ratio)
        x0 = (w - new_w) // 2
        im = im.crop((x0, 0, x0 + new_w, h))
    else:
        new_h = int(w / target_ratio)
        y0 = (h - new_h) // 2
        im = im.crop((0, y0, w, y0 + new_h))
    if im.size[0] > 1920:
        im = im.resize((1920, 1080), Image.Resampling.LANCZOS)
    elif im.size[0] < 1280:
        im = im.resize((1280, 720), Image.Resampling.LANCZOS)
    im.save(dest, "JPEG", quality=88, optimize=True)
    return True


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    manifest = {}
    used_urls = set()
    for slot, queries in SLOTS.items():
        dest = os.path.join(OUT_DIR, f"{slot}.jpg")
        rel = f"assets/images/color_economies/{slot}.jpg"
        if os.path.exists(dest) and os.path.getsize(dest) > 25000:
            manifest[slot] = rel
            print(f"[SKIP] {slot} already exists")
            continue
        found = False
        for q in queries:
            try:
                cands = search_wikimedia(q, limit=10)
                for _, _, url, title, w, h in cands:
                    if url in used_urls:
                        continue
                    try:
                        if download_and_resize(url, dest):
                            used_urls.add(url)
                            manifest[slot] = rel
                            print(f"[OK] {slot} <- {title} ({w}x{h})")
                            found = True
                            break
                    except Exception:
                        continue
                if found:
                    break
            except Exception as e:
                print(f"[WARN] search failed for {slot}/{q}: {e}")
            time.sleep(0.35)
        if not found:
            print(f"[MISS] {slot}")

    with open(MANIFEST_PATH, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
    print(f"Done. Saved {len(manifest)}/{len(SLOTS)} images to {MANIFEST_PATH}")


if __name__ == "__main__":
    main()
