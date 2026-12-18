import json
import os
import re
import time
import urllib.parse
import urllib.request
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE_DIR = os.path.join(ROOT, "public", "assets", "images", "india_qatar")

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
    "Accept": "application/json,text/html,image/*,*/*;q=0.8",
}

COMMONS_HEADERS = {
    "User-Agent": "CareersCloudDocumentaryBot/1.0 (https://commons.wikimedia.org; media@careerscloud.in)",
    "Accept": "application/json,image/*,*/*;q=0.8",
}

WATERMARK_DOMAINS = (
    "shutterstock", "gettyimages", "alamy", "istockphoto", "dreamstime",
    "123rf", "depositphotos", "vecteezy", "freepik", "stock.adobe",
    "bigstockphoto", "canstockphoto", "pond5", "agefotostock",
)

EXACT_ASSETS = {
    "flags/india.png": ["File:Flag of India.svg"],
    "flags/qatar.png": ["File:Flag of Qatar.svg"],
    "scene04/nirmala_sitharaman.jpg": [
        "File:Nirmala Sitharaman (2024).jpg",
        "File:Smt. Nirmala Sitharaman.jpg",
        "File:Nirmala Sitharaman in 2023.jpg",
    ],
    "scene06/tamim_bin_hamad.jpg": [
        "File:Tamim bin Hamad Al Thani 2024.jpg",
        "File:Tamim bin Hamad Al Thani (cropped).jpg",
        "File:Sheikh Tamim bin Hamad Al Thani 2019.jpg",
    ],
    "scene07/pm_qatar.jpg": [
        "File:Mohammed bin Abdulrahman bin Jassim Al Thani (2023).jpg",
        "File:Mohammed bin Abdulrahman Al Thani 2024.jpg",
        "File:Mohammed bin Abdulrahman bin Jassim Al Thani.jpg",
    ],
}

SEARCH_ASSETS = {
    "scene01/diplomatic_meeting_intro.jpg": {
        "commons": ["India Qatar bilateral meeting", "Hyderabad House New Delhi meeting", "international diplomatic summit hall"],
        "google": ["India Qatar bilateral meeting New Delhi", "India Qatar diplomatic summit"],
    },
    "scene02/new_delhi_aerial.jpg": {
        "commons": ["India Gate New Delhi aerial", "Kartavya Path New Delhi", "Raisina Hill New Delhi"],
        "google": ["India Gate New Delhi aerial view high resolution"],
    },
    "scene02/doha_skyline.jpg": {
        "commons": ["Doha West Bay skyline", "Doha skyline Qatar", "Doha Corniche skyline"],
        "google": ["Doha skyline modern buildings Qatar"],
    },
    "scene03/india_qatar_meeting.jpg": {
        "commons": ["Ministry of Finance India meeting", "bilateral government meeting conference table", "Vigyan Bhawan New Delhi conference"],
        "google": ["India Qatar Joint Task Force on Investment meeting", "India bilateral trade meeting New Delhi"],
    },
    "scene03/ministry_of_finance.jpg": {
        "commons": ["North Block Secretariat New Delhi", "Secretariat Building New Delhi", "Ministry of Finance New Delhi"],
        "google": ["Ministry of Finance North Block New Delhi building"],
    },
    "scene04/nirmala_sitharaman.jpg": {
        "commons": ["Nirmala Sitharaman", "Nirmala Sitharaman Finance Minister"],
        "google": ["Nirmala Sitharaman Union Finance Minister official portrait PIB"],
    },
    "scene04/ahmed_al_sayed.jpg": {
        "commons": ["Ahmed bin Mohammed Al-Sayed", "Ahmed Al-Sayed Qatar"],
        "google": ["Ahmed bin Mohammed Al-Sayed Qatar Minister of State for Foreign Trade Affairs", "Ahmed Al-Sayed Qatar Investment Authority"],
    },
    "scene05/container_port_trade.jpg": {
        "commons": ["container ship port crane cargo", "Jawaharlal Nehru Port Trust", "international container terminal"],
        "google": ["international container shipping port cargo cranes"],
    },
    "scene05/investment_forum.jpg": {
        "commons": ["business conference summit international", "financial district skyscrapers", "world economic forum conference"],
        "google": ["India Qatar business investment forum meeting"],
    },
    "scene06/tamim_bin_hamad.jpg": {
        "commons": ["Tamim bin Hamad Al Thani"],
        "google": ["Sheikh Tamim bin Hamad Al-Thani Amir of Qatar official photo"],
    },
    "scene06/hamad_port_qatar.jpg": {
        "commons": ["Hamad Port Qatar", "Doha port cargo ship", "LNG carrier ship Qatar"],
        "google": ["Hamad Port Qatar container terminal"],
    },
    "scene06/doha_financial_district.jpg": {
        "commons": ["Qatar Financial Centre Doha", "West Bay Doha towers", "Lusail Marina Doha"],
        "google": ["Qatar Financial Centre West Bay Doha skyscrapers"],
    },
    "scene07/doha_aerial.jpg": {
        "commons": ["Doha Corniche aerial", "The Pearl Qatar aerial", "Museum of Islamic Art Doha skyline"],
        "google": ["Doha Qatar aerial skyline view"],
    },
    "scene07/pm_qatar.jpg": {
        "commons": ["Mohammed bin Abdulrahman Al Thani"],
        "google": ["Sheikh Mohammed bin Abdulrahman bin Jassim Al Thani Prime Minister Qatar official"],
    },
    "scene08/doha_night_skyline.jpg": {
        "commons": ["Doha skyline night", "West Bay Doha at night", "Doha Corniche night"],
        "google": ["Doha skyline at night Qatar high resolution"],
    },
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
    req = urllib.request.Request(url, headers=COMMONS_HEADERS)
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
    req = urllib.request.Request(url, headers=COMMONS_HEADERS)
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
            })
    return results


def search_google_images(query: str, limit: int = 10):
    params = urllib.parse.urlencode({"q": query, "tbm": "isch", "hl": "en", "gl": "in"})
    url = f"https://www.google.com/search?{params}"
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=20) as resp:
        html = resp.read().decode("utf-8", errors="ignore")
    urls = re.findall(r'"(https?://[^"]+\.(?:jpg|jpeg|png|webp)(?:\?[^"]*)?)"', html, re.I)
    clean = []
    seen = set()
    for u in urls:
        u_dec = u.encode("utf-8").decode("unicode_escape", errors="ignore")
        low = u_dec.lower()
        if any(bad in low for bad in WATERMARK_DOMAINS):
            continue
        if "gstatic.com" in low or "googleusercontent.com" in low or "google.com" in low:
            continue
        if u_dec not in seen:
            seen.add(u_dec)
            clean.append(u_dec)
        if len(clean) >= limit:
            break
    return clean


def download_and_save(url: str, out_path: str, is_flag: bool = False, min_dim: int = 450) -> tuple[int, int]:
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    tmp_path = out_path + ".tmp"
    req = urllib.request.Request(url, headers=HEADERS if "wikimedia" not in url else COMMONS_HEADERS)
    with urllib.request.urlopen(req, timeout=30) as resp:
        data = resp.read()
    with open(tmp_path, "wb") as f:
        f.write(data)
    with Image.open(tmp_path) as im:
        w, h = im.size
        if not is_flag and (w < min_dim or h < 320):
            os.remove(tmp_path)
            raise ValueError(f"Image too small: {w}x{h}")
        if is_flag:
            im = im.convert("RGBA")
            im.save(out_path, "PNG")
        else:
            if im.mode in ("RGBA", "P"):
                im = im.convert("RGB")
            im.save(out_path, "JPEG", quality=92)
    if os.path.exists(tmp_path):
        os.remove(tmp_path)
    return w, h


def main():
    used_keys = set()
    saved = {}

    for rel_path, titles in EXACT_ASSETS.items():
        out_path = os.path.join(BASE_DIR, rel_path)
        is_flag = rel_path.startswith("flags/")
        thumb_w = 800 if is_flag else 1600
        for title in titles:
            try:
                res = fetch_by_title(title, thumb_width=thumb_w)
                if res:
                    item = res[0]
                    w, h = download_and_save(item["url"], out_path, is_flag=is_flag)
                    used_keys.add(item["title"])
                    saved[rel_path] = {"source": "commons_exact", "ref": item["title"], "size": f"{w}x{h}"}
                    print(f"[EXACT OK] {rel_path} <- {item['title']} ({w}x{h})")
                    break
            except Exception as e:
                print(f"[EXACT WARN] {title}: {e}")
            time.sleep(0.25)

    for rel_path, cfg in SEARCH_ASSETS.items():
        if rel_path in saved:
            continue
        out_path = os.path.join(BASE_DIR, rel_path)
        found = False

        # Try Wikimedia Commons first
        for q in cfg.get("commons", []):
            try:
                cands = search_commons(q, limit=10)
                for cand in cands:
                    t = cand["title"]
                    if t in used_keys:
                        continue
                    low = t.lower()
                    if any(bad in low for bad in ("map", "logo", "coat_of_arms", "seal", "locator", "stamp", "flag_of")):
                        continue
                    try:
                        w, h = download_and_save(cand["url"], out_path)
                        used_keys.add(t)
                        saved[rel_path] = {"source": "commons_search", "ref": t, "size": f"{w}x{h}", "query": q}
                        print(f"[COMMONS OK] {rel_path} <- {t} ({w}x{h})")
                        found = True
                        break
                    except Exception:
                        pass
                if found:
                    break
            except Exception as e:
                print(f"[COMMONS WARN] {q}: {e}")
            time.sleep(0.25)

        # Fallback to Google Images
        if not found:
            for q in cfg.get("google", []):
                try:
                    urls = search_google_images(q, limit=12)
                    for u in urls:
                        if u in used_keys:
                            continue
                        try:
                            w, h = download_and_save(u, out_path)
                            used_keys.add(u)
                            saved[rel_path] = {"source": "google_images", "ref": u, "size": f"{w}x{h}", "query": q}
                            print(f"[GOOGLE OK] {rel_path} <- {u[:80]} ({w}x{h})")
                            found = True
                            break
                        except Exception:
                            pass
                    if found:
                        break
                except Exception as e:
                    print(f"[GOOGLE WARN] {q}: {e}")
                time.sleep(0.3)

        if not found:
            print(f"[MISSING] {rel_path}")

    manifest_path = os.path.join(BASE_DIR, "manifest.json")
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(saved, f, indent=2)
    print(f"\nSaved {len(saved)}/{len(SEARCH_ASSETS) + 2} assets. Manifest: {manifest_path}")


if __name__ == "__main__":
    main()
