"""Job runner that wraps the existing CareersCloud / BriefReel video pipeline."""

from __future__ import annotations

import json
import os
import subprocess
import sys
import threading
import time
from typing import Any, Dict, Optional

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRIPT_DIR = os.path.join(ROOT_DIR, "scripts", "agent")
PRODUCT_DIR = os.path.dirname(os.path.abspath(__file__))
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)
if PRODUCT_DIR not in sys.path:
    sys.path.insert(0, PRODUCT_DIR)

from auto_generate import apply_brand  # noqa: E402
from schema import validate_spec  # noqa: E402
from spec_fallback import build_fallback_spec, slugify  # noqa: E402
import store  # noqa: E402
from voices import ensure_voice_profiles, get_voice  # noqa: E402
from video_types import get_video_type  # noqa: E402

_WORKER_STARTED = False
_WORKER_LOCK = threading.Lock()


def _load_dotenv() -> None:
    env_path = os.path.join(ROOT_DIR, ".env")
    if not os.path.exists(env_path):
        return
    with open(env_path, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, value = line.split("=", 1)
            key = key.strip()
            value = value.strip().strip('"').strip("'")
            if key and key not in os.environ:
                os.environ[key] = value


def engine_status() -> Dict[str, Any]:
    _load_dotenv()
    has_key = bool(os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY"))
    genai_ok = False
    try:
        from google import genai  # noqa: F401

        genai_ok = True
    except Exception:
        genai_ok = False
    tts_ok = False
    try:
        import edge_tts  # noqa: F401

        tts_ok = True
    except Exception:
        tts_ok = os.path.exists(os.path.join(ROOT_DIR, "voices", "shashmitha", "voice_config.json"))
    remotion_ok = os.path.exists(os.path.join(ROOT_DIR, "node_modules", "remotion"))
    return {
        "geminiKey": has_key,
        "geminiSdk": genai_ok,
        "geminiReady": has_key and genai_ok,
        "ttsReady": tts_ok,
        "remotionReady": remotion_ok,
        "fallbackSpec": True,
        "previewRender": remotion_ok,
        "fullRender": remotion_ok and tts_ok,
    }


def _write_brand_file(org_id: str, brand: Dict[str, Any]) -> str:
    folder = os.path.join(PRODUCT_DIR, "data", "brands")
    os.makedirs(folder, exist_ok=True)
    path = os.path.join(folder, f"{org_id}.json")
    with open(path, "w", encoding="utf-8") as f:
        json.dump(brand, f, indent=2)
    return path


def _run_logged(job_id: str, cmd: list, cwd: str) -> None:
    store.append_log(job_id, "[engine] " + " ".join(cmd))
    proc = subprocess.Popen(
        cmd,
        cwd=cwd,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        encoding="utf-8",
        errors="replace",
        bufsize=1,
    )
    assert proc.stdout is not None
    for line in proc.stdout:
        clean = line.rstrip("\r\n")
        if not clean:
            continue
        store.append_log(job_id, clean)
        low = clean.lower()
        if "[gemini]" in low or "fallback spec" in low:
            store.update_job(job_id, stage="spec")
        elif "[search]" in low or "assets manifest" in low:
            store.update_job(job_id, stage="fetch")
        elif "[tts]" in low or "[dry-run]" in low or "audio built" in low:
            store.update_job(job_id, stage="audio")
        elif "[bundle]" in low:
            store.update_job(job_id, stage="bundle")
        elif "[preview]" in low:
            store.update_job(job_id, stage="previews")
        elif "[render]" in low:
            store.update_job(job_id, stage="render")
        elif "muxed" in low or "final video ready" in low:
            store.update_job(job_id, stage="mux")
    code = proc.wait()
    if code != 0:
        raise RuntimeError(f"Command failed with exit code {code}: {' '.join(cmd)}")


def _save_spec(spec: Dict[str, Any]) -> str:
    slug = spec["slug"]
    proj_dir = os.path.join(ROOT_DIR, "projects", slug)
    os.makedirs(proj_dir, exist_ok=True)
    spec_path = os.path.join(proj_dir, "video_spec.json")
    with open(spec_path, "w", encoding="utf-8") as f:
        json.dump(spec, f, indent=2)
    return spec_path


def _generate_spec(job: Dict[str, Any], brand: Dict[str, Any], image_path: Optional[str]) -> Dict[str, Any]:
    status = engine_status()
    topic = job.get("topic") or ""
    slug = job["slug"]
    voice = get_voice(job.get("voiceId"))
    language = voice["language"]
    video_type = get_video_type(job.get("videoType"))["id"]
    if status["geminiReady"]:
        brand_file = _write_brand_file(job.get("orgId") or "brand", brand)
        cmd = [
            sys.executable,
            os.path.join(SCRIPT_DIR, "auto_generate.py"),
            "--spec-only",
            "--slug",
            slug,
            "--brand-file",
            brand_file,
            "--language",
            language,
            "--voice-profile",
            voice["id"],
            "--video-type",
            video_type,
        ]
        if topic:
            cmd.extend(["--topic", topic])
        if image_path:
            cmd.extend(["--image", image_path])
        _run_logged(job["id"], cmd, ROOT_DIR)
        spec_path = os.path.join(ROOT_DIR, "projects", slug, "video_spec.json")
        with open(spec_path, "r", encoding="utf-8") as f:
            spec = json.load(f)
        apply_brand(spec, brand)
        validate_spec(spec)
        _save_spec(spec)
        return spec

    store.append_log(job["id"], f"[fallback spec] Gemini is not configured, building a local {video_type.replace('_', ' ')} storyboard.")
    spec = build_fallback_spec(
        topic or job["title"],
        brand,
        slug=slug,
        image_note=bool(image_path),
        language=language,
        voice_profile=voice["id"],
        video_type=video_type,
    )
    apply_brand(spec, brand)
    validate_spec(spec)
    _save_spec(spec)
    store.append_log(job["id"], f"[OK] Saved fallback spec with {len(spec['scenes'])} scenes.")
    return spec


def process_job(job_id: str, image_path: Optional[str] = None) -> None:
    job = store.get_job(job_id)
    if not job:
        return
    raw = None
    # Recover org id from DB row via list isn't available; read sqlite through get_job's missing org.
    # store.get_job does not return org_id, so look it up from the raw table.
    import sqlite3

    conn = sqlite3.connect(store.DB_PATH)
    conn.row_factory = sqlite3.Row
    raw = conn.execute("SELECT org_id FROM jobs WHERE id = ?", (job_id,)).fetchone()
    conn.close()
    org_id = raw["org_id"] if raw else None
    brand = store.get_brand(org_id) if org_id else {"name": "My Studio"}

    store.update_job(job_id, status="running", stage="spec", error=None)
    store.append_log(job_id, "[engine] Starting BriefReel job.")
    try:
        voice = get_voice(job.get("voiceId"))
        if job.get("spec") and job["mode"] in ("preview", "full"):
            spec = job["spec"]
            spec["voice_profile"] = voice["id"]
            spec["language"] = voice["language"]
            spec["video_type"] = get_video_type(job.get("videoType") or spec.get("video_type"))["id"]
            apply_brand(spec, brand)
            validate_spec(spec)
            _save_spec(spec)
            store.append_log(job_id, "[engine] Reusing reviewed storyboard spec for render.")
        else:
            spec = _generate_spec({**job, "orgId": org_id}, brand, image_path)
        store.update_job(job_id, spec_json=json.dumps(spec), title=spec.get("title") or job["title"], slug=spec["slug"])
        if job["mode"] == "storyboard":
            store.update_job(job_id, status="review", stage="storyboard")
            store.append_log(job_id, "[done] Storyboard is ready for review.")
            return

        spec_path = os.path.join(ROOT_DIR, "projects", spec["slug"], "video_spec.json")
        cmd = [
            sys.executable,
            os.path.join(SCRIPT_DIR, "run_pipeline.py"),
            "--spec",
            spec_path,
            "--stage",
            "all",
            "--skip-previews",
            "--voice-profile",
            voice["id"],
        ]
        store.append_log(job_id, f"[engine] Voice: {voice['name']} ({voice['languageLabel']} {voice['gender']})")
        if job["mode"] == "preview":
            cmd.append("--dry-run-audio")
            store.append_log(job_id, "[engine] Preview mode: silent timed audio, branded Remotion render.")
        _run_logged(job_id, cmd, ROOT_DIR)

        final_mp4 = os.path.join(ROOT_DIR, "output", spec["slug"], f"{spec['slug']}.mp4")
        srt_path = os.path.join(ROOT_DIR, "output", spec["slug"], "subtitles.srt")
        if not os.path.exists(final_mp4):
            raise RuntimeError("Render finished without a final MP4.")
        store.update_job(
            job_id,
            status="review",
            stage="review",
            video_url=f"/media/output/{spec['slug']}/{spec['slug']}.mp4",
            srt_url=f"/media/output/{spec['slug']}/subtitles.srt" if os.path.exists(srt_path) else None,
        )
        store.append_log(job_id, f"[done] Video ready for review: {final_mp4}")
    except Exception as exc:
        store.append_log(job_id, f"[ERROR] {exc}")
        store.update_job(job_id, status="error", stage="error", error=str(exc))
        charged = int(job.get("creditsCharged") or 0)
        if charged and org_id:
            store.adjust_credits(org_id, charged)
            store.append_log(job_id, f"[credits] Refunded {charged} credit(s) after failure.")


def _worker_loop() -> None:
    while True:
        job = store.next_queued_job()
        if not job:
            time.sleep(0.8)
            continue
        image_path = None
        upload_dir = os.path.join(PRODUCT_DIR, "data", "uploads")
        for ext in ("png", "jpg", "jpeg", "webp"):
            candidate = os.path.join(upload_dir, f"{job['id']}.{ext}")
            if os.path.exists(candidate):
                image_path = candidate
                break
        process_job(job["id"], image_path=image_path)


def start_worker() -> None:
    global _WORKER_STARTED
    ensure_voice_profiles()
    with _WORKER_LOCK:
        if _WORKER_STARTED:
            return
        thread = threading.Thread(target=_worker_loop, daemon=True)
        thread.start()
        _WORKER_STARTED = True


def unique_slug(title: str, job_hint: str) -> str:
    base = slugify(title)[:42]
    return f"{base}-{job_hint[:6]}"
