"""
One-Command CareersCloud Reels Orchestrator (`studio` | `previews` | `render` | `remux` | `qa`).
Uses fast scoped bundling (`make_scoped_public.py`), JPEG-92 intermediate frames (~40% faster
than PNG on CPU), keeps `video_silent.mp4` separate for 2.8s audio remuxing, and always runs
the blind-spot-free `qa_verify_video.py` gate.

Usage:
  python scripts/reels_pipeline.py --spec projects/<topic>/spec.json --mode studio
  python scripts/reels_pipeline.py --spec projects/<topic>/spec.json --mode previews
  python scripts/reels_pipeline.py --spec projects/<topic>/spec.json --mode render
  python scripts/reels_pipeline.py --spec projects/<topic>/spec.json --mode remux
  python scripts/reels_pipeline.py --spec projects/<topic>/spec.json --mode qa
"""
import argparse
import json
import os
import subprocess
import sys
import imageio_ffmpeg
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
NPX = "npx.cmd" if os.name == "nt" else "npx"


def run(cmd: list[str]):
    print(">>", " ".join(cmd), flush=True)
    subprocess.run(cmd, check=True, cwd=ROOT)


def make_scoped(topic: str) -> str:
    run([sys.executable, "scripts/make_scoped_public.py", "--topic", topic])
    return os.path.join(".scoped_public", topic)


def mux_video(silent_mp4: str, audio_wav: str, final_mp4: str):
    run([
        FFMPEG, "-y", "-i", silent_mp4, "-i", audio_wav,
        "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
        "-movflags", "+faststart", "-shortest", final_mp4,
    ])


def stitch_previews(prev_dir: str, items: list[tuple[str, str]], out_name: str):
    cols = 3
    rows = (len(items) + cols - 1) // cols
    tw, th, pad, hh = 540, 960, 22, 50
    canvas = Image.new("RGB", (cols * tw + (cols + 1) * pad, rows * (th + hh) + (rows + 1) * pad + 72), (14, 15, 20))
    draw = ImageDraw.Draw(canvas)
    try:
        ft = ImageFont.truetype("segoeuib.ttf", 32)
        fl = ImageFont.truetype("segoeuib.ttf", 19)
    except Exception:
        ft = ImageFont.load_default()
        fl = ImageFont.load_default()
    draw.text((pad, 20), f"Preview Grid ({len(items)} Scenes — 1080x1920)", fill=(252, 211, 77), font=ft)
    for idx, (fname, lbl) in enumerate(items):
        r, c = divmod(idx, cols)
        x = pad + c * (tw + pad)
        y = 72 + pad + r * (th + hh + pad)
        draw.rounded_rectangle([x, y, x + tw, y + hh - 4], radius=10, fill=(26, 28, 36), outline=(252, 211, 77), width=2)
        draw.text((x + 12, y + 12), lbl, fill=(255, 255, 255), font=fl)
        im = Image.open(os.path.join(prev_dir, fname)).convert("RGB").resize((tw, th), Image.Resampling.LANCZOS)
        canvas.paste(im, (x, y + hh))
    out_p = os.path.join(prev_dir, out_name)
    canvas.save(out_p, "PNG", optimize=True)
    print(f"[GRID] {out_p}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--spec", required=True)
    ap.add_argument("--mode", choices=["studio", "previews", "render", "remux", "qa"], required=True)
    ap.add_argument("--concurrency", type=int, default=6)
    ap.add_argument("--jpeg-quality", type=int, default=92)
    args = ap.parse_args()

    with open(args.spec, "r", encoding="utf-8") as f:
        spec = json.load(f)

    topic = spec["topic"]
    comp_id = spec["compositionId"]
    out_dir = os.path.join(ROOT, "output", topic)
    os.makedirs(out_dir, exist_ok=True)
    silent_mp4 = os.path.join(out_dir, "video_silent.mp4")
    audio_wav = os.path.join(out_dir, "final_mix.wav")
    final_mp4 = os.path.join(out_dir, spec.get("outputFile", f"{topic}_final.mp4"))
    manifest_p = os.path.join(ROOT, "src", "data", f"{topic}AudioManifest.json")
    bundle_dir = os.path.join("output", topic, "_bundle_fast")

    if args.mode == "studio":
        pub = make_scoped(topic)
        run([NPX, "remotion", "studio", "src/index.ts", f"--public-dir={pub}"])
        return

    if args.mode == "previews":
        pub = make_scoped(topic)
        run([NPX, "remotion", "bundle", "src/index.ts", f"--public-dir={pub}", f"--out-dir={bundle_dir}"])
        with open(manifest_p, "r", encoding="utf-8") as f:
            m = json.load(f)
        prev_dir = os.path.join(out_dir, "previews")
        os.makedirs(prev_dir, exist_ok=True)
        items = []
        for sid, win in m["scenes"].items():
            mid = win["startFrame"] + int(win["durationFrames"] * 0.55)
            fn = f"{sid}.png"
            run([NPX, "remotion", "still", bundle_dir, comp_id, os.path.join(prev_dir, fn), f"--frame={mid}"])
            items.append((fn, f"{sid.upper()} | {win['startSec']:.1f}-{win['endSec']:.1f}s (f{mid})"))
        stitch_previews(prev_dir, items, f"all_{len(items)}_scenes_grid.png")
        return

    if args.mode == "render":
        pub = make_scoped(topic)
        run([NPX, "remotion", "bundle", "src/index.ts", f"--public-dir={pub}", f"--out-dir={bundle_dir}"])
        run([
            NPX, "remotion", "render", bundle_dir, comp_id, silent_mp4,
            "--codec=h264", "--image-format=jpeg", f"--jpeg-quality={args.jpeg_quality}",
            "--pixel-format=yuv420p", "--crf=16", f"--concurrency={args.concurrency}",
        ])
        mux_video(silent_mp4, audio_wav, final_mp4)
        run([sys.executable, "scripts/qa_verify_video.py", "--video", final_mp4, "--manifest", manifest_p, "--audio", audio_wav, "--out", os.path.join(out_dir, "qa_verify")])
        return

    if args.mode == "remux":
        if not os.path.exists(silent_mp4):
            raise FileNotFoundError(f"Missing {silent_mp4} — run --mode render first")
        mux_video(silent_mp4, audio_wav, final_mp4)
        run([sys.executable, "scripts/qa_verify_video.py", "--video", final_mp4, "--manifest", manifest_p, "--audio", audio_wav, "--out", os.path.join(out_dir, "qa_verify")])
        return

    if args.mode == "qa":
        run([sys.executable, "scripts/qa_verify_video.py", "--video", final_mp4, "--manifest", manifest_p, "--audio", audio_wav, "--out", os.path.join(out_dir, "qa_verify")])


if __name__ == "__main__":
    main()
