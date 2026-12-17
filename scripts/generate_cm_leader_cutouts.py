import argparse
import io
import json
import os
import time
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from google import genai
from google.genai import types


def load_env(env_path: str = ".env") -> None:
    if not os.path.exists(env_path):
        return
    with open(env_path, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                k, v = line.split("=", 1)
                os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))


def remove_chroma_green_and_add_shadow(img_bytes: bytes) -> Image.Image:
    """
    Convert a full-body portrait on a bright green studio background into a
    clean transparent RGBA PNG with a soft ground shadow under the shoes.
    """
    pil_img = Image.open(io.BytesIO(img_bytes)).convert("RGB")
    rgb = np.array(pil_img)
    h, w, _ = rgb.shape

    # Convert to HSV to isolate green screen background cleanly
    hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV)
    # Green hue in OpenCV is ~35..90 (out of 180)
    lower_green = np.array([35, 55, 45])
    upper_green = np.array([92, 255, 255])
    bg_mask = cv2.inRange(hsv, lower_green, upper_green)

    # Flood-fill from corners on inverted mask so enclosed interior areas aren't lost
    # Actually, start from border pixels that are green and floodfill connected green pixels
    ff_mask = np.zeros((h + 2, w + 2), np.uint8)
    seed_mask = bg_mask.copy()
    border_points = (
        [(x, 0) for x in range(0, w, 10)]
        + [(x, h - 1) for x in range(0, w, 10)]
        + [(0, y) for y in range(0, h, 10)]
        + [(w - 1, y) for y in range(0, h, 10)]
    )
    connected_bg = np.zeros((h, w), np.uint8)
    for bx, by in border_points:
        if seed_mask[by, bx] > 0 and connected_bg[by, bx] == 0:
            temp = seed_mask.copy()
            cv2.floodFill(temp, ff_mask, (bx, by), 128)
            connected_bg[temp == 128] = 255
            ff_mask[:] = 0

    # Fallback if floodfill missed any isolated green spots near edges
    fg_mask = 255 - connected_bg

    # Clean small specks
    kernel = np.ones((3, 3), np.uint8)
    fg_mask = cv2.morphologyEx(fg_mask, cv2.MORPH_OPEN, kernel, iterations=1)
    # Slightly soften edges for anti-aliasing
    alpha = cv2.GaussianBlur(fg_mask, (5, 5), 0)

    # Despill green fringe on semi-transparent border pixels
    r, g, b = rgb[:, :, 0].astype(np.float32), rgb[:, :, 1].astype(np.float32), rgb[:, :, 2].astype(np.float32)
    max_rb = np.maximum(r, b)
    edge_band = (alpha > 5) & (alpha < 245) & (g > max_rb)
    g[edge_band] = max_rb[edge_band]
    despilled = np.stack([r, g, b], axis=-1).clip(0, 255).astype(np.uint8)

    rgba = np.dstack([despilled, alpha])

    # Crop tightly around non-transparent pixels
    ys, xs = np.where(alpha > 20)
    if len(xs) == 0 or len(ys) == 0:
        return Image.fromarray(rgba, "RGBA")

    x1, x2 = max(0, int(xs.min()) - 12), min(w, int(xs.max()) + 12)
    y1, y2 = max(0, int(ys.min()) - 12), min(h, int(ys.max()) + 12)
    cropped = rgba[y1:y2, x1:x2]

    # Resize to a crisp standard height (e.g. 560px tall) while preserving aspect ratio
    ch, cw, _ = cropped.shape
    target_h = 540
    target_w = max(120, int(cw * (target_h / ch)))
    fg_pil = Image.fromarray(cropped, "RGBA").resize((target_w, target_h), Image.Resampling.LANCZOS)

    # Create final canvas with space at bottom for realistic soft ground shadow
    pad_bottom = 26
    canvas = Image.new("RGBA", (target_w, target_h + pad_bottom), (0, 0, 0, 0))

    # Draw soft elliptical ground shadow at feet
    shadow = np.zeros((target_h + pad_bottom, target_w, 4), dtype=np.uint8)
    cx = target_w // 2
    cy = target_h + 4
    cv2.ellipse(shadow, (cx, cy), (int(target_w * 0.34), 12), 0, 0, 360, (0, 0, 0, 175), -1)
    shadow = cv2.GaussianBlur(shadow, (21, 13), 0)
    shadow_pil = Image.fromarray(shadow, "RGBA")

    canvas = Image.alpha_composite(canvas, shadow_pil)
    canvas = Image.alpha_composite(canvas, fg_pil)
    return canvas


def build_prompt(entry: dict) -> str:
    name = entry.get("chief_minister") or entry.get("governor") or entry.get("governor_or_lg") or entry.get("administrator") or "Indian Leader"
    state = entry.get("name", "India")
    role = "Chief Minister" if entry.get("chief_minister") else "Governor"
    lower_name = name.lower()

    attire_hint = "formal Indian bandhgala coat with white churidar trousers and black dress shoes"
    if "yogi adityanath" in lower_name:
        attire_hint = "traditional saffron-orange kurta and dhoti robes with sandals"
    elif "bhagwant" in lower_name or "taranjit" in lower_name:
        attire_hint = "bright yellow/basanti Sikh turban, dark formal Nehru jacket over white kurta-pajama, and black dress shoes"
    elif "rekha gupta" in lower_name:
        attire_hint = "elegant formal Indian silk saree with neat pallu drape and formal footwear"
    elif "stalin" in lower_name or "vijayan" in lower_name or "rangasamy" in lower_name or "vijay" in lower_name:
        attire_hint = "crisp white South Indian shirt and white veshti (dhoti) with formal sandals"
    elif entry.get("index", 0) % 3 == 0:
        attire_hint = "formal dark navy Nehru waistcoat over crisp white kurta-pajama and black leather shoes"
    elif entry.get("index", 0) % 3 == 1:
        attire_hint = "tailored black bandhgala achkan jacket with white churidar trousers and polished black shoes"
    else:
        attire_hint = "crisp white khadi kurta-pajama with a classic brown/beige Nehru jacket and black shoes"

    return (
        f"Full-body studio photograph of a dignified Indian statesman/leader ({name}, {role} of {state}), "
        f"standing straight facing the camera, head to toe completely visible including shoes, "
        f"wearing {attire_hint}. "
        f"Isolated against a completely flat, uniform solid bright chroma-key green (#00FF00) background, "
        f"even studio lighting, sharp focus, photorealistic editorial portrait, no text, no props, no shadows on wall."
    )


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--test-one", action="store_true")
    parser.add_argument("--limit", type=int, default=36)
    args = parser.parse_args()

    load_env()
    client = genai.Client()

    out_dir = Path("public/assets/images/cm_governors/leaders")
    out_dir.mkdir(parents=True, exist_ok=True)

    with open("AFFAIRSCLOUD_CM_GOVERNORS_REELS/02_Content/Extracted_Source_Data.json", "r", encoding="utf-8") as f:
        data = json.load(f)

    entries = data.get("states", []) + data.get("union_territories", [])
    if args.test_one:
        entries = entries[:1]
    else:
        entries = entries[: args.limit]

    for idx, entry in enumerate(entries, 1):
        state = entry["name"]
        slug = state.lower().replace("&", "and").replace(" ", "_")
        out_path = out_dir / f"{slug}.png"
        if out_path.exists() and not args.test_one:
            print(f"[{idx}/{len(entries)}] Skipping existing {out_path.name}")
            continue

        prompt = build_prompt(entry)
        print(f"[{idx}/{len(entries)}] Generating cutout for {state} ...")
        try:
            resp = client.models.generate_content(
                model="gemini-2.5-flash-image",
                contents=prompt,
                config=types.GenerateContentConfig(
                    response_modalities=["IMAGE"],
                    image_config=types.ImageConfig(aspect_ratio="3:4"),
                ),
            )
            img_bytes = None
            for part in resp.candidates[0].content.parts:
                if part.inline_data is not None:
                    img_bytes = part.inline_data.data
                    break
            if img_bytes is None:
                raise RuntimeError("No image returned in response")
            cutout = remove_chroma_green_and_add_shadow(img_bytes)
            cutout.save(out_path, "PNG")
            print(f"  Saved {out_path} ({cutout.size})")
        except Exception as e:
            print(f"  ERROR for {state}: {e}")
        time.sleep(0.5)


if __name__ == "__main__":
    main()
