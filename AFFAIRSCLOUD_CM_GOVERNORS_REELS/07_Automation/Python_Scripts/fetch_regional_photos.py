"""
Fetch authentic high-resolution Wikimedia Commons photographs for India's
geographical regions, Parliament/government landmarks, and cultural skylines.
Saves to public/assets/images/cm_governors/ and AFFAIRSCLOUD_CM_GOVERNORS_REELS/05_Visual_Assets/Stock_Footage/.
"""
import json
import os
import shutil
import time
import urllib.parse
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
PUB_IMG = os.path.join(ROOT, "public", "assets", "images", "cm_governors")
PROJ_IMG = os.path.join(ROOT, "AFFAIRSCLOUD_CM_GOVERNORS_REELS", "05_Visual_Assets", "Stock_Footage")
os.makedirs(PUB_IMG, exist_ok=True)
os.makedirs(PROJ_IMG, exist_ok=True)

TARGETS = {
    "india_parliament.jpg": [
        "File:Rashtrapati Bhavan New Delhi 2016.jpg",
        "File:Parliament House New Delhi India.jpg",
        "File:India Gate in New Delhi 03-2016.jpg",
    ],
    "north_india.jpg": [
        "File:Taj Mahal in India - Kristof.jpg",
        "File:Shimla Ridge.jpg",
        "File:Golden Temple Amritsar.jpg",
    ],
    "central_india.jpg": [
        "File:Sanchi Stupa 2019.jpg",
        "File:Upper Lake Bhopal.jpg",
        "File:Khajuraho Kandariya Mahadeva Temple.jpg",
    ],
    "west_india.jpg": [
        "File:Gateway of India Mumbai.jpg",
        "File:Hawa Mahal Jaipur.jpg",
        "File:Marine Drive Mumbai skyline.jpg",
    ],
    "south_india.jpg": [
        "File:Vidhana Soudha Bangalore.jpg",
        "File:Charminar Hyderabad.jpg",
        "File:Meenakshi Amman Temple Madurai.jpg",
    ],
    "east_india.jpg": [
        "File:Victoria Memorial Kolkata.jpg",
        "File:Konark Sun Temple.jpg",
        "File:Howrah Bridge Kolkata.jpg",
    ],
    "northeast_india.jpg": [
        "File:Umiam Lake Shillong.jpg",
        "File:Kaziranga National Park.jpg",
        "File:Tawang Monastery Arunachal Pradesh.jpg",
    ],
    "union_territories.jpg": [
        "File:India Gate New Delhi.jpg",
        "File:Pangong Tso Ladakh.jpg",
        "File:Cellular Jail Port Blair.jpg",
    ],
}


def wikimedia_image_url(file_title: str) -> str | None:
    params = urllib.parse.urlencode({
        "action": "query",
        "titles": file_title,
        "prop": "imageinfo",
        "iiprop": "url|size|mime",
        "iiurlwidth": "1600",
        "format": "json",
    })
    url = f"https://commons.wikimedia.org/w/api.php?{params}"
    req = urllib.request.Request(url, headers={"User-Agent": "AffairsCloudEduBot/1.0"})
    with urllib.request.urlopen(req, timeout=20) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    pages = data.get("query", {}).get("pages", {})
    for p in pages.values():
        infos = p.get("imageinfo", [])
        if infos:
            info = infos[0]
            if info.get("width", 0) >= 800:
                return info.get("thumburl") or info.get("url")
    return None


def main():
    for out_name, candidates in TARGETS.items():
        dest_pub = os.path.join(PUB_IMG, out_name)
        dest_proj = os.path.join(PROJ_IMG, out_name)
        if os.path.exists(dest_pub) and os.path.getsize(dest_pub) > 30000:
            shutil.copy2(dest_pub, dest_proj)
            print(f"[SKIP] {out_name} already exists")
            continue
        downloaded = False
        for title in candidates:
            try:
                img_url = wikimedia_image_url(title)
                if not img_url:
                    continue
                req = urllib.request.Request(img_url, headers={"User-Agent": "AffairsCloudEduBot/1.0"})
                with urllib.request.urlopen(req, timeout=30) as r:
                    raw = r.read()
                if len(raw) < 30000:
                    continue
                with open(dest_pub, "wb") as f:
                    f.write(raw)
                shutil.copy2(dest_pub, dest_proj)
                print(f"[OK] {out_name} <- {title} ({len(raw)//1024} KB)")
                downloaded = True
                break
            except Exception as e:
                print(f"  [WARN] {title}: {e}")
            time.sleep(2.0)
        if not downloaded:
            print(f"[ERR] Could not download {out_name}")


if __name__ == "__main__":
    main()
