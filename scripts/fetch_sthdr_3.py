import json
import os
import time
import urllib.parse
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "public", "assets", "images", "sthdr")

HEADERS = {
    "User-Agent": "CareersCloudEduDocBot/1.2 (https://careerscloud.in; contact: team@careerscloud.in)"
}

BAD = [
    "logo", "icon", "svg", "map", "chart", "diagram", "coat_of_arms", "seal", "stamp",
    "signature", "cartoon", "drawing", "sketch", "painting", "watermark", "monochrome",
    "black_and_white", "symposium", "addressing", "conference", "shri", "minister", "ceo",
    "jacob", "portrait", "meeting", "speech", "inaugurat", "workshop",
]

TARGETS = [
    {
        "filename": "education_tribal_children.jpg",
        "queries": [
            "India school students classroom",
            "rural school children India",
            "school girls India uniform",
            "primary school India",
            "Government school India",
        ],
        "require": ["school", "student", "children", "classroom", "primary", "education"],
    },
    {
        "filename": "ihd_new_delhi.jpg",
        "queries": [
            "India Habitat Centre exterior",
            "India Habitat Centre building",
            "Vigyan Bhavan exterior",
            "India International Centre building",
            "Parliament Library New Delhi",
        ],
        "require": ["habitat", "vigyan", "international", "library", "centre", "center", "building", "bhavan", "bhawan"],
    },
    {
        "filename": "sikkim_lepcha_people.jpg",
        "queries": [
            "Lepcha traditional",
            "Sikkim folk dance",
            "Gangtok festival dance",
            "Sikkim dancers",
            "Northeast India festival dance",
            "Bhutia Sikkim",
        ],
        "require": ["lepcha", "bhutia", "dance", "dancer", "festival", "traditional", "folk", "sikkim", "attire", "costume", "mask"],
    },
]


def search(q):
    params = {
        "action": "query",
        "format": "json",
        "generator": "search",
        "gsrsearch": f"{q} filetype:bitmap",
        "gsrnamespace": "6",
        "gsrlimit": "20",
        "prop": "imageinfo",
        "iiprop": "url|size|mime",
        "iiurlwidth": "1400",
    }
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=30) as resp:
        return list(json.loads(resp.read().decode("utf-8")).get("query", {}).get("pages", {}).values())


def pick(pages, req_words):
    cands = []
    for p in pages:
        title = p.get("title") or ""
        tl = title.lower()
        if any(b in tl for b in BAD):
            continue
        if not any(r in tl for r in req_words):
            continue
        infos = p.get("imageinfo") or []
        if not infos:
            continue
        info = infos[0]
        if (info.get("mime") or "") not in ("image/jpeg", "image/png", "image/webp"):
            continue
        w, h = info.get("width", 0), info.get("height", 0)
        if w < 700 or h < 450:
            continue
        ratio = w / max(1, h)
        if ratio > 2.2 or ratio < 0.6:
            continue
        url = info.get("thumburl") if w > 1800 else info.get("url")
        if not url:
            continue
        score = min(w, 1600) * min(h, 1600) * (1.25 if 1.0 <= ratio <= 1.7 else 1.0)
        cands.append({"url": url, "title": title, "w": w, "h": h, "score": score})
    cands.sort(key=lambda c: c["score"], reverse=True)
    return cands[:3]


def main():
    for t in TARGETS:
        dest = os.path.join(OUT_DIR, t["filename"])
        picked = None
        for q in t["queries"]:
            try:
                pages = search(q)
                top = pick(pages, t["require"])
                if top:
                    print(f"Candidates for {t['filename']} ({q}): {[c['title'] for c in top]}", flush=True)
                    picked = top[0]
                    break
            except Exception as e:
                print(f"  err ({q}): {e}", flush=True)
            time.sleep(1.0)
        if not picked:
            print(f"[MISS] {t['filename']}", flush=True)
            continue
        req = urllib.request.Request(picked["url"], headers=HEADERS)
        with urllib.request.urlopen(req, timeout=35) as resp:
            data = resp.read()
        with open(dest, "wb") as f:
            f.write(data)
        print(f"[OK] {t['filename']} ({len(data)//1024} KB, {picked['w']}x{picked['h']}) <- {picked['title']}", flush=True)
        time.sleep(1.2)


if __name__ == "__main__":
    main()
