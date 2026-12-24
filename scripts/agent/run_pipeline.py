"""CareersCloud End-to-End Current Affairs Video Agent Pipeline CLI."""

import argparse
import json
import os
import shutil
import subprocess
import sys

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(os.path.dirname(SCRIPT_DIR))
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

from schema import load_spec
from asset_fetcher import fetch_assets_for_spec
from voice_engine import build_audio_and_manifest
from muxer import mux_video_and_audio


def write_render_props(spec: dict, root_dir: str) -> str:
    slug = spec["slug"]
    proj_dir = os.path.join(root_dir, "projects", slug)
    asset_manifest_path = os.path.join(root_dir, "public", "assets", "images", slug, "manifest.json")
    audio_manifest_path = os.path.join(proj_dir, "audio_manifest.json")

    asset_map = {}
    if os.path.exists(asset_manifest_path):
        with open(asset_manifest_path, "r", encoding="utf-8") as f:
            asset_map = json.load(f)

    audio_manifest = {}
    if os.path.exists(audio_manifest_path):
        with open(audio_manifest_path, "r", encoding="utf-8") as f:
            audio_manifest = json.load(f)

    props = {
        "spec": spec,
        "assetMap": asset_map,
        "audioManifest": audio_manifest,
    }
    props_path = os.path.join(proj_dir, "render_props.json")
    with open(props_path, "w", encoding="utf-8") as f:
        json.dump(props, f, indent=2)
    print(f"Wrote render props: {props_path}", flush=True)
    return props_path


def _copy_public_path(src: str, dest: str) -> None:
    if not os.path.exists(src):
        return
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    if os.path.isdir(src):
        if os.path.exists(dest):
            shutil.rmtree(dest)
        shutil.copytree(src, dest)
        return
    shutil.copy2(src, dest)


def sync_bundle_public(root_dir: str, bundle_dir: str, slug: str) -> None:
    """Copy freshly fetched job assets into a reused Remotion bundle."""
    public_src = os.path.join(root_dir, "public")
    public_dst = os.path.join(bundle_dir, "public")
    for rel in (
        os.path.join("assets", "images", slug),
        os.path.join("assets", "audio", slug),
        os.path.join("assets", "brands"),
    ):
        _copy_public_path(os.path.join(public_src, rel), os.path.join(public_dst, rel))
    print(f"[bundle] synced public assets for {slug}", flush=True)


def ensure_bundle(root_dir: str, bundle_dir: str) -> str:
    """Bundle Remotion project once and reuse across all preview stills and the full render."""
    index_html = os.path.join(bundle_dir, "index.html")
    if os.path.exists(index_html):
        print(f"[bundle] reusing {bundle_dir}", flush=True)
        return bundle_dir
    os.makedirs(bundle_dir, exist_ok=True)
    cmd = f'npx remotion bundle src/index.ts --out-dir="{bundle_dir}"'
    print(f"[bundle] {cmd}", flush=True)
    subprocess.run(cmd, cwd=root_dir, shell=True, check=True)
    return bundle_dir


def render_previews(spec: dict, props_path: str, root_dir: str, bundle_dir: str) -> None:
    slug = spec["slug"]
    audio_manifest_path = os.path.join(root_dir, "projects", slug, "audio_manifest.json")
    with open(audio_manifest_path, "r", encoding="utf-8") as f:
        audio_manifest = json.load(f)

    previews_dir = os.path.join(root_dir, "output", slug, "previews")
    os.makedirs(previews_dir, exist_ok=True)
    scenes = list(audio_manifest.get("scenes", {}).items())
    # Pick up to 4 representative scenes (intro, middle, bio/data, closing)
    picks = scenes[:1] + scenes[1::max(1, len(scenes) // 3)][:2] + scenes[-1:]
    seen = set()
    for sid, win in picks:
        if sid in seen:
            continue
        seen.add(sid)
        mid = win["startFrame"] + max(1, win["durationFrames"] // 2)
        out_png = os.path.join(previews_dir, f"{sid}.png")
        print(f"[preview] {sid} @ frame {mid} -> {out_png}", flush=True)
        subprocess.run(
            f'npx remotion still "{bundle_dir}" DynamicCurrentAffairs "{out_png}" --props="{props_path}" --frame={mid}',
            cwd=root_dir,
            shell=True,
            check=True,
        )


def render_full_video(
    spec: dict,
    props_path: str,
    root_dir: str,
    bundle_dir: str,
    crf: int = 20,
    concurrency: int = 2,
    image_format: str = "jpeg",
    jpeg_quality: int = 90,
) -> str:
    slug = spec["slug"]
    out_dir = os.path.join(root_dir, "output", slug)
    os.makedirs(out_dir, exist_ok=True)
    silent_mp4 = os.path.join(out_dir, "video_silent.mp4")
    fmt_flags = (
        f'--image-format=jpeg --jpeg-quality={jpeg_quality}'
        if image_format == "jpeg"
        else "--image-format=png"
    )
    cmd = (
        f'npx remotion render "{bundle_dir}" DynamicCurrentAffairs "{silent_mp4}" '
        f'--codec=h264 {fmt_flags} --pixel-format=yuv420p '
        f'--crf={crf} --concurrency={concurrency} --props="{props_path}"'
    )
    print(f"[render] {cmd}", flush=True)
    subprocess.run(cmd, cwd=root_dir, shell=True, check=True)
    return silent_mp4


def main() -> None:
    parser = argparse.ArgumentParser(description="CareersCloud End-to-End Current Affairs Video Agent")
    parser.add_argument("--spec", required=True, help="Path to video_spec.json")
    parser.add_argument(
        "--stage",
        default="all",
        choices=["all", "validate", "fetch", "audio", "props", "previews", "render", "mux"],
        help="Pipeline stage to execute",
    )
    parser.add_argument("--voice-profile", default=None, help="Override voice profile folder under voices/")
    parser.add_argument("--force-fetch", action="store_true", help="Re-download existing images")
    parser.add_argument("--dry-run-audio", action="store_true", help="Create silent estimated-duration audio for testing")
    parser.add_argument("--crf", type=int, default=20, help="H.264 CRF quality (default 20 for fast crisp Reels/Shorts)")
    parser.add_argument("--image-format", default="jpeg", choices=["jpeg", "png"], help="Frame capture format (jpeg is faster)")
    parser.add_argument("--jpeg-quality", type=int, default=90)
    parser.add_argument("--concurrency", type=int, default=2)
    parser.add_argument("--skip-previews", action="store_true", help="Skip preview stills when running --stage all")
    args = parser.parse_args()

    spec_path = args.spec if os.path.isabs(args.spec) else os.path.join(ROOT_DIR, args.spec)
    spec = load_spec(spec_path)
    slug = spec["slug"]
    print(f"[OK] Validated spec: {spec['title']} (slug={slug})", flush=True)

    if args.stage == "validate":
        return

    if args.stage in ("all", "fetch"):
        fetch_assets_for_spec(spec, ROOT_DIR, force=args.force_fetch)

    if args.stage in ("all", "audio"):
        build_audio_and_manifest(
            spec,
            ROOT_DIR,
            voice_profile=args.voice_profile,
            dry_run=args.dry_run_audio,
        )

    props_path = os.path.join(ROOT_DIR, "projects", slug, "render_props.json")
    if args.stage in ("all", "props", "previews", "render"):
        props_path = write_render_props(spec, ROOT_DIR)

    bundle_dir = os.path.join(ROOT_DIR, "output", slug, "_bundle")
    if args.stage in ("all", "previews", "render"):
        bundle_dir = ensure_bundle(ROOT_DIR, bundle_dir)
        sync_bundle_public(ROOT_DIR, bundle_dir, slug)

    if (args.stage == "previews") or (args.stage == "all" and not args.skip_previews):
        render_previews(spec, props_path, ROOT_DIR, bundle_dir)

    silent_mp4 = os.path.join(ROOT_DIR, "output", slug, "video_silent.mp4")
    if args.stage in ("all", "render"):
        silent_mp4 = render_full_video(
            spec,
            props_path,
            ROOT_DIR,
            bundle_dir,
            crf=args.crf,
            concurrency=args.concurrency,
            image_format=args.image_format,
            jpeg_quality=args.jpeg_quality,
        )

    if args.stage in ("all", "mux"):
        audio_wav = os.path.join(ROOT_DIR, "public", "assets", "audio", slug, "final_mix.wav")
        final_mp4 = os.path.join(ROOT_DIR, "output", slug, f"{slug}.mp4")
        mux_video_and_audio(silent_mp4, audio_wav, final_mp4)


if __name__ == "__main__":
    main()
