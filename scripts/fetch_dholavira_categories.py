import json
import os
import time
import urllib.parse
import urllib.request
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE_DIR = os.path.join(ROOT, "public", "assets", "images", "dholavira")
os.makedirs(BASE_DIR, exist_ok=True)

HEADERS = {
    "User-Agent": "CareersCloudCurrentAffairsBot/1.0 (https://commons.wikimedia.org; media@careerscloud.in)",
    "Accept": "application/json,image/*,*/*;q=0.8",
}

REJECT_WORDS = [
    "logo", "icon", "diagram", "chart", "map", "coat of arms", "emblem",
    "signature", "stamp", "cartoon", "drawing", "illustration", "vector",
    "signboard", "plaque", "board", "poster", "eagle", "bird", "flamingo",
    "wild ass", "pelican", "harrier", "crane", "owl", "fox", "nilgai",
    "painting", "plan", "sketch", "location", "stamp", "flag", "seal",
    "text", "inscript", "script",
]


def fetch_json(url: str):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8"))


def list_category_images(category: str, limit: int = 40):
    """Bypass CirrusSearch by reading Wikimedia Commons Category directly."""
    params = urllib.parse.urlencode({
        "action": "query",
        "format": "json",
        "generator": "categorymembers",
        "gcmtitle": f"Category:{category}",
        "gcmtype": "file",
        "gcmlimit": str(limit),
        "prop": "imageinfo",
        "iiprop": "url|size|mime",
        "iiurlwidth": "1400",
    })
    url = f"https://commons.wikimedia.org/w/api.php?{params}"
    try:
        data = fetch_json(url)
    except Exception as e:
        print(f"  [warn] category {category} error: {e}", flush=True)
        return []
    pages = data.get("query", {}).get("pages", {})
    results = []
    for _, page in pages.items():
        title = page.get("title", "")
        t_low = title.lower()
        if any(rw in t_low for rw in REJECT_WORDS):
            continue
        infos = page.get("imageinfo", [])
        if not infos:
            continue
        info = infos[0]
        if info.get("mime", "") not in ("image/jpeg", "image/png", "image/webp"):
            continue
        w, h = info.get("width", 0), info.get("height", 0)
        if w < 700 or h < 450:
            continue
        ratio = w / float(h)
        if ratio < 0.7 or ratio > 2.4:
            continue
        dl_url = info.get("thumburl") or info.get("url")
        if dl_url:
            results.append((title, dl_url, w, h))
    results.sort(key=lambda x: x[2] * x[3], reverse=True)
    return results


def download_image(url: str, dest_path: str) -> bool:
    try:
        req = urllib.request.Request(url, headers=HEADERS)
        with urllib.request.urlopen(req, timeout=25) as resp:
            data = resp.read()
        with open(dest_path, "wb") as f:
            f.write(data)
        with Image.open(dest_path) as im:
            im.verify()
        with Image.open(dest_path) as im:
            rgb = im.convert("RGB")
            if rgb.width > 1600:
                new_h = int(rgb.height * (1600 / rgb.width))
                rgb = rgb.resize((1600, new_h), Image.Resampling.LANCZOS)
            rgb.save(dest_path, "JPEG", quality=90)
        return True
    except Exception as e:
        if os.path.exists(dest_path):
            os.remove(dest_path)
        print(f"  [warn] download error: {e}", flush=True)
        return False


def pick_and_save(key: str, candidates, used_titles: set, keyword_hints=None) -> bool:
    dest_jpg = os.path.join(BASE_DIR, f"{key}.jpg")
    # Prioritize title matches if keyword_hints supplied
    ordered = list(candidates)
    if keyword_hints:
        hints = [h.lower() for h in keyword_hints]
        ordered.sort(key=lambda x: (any(h in x[0].lower() for h in hints), x[2] * x[3]), reverse=True)
    for title, dl_url, w, h in ordered:
        if title in used_titles:
            continue
        print(f"  -> {key}: trying {title} ({w}x{h})", flush=True)
        if download_image(dl_url, dest_jpg):
            used_titles.add(title)
            print(f"  [OK] saved {key}.jpg", flush=True)
            return True
    return False


def main():
    used = set()

    # 1. Dholavira photos from Category:Dholavira
    print("[cat] Dholavira", flush=True)
    dholavira_imgs = list_category_images("Dholavira", 50)
    print(f"  found {len(dholavira_imgs)} candidate images in Category:Dholavira", flush=True)
    pick_and_save("dholavira_aerial", dholavira_imgs, used, ["overview", "view", "citadel", "site", "panoram"])
    pick_and_save("dholavira_reservoir", dholavira_imgs, used, ["reservoir", "water", "tank", "stepwell", "east", "south"])
    pick_and_save("dholavira_ruins", dholavira_imgs, used, ["gate", "north", "wall", "ruin", "stadium", "castle"])
    pick_and_save("harappan_heritage", dholavira_imgs, used, ["arch", "pillar", "drain", "street", "bailey"])

    # 2. Great Rann of Kutch & Sunset
    print("[cat] Rann of Kutch", flush=True)
    rann_imgs = list_category_images("Great_Rann_of_Kutch", 40) + list_category_images("Rann_of_Kutch", 30)
    print(f"  found {len(rann_imgs)} candidate images for Rann of Kutch", flush=True)
    pick_and_save("rann_of_kutch", rann_imgs, used, ["white", "desert", "landscape", "salt", "great"])
    pick_and_save("dholavira_sunset", rann_imgs, used, ["sunset", "dusk", "evening", "sun", "golden"])
    pick_and_save("dhordo", rann_imgs + list_category_images("Rann_Utsav", 30), used, ["utsav", "tent", "dhordo", "festival", "camp"])

    # 3. Pochampally (Telangana)
    print("[cat] Pochampally", flush=True)
    poch_imgs = list_category_images("Pochampally_saree", 30) + list_category_images("Bhoodan_Pochampally", 20)
    if not poch_imgs:
        poch_imgs = list_category_images("Ikat_of_India", 25)
    print(f"  found {len(poch_imgs)} candidate images for Pochampally", flush=True)
    pick_and_save("pochampally", poch_imgs, used, ["loom", "weav", "saree", "ikat", "village"])

    # 4. Andhra Pradesh rural valley / village
    print("[cat] Araku Valley", flush=True)
    ap_imgs = list_category_images("Araku_Valley", 30) + list_category_images("Lambasingi", 20)
    print(f"  found {len(ap_imgs)} candidate images for Andhra Pradesh", flush=True)
    pick_and_save("andhra_village", ap_imgs, used, ["valley", "view", "village", "hill", "green", "landscape"])

    # 5. Gujarat Handicrafts
    print("[cat] Kutch embroidery", flush=True)
    craft_imgs = list_category_images("Kutch_embroidery", 30) + list_category_images("Handicrafts_of_Gujarat", 25)
    print(f"  found {len(craft_imgs)} candidate images for handicrafts", flush=True)
    pick_and_save("india_handicrafts", craft_imgs, used, ["kutch", "embroid", "craft", "textile", "artisan"])

    # 6. Verify buenos_aires, madrid_aerial, rural_village exist
    for existing in ["buenos_aires", "madrid_aerial", "rural_village"]:
        p = os.path.join(BASE_DIR, f"{existing}.jpg")
        print(f"  [{'OK' if os.path.exists(p) else 'MISS'}] existing {existing}.jpg", flush=True)

    print("\nSummary of downloaded files in public/assets/images/dholavira/:", flush=True)
    for f in sorted(os.listdir(BASE_DIR)):
        if f.endswith(".jpg"):
            sz = os.path.getsize(os.path.join(BASE_DIR, f)) // 1024
            print(f"  {f:28s} {sz:5d} KB", flush=True)


if __name__ == "__main__":
    main()
