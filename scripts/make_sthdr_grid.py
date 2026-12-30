import os
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PREV_DIR = os.path.join(ROOT, "output", "sthdr-2025", "previews")
ART_DIR = r"C:\Users\Lenovo Desktop 03\.gemini\antigravity\brain\8f1d0414-f42c-4435-9584-ca1273849efe\previews"
os.makedirs(ART_DIR, exist_ok=True)

ITEMS = [
    ("s1_intro.png", "SCENE 01 | 00:00–00:03 | CareersCloud Intro (f58)"),
    ("s2_announce.png", "SCENE 02 | 00:03–00:11 | ST-HDR 2025 Release (f249)"),
    ("s3_overview.png", "SCENE 03 | 00:11–00:21 | Report Overview (f527)"),
    ("s4_top_states.png", "SCENE 04 | 00:21–00:32 | Top 5 States (f852)"),
    ("s5_parameters.png", "SCENE 05 | 00:32–00:41 | 3 Core Parameters (f1139)"),
    ("s6_sikkim.png", "SCENE 06 | 00:41–00:49 | Sikkim Profile (f1389)"),
    ("s7_regional.png", "SCENE 07 | 00:49–00:59 | Regional & Poverty (f1667)"),
    ("s8_ihd.png", "SCENE 08 | 00:59–01:05 | About IHD (f1879)"),
    ("s9_outro.png", "SCENE 09 | 01:05–01:09 | Outro CTA (f2023)"),
]

tw, th = 540, 960
pad = 24
header_h = 56
cols, rows = 3, 3
W = cols * tw + (cols + 1) * pad
H = rows * (th + header_h) + (rows + 1) * pad + 90

canvas = Image.new("RGB", (W, H), (14, 15, 20))
draw = ImageDraw.Draw(canvas)

try:
    font_title = ImageFont.truetype("segoeui.ttf", 40)
    font_lbl = ImageFont.truetype("segoeuib.ttf", 21)
except Exception:
    font_title = ImageFont.load_default()
    font_lbl = ImageFont.load_default()

draw.text((pad, 24), "ST-HDR 2025 (Sikkim 0.89)  —  All 9 Scene Preview Frames (1080×1920)", fill=(252, 211, 77), font=font_title)

for idx, (fname, label) in enumerate(ITEMS):
    r, c = divmod(idx, cols)
    x = pad + c * (tw + pad)
    y = 90 + pad + r * (th + header_h + pad)
    # Header bar
    draw.rounded_rectangle([x, y, x + tw, y + header_h - 6], radius=10, fill=(26, 28, 36), outline=(252, 211, 77), width=2)
    draw.text((x + 14, y + 11), label, fill=(255, 255, 255), font=font_lbl)
    # Frame image
    img_path = os.path.join(PREV_DIR, fname)
    im = Image.open(img_path).convert("RGB").resize((tw, th), Image.Resampling.LANCZOS)
    canvas.paste(im, (x, y + header_h))
    draw.rectangle([x, y + header_h, x + tw, y + header_h + th], outline=(80, 90, 110), width=2)

out_ws = os.path.join(PREV_DIR, "all_9_scenes_grid.png")
out_art = os.path.join(ART_DIR, "all_9_scenes_grid.png")
canvas.save(out_ws, "PNG", optimize=True)
canvas.save(out_art, "PNG", optimize=True)
print("Saved grid:", out_ws, canvas.size)
