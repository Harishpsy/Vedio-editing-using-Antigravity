"""
Fast single-bundle preview renderer for DRDO Pinaka LRGR-120:
1. Bundles src/index.ts ONCE with --public-dir=.scoped_public/pinaka
2. Renders 8 mid-scene preview PNGs (1080x1920) with --gl=angle for crisp Three.js WebGL
3. Renders dedicated cover thumbnail (PinakaLRGRThumbnail)
4. Stitches labeled 4x2 contact sheet all_8_scenes_grid.png + copies to artifact dir
"""
import json
import os
import shutil
import subprocess
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "output", "pinaka-lrgr-2026")
PREV_DIR = os.path.join(OUT_DIR, "previews")
BUNDLE_DIR = os.path.join(OUT_DIR, "_bundle")
ART_DIR = r"C:\Users\Lenovo Desktop 03\.gemini\antigravity\brain\be4b4898-d96a-45fd-a8d9-89f015cef9cd\previews"
os.makedirs(PREV_DIR, exist_ok=True)
os.makedirs(ART_DIR, exist_ok=True)

with open(os.path.join(ROOT, "src", "data", "pinakaAudioManifest.json"), "r", encoding="utf-8") as f:
    manifest = json.load(f)

SCENES = [
    ("scene1", "s1_intro.png", "S01 | 0–3s | Intro"),
    ("scene2", "s2_announce.png", "S02 | 3–11s | Announcement"),
    ("scene3", "s3_overview.png", "S03 | 11–21s | Test + Odisha Map"),
    ("scene4", "s4_labs.png", "S04 | 21–31s | DRDO Labs"),
    ("scene5", "s5_specs_3d.png", "S05 | 31–43s | 3D Specs"),
    ("scene6", "s6_trials.png", "S06 | 43–54s | Launcher + Trials"),
    ("scene7", "s7_drdo.png", "S07 | 54–61s | About DRDO"),
    ("scene8", "s8_outro.png", "S08 | 61–69s | Outro CTA"),
]


def run(cmd):
    print(">>", " ".join(cmd))
    subprocess.run(cmd, check=True, cwd=ROOT, shell=(os.name == "nt"))


def main():
    # 1. Single fast scoped bundle
    if os.path.exists(BUNDLE_DIR):
        shutil.rmtree(BUNDLE_DIR)
    run([
        "npx", "remotion", "bundle", "src/index.ts",
        "--out-dir", BUNDLE_DIR,
        "--public-dir=.scoped_public/pinaka",
    ])

    # 2. Render 8 preview frames from mid-scene (so animations + active subtitles are clearly visible!)
    chunks = manifest.get("subtitleChunks", [])
    rendered = []
    for sid, fname, label in SCENES:
        sc = manifest["scenes"][sid]
        if sid == "scene1":
            f_idx = sc["startFrame"] + int(sc["durationFrames"] * 0.62)
        else:
            sc_chunks = [c for c in chunks if c["sceneId"] == sid]
            if sc_chunks:
                longest = max(sc_chunks, key=lambda c: len(c["words"]))
                f_idx = int(longest["startFrame"] + (longest["endFrame"] - longest["startFrame"]) * 0.88)
            else:
                f_idx = sc["startFrame"] + int(sc["durationFrames"] * 0.55)
        out_png = os.path.join(PREV_DIR, fname)
        gl_args = ["--gl=angle"] if sid == "scene5" else []
        run([
            "npx", "remotion", "still", BUNDLE_DIR, "PinakaLRGRReel", out_png,
            f"--frame={f_idx}",
            "--image-format=png",
            *gl_args,
        ])
        shutil.copy2(out_png, os.path.join(ART_DIR, fname))
        rendered.append((fname, f"{label} (f{f_idx})"))

    # 3. Stitch 4x2 overview grid contact sheet (thumbnail skipped per user feedback)
    tw, th, pad, hh = 460, 818, 22, 52
    cols, rows = 4, 2
    W = cols * tw + (cols + 1) * pad
    H = rows * (th + hh) + (rows + 1) * pad + 92
    canvas = Image.new("RGB", (W, H), (12, 14, 18))
    draw = ImageDraw.Draw(canvas)
    try:
        ft = ImageFont.truetype("segoeuib.ttf", 36)
        fl = ImageFont.truetype("segoeuib.ttf", 18)
    except Exception:
        ft = ImageFont.load_default()
        fl = ImageFont.load_default()
    draw.text((pad, 26), "DRDO Pinaka Long Range Guided Rocket (LRGR-120) — All 8 Scene Previews (1080×1920)", fill=(252, 211, 77), font=ft)

    for idx, (fname, label) in enumerate(rendered):
        r, c = divmod(idx, cols)
        x = pad + c * (tw + pad)
        y = 92 + pad + r * (th + hh + pad)
        draw.rounded_rectangle([x, y, x + tw, y + hh - 6], radius=10, fill=(22, 26, 34), outline=(252, 211, 77), width=2)
        draw.text((x + 12, y + 12), label, fill=(255, 255, 255), font=fl)
        im = Image.open(os.path.join(PREV_DIR, fname)).convert("RGB").resize((tw, th), Image.Resampling.LANCZOS)
        canvas.paste(im, (x, y + hh))
        draw.rectangle([x, y + hh, x + tw, y + hh + th], outline=(80, 92, 112), width=2)

    grid_ws = os.path.join(PREV_DIR, "all_8_scenes_grid.png")
    grid_art = os.path.join(ART_DIR, "all_8_scenes_grid.png")
    canvas.save(grid_ws, "PNG", optimize=True)
    canvas.save(grid_art, "PNG", optimize=True)
    print(f"DONE! Grid saved: {grid_ws} ({canvas.size})")


if __name__ == "__main__":
    main()
