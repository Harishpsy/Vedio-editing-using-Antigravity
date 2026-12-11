import os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = r"C:/Users/CareersCloud/.gemini/antigravity/brain/1a1c520a-d89c-4d67-910a-6f6077282aed/.user_uploaded/media_1796898807665_7dbdf635.jpg"
OUT_DIR = os.path.join(ROOT, "public", "assets", "images", "issf")
os.makedirs(OUT_DIR, exist_ok=True)

img = Image.open(SRC).convert("RGB")

# Save full infographic reference
img.save(os.path.join(OUT_DIR, "infographic_full.jpg"), quality=95)

crops = {
    # (left, top, right, bottom) on 1024x1024
    "esha_singh_award.png": (38, 0, 280, 250),
    "shahu_tushar_mane.png": (728, 14, 916, 252),
    "issf_logo.png": (904, 0, 1022, 138),
    "esha_singh_aiming.png": (0, 650, 255, 890),
    "rome_skyline.png": (0, 882, 1024, 1024),
    "rome_awards_stage.png": (260, 178, 740, 295),
}

for name, box in crops.items():
    crop = img.crop(box)
    # Upscale 2x with LANCZOS for crisp rendering on 1080x1920
    up = crop.resize((crop.width * 2, crop.height * 2), Image.Resampling.LANCZOS)
    out_path = os.path.join(OUT_DIR, name)
    up.save(out_path)
    print(f"Saved {name}: {up.size}")
