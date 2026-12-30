import json
import os
import time
import urllib.parse
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "public", "assets", "images", "sthdr")
os.makedirs(OUT_DIR, exist_ok=True)

HEADERS = {
    "User-Agent": "CareersCloudCurrentAffairsBot/1.0 (educational documentary; contact: media@careerscloud.in)"
}

BAD_KEYWORDS = [
    "logo", "icon", "svg", "flag_of", "map", "chart", "diagram", "coat_of_arms",
    "seal", "stamp", "signature", "cartoon", "drawing", "sketch", "painting",
    "watermark", "placeholder", "monochrome", "black_and_white", "grave", "cemetery",
    "plaque", "poster", "screenshot", "pdf", "scan", "engraving", "etching",
]

TARGETS = [
    {
        "filename": "sikkim_himalaya_hero.jpg",
        "queries": [
            "Kanchenjunga Sikkim sunrise",
            "Kangchenjunga view Gangtok Sikkim",
            "Sikkim Himalaya landscape peaks",
        ],
        "min_w": 1000,
    },
    {
        "filename": "gangtok_aerial.jpg",
        "queries": [
            "Gangtok city Sikkim view",
            "Gangtok Sikkim town hills",
            "Gangtok aerial view",
        ],
        "min_w": 1000,
    },
    {
        "filename": "sikkim_lepcha_culture.jpg",
        "queries": [
            "Lepcha people Sikkim traditional",
            "Lepcha dance Sikkim",
            "Lepcha traditional dress Sikkim",
            "Sikkim cultural dance festival",
        ],
        "min_w": 800,
    },
    {
        "filename": "sikkim_bhutia_festival.jpg",
        "queries": [
            "Bhutia dance Sikkim",
            "Losoong festival Sikkim",
            "Cham dance Sikkim monastery",
            "Rumtek monastery festival Sikkim",
        ],
        "min_w": 800,
    },
    {
        "filename": "sikkim_village.jpg",
        "queries": [
            "Lachung village Sikkim",
            "Lachen village Sikkim",
            "Yuksom village Sikkim",
            "Ravangla Sikkim landscape village",
        ],
        "min_w": 900,
    },
    {
        "filename": "shastri_bhawan_delhi.jpg",
        "queries": [
            "Shastri Bhawan New Delhi",
            "Shastri Bhavan Delhi",
            "Central Secretariat New Delhi building",
        ],
        "min_w": 800,
    },
    {
        "filename": "health_northeast_india.jpg",
        "queries": [
            "Primary Health Centre India doctor",
            "rural healthcare India nurse patient",
            "health worker village India",
            "hospital clinic Sikkim Northeast India",
        ],
        "min_w": 800,
    },
    {
        "filename": "education_tribal_children.jpg",
        "queries": [
            "school children Northeast India classroom",
            "tribal school children India classroom",
            "Sikkim school students",
            "rural school children India studying",
        ],
        "min_w": 800,
    },
    {
        "filename": "livelihood_sikkim_farming.jpg",
        "queries": [
            "Temi tea garden Sikkim",
            "terrace farming Sikkim",
            "farmers Northeast India tea garden",
            "Sikkim agriculture fields",
        ],
        "min_w": 900,
    },
    {
        "filename": "northeast_community.jpg",
        "queries": [
            "Northeast India tribal village",
            "Mizoram hills town landscape",
            "Manipur village hills landscape",
            "Assam tea garden workers",
        ],
        "min_w": 900,
    },
    {
        "filename": "ihd_new_delhi.jpg",
        "queries": [
            "India Habitat Centre New Delhi",
            "Institute New Delhi modern building",
            "Lodhi Estate New Delhi institutional building",
            "New Delhi institutional campus architecture",
        ],
        "min_w": 900,
    },
    {
        "filename": "sikkim_twilight_outro.jpg",
        "queries": [
            "Gurudongmar Lake Sikkim landscape",
            "Yumthang Valley Sikkim",
            "Tsomgo Lake Sikkim",
            "Pelling Kanchenjunga view Sikkim",
        ],
        "min_w": 1000,
    },
]


def api_search(query: str, limit: int = 16):
    params = {
        "action": "query",
        "format": "json",
        "generator": "search",
        "gsrsearch": f"{query} filetype:bitmap",
        "gsrnamespace": "6",
        "gsrlimit": str(limit),
        "prop": "imageinfo",
        "iiprop": "url|size|mime|extmetadata",
        "iiurlwidth": "1440",
    }
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=25) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    pages = data.get("query", {}).get("pages", {})
    return list(pages.values())


def is_good_candidate(page, min_w: int, used_titles: set):
    title = page.get("title") or ""
    if title in used_titles:
        return False, None
    tlow = title.lower()
    if any(b in tlow for b in BAD_KEYWORDS):
        return False, None
    infos = page.get("imageinfo") or []
    if not infos:
        return False, None
    info = infos[0]
    mime = (info.get("mime") or "").lower()
    if mime not in ("image/jpeg", "image/png", "image/webp"):
        return False, None
    w = info.get("width", 0)
    h = info.get("height", 0)
    if w < min_w or h < 450:
        return False, None
    ratio = w / max(1, h)
    if ratio > 2.3 or ratio < 0.48:
        return False, None
    # Prefer thumburl when huge so remotion loads fast & crisp
    dl_url = info.get("thumburl") if w > 1800 else info.get("url")
    if not dl_url:
        dl_url = info.get("url")
    if not dl_url:
        return False, None
    # Prefer slightly portrait/4:3/3:2 over ultra-wide panoramas
    score = min(w, 1600) * min(h, 1600)
    if 0.65 <= ratio <= 1.55:
        score *= 1.35
    return True, {"url": dl_url, "title": title, "w": w, "h": h, "mime": mime, "score": score}


def download_file(url: str, dest: str):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=30) as resp:
        data = resp.read()
    with open(dest, "wb") as f:
        f.write(data)
    return len(data)


def main():
    report = {}
    used_titles = set()
    for target in TARGETS:
        dest = os.path.join(OUT_DIR, target["filename"])
        if os.path.exists(dest) and os.path.getsize(dest) > 20000:
            print(f"[SKIP] {target['filename']} already exists")
            continue
        found = None
        for q in target["queries"]:
            try:
                pages = api_search(q)
                candidates = []
                for p in pages:
                    ok, info = is_good_candidate(p, target["min_w"], used_titles)
                    if ok:
                        candidates.append(info)
                if candidates:
                    candidates.sort(key=lambda c: c["score"], reverse=True)
                    found = candidates[0]
                    break
            except Exception as e:
                print(f"  search err ({q}): {e}")
            time.sleep(0.35)
        if not found:
            print(f"[MISS] {target['filename']}")
            report[target["filename"]] = {"status": "missing"}
            continue
        try:
            size = download_file(found["url"], dest)
            used_titles.add(found["title"])
            print(f"[OK]   {target['filename']} ({size//1024} KB, {found['w']}x{found['h']}) <- {found['title']}", flush=True)
            report[target["filename"]] = {
                "status": "ok",
                "title": found["title"],
                "w": found["w"],
                "h": found["h"],
                "bytes": size,
            }
        except Exception as e:
            print(f"[ERR]  {target['filename']}: {e}", flush=True)
            report[target["filename"]] = {"status": "error", "error": str(e)}
        time.sleep(0.4)

    with open(os.path.join(OUT_DIR, "fetch_report.json"), "w", encoding="utf-8") as f:
        json.dump(report, f, indent=2)
    print("\nDone. Report saved to public/assets/images/sthdr/fetch_report.json")


if __name__ == "__main__":
    main()
