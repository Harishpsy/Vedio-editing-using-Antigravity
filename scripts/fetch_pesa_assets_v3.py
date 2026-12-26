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


def dl(url, dest):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=25) as r:
        data = r.read()
    with open(dest, "wb") as f:
        f.write(data)
    return len(data)


def wiki_img(title, sz=1400):
    params = {
        "action": "query",
        "format": "json",
        "titles": title,
        "prop": "pageimages",
        "piprop": "thumbnail|original",
        "pithumbsize": str(sz),
    }
    url = "https://en.wikipedia.org/w/api.php?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=20) as r:
        data = json.loads(r.read().decode("utf-8"))
    for p in data.get("query", {}).get("pages", {}).values():
        if "thumbnail" in p:
            return p["thumbnail"]["source"], p.get("title")
        if "original" in p:
            return p["original"]["source"], p.get("title")
    return None, None


def commons_any(q, min_w=800, reject=None):
    reject = reject or ["svg", "logo", "icon", "map", "chart", "stamp", "emblem", "coat", "flag_of"]
    params = {
        "action": "query",
        "format": "json",
        "generator": "search",
        "gsrsearch": f"{q} filetype:bitmap",
        "gsrnamespace": "6",
        "gsrlimit": "15",
        "prop": "imageinfo",
        "iiprop": "url|size|mime",
        "iiurlwidth": "1400",
    }
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=20) as r:
        data = json.loads(r.read().decode("utf-8"))
    cands = []
    for p in data.get("query", {}).get("pages", {}).values():
        t = (p.get("title") or "").lower()
        if any(x in t for x in reject):
            continue
        infos = p.get("imageinfo") or []
        if not infos:
            continue
        i = infos[0]
        if i.get("mime") != "image/jpeg":
            continue
        w, h = i.get("width", 0), i.get("height", 0)
        if w < min_w or h < 500:
            continue
        if w / max(1, h) > 2.2 or w / max(1, h) < 0.55:
            continue
        u = i.get("thumburl") if w > 1800 else i.get("url")
        cands.append((min(w, 1600) * min(h, 1600), u, p.get("title"), w, h))
    cands.sort(reverse=True)
    return cands[0] if cands else None


def main():
    wiki_map = [
        ("parliament_delhi.jpg", ["Sansad Bhavan", "Parliament House, New Delhi"]),
        ("mopr_building.jpg", ["Vigyan Bhawan", "New Parliament House, New Delhi"]),
        ("tribal_community_gathering.jpg", ["Santal people", "Gondi people", "Adivasi"]),
        ("gram_sabha_meeting.jpg", ["Panchayati raj in India", "Gram panchayat"]),
        ("tribal_village_landscape.jpg", ["Bastar", "Koraput", "Araku Valley"]),
        ("rural_market.jpg", ["Haat bazaar", "Weekly market"]),
    ]
    for fname, titles in wiki_map:
        dest = os.path.join(OUT_DIR, fname)
        ok = False
        for t in titles:
            try:
                u, pt = wiki_img(t, 1400)
                if u and u.lower().endswith((".jpg", ".jpeg", ".png")) or (u and ".jpg" in u.lower()):
                    sz = dl(u, dest)
                    print(f"[WIKI] {fname} ({sz//1024} KB) <- {pt} | {u.split('/')[-1][:50]}")
                    ok = True
                    break
            except Exception as e:
                print(f"  err {t}: {e}")
            time.sleep(0.2)
        if not ok:
            c = commons_any(titles[0].replace(",", ""))
            if c:
                sz = dl(c[1], dest)
                print(f"[CMN]  {fname} ({sz//1024} KB, {c[3]}x{c[4]}) <- {c[2]}")
            else:
                print(f"[MISS] {fname}")


if __name__ == "__main__":
    main()
