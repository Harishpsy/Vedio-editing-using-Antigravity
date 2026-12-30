import json
import os
import time
import urllib.parse
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "public", "assets", "images", "sthdr")
os.makedirs(OUT_DIR, exist_ok=True)

HEADERS = {
    "User-Agent": "CareersCloudEduBot/1.1 (https://careerscloud.in; contact: team@careerscloud.in)"
}

BAD_KEYWORDS = [
    "logo", "icon", "svg", "flag_of", "map", "chart", "diagram", "coat_of_arms",
    "seal", "stamp", "signature", "cartoon", "drawing", "sketch", "painting",
    "watermark", "placeholder", "monochrome", "black_and_white", "grave", "cemetery",
    "plaque", "poster", "screenshot", "pdf", "scan", "engraving", "etching",
    "portrait_of", "jacob", "father_", "pastor", "bishop",
]

# Remove wrong ihd_new_delhi.jpg so it re-downloads
wrong_ihd = os.path.join(OUT_DIR, "ihd_new_delhi.jpg")
if os.path.exists(wrong_ihd):
    os.remove(wrong_ihd)
    print("Removed wrong ihd_new_delhi.jpg")

TARGETS = [
    {
        "filename": "sikkim_lepcha_people.jpg",
        "queries": [
            "Lepcha",
            "Sikkim dance festival",
            "Sikkim traditional dress",
            "Northeast India traditional dance",
        ],
        "require_any": ["lepcha", "sikkim", "bhutia", "dance", "folk", "tribal", "traditional", "dress"],
        "min_w": 700,
    },
    {
        "filename": "sikkim_bhutia_festival.jpg",
        "queries": [
            "Cham dance Sikkim",
            "Rumtek monastery",
            "Tashiding monastery Sikkim",
            "Losar Sikkim",
        ],
        "require_any": ["cham", "rumtek", "tashiding", "monastery", "festival", "sikkim", "bhutia", "mask"],
        "min_w": 700,
    },
    {
        "filename": "sikkim_village.jpg",
        "queries": [
            "Lachung Sikkim",
            "Yuksom Sikkim",
            "Lachen Sikkim",
            "Zuluk Sikkim",
        ],
        "require_any": ["lachung", "yuksom", "lachen", "zuluk", "village", "sikkim", "valley", "mountain"],
        "min_w": 800,
    },
    {
        "filename": "shastri_bhawan_real.jpg",
        "queries": [
            "Shastri Bhawan Delhi",
            "Shastri Bhavan",
            "North Block New Delhi",
            "Krishi Bhawan New Delhi",
        ],
        "require_any": ["shastri", "bhawan", "bhavan", "secretariat", "block", "delhi"],
        "min_w": 800,
    },
    {
        "filename": "health_northeast_india.jpg",
        "queries": [
            "hospital India doctor",
            "rural health centre India",
            "medical camp India",
            "nurse patient India",
            "Primary Health Centre India",
        ],
        "require_any": ["health", "hospital", "doctor", "nurse", "medical", "clinic", "patient", "phc", "checkup", "vaccination"],
        "min_w": 700,
    },
    {
        "filename": "education_tribal_children.jpg",
        "queries": [
            "school children India classroom",
            "students Sikkim school",
            "Indian school students studying",
            "village school India children",
        ],
        "require_any": ["school", "student", "children", "classroom", "study", "learn", "education", "teacher"],
        "min_w": 700,
    },
    {
        "filename": "livelihood_sikkim_farming.jpg",
        "queries": [
            "Temi tea garden Sikkim",
            "tea garden Sikkim",
            "terrace farm Sikkim",
            "terrace farming Himalaya India",
        ],
        "require_any": ["tea", "farm", "terrace", "agriculture", "garden", "field", "sikkim", "crop"],
        "min_w": 800,
    },
    {
        "filename": "ihd_new_delhi.jpg",
        "queries": [
            "India Habitat Centre",
            "Vigyan Bhawan New Delhi",
            "NITI Aayog New Delhi",
            "India International Centre Delhi",
        ],
        "require_any": ["habitat", "vigyan", "niti", "centre", "center", "bhawan", "building", "delhi"],
        "min_w": 800,
    },
    {
        "filename": "sikkim_twilight_outro.jpg",
        "queries": [
            "Gurudongmar Lake",
            "Tsomgo Lake Sikkim",
            "Yumthang Valley",
            "Changu Lake Sikkim",
        ],
        "require_any": ["lake", "valley", "gurudongmar", "tsomgo", "yumthang", "changu", "sikkim"],
        "min_w": 900,
    },
]


def api_search(query: str, limit: int = 20):
    params = {
        "action": "query",
        "format": "json",
        "generator": "search",
        "gsrsearch": f"{query} filetype:bitmap",
        "gsrnamespace": "6",
        "gsrlimit": str(limit),
        "prop": "imageinfo",
        "iiprop": "url|size|mime",
        "iiurlwidth": "1400",
    }
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=30) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    pages = data.get("query", {}).get("pages", {})
    return list(pages.values())


def pick_best(pages, min_w: int, require_any: list[str], used: set):
    cands = []
    for p in pages:
        title = p.get("title") or ""
        if title in used:
            continue
        tl = title.lower()
        if any(b in tl for b in BAD_KEYWORDS):
            continue
        if require_any and not any(r in tl for r in require_any):
            continue
        infos = p.get("imageinfo") or []
        if not infos:
            continue
        info = infos[0]
        mime = (info.get("mime") or "").lower()
        if mime not in ("image/jpeg", "image/png", "image/webp"):
            continue
        w = info.get("width", 0)
        h = info.get("height", 0)
        if w < min_w or h < 450:
            continue
        ratio = w / max(1, h)
        if ratio > 2.2 or ratio < 0.55:
            continue
        dl_url = info.get("thumburl") if w > 1800 else info.get("url")
        if not dl_url:
            continue
        score = min(w, 1600) * min(h, 1600)
        if 0.7 <= ratio <= 1.6:
            score *= 1.3
        cands.append({"url": dl_url, "title": title, "w": w, "h": h, "score": score})
    cands.sort(key=lambda c: c["score"], reverse=True)
    return cands[0] if cands else None


def main():
    used = set()
    for t in TARGETS:
        dest = os.path.join(OUT_DIR, t["filename"])
        if os.path.exists(dest) and os.path.getsize(dest) > 20000:
            print(f"[SKIP] {t['filename']}")
            continue
        found = None
        for q in t["queries"]:
            for attempt in range(2):
                try:
                    pages = api_search(q)
                    found = pick_best(pages, t["min_w"], t["require_any"], used)
                    if found:
                        break
                    break
                except Exception as e:
                    print(f"  err ({q}, try {attempt+1}): {e}", flush=True)
                    time.sleep(2.5)
            if found:
                break
            time.sleep(1.0)
        if not found:
            print(f"[MISS] {t['filename']}", flush=True)
            continue
        try:
            req = urllib.request.Request(found["url"], headers=HEADERS)
            with urllib.request.urlopen(req, timeout=35) as resp:
                data = resp.read()
            with open(dest, "wb") as f:
                f.write(data)
            used.add(found["title"])
            print(f"[OK]   {t['filename']} ({len(data)//1024} KB, {found['w']}x{found['h']}) <- {found['title']}", flush=True)
        except Exception as e:
            print(f"[ERR]  {t['filename']}: {e}", flush=True)
        time.sleep(1.2)


if __name__ == "__main__":
    main()
