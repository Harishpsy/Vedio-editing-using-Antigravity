import json
import os
import time
import urllib.parse
import urllib.request
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE_DIR = os.path.join(ROOT, "public", "assets", "images", "bhutan_malaria")
os.makedirs(BASE_DIR, exist_ok=True)

COMMONS_HEADERS = {
    "User-Agent": "CareersCloudDocumentaryBot/1.0 (https://commons.wikimedia.org; media@careerscloud.in)",
    "Accept": "application/json,image/*,*/*;q=0.8",
}
WIKI_HEADERS = {
    "User-Agent": "CareersCloudDocumentaryBot/1.0 (https://en.wikipedia.org; media@careerscloud.in)",
}

EXACT_ASSETS = {
    "flags/bhutan.png": ["File:Flag of Bhutan.svg"],
    "logos/who_logo.png": ["File:World Health Organization Logo.svg", "File:Flag of WHO.svg"],
    "scene08/tedros_who.jpg": [
        "File:Tedros Adhanom Ghebreyesus (2023).jpg",
        "File:Tedros Adhanom 2018.jpg",
    ],
    "scene07/anopheles_mosquito.jpg": [
        "File:Anopheles stephensi.jpg",
        "File:Anopheles gambiae.jpg",
        "File:Anopheles albimanus mosquito.jpg",
    ],
    "scene03/who_headquarters.jpg": [
        "File:WHO headquarters Geneva.jpg",
        "File:World Health Organization headquarters, Geneva.jpg",
    ],
}

WIKI_PAGEIMAGES = {
    "scene02/tiger_nest_bhutan.jpg": ["Paro Taktsang", "Bhutan"],
    "scene04/bhutan_hospital.jpg": ["Jigme Dorji Wangchuck National Referral Hospital", "Thimphu"],
    "scene05/bhutan_rural_valley.jpg": ["Punakha", "Punakha Dzong"],
    "scene08/geneva_switzerland.jpg": ["Geneva"],
    "scene08/tedros_who.jpg": ["Tedros Adhanom Ghebreyesus"],
    "scene09/thimphu_dzong.jpg": ["Tashichho Dzong"],
}

COMMONS_SEARCH = {
    "scene01/himalayan_bhutan.jpg": ["Bhutan Himalayas mountains", "Dochula Pass Bhutan"],
    "scene04/malaria_screening.jpg": ["malaria rapid diagnostic test", "malaria blood smear microscopy"],
    "scene06/lab_microscopy.jpg": ["medical laboratory microscope blood", "microbiologist laboratory"],
    "scene07/anopheles_mosquito.jpg": ["Anopheles mosquito", "Anopheles"],
    "scene03/who_headquarters.jpg": ["World Health Organization Geneva", "Palais des Nations Geneva"],
}


def fetch_by_title(title: str, thumb_width: int = 1600):
    params = urllib.parse.urlencode({
        "action": "query",
        "format": "json",
        "titles": title,
        "prop": "imageinfo",
        "iiprop": "url|size|mime",
        "iiurlwidth": str(thumb_width),
    })
    url = f"https://commons.wikimedia.org/w/api.php?{params}"
    req = urllib.request.Request(url, headers=COMMONS_HEADERS)
    with urllib.request.urlopen(req, timeout=25) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    for pid, page in data.get("query", {}).get("pages", {}).items():
        if int(pid) < 0:
            continue
        info = page.get("imageinfo", [{}])[0]
        dl = info.get("thumburl") or info.get("url")
        if dl:
            return dl
    return None


def fetch_wiki_pageimage(title: str):
    params = urllib.parse.urlencode({
        "action": "query",
        "format": "json",
        "titles": title,
        "prop": "pageimages",
        "pithumbsize": "1500",
    })
    url = f"https://en.wikipedia.org/w/api.php?{params}"
    req = urllib.request.Request(url, headers=WIKI_HEADERS)
    with urllib.request.urlopen(req, timeout=25) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    for pid, page in data.get("query", {}).get("pages", {}).items():
        if int(pid) < 0:
            continue
        src = page.get("thumbnail", {}).get("source")
        if src:
            return src
    return None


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
    req = urllib.request.Request(url, headers=COMMONS_HEADERS)
    with urllib.request.urlopen(req, timeout=25) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    out = []
    for _, page in data.get("query", {}).get("pages", {}).items():
        info = page.get("imageinfo", [{}])[0]
        if info.get("mime") not in ("image/jpeg", "image/png", "image/webp"):
            continue
        w = info.get("thumbwidth") or info.get("width", 0)
        h = info.get("thumbheight") or info.get("height", 0)
        if w < 500 or h < 350:
            continue
        dl = info.get("thumburl") or info.get("url")
        if dl:
            out.append((page.get("title", ""), dl, w, h))
    return out


def download_and_save(url: str, out_path: str, is_png: bool = False) -> tuple[int, int]:
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    tmp = out_path + ".tmp"
    req = urllib.request.Request(url, headers=COMMONS_HEADERS)
    with urllib.request.urlopen(req, timeout=30) as resp:
        data = resp.read()
    with open(tmp, "wb") as f:
        f.write(data)
    with Image.open(tmp) as im:
        w, h = im.size
        if is_png:
            im.convert("RGBA").save(out_path, "PNG")
        else:
            if im.mode in ("RGBA", "P"):
                im = im.convert("RGB")
            im.save(out_path, "JPEG", quality=92)
    os.remove(tmp)
    return w, h


def build_realistic_maps():
    dl = fetch_by_title("File:Blue_Marble_2002.png", 3840)
    if not dl:
        print("[MAP WARN] Could not fetch Blue_Marble_2002.png")
        return
    tmp = os.path.join(BASE_DIR, "bluemarble.tmp")
    req = urllib.request.Request(dl, headers=COMMONS_HEADERS)
    with urllib.request.urlopen(req, timeout=45) as resp:
        with open(tmp, "wb") as f:
            f.write(resp.read())
    im = Image.open(tmp).convert("RGB")
    W, H = im.size

    # 1. WHO South-East Asia Region + Bhutan (lon 65..112, lat -8..35)
    x1, x2 = int((65 + 180) / 360 * W), int((112 + 180) / 360 * W)
    y1, y2 = int((90 - 35) / 180 * H), int((90 - (-8)) / 180 * H)
    im.crop((x1, y1, x2, y2)).resize((1200, 760), Image.Resampling.LANCZOS).save(
        os.path.join(BASE_DIR, "map_sear_bhutan.jpg"), "JPEG", quality=94
    )

    # 2. Bhutan & Eastern Himalayas close-up (lon 84..96, lat 24..31)
    bx1, bx2 = int((84 + 180) / 360 * W), int((96 + 180) / 360 * W)
    by1, by2 = int((90 - 31) / 180 * H), int((90 - 24) / 180 * H)
    im.crop((bx1, by1, bx2, by2)).resize((1200, 620), Image.Resampling.LANCZOS).save(
        os.path.join(BASE_DIR, "map_bhutan.jpg"), "JPEG", quality=94
    )
    os.remove(tmp)
    print("[MAPS OK] Saved map_sear_bhutan.jpg & map_bhutan.jpg")


def main():
    saved = {}
    used = set()

    for rel, titles in EXACT_ASSETS.items():
        out = os.path.join(BASE_DIR, rel)
        is_png = rel.endswith(".png")
        for t in titles:
            try:
                u = fetch_by_title(t, 800 if is_png else 1600)
                if u:
                    w, h = download_and_save(u, out, is_png=is_png)
                    saved[rel] = {"source": "commons_exact", "ref": t, "size": f"{w}x{h}"}
                    used.add(t)
                    print(f"[EXACT OK] {rel} <- {t} ({w}x{h})")
                    break
            except Exception as e:
                print(f"[EXACT WARN] {t}: {e}")
            time.sleep(0.2)

    for rel, titles in WIKI_PAGEIMAGES.items():
        if rel in saved:
            continue
        out = os.path.join(BASE_DIR, rel)
        for t in titles:
            try:
                u = fetch_wiki_pageimage(t)
                if u:
                    w, h = download_and_save(u, out)
                    saved[rel] = {"source": "wiki_pageimage", "ref": t, "size": f"{w}x{h}"}
                    print(f"[WIKI OK] {rel} <- {t} ({w}x{h})")
                    break
            except Exception as e:
                print(f"[WIKI WARN] {t}: {e}")
            time.sleep(0.2)

    for rel, queries in COMMONS_SEARCH.items():
        if rel in saved:
            continue
        out = os.path.join(BASE_DIR, rel)
        done = False
        for q in queries:
            try:
                cands = search_commons(q, 8)
                for title, u, w, h in cands:
                    if title in used:
                        continue
                    low = title.lower()
                    if any(b in low for b in ("map", "logo", "flag", "seal", "locator", "chart")):
                        continue
                    try:
                        dw, dh = download_and_save(u, out)
                        saved[rel] = {"source": "commons_search", "ref": title, "size": f"{dw}x{dh}"}
                        used.add(title)
                        print(f"[SEARCH OK] {rel} <- {title} ({dw}x{dh})")
                        done = True
                        break
                    except Exception:
                        pass
                if done:
                    break
            except Exception as e:
                print(f"[SEARCH WARN] {q}: {e}")
            time.sleep(0.2)

    build_realistic_maps()

    manifest = os.path.join(BASE_DIR, "manifest.json")
    with open(manifest, "w", encoding="utf-8") as f:
        json.dump(saved, f, indent=2)
    print(f"\nSaved {len(saved)} photo assets + 2 satellite maps. Manifest: {manifest}")


if __name__ == "__main__":
    main()
