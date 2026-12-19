import io
import json
import re
from pathlib import Path

from PIL import Image
from fix_bust_cutouts import try_make_bust


def norm(s: str) -> str:
    return re.sub(r"[^a-z0-9]", "", s.lower())


def main():
    photos_dir = Path("Photo's")
    out_dir = Path("public/assets/images/cm_governors/leaders")
    out_dir.mkdir(parents=True, exist_ok=True)

    photos = {norm(p.stem): p for p in photos_dir.glob("*.png")}
    with open("AFFAIRSCLOUD_CM_GOVERNORS_REELS/02_Content/Extracted_Source_Data.json", "r", encoding="utf-8") as f:
        data = json.load(f)

    entries = data.get("states", []) + data.get("union_territories", [])
    used = 0
    missing = []

    for e in entries:
        state = e["name"]
        slug = state.lower().replace("&", "and").replace(" ", "_")
        primary = e.get("chief_minister") or e.get("administrator") or e.get("governor_or_lg") or e.get("governor") or ""
        p_norm = norm(primary)

        match_path = None
        for k, path in photos.items():
            if p_norm == k or p_norm in k or k in p_norm:
                match_path = path
                break
        if not match_path:
            parts = primary.lower().split()
            if len(parts) >= 2:
                tail = norm(" ".join(parts[-2:]))
                for k, path in photos.items():
                    if tail in k:
                        match_path = path
                        break

        if not match_path:
            missing.append((state, primary))
            print(f"MISSING: {state} ({primary})")
            continue

        raw_bytes = match_path.read_bytes()
        res = try_make_bust(raw_bytes, target_h=760)
        if res:
            out_img, _ = res
            out_img.save(out_dir / f"{slug}.png", "PNG")
            used += 1
            print(f"OK [{used}]: {state} -> {match_path.name} ({out_img.size})")
        else:
            # Fallback: save as-is if rembg returned empty
            Image.open(io.BytesIO(raw_bytes)).convert("RGBA").save(out_dir / f"{slug}.png", "PNG")
            used += 1
            print(f"OK (raw) [{used}]: {state} -> {match_path.name}")

    print(f"\nProcessed {used}/36 from Photo's/. Missing: {len(missing)}")
    for st, pr in missing:
        print(f"  - {st}: {pr}")


if __name__ == "__main__":
    main()
