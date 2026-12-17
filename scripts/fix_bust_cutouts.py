import io
import json
import time
import urllib.parse
import urllib.request
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from rembg import new_session, remove

REMBG_SESSION = new_session("u2net_human_seg")
HEADERS = {
    "User-Agent": "AntigravityEdTech/1.0 (mailto:edtech@example.org)",
    "Accept": "application/json,image/*,*/*;q=0.8",
}

TARGET_SLUGS = {
    "andaman_and_nicobar_islands": "Dinesh Sharma",
    "dadra_and_nagar_haveli_and_daman_and_diu": "Praful Khoda Patel",
    "goa": "Pramod Sawant",
    "gujarat": "Bhupendra Patel",
    "himachal_pradesh": "Sukhvinder Singh Sukhu",
    "karnataka": "D. K. Shivakumar",
    "ladakh": "Vinai Kumar Saxena",
    "lakshadweep": "Praful Khoda Patel",
    "manipur": "Yumnam Khemchand Singh",
    "meghalaya": "Conrad Sangma",
    "puducherry": "N. Rangasamy",
    "west_bengal": "Suvendu Adhikari",
}


def download_bytes(url: str) -> bytes:
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=25) as resp:
        return resp.read()


def keep_largest_component(img: Image.Image) -> Image.Image:
    arr = np.array(img.convert("RGBA"))
    alpha = (arr[:, :, 3] > 25).astype(np.uint8)
    num_labels, labels, stats, _ = cv2.connectedComponentsWithStats(alpha, connectivity=8)
    if num_labels <= 1:
        return img
    largest = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
    arr[labels != largest, 3] = 0
    return Image.fromarray(arr, "RGBA")


def search_tall_portraits(person_name: str) -> list[str]:
    urls: list[str] = []
    # 1) Wikipedia article images
    params = urllib.parse.urlencode({
        "action": "query",
        "format": "json",
        "titles": person_name,
        "redirects": "1",
        "generator": "images",
        "gimlimit": "30",
        "prop": "imageinfo",
        "iiprop": "url|size|mime",
        "iiurlwidth": "960",
    })
    try:
        req = urllib.request.Request("https://en.wikipedia.org/w/api.php?" + params, headers=HEADERS)
        data = json.loads(urllib.request.urlopen(req, timeout=15).read())
        for _, p in data.get("query", {}).get("pages", {}).items():
            title = (p.get("title") or "").lower()
            if any(bad in title for bad in ["flag", "emblem", "seal", "logo", "map", "symbol", "signature", "svg", "icon"]):
                continue
            ii = p.get("imageinfo", [{}])[0]
            mime = ii.get("mime", "")
            w = ii.get("thumbwidth") or ii.get("width", 0)
            h = ii.get("thumbheight") or ii.get("height", 0)
            if mime in ("image/jpeg", "image/png") and h >= w * 1.1:
                urls.append(ii.get("thumburl") or ii.get("url"))
    except Exception:
        pass

    # 2) Wikimedia Commons search for the person's name
    params2 = urllib.parse.urlencode({
        "action": "query",
        "format": "json",
        "generator": "search",
        "gsrnamespace": "6",
        "gsrsearch": person_name,
        "gsrlimit": "8",
        "prop": "imageinfo",
        "iiprop": "url|size|mime",
        "iiurlwidth": "960",
    })
    try:
        req2 = urllib.request.Request("https://commons.wikimedia.org/w/api.php?" + params2, headers=HEADERS)
        d2 = json.loads(urllib.request.urlopen(req2, timeout=15).read())
        for _, p in d2.get("query", {}).get("pages", {}).items():
            ii = p.get("imageinfo", [{}])[0]
            mime = ii.get("mime", "")
            w = ii.get("thumbwidth") or ii.get("width", 0)
            h = ii.get("thumbheight") or ii.get("height", 0)
            if mime in ("image/jpeg", "image/png") and h >= w * 1.1:
                u = ii.get("thumburl") or ii.get("url")
                if u and u not in urls:
                    urls.append(u)
    except Exception:
        pass

    return urls


def try_make_bust(img_bytes: bytes, target_h: int = 380) -> tuple[Image.Image, int] | None:
    pil_in = Image.open(io.BytesIO(img_bytes)).convert("RGBA")
    cut = keep_largest_component(remove(pil_in, session=REMBG_SESSION))
    arr = np.array(cut)
    alpha = arr[:, :, 3]
    ys, xs = np.where(alpha > 25)
    if len(xs) == 0 or len(ys) == 0:
        return None

    y1, y2 = max(0, int(ys.min()) - 4), min(arr.shape[0], int(ys.max()) + 2)
    x1, x2 = max(0, int(xs.min()) - 4), min(arr.shape[1], int(xs.max()) + 4)
    fg_h = y2 - y1
    fg_w = x2 - x1
    if fg_h > fg_w * 1.45:
        y2 = y1 + int(fg_h * 0.62)

    cropped = arr[y1:y2, x1:x2].copy()
    ch, cw, _ = cropped.shape
    tw = max(120, int(cw * (target_h / ch)))
    fg_pil = Image.fromarray(cropped, "RGBA").resize((tw, target_h), Image.Resampling.LANCZOS)

    fg_arr = np.array(fg_pil)
    fade_h = max(12, int(target_h * 0.08))
    for i in range(fade_h):
        factor = 1.0 - ((i + 1) / (fade_h + 1)) * 0.75
        row = target_h - fade_h + i
        fg_arr[row, :, 3] = (fg_arr[row, :, 3].astype(np.float32) * factor).astype(np.uint8)
    fg_pil = Image.fromarray(fg_arr, "RGBA")

    pad_bottom = 26
    canvas = Image.new("RGBA", (tw, target_h + pad_bottom), (0, 0, 0, 0))
    shadow = np.zeros((target_h + pad_bottom, tw, 4), dtype=np.uint8)
    cv2.ellipse(shadow, (tw // 2, target_h + 4), (int(tw * 0.36), 11), 0, 0, 360, (0, 0, 0, 175), -1)
    shadow = cv2.GaussianBlur(shadow, (21, 13), 0)
    canvas = Image.alpha_composite(canvas, Image.fromarray(shadow, "RGBA"))
    canvas.paste(fg_pil, (0, 0), fg_pil)
    return canvas, tw


def main():
    out_dir = Path("public/assets/images/cm_governors/leaders")
    for slug, person in TARGET_SLUGS.items():
        out_path = out_dir / f"{slug}.png"
        cur_w = Image.open(out_path).size[0] if out_path.exists() else 999
        print(f"Checking {slug} ({person}) [current w={cur_w}] ...")
        candidates = search_tall_portraits(person)
        best_img = None
        best_w = cur_w
        for u in candidates[:6]:
            try:
                b = download_bytes(u)
                res = try_make_bust(b)
                if res is None:
                    continue
                img, w = res
                if w < best_w:
                    best_w = w
                    best_img = img
                if w <= 320:
                    break
            except Exception as e:
                print(f"  skip {u[:60]}: {e}")
        if best_img is not None:
            best_img.save(out_path, "PNG")
            print(f"  UPDATED {slug}.png -> {best_img.size}")
        else:
            print(f"  Kept existing {slug}.png (w={cur_w})")
        time.sleep(0.4)


if __name__ == "__main__":
    main()
