import argparse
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


def crop_half_portrait_cutout(portrait_bytes: bytes, target_h: int = 380) -> Image.Image:
    """
    Create a clean transparent half-body/bust cutout from the leader's original
    Wikipedia photograph, with a soft bottom fade and elliptical ground shadow.
    """
    pil_in = Image.open(io.BytesIO(portrait_bytes)).convert("RGBA")
    cut = keep_largest_component(remove(pil_in, session=REMBG_SESSION))
    arr = np.array(cut)
    alpha = arr[:, :, 3]
    ys, xs = np.where(alpha > 25)
    if len(xs) == 0 or len(ys) == 0:
        return cut

    y1, y2 = max(0, int(ys.min()) - 4), min(arr.shape[0], int(ys.max()) + 2)
    x1, x2 = max(0, int(xs.min()) - 4), min(arr.shape[1], int(xs.max()) + 4)

    # If the original image is very tall (full-body), keep top ~62% (waist-up half portrait)
    fg_h = y2 - y1
    fg_w = x2 - x1
    if fg_h > fg_w * 1.45:
        y2 = y1 + int(fg_h * 0.62)

    cropped = arr[y1:y2, x1:x2].copy()
    ch, cw, _ = cropped.shape

    # Resize proportionally to target_h
    tw = max(120, int(cw * (target_h / ch)))
    fg_pil = Image.fromarray(cropped, "RGBA").resize((tw, target_h), Image.Resampling.LANCZOS)

    # Gentle bottom fade on the last 10% so the waist/chest cut blends cleanly
    fg_arr = np.array(fg_pil)
    fade_h = max(12, int(target_h * 0.08))
    for i in range(fade_h):
        factor = 1.0 - ((i + 1) / (fade_h + 1)) * 0.75
        row = target_h - fade_h + i
        fg_arr[row, :, 3] = (fg_arr[row, :, 3].astype(np.float32) * factor).astype(np.uint8)
    fg_pil = Image.fromarray(fg_arr, "RGBA")

    # Add soft elliptical shadow directly underneath
    pad_bottom = 26
    canvas = Image.new("RGBA", (tw, target_h + pad_bottom), (0, 0, 0, 0))
    shadow = np.zeros((target_h + pad_bottom, tw, 4), dtype=np.uint8)
    cx = tw // 2
    cy = target_h + 4
    cv2.ellipse(shadow, (cx, cy), (int(tw * 0.36), 11), 0, 0, 360, (0, 0, 0, 175), -1)
    shadow = cv2.GaussianBlur(shadow, (21, 13), 0)
    canvas = Image.alpha_composite(canvas, Image.fromarray(shadow, "RGBA"))
    canvas.paste(fg_pil, (0, 0), fg_pil)
    return canvas


def fetch_wikipedia_portrait(name: str) -> bytes | None:
    clean = (
        name.replace("Lt. General (Retired) ", "")
        .replace("Lt. General ", "")
        .replace("Shri ", "")
        .replace("Dr. ", "")
        .replace("PU ", "")
        .strip()
    )
    candidates = [name, clean]
    if clean == "Bhagwant Singh Mann":
        candidates.append("Bhagwant Mann")
    if clean == "C. Joseph Vijay":
        candidates.append("Vijay (actor)")

    for title in candidates:
        params = urllib.parse.urlencode({
            "action": "query",
            "titles": title,
            "prop": "pageimages",
            "pithumbsize": "600",
            "redirects": "1",
            "format": "json",
        })
        req = urllib.request.Request("https://en.wikipedia.org/w/api.php?" + params, headers=HEADERS)
        data = json.loads(urllib.request.urlopen(req, timeout=15).read())
        for _, p in data.get("query", {}).get("pages", {}).items():
            src = p.get("thumbnail", {}).get("source")
            if src:
                return download_bytes(src)

    params = urllib.parse.urlencode({
        "action": "query",
        "list": "search",
        "srsearch": clean,
        "srlimit": "2",
        "format": "json",
    })
    req = urllib.request.Request("https://en.wikipedia.org/w/api.php?" + params, headers=HEADERS)
    data = json.loads(urllib.request.urlopen(req, timeout=15).read())
    for r in data.get("query", {}).get("search", []):
        p2 = urllib.parse.urlencode({
            "action": "query",
            "titles": r["title"],
            "prop": "pageimages",
            "pithumbsize": "600",
            "redirects": "1",
            "format": "json",
        })
        req2 = urllib.request.Request("https://en.wikipedia.org/w/api.php?" + p2, headers=HEADERS)
        d2 = json.loads(urllib.request.urlopen(req2, timeout=15).read())
        for _, p in d2.get("query", {}).get("pages", {}).items():
            src = p.get("thumbnail", {}).get("source")
            if src:
                return download_bytes(src)
    return None


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--limit", type=int, default=36)
    args = parser.parse_args()

    out_dir = Path("public/assets/images/cm_governors/leaders")
    out_dir.mkdir(parents=True, exist_ok=True)

    with open("AFFAIRSCLOUD_CM_GOVERNORS_REELS/02_Content/Extracted_Source_Data.json", "r", encoding="utf-8") as f:
        data = json.load(f)

    entries = (data.get("states", []) + data.get("union_territories", []))[: args.limit]
    for idx, entry in enumerate(entries, 1):
        state = entry["name"]
        slug = state.lower().replace("&", "and").replace(" ", "_")
        out_path = out_dir / f"{slug}.png"
        person = (
            entry.get("chief_minister")
            or entry.get("governor")
            or entry.get("governor_or_lg")
            or entry.get("administrator")
            or ""
        )
        print(f"[{idx}/{len(entries)}] {state} -> {person}")
        portrait_bytes = fetch_wikipedia_portrait(person)
        if portrait_bytes:
            cutout = crop_half_portrait_cutout(portrait_bytes)
            cutout.save(out_path, "PNG")
            print(f"  Saved original half-portrait cutout: {out_path.name} ({cutout.size})")
        else:
            print(f"  WARNING: No Wikipedia portrait found for {person}")
        time.sleep(0.2)


if __name__ == "__main__":
    main()
