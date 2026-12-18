import json
import os
import time
import urllib.parse
import urllib.request
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE_DIR = os.path.join(ROOT, "public", "assets", "images", "chess2026")

HEADERS = {
    "User-Agent": "CareersCloudChessDocumentaryBot/1.0 (https://commons.wikimedia.org; media@careerscloud.in)",
    "Accept": "application/json,image/*,*/*;q=0.8",
}

EXACT_ASSETS = {
    "flags/uzbekistan.png": ["File:Flag of Uzbekistan.svg"],
    "flags/india.png": ["File:Flag of India.svg"],
    "flags/norway.png": ["File:Flag of Norway.svg"],
    "flags/usa.png": ["File:Flag of the United States.svg"],
    "flags/switzerland.png": ["File:Flag of Switzerland.svg"],
    "logos/fide_logo.png": [
        "File:FIDE logo.svg",
        "File:FIDE Logo.svg",
        "File:FIDE.svg",
        "File:FIDE official logo.png",
    ],
}

SEARCH_ASSETS = {
    # Authentic player portraits
    "players/javokhir_sindarov.jpg": [
        "Javokhir Sindarov",
        "Javokhir Sindarov chess",
        "Sindarov chess",
    ],
    "players/d_gukesh.jpg": [
        "Gukesh Dommaraju",
        "Gukesh D chess",
        "Dommaraju Gukesh",
    ],
    "players/magnus_carlsen.jpg": [
        "Magnus Carlsen",
        "Magnus Carlsen chess",
    ],
    "players/hikaru_nakamura.jpg": [
        "Hikaru Nakamura chess",
        "Hikaru Nakamura",
    ],
    "players/fabiano_caruana.jpg": [
        "Fabiano Caruana chess",
        "Fabiano Caruana",
    ],
    "players/arkady_dvorkovich.jpg": [
        "Arkady Dvorkovich",
    ],
    # Venue & Switzerland
    "scenes/fondation_martin_bodmer.jpg": [
        "Fondation Martin Bodmer",
        "Martin Bodmer Geneva",
        "Cologny Geneva",
        "Geneva Switzerland lake",
    ],
    "scenes/geneva_switzerland.jpg": [
        "Geneva Lake Jet d'Eau",
        "Geneva skyline Switzerland",
    ],
    "scenes/lausanne_switzerland.jpg": [
        "Lausanne Switzerland",
        "Lausanne cathedral city",
    ],
    # Chessboard, pieces, playing hall, trophy
    "scenes/chessboard_dramatic.jpg": [
        "chess pieces dark dramatic",
        "wooden chess pieces board",
        "chess king piece closeup",
    ],
    "scenes/chess_pieces_closeup.jpg": [
        "Staunton chess pieces",
        "chessboard opening setup",
        "chess clock pieces tournament",
    ],
    "scenes/chess_tournament_hall.jpg": [
        "World Chess Championship match hall",
        "Chess Olympiad playing hall",
        "chess tournament hall stage",
    ],
    "scenes/chess_championship_match.jpg": [
        "World Chess Championship 2024",
        "World Chess Championship match",
        "FIDE Candidates tournament",
    ],
    "scenes/chess_trophy.jpg": [
        "World Chess Championship trophy",
        "chess trophy cup gold",
        "golden trophy championship",
    ],
    "scenes/uzbekistan_tashkent.jpg": [
        "Tashkent Uzbekistan skyline",
        "Registan Samarkand Uzbekistan",
    ],
    "scenes/fide_conference.jpg": [
        "FIDE Congress chess",
        "international chess federation",
        "chess tournament stage lights",
    ],
    "logos/fide_logo.png": [
        "FIDE logo",
        "International Chess Federation logo",
    ],
}


def fetch_by_title(title: str, thumb_width: int = 1200):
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


def search_commons(query: str, limit: int = 10, allow_svg: bool = False):
    params = urllib.parse.urlencode({
        "action": "query",
        "format": "json",
        "generator": "search",
        "gsrsearch": query,
        "gsrnamespace": "6",
        "gsrlimit": str(limit),
        "prop": "imageinfo",
        "iiprop": "url|size|mime",
        "iiurlwidth": "1400",
    })
    url = f"https://commons.wikimedia.org/w/api.php?{params}"
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=20) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    pages = data.get("query", {}).get("pages", {})
    results = []
    allowed_mimes = ("image/jpeg", "image/png", "image/webp") + (("image/svg+xml",) if allow_svg else ())
    for _, page in pages.items():
        info = page.get("imageinfo", [{}])[0]
        mime = info.get("mime", "")
        if mime not in allowed_mimes:
            continue
        w = info.get("thumbwidth") or info.get("width", 0)
        h = info.get("thumbheight") or info.get("height", 0)
        if not allow_svg and (w < 400 or h < 300):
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


def download_and_save(url: str, out_path: str, keep_alpha: bool = False) -> bool:
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    tmp_path = out_path + ".tmp"
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=30) as resp:
        data = resp.read()
    with open(tmp_path, "wb") as f:
        f.write(data)
    with Image.open(tmp_path) as im:
        if keep_alpha:
            im = im.convert("RGBA")
            im.save(out_path, "PNG")
        else:
            if im.mode in ("RGBA", "P", "LA"):
                bg = Image.new("RGB", im.size, (10, 18, 36))
                if im.mode != "RGBA":
                    im = im.convert("RGBA")
                bg.paste(im, mask=im.split()[3])
                im = bg
            else:
                im = im.convert("RGB")
            im.save(out_path, "JPEG", quality=92)
    os.remove(tmp_path)
    return True


def main():
    used_titles = set()
    saved = {}

    # 1. Exact assets (flags + FIDE logo)
    for rel_path, titles in EXACT_ASSETS.items():
        out_path = os.path.join(BASE_DIR, rel_path)
        keep_alpha = rel_path.endswith(".png")
        thumb_w = 800 if "logos/" in rel_path else 600
        for title in titles:
            try:
                res = fetch_by_title(title, thumb_width=thumb_w)
                if res:
                    item = res[0]
                    download_and_save(item["url"], out_path, keep_alpha=keep_alpha)
                    used_titles.add(item["title"])
                    saved[rel_path] = item["title"]
                    print(f"[EXACT OK] {rel_path} <- {item['title']} ({item['width']}x{item['height']})")
                    break
            except Exception as e:
                print(f"[EXACT WARN] {title}: {e}")
            time.sleep(0.25)

    # 2. Search assets
    for rel_path, queries in SEARCH_ASSETS.items():
        if rel_path in saved:
            continue
        out_path = os.path.join(BASE_DIR, rel_path)
        keep_alpha = rel_path.endswith(".png")
        is_logo = "logos/" in rel_path
        found = False
        for q in queries:
            try:
                candidates = search_commons(q, limit=10, allow_svg=is_logo)
                for cand in candidates:
                    t = cand["title"]
                    if t in used_titles:
                        continue
                    low = t.lower()
                    if not is_logo:
                        if any(bad in low for bad in ("map", "logo", "coat_of_arms", "seal", "locator", "stamp", "flag_of", "diagram", "chart", "svg", "score", "signature")):
                            continue
                    try:
                        download_and_save(cand["url"], out_path, keep_alpha=keep_alpha)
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
