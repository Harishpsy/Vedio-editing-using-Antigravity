"""Composite the official CareersCloud logo onto any generated or edited raster image."""

import argparse
import os
import shutil
import subprocess
import tempfile
from PIL import Image, ImageFilter

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMAGES_DIR = os.path.join(ROOT_DIR, "public", "assets", "images")
CACHE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".cache")

LOGO_SVGS = {
    "dark": os.path.join(IMAGES_DIR, "Final Logo Svg white (1).svg"),
    "light": os.path.join(IMAGES_DIR, "official_logo.svg"),
}


def _rasterize_svg_with_browser(svg_path: str, png_path: str, width: int = 1200) -> bool:
    """Rasterize an SVG with transparent background using headless Edge or Chrome."""
    edge_default = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
    browser = (
        shutil.which("msedge")
        or shutil.which("chrome")
        or (edge_default if os.path.exists(edge_default) else None)
    )
    if not browser:
        return False

    height = int(width * 1080 / 1920)
    svg_url = "file:///" + svg_path.replace("\\", "/")
    html = (
        "<!doctype html><html><body style='margin:0;background:transparent;'>"
        f"<img src='{svg_url}' style='width:{width}px;height:{height}px;object-fit:contain;'/>"
        "</body></html>"
    )
    with tempfile.NamedTemporaryFile("w", suffix=".html", delete=False, encoding="utf-8") as tmp:
        tmp.write(html)
        html_path = tmp.name

    try:
        subprocess.run(
            [
                browser,
                "--headless",
                "--disable-gpu",
                "--default-background-color=00000000",
                f"--window-size={width},{height}",
                f"--screenshot={png_path}",
                "file:///" + html_path.replace("\\", "/"),
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        return os.path.exists(png_path)
    except Exception:
        return False
    finally:
        if os.path.exists(html_path):
            os.remove(html_path)


def get_logo_image(variant: str = "dark") -> Image.Image:
    """Load the official logo as a cropped RGBA PIL Image, rasterizing & caching if needed."""
    os.makedirs(CACHE_DIR, exist_ok=True)
    cached_png = os.path.join(CACHE_DIR, f"logo_{variant}.png")
    svg_path = LOGO_SVGS[variant]

    if not os.path.exists(cached_png):
        rendered = False
        try:
            import cairosvg  # type: ignore

            cairosvg.svg2png(url=svg_path, write_to=cached_png, output_width=1200)
            rendered = True
        except ImportError:
            rendered = _rasterize_svg_with_browser(svg_path, cached_png, width=1200)

        if not rendered:
            raise RuntimeError(
                f"Could not rasterize {svg_path}. Install 'cairosvg' or ensure Edge/Chrome is available."
            )

    logo = Image.open(cached_png).convert("RGBA")
    bbox = logo.getbbox()
    return logo.crop(bbox) if bbox else logo


def add_logo_to_image(
    input_path: str,
    output_path: str | None = None,
    variant: str = "dark",
    position: str = "top-left",
    width_ratio: float = 0.24,
    padding_ratio: float = 0.04,
) -> str:
    """Overlay the official CareersCloud logo onto a PNG/JPG image."""
    base = Image.open(input_path).convert("RGBA")
    logo = get_logo_image(variant)

    target_w = max(80, int(base.width * width_ratio))
    target_h = max(1, int(logo.height * (target_w / logo.width)))
    logo_resized = logo.resize((target_w, target_h), Image.Resampling.LANCZOS)

    pad = int(min(base.width, base.height) * padding_ratio)
    if position == "top-left":
        x, y = pad, pad
    elif position == "top-right":
        x, y = base.width - target_w - pad, pad
    elif position == "bottom-left":
        x, y = pad, base.height - target_h - pad
    elif position == "bottom-right":
        x, y = base.width - target_w - pad, base.height - target_h - pad
    elif position == "bottom-center":
        x, y = (base.width - target_w) // 2, base.height - target_h - pad
    else:
        raise ValueError(f"Unsupported position: {position}")

    shadow_alpha = logo_resized.split()[3].point(lambda a: int(a * 0.55))
    shadow = Image.new("RGBA", logo_resized.size, (0, 0, 0, 0))
    shadow.putalpha(shadow_alpha)
    shadow = shadow.filter(ImageFilter.GaussianBlur(radius=6))

    base.alpha_composite(shadow, (x, y + 4))
    base.alpha_composite(logo_resized, (x, y))

    dest = output_path or input_path
    if dest.lower().endswith((".jpg", ".jpeg")):
        base.convert("RGB").save(dest, quality=95)
    else:
        base.save(dest)
    return dest


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Add CareersCloud logo to an image.")
    parser.add_argument("input", help="Path to input PNG/JPG image")
    parser.add_argument("-o", "--output", help="Output path (defaults to overwriting input)")
    parser.add_argument("--variant", choices=["dark", "light"], default="dark")
    parser.add_argument(
        "--position",
        choices=["top-left", "top-right", "bottom-left", "bottom-right", "bottom-center"],
        default="top-left",
    )
    parser.add_argument("--width-ratio", type=float, default=0.24)
    args = parser.parse_args()

    out = add_logo_to_image(
        args.input,
        output_path=args.output,
        variant=args.variant,
        position=args.position,
        width_ratio=args.width_ratio,
    )
    print(f"Saved branded image to: {out}")
