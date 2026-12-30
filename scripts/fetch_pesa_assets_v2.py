import json
import os
import time
import urllib.parse
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "public", "assets", "images", "pesa")
os.makedirs(OUT_DIR, exist_ok=True)

HEADERS = {
    "User-Agent": "CareersCloudCurrentAffairsBot/1.0 (educational documentary; contact: media@careerscloud.in)"
}


def download_file(url: str, dest: str):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=25) as resp:
        data = resp.read()
    with open(dest, "wb") as f:
        f.write(data)
    return len(data)


def wiki_page_image(title: str, thumb_size: int = 1200):
    params = {
        "action": "query",
        "format": "json",
        "titles": title,
        "prop": "pageimages",
        "piprop": "thumbnail|original",
        "pithumbsize": str(thumb_size),
    }
    url = "https://en.wikipedia.org/w/api.php?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=20) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    pages = data.get("query", {}).get("pages", {})
    for p in pages.values():
        if "thumbnail" in p:
            return p["thumbnail"]["source"], p.get("title")
        if "original" in p:
            return p["original"]["source"], p.get("title")
    return None, None


def commons_search(query: str, must_contain_any: list[str], min_w: int = 700, reject_any: list[str] | None = None):
    reject_any = reject_any or ["logo", "icon", "diagram", "chart", "map", "seal", "stamp", "hawk", "aircraft", "sketch", "painting"]
    params = {
        "action": "query",
        "format": "json",
        "generator": "search",
        "gsrsearch": f"{query} filetype:bitmap",
        "gsrnamespace": "6",
        "gsrlimit": "20",
        "prop": "imageinfo",
        "iiprop": "url|size|mime",
        "iiurlwidth": "1400",
    }
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=20) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    pages = list(data.get("query", {}).get("pages", {}).values())
    cands = []
    for p in pages:
        t = (p.get("title") or "").lower()
        if any(r in t for r in reject_any):
            continue
        if must_contain_any and not any(m in t for m in must_contain_any):
            continue
        infos = p.get("imageinfo") or []
        if not infos:
            continue
        info = infos[0]
        if (info.get("mime") or "") not in ("image/jpeg", "image/png", "image/webp"):
            continue
        w, h = info.get("width", 0), info.get("height", 0)
        if w < min_w or h < 450:
            continue
        ratio = w / max(1, h)
        if ratio > 2.2 or ratio < 0.5:
            continue
        dl = info.get("thumburl") if w > 1800 else info.get("url")
        cands.append({"url": dl, "title": p.get("title"), "w": w, "h": h})
    cands.sort(key=lambda c: min(c["w"], 1600) * min(c["h"], 1600), reverse=True)
    return cands[0] if cands else None


def main():
    # 1. Exact Wikipedia lead images for key people, emblem, constitution, building
    wiki_targets = [
        ("rajiv_ranjan_singh.jpg", ["Rajiv Ranjan Singh", "Lalan Singh"], 900),
        ("sp_singh_baghel.jpg", ["S. P. Singh Baghel"], 900),
        ("ashoka_lion_capital.jpg", ["Lion Capital of Ashoka"], 1000),
        ("constitution_india.jpg", ["Constitution of India"], 1000),
        ("mopr_building.jpg", ["Krishi Bhawan", "Ministry of Panchayati Raj", "Sansad Bhavan"], 1400),
        ("indian_flag.jpg", ["Flag of India"], 1200),
    ]
    for fname, titles, sz in wiki_targets:
        dest = os.path.join(OUT_DIR, fname)
        done = False
        for t in titles:
            try:
                url, pt = wiki_page_image(t, sz)
                if url:
                    size = download_file(url, dest)
                    print(f"[WIKI OK] {fname} ({size//1024} KB) <- {pt} | {url.split('/')[-1][:50]}")
                    done = True
                    break
            except Exception as e:
                print(f"  wiki err {t}: {e}")
            time.sleep(0.25)
        if not done:
            print(f"[WIKI MISS] {fname}")

    # 2. Strict keyword-matched Commons searches for documentary scenes
    search_targets = [
        ("tribal_village_landscape.jpg", "tribal village Odisha Jharkhand", ["village", "odisha", "jharkhand", "tribal", "bastar", "chhattisgarh"], 900),
        ("tribal_community_gathering.jpg", "Santhal Gond tribal India", ["santhal", "gond", "tribal", "adivasi", "bhil", "munda"], 800),
        ("gram_sabha_meeting.jpg", "Panchayat meeting village India", ["panchayat", "sabha", "meeting", "village"], 700),
        ("indian_flag_photo.jpg", "Indian flag waving sky", ["flag", "india", "tricolour", "tricolor", "red fort"], 800),
        ("water_river_resources.jpg", "Narmada river India", ["narmada", "mahanadi", "river", "godavari"], 900),
        ("rural_market.jpg", "haat market India tribal", ["market", "haat", "bazaar", "odisha", "chhattisgarh"], 800),
        ("forest_resources.jpg", "Sal forest India canopy", ["forest", "tree", "jungle", "satpura", "kanha", "similipal"], 900),
        ("parliament_delhi.jpg", "Parliament House New Delhi", ["parliament", "sansad", "bhavan", "bhawan"], 900),
    ]
    for fname, q, must, min_w in search_targets:
        dest = os.path.join(OUT_DIR, fname)
        try:
            c = commons_search(q, must, min_w=min_w)
            if c:
                size = download_file(c["url"], dest)
                print(f"[CMN OK]  {fname} ({size//1024} KB, {c['w']}x{c['h']}) <- {c['title']}")
            else:
                print(f"[CMN MISS] {fname} (query: {q})")
        except Exception as e:
            print(f"[CMN ERR]  {fname}: {e}")
        time.sleep(0.35)


if __name__ == "__main__":
    main()
