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

BAD_KEYWORDS = [
    "logo", "icon", "svg", "flag_of", "map", "chart", "diagram", "coat_of_arms",
    "seal", "stamp", "signature", "cartoon", "drawing", "sketch", "painting",
    "watermark", "placeholder", "monochrome", "black_and_white"
]

TARGETS = [
    {
        "filename": "tribal_village_landscape.jpg",
        "queries": [
            "tribal village India landscape",
            "Odisha tribal village landscape hills",
            "Chhattisgarh village forest landscape",
            "Jharkhand rural village hills",
        ],
        "min_w": 900,
    },
    {
        "filename": "tribal_community_gathering.jpg",
        "queries": [
            "Adivasi community meeting India",
            "tribal people gathering India",
            "Gond tribal community India",
            "Santhal tribal dance gathering India",
        ],
        "min_w": 900,
    },
    {
        "filename": "indian_flag.jpg",
        "queries": [
            "Flag of India waving sky",
            "Indian national flag Red Fort",
            "Tricolour flag India flying",
        ],
        "min_w": 900,
    },
    {
        "filename": "gram_sabha_meeting.jpg",
        "queries": [
            "Gram Sabha meeting India",
            "Panchayat meeting village India",
            "rural women meeting village India",
            "village council meeting India",
        ],
        "min_w": 800,
    },
    {
        "filename": "tribal_women_leaders.jpg",
        "queries": [
            "tribal women India Odisha",
            "Adivasi women India",
            "rural women self help group India",
        ],
        "min_w": 800,
    },
    {
        "filename": "forest_resources.jpg",
        "queries": [
            "forest India Jharkhand Chhattisgarh",
            "tropical forest India Western Ghats",
            "Sal forest India",
            "dense forest canopy India",
        ],
        "min_w": 900,
    },
    {
        "filename": "water_river_resources.jpg",
        "queries": [
            "river forest India Madhya Pradesh",
            "Narmada river landscape",
            "Mahanadi river India landscape",
        ],
        "min_w": 900,
    },
    {
        "filename": "rural_market.jpg",
        "queries": [
            "tribal haat market India",
            "weekly market Odisha tribal",
            "rural market vegetables India",
        ],
        "min_w": 800,
    },
    {
        "filename": "constitution_india.jpg",
        "queries": [
            "Constitution of India book",
            "Constitution of India preamble",
            "Parliament House New Delhi interior",
        ],
        "min_w": 800,
    },
    {
        "filename": "mopr_building.jpg",
        "queries": [
            "Krishi Bhawan New Delhi",
            "Krishi Bhavan Delhi",
            "Sansad Bhavan New Delhi",
        ],
        "min_w": 900,
    },
    {
        "filename": "rajiv_ranjan_singh.jpg",
        "queries": [
            "Rajiv Ranjan Singh Lalan Singh",
            "Rajiv Ranjan Singh minister",
            "Lalan Singh MP",
        ],
        "min_w": 300,
    },
    {
        "filename": "sp_singh_baghel.jpg",
        "queries": [
            "S. P. Singh Baghel",
            "Satya Pal Singh Baghel",
            "S P Singh Baghel minister",
        ],
        "min_w": 300,
    },
    {
        "filename": "ashoka_lion_capital.jpg",
        "queries": [
            "Lion Capital of Ashoka Sarnath",
            "Ashoka Pillar Lion Capital",
        ],
        "min_w": 700,
    },
    {
        "filename": "tribal_architecture.jpg",
        "queries": [
            "traditional tribal house India",
            "Odisha mud house painted tribal",
            "Bastar village house Chhattisgarh",
            "rural hut village India",
        ],
        "min_w": 800,
    },
]


def api_search(query: str, limit: int = 12):
    params = {
        "action": "query",
        "format": "json",
        "generator": "search",
        "gsrsearch": f"{query} filetype:bitmap",
        "gsrnamespace": "6",
        "gsrlimit": str(limit),
        "prop": "imageinfo",
        "iiprop": "url|size|mime|extmetadata",
        "iiurlwidth": "1400",
    }
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=20) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    pages = data.get("query", {}).get("pages", {})
    return list(pages.values())


def is_good_candidate(page, min_w: int, filename: str):
    title = (page.get("title") or "").lower()
    if any(b in title for b in BAD_KEYWORDS) and "flag" not in filename and "constitution" not in filename:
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
    if w < min_w or h < 280:
        return False, None
    # Prefer thumburl around 1400px if original is huge
    dl_url = info.get("thumburl") if w > 1800 else info.get("url")
    if not dl_url:
        dl_url = info.get("url")
    if not dl_url:
        return False, None
    # Reject super wide or super tall extreme banners
    ratio = w / max(1, h)
    if ratio > 2.6 or ratio < 0.45:
        return False, None
    return True, {"url": dl_url, "title": page.get("title"), "w": w, "h": h, "mime": mime}


def download_file(url: str, dest: str):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=25) as resp:
        data = resp.read()
    with open(dest, "wb") as f:
        f.write(data)
    return len(data)


def main():
    report = {}
    for target in TARGETS:
        dest = os.path.join(OUT_DIR, target["filename"])
        if os.path.exists(dest) and os.path.getsize(dest) > 15000:
            print(f"[SKIP] {target['filename']} already exists")
            continue
        found = None
        for q in target["queries"]:
            try:
                pages = api_search(q)
                candidates = []
                for p in pages:
                    ok, info = is_good_candidate(p, target["min_w"], target["filename"])
                    if ok:
                        candidates.append(info)
                if candidates:
                    # Sort preferring larger resolution up to reasonable size
                    candidates.sort(key=lambda c: min(c["w"], 1800) * min(c["h"], 1800), reverse=True)
                    found = candidates[0]
                    break
            except Exception as e:
                print(f"  search err ({q}): {e}")
            time.sleep(0.3)
        if not found:
            print(f"[MISS] {target['filename']}")
            report[target["filename"]] = {"status": "missing"}
            continue
        try:
            size = download_file(found["url"], dest)
            print(f"[OK]   {target['filename']} ({size//1024} KB, {found['w']}x{found['h']}) <- {found['title']}")
            report[target["filename"]] = {
                "status": "ok",
                "title": found["title"],
                "w": found["w"],
                "h": found["h"],
                "bytes": size,
            }
        except Exception as e:
            print(f"[ERR]  {target['filename']}: {e}")
            report[target["filename"]] = {"status": "error", "error": str(e)}
        time.sleep(0.4)

    with open(os.path.join(OUT_DIR, "fetch_report.json"), "w", encoding="utf-8") as f:
        json.dump(report, f, indent=2)
    print("\nDone. Report saved to public/assets/images/pesa/fetch_report.json")


if __name__ == "__main__":
    main()
