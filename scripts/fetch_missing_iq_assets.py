import json
import os
import re
import urllib.parse
import urllib.request
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE_DIR = os.path.join(ROOT, "public", "assets", "images", "india_qatar")

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
    "Accept": "text/html,application/json,image/*,*/*;q=0.8",
}

WIKI_HEADERS = {
    "User-Agent": "CareersCloudDocumentaryBot/1.0 (https://en.wikipedia.org; media@careerscloud.in)",
}

WATERMARK_DOMAINS = (
    "shutterstock", "gettyimages", "alamy", "istockphoto", "dreamstime",
    "123rf", "depositphotos", "vecteezy", "freepik", "stock.adobe",
    "bigstockphoto", "canstockphoto", "pond5", "agefotostock",
)


def fetch_wikipedia_pageimage(title: str) -> str | None:
    params = urllib.parse.urlencode({
        "action": "query",
        "format": "json",
        "titles": title,
        "prop": "pageimages",
        "pithumbsize": "1400",
    })
    url = f"https://en.wikipedia.org/w/api.php?{params}"
    req = urllib.request.Request(url, headers=WIKI_HEADERS)
    with urllib.request.urlopen(req, timeout=20) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    for pid, page in data.get("query", {}).get("pages", {}).items():
        if int(pid) < 0:
            continue
        thumb = page.get("thumbnail", {}).get("source")
        if thumb:
            return thumb
    return None


def search_bing_images(query: str, limit: int = 12) -> list[str]:
    params = urllib.parse.urlencode({"q": query, "form": "HDRSC2", "first": "1"})
    url = f"https://www.bing.com/images/search?{params}"
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=20) as resp:
        html = resp.read().decode("utf-8", errors="ignore")
    # Bing embeds image URLs in murl&quot;:&quot;https://...&quot;
    urls = re.findall(r'murl&quot;:&quot;(https?://[^&]+?)&quot;', html)
    clean = []
    seen = set()
    for u in urls:
        low = u.lower()
        if any(bad in low for bad in WATERMARK_DOMAINS):
            continue
        if u not in seen:
            seen.add(u)
            clean.append(u)
        if len(clean) >= limit:
            break
    return clean


def download_and_save(url: str, out_path: str, min_w: int = 400, min_h: int = 300) -> tuple[int, int]:
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    tmp_path = out_path + ".tmp"
    req = urllib.request.Request(url, headers=WIKI_HEADERS if "wikimedia" in url or "wikipedia" in url else HEADERS)
    with urllib.request.urlopen(req, timeout=25) as resp:
        data = resp.read()
    with open(tmp_path, "wb") as f:
        f.write(data)
    with Image.open(tmp_path) as im:
        w, h = im.size
        if w < min_w or h < min_h:
            os.remove(tmp_path)
            raise ValueError(f"Too small: {w}x{h}")
        if im.mode in ("RGBA", "P"):
            im = im.convert("RGB")
        im.save(out_path, "JPEG", quality=92)
    if os.path.exists(tmp_path):
        os.remove(tmp_path)
    return w, h


TARGETS = {
    "scene02/new_delhi_aerial.jpg": {
        "wiki": ["India Gate", "Kartavya Path"],
        "bing": ["India Gate New Delhi aerial view"],
    },
    "scene03/india_qatar_meeting.jpg": {
        "wiki": [],
        "bing": ["India Qatar Joint Task Force on Investment meeting New Delhi", "India Qatar bilateral meeting officials"],
    },
    "scene03/ministry_of_finance.jpg": {
        "wiki": ["Secretariat Building, New Delhi", "Ministry of Finance (India)"],
        "bing": ["North Block Ministry of Finance New Delhi"],
    },
    "scene04/nirmala_sitharaman.jpg": {
        "wiki": ["Nirmala Sitharaman"],
        "bing": ["Nirmala Sitharaman Union Finance Minister official portrait"],
    },
    "scene04/ahmed_al_sayed.jpg": {
        "wiki": [],
        "bing": ["Ahmed bin Mohammed Al-Sayed Qatar Minister of State for Foreign Trade Affairs", "Ahmed Al-Sayed Qatar"],
    },
    "scene06/tamim_bin_hamad.jpg": {
        "wiki": ["Tamim bin Hamad Al Thani"],
        "bing": ["Sheikh Tamim bin Hamad Al-Thani Amir of Qatar official"],
    },
    "scene06/hamad_port_qatar.jpg": {
        "wiki": ["Hamad Port"],
        "bing": ["Hamad Port Qatar container terminal ship"],
    },
    "scene07/doha_aerial.jpg": {
        "wiki": ["Doha", "The Pearl-Qatar"],
        "bing": ["Doha Qatar aerial view Corniche"],
    },
    "scene07/pm_qatar.jpg": {
        "wiki": ["Mohammed bin Abdulrahman bin Jassim Al Thani"],
        "bing": ["Sheikh Mohammed bin Abdulrahman bin Jassim Al Thani Prime Minister Qatar"],
    },
}


def main():
    manifest_path = os.path.join(BASE_DIR, "manifest.json")
    saved = {}
    if os.path.exists(manifest_path):
        with open(manifest_path, "r", encoding="utf-8") as f:
            saved = json.load(f)

    for rel_path, cfg in TARGETS.items():
        out_path = os.path.join(BASE_DIR, rel_path)
        done = False
        for title in cfg["wiki"]:
            try:
                u = fetch_wikipedia_pageimage(title)
                if u:
                    w, h = download_and_save(u, out_path)
                    saved[rel_path] = {"source": "wikipedia_pageimage", "ref": title, "size": f"{w}x{h}"}
                    print(f"[WIKI OK] {rel_path} <- {title} ({w}x{h})")
                    done = True
                    break
            except Exception as e:
                print(f"[WIKI WARN] {title}: {e}")

        if not done:
            for q in cfg["bing"]:
                try:
                    urls = search_bing_images(q, limit=12)
                    for u in urls:
                        try:
                            w, h = download_and_save(u, out_path)
                            saved[rel_path] = {"source": "bing_images", "ref": u, "size": f"{w}x{h}", "query": q}
                            print(f"[BING OK] {rel_path} <- {u[:80]} ({w}x{h})")
                            done = True
                            break
                        except Exception:
                            pass
                    if done:
                        break
                except Exception as e:
                    print(f"[BING WARN] {q}: {e}")

        if not done:
            print(f"[STILL MISSING] {rel_path}")

    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(saved, f, indent=2)
    print(f"Manifest updated: {len(saved)} total assets.")


if __name__ == "__main__":
    main()
