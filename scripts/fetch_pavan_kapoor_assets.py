import json
import os
import time
import urllib.parse
import urllib.request
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE_DIR = os.path.join(ROOT, "public", "assets", "images", "pavan_kapoor")

HEADERS = {
    "User-Agent": "PavanKapoorDocumentaryBot/1.0 (https://commons.wikimedia.org; media@careerscloud.in)",
    "Accept": "application/json,image/*,*/*;q=0.8",
}

# Scene-wise organized assets (no repeated photos across scenes)
EXACT_ASSETS = {
    "scene02/pavan_kapoor_portrait.jpg": [
        "File:Pavan Kapoor IFS.jpg",
        "File:Pavan Kapoor.jpg",
        "File:Pavan Kapoor, Ambassador of India to Russia.jpg",
    ],
    "flags/india.png": ["File:Flag of India.svg"],
    "flags/mozambique.png": ["File:Flag of Mozambique.svg"],
    "flags/eswatini.png": ["File:Flag of Eswatini.svg"],
    "flags/israel.png": ["File:Flag of Israel.svg"],
    "flags/uae.png": ["File:Flag of the United Arab Emirates.svg"],
    "flags/russia.png": ["File:Flag of Russia.svg"],
}

SEARCH_ASSETS = {
    # Scene 01: Intro (New Delhi aerial, MEA building, Indian flag waving)
    "scene01/new_delhi_aerial.jpg": [
        "Raisina Hill New Delhi aerial",
        "Rajpath Kartavya Path New Delhi",
        "India Gate New Delhi aerial",
    ],
    "scene01/mea_building_intro.jpg": [
        "Jawaharlal Nehru Bhawan New Delhi",
        "Ministry of External Affairs India building",
        "South Block Secretariat New Delhi",
    ],
    "scene01/india_flag_waving.jpg": [
        "Flag of India waving",
        "Indian national flag Connaught Place",
        "Tiranga flag India sky",
    ],
    # Scene 02: Appointment Overview (Pavan Kapoor + South Block)
    "scene02/pavan_kapoor_portrait.jpg": [
        "Pavan Kapoor",
        "Pavan Kapoor ambassador",
    ],
    "scene02/south_block_delhi.jpg": [
        "South Block New Delhi",
        "Secretariat Building New Delhi",
        "Rashtrapati Bhavan Raisina Hill",
    ],
    # Scene 03: About Pavan Kapoor & Interim Assignment
    "scene03/diplomatic_conference.jpg": [
        "Ministry of External Affairs India meeting",
        "India bilateral meeting diplomats",
        "international diplomatic conference table",
    ],
    "scene03/jawaharlal_nehru_bhawan.jpg": [
        "Jawaharlal Nehru Bhawan",
        "Vigyan Bhawan New Delhi",
        "Hyderabad House New Delhi",
    ],
    "scene03/un_conference_hall.jpg": [
        "United Nations General Assembly hall",
        "United Nations Security Council chamber",
        "international summit conference hall",
    ],
    # Scene 04: Africa & Israel
    "scene04/mozambique_maputo.jpg": [
        "Maputo Mozambique skyline",
        "Maputo City Hall Mozambique",
        "Maputo Bay Mozambique",
    ],
    "scene04/eswatini_mbabane.jpg": [
        "Mbabane Eswatini",
        "Mbabane Swaziland skyline",
        "Lobamba Parliament Eswatini",
    ],
    "scene04/israel_jerusalem.jpg": [
        "Ministry of Foreign Affairs Israel Jerusalem",
        "Knesset Jerusalem Israel",
        "Jerusalem skyline diplomatic",
    ],
    # Scene 05: UAE & Russia
    "scene05/uae_abu_dhabi.jpg": [
        "Abu Dhabi skyline Corniche",
        "Emirates Palace Abu Dhabi",
        "Qasr Al Watan Abu Dhabi",
    ],
    "scene05/russia_moscow_kremlin.jpg": [
        "Moscow Kremlin skyline",
        "Ministry of Foreign Affairs of Russia Moscow",
        "Moscow City skyline river",
    ],
    # Scene 06: Cinematic Ending
    "scene06/pavan_kapoor_diplomat.jpg": [
        "Pavan Kapoor Russia",
        "Pavan Kapoor UAE",
        "Pavan Kapoor",
    ],
    "scene06/raisina_hill_sunset.jpg": [
        "Secretariat Building New Delhi sunset",
        "India Gate New Delhi evening",
        "New Delhi government buildings",
    ],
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
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=20) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    pages = data.get("query", {}).get("pages", {})
    results = []
    for pid, page in pages.items():
        if int(pid) < 0:
            continue
        info = page.get("imageinfo", [{}])[0]
        dl_url = info.get("thumburl") or info.get("url")
        if not dl_url:
            continue
        results.append({
            "title": page.get("title", ""),
            "url": dl_url,
            "width": info.get("thumbwidth") or info.get("width", 0),
            "height": info.get("thumbheight") or info.get("height", 0),
            "mime": info.get("mime", ""),
        })
    return results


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
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=20) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    pages = data.get("query", {}).get("pages", {})
    results = []
    for _, page in pages.items():
        info = page.get("imageinfo", [{}])[0]
        mime = info.get("mime", "")
        if mime not in ("image/jpeg", "image/png", "image/webp"):
            continue
        w = info.get("thumbwidth") or info.get("width", 0)
        h = info.get("thumbheight") or info.get("height", 0)
        if w < 500 or h < 350:
            continue
        dl_url = info.get("thumburl") or info.get("url")
        if dl_url:
            results.append({
                "title": page.get("title", ""),
                "url": dl_url,
                "width": w,
                "height": h,
                "mime": mime,
            })
    return results


def download_and_save(url: str, out_path: str, is_flag: bool = False) -> bool:
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    tmp_path = out_path + ".tmp"
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=30) as resp:
        data = resp.read()
    with open(tmp_path, "wb") as f:
        f.write(data)
    with Image.open(tmp_path) as im:
        if is_flag:
            im = im.convert("RGBA")
            im.save(out_path, "PNG")
        else:
            if im.mode in ("RGBA", "P"):
                im = im.convert("RGB")
            im.save(out_path, "JPEG", quality=92)
    os.remove(tmp_path)
    return True


def main():
    used_titles = set()
    saved = {}

    # 1. Exact assets (Pavan Kapoor official portrait + Country Flags)
    for rel_path, titles in EXACT_ASSETS.items():
        out_path = os.path.join(BASE_DIR, rel_path)
        is_flag = rel_path.startswith("flags/")
        thumb_w = 600 if is_flag else 1600
        for title in titles:
            try:
                res = fetch_by_title(title, thumb_width=thumb_w)
                if res:
                    item = res[0]
                    download_and_save(item["url"], out_path, is_flag=is_flag)
                    used_titles.add(item["title"])
                    saved[rel_path] = item["title"]
                    print(f"[EXACT OK] {rel_path} <- {item['title']} ({item['width']}x{item['height']})")
                    break
            except Exception as e:
                print(f"[EXACT WARN] {title}: {e}")
            time.sleep(0.25)

    # 2. Search-based assets per scene (avoiding duplicates)
    for rel_path, queries in SEARCH_ASSETS.items():
        if rel_path in saved:
            continue
        out_path = os.path.join(BASE_DIR, rel_path)
        found = False
        for q in queries:
            try:
                candidates = search_commons(q, limit=10)
                for cand in candidates:
                    t = cand["title"]
                    if t in used_titles:
                        continue
                    # Skip non-photo diagrams/maps/scans
                    low = t.lower()
                    if any(bad in low for bad in ("map", "logo", "coat_of_arms", "seal", "locator", "stamp", "flag_of")):
                        if "flag" not in rel_path:
                            continue
                    try:
                        download_and_save(cand["url"], out_path, is_flag=False)
                        used_titles.add(t)
                        saved[rel_path] = t
                        print(f"[SEARCH OK] {rel_path} <- {t} ({cand['width']}x{cand['height']}) [q={q}]")
                        found = True
                        break
                    except Exception as e:
                        print(f"[DL WARN] {t}: {e}")
                if found:
                    break
            except Exception as e:
                print(f"[SEARCH WARN] {q}: {e}")
            time.sleep(0.25)
        if not found:
            print(f"[MISSING] {rel_path}")

    manifest_path = os.path.join(BASE_DIR, "manifest.json")
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(saved, f, indent=2)
    print(f"\nSaved {len(saved)} assets. Manifest: {manifest_path}")


if __name__ == "__main__":
    main()
