"""
Downloads verified, authentic Wikimedia Commons / Wikipedia official photographs
for the DRDO Pinaka Long Range Guided Rocket (LRGR-120) documentary.
Saves high-resolution images directly into public/assets/images/pinaka/.
"""
import json
import os
import time
import urllib.parse
import urllib.request
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "public", "assets", "images", "pinaka")
os.makedirs(OUT_DIR, exist_ok=True)

HEADERS = {
    "User-Agent": "CareersCloudCurrentAffairsBot/1.0 (educational documentary; contact: media@careerscloud.in)",
    "Accept": "application/json,image/*,*/*;q=0.8",
}

# Exact verified Commons / Wikipedia file titles (official MoD/PIB/DRDO releases & authentic location photography)
EXACT_TARGETS = {
    "pinaka_lrgr_dec2025.jpg": (
        "commons",
        "File:DRDO successfully conducts maiden flight test of Pinaka Long Range Guided Rocket on December 29, 2025.jpg",
    ),
    "pinaka_lrgr_july2026.jpg": (
        "commons",
        "File:DRDO successfully conducts flight test of Pinaka Long Range Guided Rocket on July 8, 2026.jpg",
    ),
    "pinaka_guided_2019.jpg": (
        "commons",
        "File:DRDO successfully test fired the Guided PINAKA on March 11, 2019.jpg",
    ),
    "pinaka_enhanced_2020.jpg": (
        "commons",
        "File:DRDO's enhanced PINAKA rocket tested on November 4, 2020 (2).jpg",
    ),
    "pinaka_salvo_2019.jpg": (
        "commons",
        "File:Pinaka missiles fired in salvo mode on December 20, 2019.jpg",
    ),
    "pinaka_salvo_2019_b.jpg": (
        "commons",
        "File:Pinaka missiles fired in salvo mode on December 20, 2019 (2).jpg",
    ),
    "pinaka_enhanced_2021.jpg": (
        "commons",
        "File:DRDO successfully test fired the Enhanced Pinaka on June 24-25, 2021 - 1.jpg",
    ),
    "pinaka_enhanced_2021_b.jpg": (
        "commons",
        "File:DRDO successfully test fired the Enhanced Pinaka on June 24-25, 2021 - 2.jpg",
    ),
    "pinaka_launcher_2025.jpg": (
        "commons",
        "File:Pinaka Republic Day Parade 2025.jpg",
    ),
    "pinaka_launcher_2024.jpg": (
        "commons",
        "File:Pinaka Republic day Parade 2024.jpg",
    ),
    "pinaka_mbrl_close.jpg": (
        "commons",
        "File:Pinaka MBRL.jpg",
    ),
    "pinaka_army_demo.jpg": (
        "commons",
        "File:General Pierre Schill, Chief French Army watched demonstration of Pinaka MBRL by Indian Army.jpg",
    ),
    "drdo_bhavan_hq.jpg": (
        "commons",
        "File:DRDO Bhavan Delhi.jpg",
    ),
    "drdo_emblem.png": (
        "enwiki",
        "File:Defence Research and Development Organisation.svg",
    ),
    "india_flag.png": (
        "commons",
        "File:Flag of India.svg",
    ),
    "chandipur_odisha.jpg": (
        "commons",
        "File:Chandipur on Sea, Balasore.jpg",
    ),
    "chandipur_coast.jpg": (
        "commons",
        "File:Chandipur sea beach Baleswar.jpg",
    ),
    "apj_kalam.jpg": (
        "commons",
        "File:A. P. J. Abdul Kalam.jpg",
    ),
    "drdo_exhibition_2025.jpg": (
        "commons",
        "File:Defence & Aerospace SES 2025, Bangalore International Exhibition Centre 107.jpg",
    ),
    "rci_main_gate.jpg": (
        "commons",
        "File:Research Centre Imarat main gate.JPG",
    ),
    "india_flag_waving.jpg": (
        "commons",
        "File:Flag of India flying in wind against cloudy sky.jpg",
    ),
    "india_flag_cp.jpg": (
        "commons",
        "File:Indian flag at Connaught Place, Delhi.jpg",
    ),
    "drdo_lab_display.jpg": (
        "commons",
        "File:Defence Minister Rajnath Singh explained about ULPGM V2.jpg",
    ),
}


def resolve_url(wiki: str, title: str, width: int = 1600):
    base = (
        "https://commons.wikimedia.org/w/api.php"
        if wiki == "commons"
        else "https://en.wikipedia.org/w/api.php"
    )
    params = urllib.parse.urlencode({
        "action": "query",
        "format": "json",
        "titles": title,
        "prop": "imageinfo",
        "iiprop": "url|size|mime|extmetadata",
        "iiurlwidth": str(width),
    })
    req = urllib.request.Request(f"{base}?{params}", headers=HEADERS)
    with urllib.request.urlopen(req, timeout=20) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    pages = data.get("query", {}).get("pages", {})
    for pid, page in pages.items():
        if int(pid) < 0:
            return None
        info = page.get("imageinfo", [{}])[0]
        # Prefer thumburl for SVG or very huge images; full url if smaller than requested
        url = info.get("thumburl") or info.get("url")
        if not title.lower().endswith(".svg") and info.get("width", 0) and info.get("width", 0) <= 1800:
            url = info.get("url")
        ext = info.get("extmetadata", {})
        desc = ext.get("ImageDescription", {}).get("value", "")[:180]
        lic = ext.get("LicenseShortName", {}).get("value", "")
        return {
            "url": url,
            "width": info.get("thumbwidth") or info.get("width"),
            "height": info.get("thumbheight") or info.get("height"),
            "mime": info.get("mime"),
            "license": lic,
            "desc": desc,
        }
    return None


def download_file(url: str, dest: str):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=30) as resp:
        raw = resp.read()
    with open(dest, "wb") as f:
        f.write(raw)
    return len(raw)


def main():
    report = {}
    for fname, (wiki, title) in EXACT_TARGETS.items():
        dest = os.path.join(OUT_DIR, fname)
        try:
            meta = resolve_url(wiki, title, width=1024 if fname.endswith(".png") else 1600)
            if not meta or not meta["url"]:
                print(f"[MISS] {fname} <- {title}")
                report[fname] = {"ok": False, "title": title}
                continue
            nbytes = download_file(meta["url"], dest)
            with Image.open(dest) as im:
                w, h = im.size
                mode = im.mode
            print(f"[OK]   {fname:30s} {w}x{h} {mode:4s} {nbytes/1024:7.1f} KB | {meta['license']}")
            report[fname] = {
                "ok": True,
                "title": title,
                "width": w,
                "height": h,
                "bytes": nbytes,
                "license": meta["license"],
                "desc": meta["desc"],
            }
            time.sleep(0.35)
        except Exception as e:
            print(f"[ERR]  {fname}: {e}")
            report[fname] = {"ok": False, "title": title, "error": str(e)}

    rp = os.path.join(OUT_DIR, "fetch_report.json")
    with open(rp, "w", encoding="utf-8") as f:
        json.dump(report, f, indent=2)
    print(f"\nReport written to {rp}")


if __name__ == "__main__":
    main()
