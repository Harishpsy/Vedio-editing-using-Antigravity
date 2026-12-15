import json
import os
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

REJECT = ["sign", "board", "plaque", "poster", "map", "plan", "diagram", "drawing", "bead", "vessel", "pot", "seal", "inscript", "script", "museum", "logo"]


def fetch_json(url):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8"))


def list_cat_files(cat, limit=50):
    p = urllib.parse.urlencode({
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
    data = fetch_json(f"https://commons.wikimedia.org/w/api.php?{p}")
    pages = data.get("query", {}).get("pages", {})
    out = []
    for _, pg in pages.items():
        t = pg.get("title", "")
        tl = t.lower()
        if any(r in tl for r in REJECT):
            continue
        infos = pg.get("imageinfo", [])
        if not infos:
            continue
        info = infos[0]
        if info.get("mime", "") not in ("image/jpeg", "image/png", "image/webp"):
            continue
        w, h = info.get("width", 0), info.get("height", 0)
        if w < 800 or h < 500:
            continue
        if w / float(h) < 1.1:
            continue
        url = info.get("thumburl") or info.get("url")
        if url:
            out.append((t, url, w, h))
    out.sort(key=lambda x: x[2] * x[3], reverse=True)
    return out


def dl(url, dest):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=25) as resp:
        data = resp.read()
    with open(dest, "wb") as f:
        f.write(data)
    with Image.open(dest) as im:
        rgb = im.convert("RGB")
        if rgb.width > 1600:
            rgb = rgb.resize((1600, int(rgb.height * 1600 / rgb.width)), Image.Resampling.LANCZOS)
        rgb.save(dest, "JPEG", quality=92)


def main():
    files = list_cat_files("Dholavira_site", 50)
    print(f"Found {len(files)} landscape site photos in Category:Dholavira_site:", flush=True)
    for t, _, w, h in files[:18]:
        print(f"  - {t} ({w}x{h})", flush=True)

    # Also check subcategories of Dholavira_site
    p = urllib.parse.urlencode({
        "action": "query",
        "format": "json",
        "list": "categorymembers",
        "cmtitle": "Category:Dholavira_site",
        "cmtype": "subcat",
        "cmlimit": "20",
    })
    subcats = fetch_json(f"https://commons.wikimedia.org/w/api.php?{p}").get("query", {}).get("categorymembers", [])
    for sc in subcats:
        cname = sc["title"].replace("Category:", "")
        print(f"  [subcat] {cname}", flush=True)
        files.extend(list_cat_files(cname, 30))

    used = set()

    def pick(key, hints):
        cands = sorted(files, key=lambda x: (any(h in x[0].lower() for h in hints), x[2] * x[3]), reverse=True)
        for t, url, w, h in cands:
            if t in used:
                continue
            dest = os.path.join(BASE_DIR, f"{key}.jpg")
            print(f"Saving {key}.jpg <- {t} ({w}x{h})", flush=True)
            dl(url, dest)
            used.add(t)
            return

    pick("dholavira_aerial", ["panoram", "overview", "citadel", "view", "site", "aerial", "wide"])
    pick("dholavira_reservoir", ["reservoir", "water", "tank", "stepwell", "east", "south", "bath"])
    pick("dholavira_ruins", ["gate", "north", "wall", "ruin", "castle", "entrance", "stone"])
    pick("harappan_heritage", ["street", "drain", "pillar", "stadium", "bailey", "excavat", "harappan", "dholavira"])


if __name__ == "__main__":
    main()
