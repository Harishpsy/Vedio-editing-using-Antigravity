"""CareersCloud Reels Agent v2 — Stage-Gated Pipeline Orchestrator.

Stages:
  validate         -> schema check
  fetch            -> Wikimedia Category-first + Vision QA + assets_contact_sheet.png
  previews         -> instant estimated manifest + scoped bundle + ALL scene stills + grid + thumbnail.png
  plan_and_preview -> fetch -> previews -> STOP at Approval Gate (`status=awaiting_approval`)
  audio            -> local F5-TTS CPU or `--skip-tts` Colab T4 WAVs + optional `--bgm` + Whisper sync
  render           -> scoped JPEG-92 render (`crf=16`) + thumbnail.png
  mux              -> FFmpeg AAC 192 kbps +faststart
  qa               -> blind-spot-free `scripts/qa_verify_video.py` (audio + overlap + mid-speech OCR)
  approve_and_build-> audio -> props -> render -> mux -> qa
  all              -> fetch -> previews -> audio -> props -> render -> mux -> qa (headless --auto mode)
"""

import argparse
import copy
import json
import os
import subprocess
import sys
import time
from typing import Any, Dict, Optional
from PIL import Image, ImageDraw, ImageFont

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
SCRIPTS_DIR = os.path.dirname(SCRIPT_DIR)
ROOT_DIR = os.path.dirname(SCRIPTS_DIR)
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

from schema import load_spec, to_reels_spec
from asset_fetcher import fetch_assets_for_spec
from voice_engine import build_audio_and_manifest, build_preview_manifest, compute_spotlight_frames
from muxer import mux_video_and_audio

NPX = "npx.cmd" if os.name == "nt" else "npx"


def _write_state(root_dir: str, slug: str, status: str, extra: Optional[Dict[str, Any]] = None) -> None:
    proj_dir = os.path.join(root_dir, "projects", slug)
    os.makedirs(proj_dir, exist_ok=True)
    p = os.path.join(proj_dir, "job_state.json")
    cur: Dict[str, Any] = {}
    if os.path.exists(p):
        try:
            with open(p, "r", encoding="utf-8") as f:
                cur = json.load(f)
        except Exception:
            cur = {}
    cur.update({"slug": slug, "status": status, "updatedAt": int(time.time())})
    if extra:
        cur.update(extra)
    with open(p, "w", encoding="utf-8") as f:
        json.dump(cur, f, indent=2)


def _run_cmd(cmd: list[str], cwd: str) -> None:
    print(">>", " ".join(cmd), flush=True)
    subprocess.run(cmd, cwd=cwd, check=True)


def make_scoped_public(slug: str, root_dir: str) -> str:
    _run_cmd([sys.executable, os.path.join(SCRIPTS_DIR, "make_scoped_public.py"), "--topic", slug], cwd=root_dir)
    return os.path.join(root_dir, ".scoped_public", slug)


def ensure_bundle(root_dir: str, slug: str, bundle_dir: str, force: bool = False) -> str:
    pub_dir = make_scoped_public(slug, root_dir)
    index_html = os.path.join(bundle_dir, "index.html")
    if os.path.exists(index_html) and not force:
        print(f"[bundle] reusing {bundle_dir}", flush=True)
        return bundle_dir
    os.makedirs(bundle_dir, exist_ok=True)
    _run_cmd(
        [NPX, "remotion", "bundle", "src/index.ts", f"--public-dir={pub_dir}", f"--out-dir={bundle_dir}"],
        cwd=root_dir,
    )
    return bundle_dir


def write_render_props(spec: Dict[str, Any], root_dir: str, manifest_name: str = "audio_manifest.json") -> str:
    slug = spec["slug"]
    proj_dir = os.path.join(root_dir, "projects", slug)
    os.makedirs(proj_dir, exist_ok=True)
    asset_manifest_path = os.path.join(root_dir, "public", "assets", "images", slug, "manifest.json")
    audio_manifest_path = os.path.join(proj_dir, manifest_name)
    if not os.path.exists(audio_manifest_path):
        fallback = os.path.join(proj_dir, "preview_manifest.json")
        if os.path.exists(fallback):
            audio_manifest_path = fallback

    asset_map: Dict[str, str] = {}
    if os.path.exists(asset_manifest_path):
        with open(asset_manifest_path, "r", encoding="utf-8") as f:
            asset_map = json.load(f)

    audio_manifest: Dict[str, Any] = {}
    if os.path.exists(audio_manifest_path):
        with open(audio_manifest_path, "r", encoding="utf-8") as f:
            audio_manifest = json.load(f)

    spec_copy = copy.deepcopy(spec)
    spot_map = compute_spotlight_frames(spec_copy, audio_manifest)
    for sc in spec_copy.get("scenes", []):
        if sc["id"] in spot_map:
            sc["spotlightFrames"] = spot_map[sc["id"]]

    props = {
        "spec": spec_copy,
        "assetMap": asset_map,
        "audioManifest": audio_manifest,
    }
    props_path = os.path.join(proj_dir, "render_props.json")
    with open(props_path, "w", encoding="utf-8") as f:
        json.dump(props, f, indent=2, ensure_ascii=False)
    print(f"Wrote render props: {props_path}", flush=True)
    return props_path


def _stitch_grid(previews_dir: str, items: list[tuple[str, str]], out_name: str) -> str:
    cols = min(3, max(1, len(items)))
    rows = (len(items) + cols - 1) // cols
    tw, th, pad, hh = 540, 960, 22, 50
    canvas = Image.new("RGB", (cols * tw + (cols + 1) * pad, rows * (th + hh) + (rows + 1) * pad + 72), (14, 15, 20))
    draw = ImageDraw.Draw(canvas)
    try:
        ft = ImageFont.truetype("segoeuib.ttf", 30)
        fl = ImageFont.truetype("segoeuib.ttf", 18)
    except Exception:
        ft = ImageFont.load_default()
        fl = ImageFont.load_default()
    draw.text((pad, 20), f"All {len(items)} Scene Previews — 1080x1920 (Symmetric 116px Safe)", fill=(252, 211, 77), font=ft)
    for idx, (fname, lbl) in enumerate(items):
        r, c = divmod(idx, cols)
        x = pad + c * (tw + pad)
        y = 72 + pad + r * (th + hh + pad)
        draw.rounded_rectangle([x, y, x + tw, y + hh - 4], radius=10, fill=(26, 28, 36), outline=(252, 211, 77), width=2)
        draw.text((x + 12, y + 12), lbl, fill=(255, 255, 255), font=fl)
        im = Image.open(os.path.join(previews_dir, fname)).convert("RGB").resize((tw, th), Image.Resampling.LANCZOS)
        canvas.paste(im, (x, y + hh))
    out_p = os.path.join(previews_dir, out_name)
    canvas.save(out_p, "PNG", optimize=True)
    print(f"[GRID] {out_p}", flush=True)
    return out_p


def render_previews_and_thumb(spec: Dict[str, Any], props_path: str, root_dir: str, bundle_dir: str) -> Dict[str, str]:
    slug = spec["slug"]
    with open(props_path, "r", encoding="utf-8") as f:
        props = json.load(f)
    audio_manifest = props["audioManifest"]
    chunks = audio_manifest.get("subtitleChunks", [])

    out_dir = os.path.join(root_dir, "output", slug)
    previews_dir = os.path.join(out_dir, "previews")
    os.makedirs(previews_dir, exist_ok=True)

    items = []
    for idx, (sid, win) in enumerate(audio_manifest.get("scenes", {}).items(), start=1):
        # Sample strictly mid-speech inside scene so subtitles & cards appear realistically
        sc_chunks = [c for c in chunks if c.get("sceneId") == sid]
        if sc_chunks:
            longest = max(sc_chunks, key=lambda c: len(c.get("words", [])))
            mid_f = (int(longest["startFrame"]) + int(longest["endFrame"])) // 2
        else:
            mid_f = int(win["startFrame"]) + max(1, int(win["durationFrames"] * 0.55))
        mid_f = max(int(win["startFrame"]) + 2, min(int(win["endFrame"]) - 2, mid_f))
        fn = f"s{idx}_{sid}.png"
        out_png = os.path.join(previews_dir, fn)
        print(f"[preview] {sid} @ frame {mid_f} -> {out_png}", flush=True)
        _run_cmd(
            [NPX, "remotion", "still", bundle_dir, "DynamicCurrentAffairs", out_png, f"--props={props_path}", f"--frame={mid_f}"],
            cwd=root_dir,
        )
        items.append((fn, f"S{idx} {sid.upper()} | {win['startSec']:.1f}-{win['endSec']:.1f}s"))

    grid_path = _stitch_grid(previews_dir, items, f"all_{len(items)}_scenes_grid.png")
    thumb_path = os.path.join(out_dir, "thumbnail.png")
    print(f"[thumb] -> {thumb_path}", flush=True)
    _run_cmd(
        [NPX, "remotion", "still", bundle_dir, "DynamicThumbnail", thumb_path, f"--props={props_path}", "--frame=0"],
        cwd=root_dir,
    )
    return {"grid_path": grid_path, "thumbnail_path": thumb_path, "previews_dir": previews_dir}


def render_full_video(
    spec: Dict[str, Any],
    props_path: str,
    root_dir: str,
    bundle_dir: str,
    crf: int = 16,
    concurrency: int = 6,
    image_format: str = "jpeg",
    jpeg_quality: int = 92,
) -> str:
    slug = spec["slug"]
    out_dir = os.path.join(root_dir, "output", slug)
    os.makedirs(out_dir, exist_ok=True)
    silent_mp4 = os.path.join(out_dir, "video_silent.mp4")
    cmd = [
        NPX, "remotion", "render", bundle_dir, "DynamicCurrentAffairs", silent_mp4,
        "--codec=h264",
        f"--image-format={image_format}",
        "--pixel-format=yuv420p",
        f"--crf={crf}",
        f"--concurrency={concurrency}",
        f"--props={props_path}",
    ]
    if image_format == "jpeg":
        cmd.append(f"--jpeg-quality={jpeg_quality}")
    print(f"[render] {silent_mp4}", flush=True)
    _run_cmd(cmd, cwd=root_dir)
    return silent_mp4


def run_qa_gate(slug: str, root_dir: str, final_mp4: str, audio_wav: str, manifest_path: str) -> bool:
    qa_dir = os.path.join(root_dir, "output", slug, "qa_verify")
    cmd = [
        sys.executable, os.path.join(SCRIPTS_DIR, "qa_verify_video.py"),
        "--video", final_mp4,
        "--manifest", manifest_path,
        "--audio", audio_wav,
        "--out", qa_dir,
    ]
    print("[qa] Running blind-spot-free QA gate...", flush=True)
    res = subprocess.run(cmd, cwd=root_dir)
    return res.returncode == 0


def main() -> None:
    parser = argparse.ArgumentParser(description="CareersCloud Reels Agent v2 Pipeline")
    parser.add_argument("--spec", required=True, help="Path to video_spec.json")
    parser.add_argument(
        "--stage",
        default="plan_and_preview",
        choices=[
            "validate", "fetch", "previews", "plan_and_preview",
            "audio", "props", "render", "mux", "qa", "approve_and_build", "all",
        ],
    )
    parser.add_argument("--voice-profile", default=None)
    parser.add_argument("--force-fetch", action="store_true")
    parser.add_argument("--no-vision-qa", action="store_true")
    parser.add_argument("--skip-tts", action="store_true", help="Reuse pre-generated Colab T4 WAVs")
    parser.add_argument("--dry-run-audio", action="store_true")
    parser.add_argument("--bgm", default=None, help="Optional licensed royalty-free BGM path")
    parser.add_argument("--crf", type=int, default=16)
    parser.add_argument("--image-format", default="jpeg", choices=["jpeg", "png"])
    parser.add_argument("--jpeg-quality", type=int, default=92)
    parser.add_argument("--concurrency", type=int, default=6)
    args = parser.parse_args()

    spec_path = args.spec if os.path.isabs(args.spec) else os.path.join(ROOT_DIR, args.spec)
    spec = load_spec(spec_path)
    slug = spec["slug"]
    proj_dir = os.path.join(ROOT_DIR, "projects", slug)
    out_dir = os.path.join(ROOT_DIR, "output", slug)
    os.makedirs(proj_dir, exist_ok=True)
    os.makedirs(out_dir, exist_ok=True)

    # Always keep Colab/reels-compatible spec.json synced
    with open(os.path.join(proj_dir, "spec.json"), "w", encoding="utf-8") as f:
        json.dump(to_reels_spec(spec), f, indent=2, ensure_ascii=False)
    if spec.get("postCopy"):
        with open(os.path.join(out_dir, "post_copy.json"), "w", encoding="utf-8") as f:
            json.dump(spec["postCopy"], f, indent=2, ensure_ascii=False)

    print(f"[OK] Validated spec: {spec['title']} (slug={slug})", flush=True)
    if args.stage == "validate":
        return

    _write_state(ROOT_DIR, slug, "running", {"stage": args.stage})
    bundle_dir = os.path.join(out_dir, "_bundle_fast")
    final_mp4 = os.path.join(out_dir, f"{slug}.mp4")
    audio_wav = os.path.join(out_dir, "final_mix.wav")
    manifest_p = os.path.join(proj_dir, "audio_manifest.json")

    try:
        if args.stage in ("fetch", "plan_and_preview", "all"):
            fetch_assets_for_spec(spec, ROOT_DIR, force=args.force_fetch, enable_vision_qa=not args.no_vision_qa)

        if args.stage in ("previews", "plan_and_preview"):
            build_preview_manifest(spec, ROOT_DIR)
            props_path = write_render_props(spec, ROOT_DIR, manifest_name="preview_manifest.json")
            ensure_bundle(ROOT_DIR, slug, bundle_dir, force=True)
            prev = render_previews_and_thumb(spec, props_path, ROOT_DIR, bundle_dir)
            if args.stage == "plan_and_preview":
                _write_state(ROOT_DIR, slug, "awaiting_approval", {
                    "stage": "awaiting_approval",
                    "gridPath": prev["grid_path"],
                    "thumbnailPath": prev["thumbnail_path"],
                    "contactSheetPath": os.path.join(ROOT_DIR, "public", "assets", "images", slug, "assets_contact_sheet.png"),
                })
                print(f"[AWAITING_APPROVAL] Previews ready: {prev['grid_path']}", flush=True)
                print(f"[THUMB] {prev['thumbnail_path']}", flush=True)
                return

        if args.stage in ("audio", "approve_and_build", "all"):
            build_audio_and_manifest(
                spec, ROOT_DIR,
                voice_profile=args.voice_profile,
                dry_run=args.dry_run_audio,
                skip_tts=args.skip_tts,
                bgm_path=args.bgm,
            )

        manifest_name = "preview_manifest.json" if args.dry_run_audio else "audio_manifest.json"
        props_path = os.path.join(proj_dir, "render_props.json")
        if args.stage in ("props", "approve_and_build", "render", "all"):
            props_path = write_render_props(spec, ROOT_DIR, manifest_name=manifest_name)

        if args.stage in ("render", "approve_and_build", "all"):
            ensure_bundle(ROOT_DIR, slug, bundle_dir, force=True)
            if args.stage == "all":
                render_previews_and_thumb(spec, props_path, ROOT_DIR, bundle_dir)
            else:
                thumb_path = os.path.join(out_dir, "thumbnail.png")
                _run_cmd([NPX, "remotion", "still", bundle_dir, "DynamicThumbnail", thumb_path, f"--props={props_path}", "--frame=0"], cwd=ROOT_DIR)
            silent_mp4 = render_full_video(
                spec, props_path, ROOT_DIR, bundle_dir,
                crf=args.crf, concurrency=args.concurrency,
                image_format=args.image_format, jpeg_quality=args.jpeg_quality,
            )
        else:
            silent_mp4 = os.path.join(out_dir, "video_silent.mp4")

        if args.stage in ("mux", "approve_and_build", "all"):
            if not args.dry_run_audio:
                mux_video_and_audio(silent_mp4, audio_wav, final_mp4)
                print(f"\n[DONE] Final video ready: {final_mp4}", flush=True)

        if args.stage in ("qa", "approve_and_build", "all") and not args.dry_run_audio:
            qa_ok = run_qa_gate(slug, ROOT_DIR, final_mp4, audio_wav, manifest_p)
            _write_state(ROOT_DIR, slug, "done" if qa_ok else "qa_failed", {
                "stage": "done" if qa_ok else "qa_failed",
                "finalMp4": final_mp4,
                "qaOk": qa_ok,
                "qaGrid": os.path.join(out_dir, "qa_verify", "qa_midspeech_grid.png"),
            })
            if not qa_ok:
                print("[WARN] QA gate reported issues — inspect qa_midspeech_grid.png and qa_report.json!", flush=True)
                raise SystemExit(2)
        else:
            _write_state(ROOT_DIR, slug, "done", {"stage": args.stage})
    except Exception as exc:
        _write_state(ROOT_DIR, slug, "error", {"stage": "error", "error": str(exc)})
        raise


if __name__ == "__main__":
    main()
