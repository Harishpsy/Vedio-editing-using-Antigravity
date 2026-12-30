"""
Reusable scoped-bundle helper for 5-10x faster Remotion preview & final renders.
Copies ONLY the shared brand logos + the requested topic's images/audio into a tiny
temporary public directory instead of bundling all 20+ archived projects inside public/.

Usage:
  python scripts/make_scoped_public.py --topic sthdr
Then pass `--public-dir=.scoped_public/sthdr` to `npx remotion bundle` or `still` or `render`.
"""
import argparse
import os
import shutil

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHARED_FILES = [
    os.path.join("assets", "images", "Final Logo Svg white (1).svg"),
    os.path.join("assets", "images", "official_logo.svg"),
]


def copy_if_exists(src: str, dst: str):
    if os.path.isdir(src):
        if os.path.exists(dst):
            shutil.rmtree(dst)
        shutil.copytree(src, dst)
        return sum(os.path.getsize(os.path.join(r, f)) for r, _, fs in os.walk(dst) for f in fs)
    elif os.path.isfile(src):
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        shutil.copy2(src, dst)
        return os.path.getsize(src)
    return 0


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--topic", required=True, help="Subfolder name under public/assets/images/ and public/assets/audio/")
    args = ap.parse_args()

    out_pub = os.path.join(ROOT, ".scoped_public", args.topic)
    os.makedirs(out_pub, exist_ok=True)
    total = 0

    for rel in SHARED_FILES:
        total += copy_if_exists(os.path.join(ROOT, "public", rel), os.path.join(out_pub, rel))

    for kind in ("images", "audio"):
        rel = os.path.join("assets", kind, args.topic)
        total += copy_if_exists(os.path.join(ROOT, "public", rel), os.path.join(out_pub, rel))

    print(f"Scoped public dir ready: {out_pub} ({total/1024/1024:.2f} MB)")


if __name__ == "__main__":
    main()
