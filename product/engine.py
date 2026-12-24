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
from reference_match import (  # noqa: E402
    analyze_reference_video,
    apply_reference_style,
    clone_profile_id,
    find_upload,
    prepare_clone_profile,
)

_WORKER_STARTED = False
_WORKER_LOCK = threading.Lock()
_CANCEL_LOCK = threading.Lock()
_CANCELLED: set[str] = set()
_PROCS: Dict[str, subprocess.Popen] = {}


class JobStopped(Exception):
    """Raised when the user stops a queued or running job."""


def _kill_tree(pid: int) -> None:
    if pid <= 0:
        return
    if os.name == "nt":
        subprocess.run(
            ["taskkill", "/PID", str(pid), "/T", "/F"],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            check=False,
        )
        return
    try:
        os.killpg(pid, 15)
    except Exception:
        try:
            os.kill(pid, 15)
        except Exception:
            pass


def is_cancelled(job_id: str) -> bool:
    with _CANCEL_LOCK:
        if job_id in _CANCELLED:
            return True
    job = store.get_job(job_id)
    return bool(job and job.get("status") == "stopped")


def ensure_not_stopped(job_id: str) -> None:
    if is_cancelled(job_id):
        raise JobStopped("Stopped by user.")


def request_stop(job_id: str) -> None:
    with _CANCEL_LOCK:
        _CANCELLED.add(job_id)
        proc = _PROCS.get(job_id)
    if proc and proc.poll() is None:
        _kill_tree(proc.pid)


def clear_cancel(job_id: str) -> None:
    with _CANCEL_LOCK:
        _CANCELLED.discard(job_id)
        _PROCS.pop(job_id, None)


def mark_stopped(job_id: str, org_id: Optional[str] = None) -> None:
    job = store.get_job(job_id)
    if not job:
        return
    already = job.get("status") == "stopped"
    store.update_job(job_id, status="stopped", stage="stopped", error="Stopped by user.")
    if already:
        return
    store.append_log(job_id, "[engine] Stopped by user.")
    charged = int(job.get("creditsCharged") or 0)
    if charged and org_id:
        store.adjust_credits(org_id, charged)
        store.update_job(job_id, credits_charged=0)
        store.append_log(job_id, f"[credits] Refunded {charged} credit(s) after stop.")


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
        "cloneReady": True,
    }


def _write_brand_file(org_id: str, brand: Dict[str, Any]) -> str:
    folder = os.path.join(PRODUCT_DIR, "data", "brands")
    os.makedirs(folder, exist_ok=True)
    path = os.path.join(folder, f"{org_id}.json")
    with open(path, "w", encoding="utf-8") as f:
        json.dump(brand, f, indent=2)
    return path


def _run_logged(job_id: str, cmd: list, cwd: str) -> None:
    ensure_not_stopped(job_id)
    store.append_log(job_id, "[engine] " + " ".join(cmd))
    popen_kwargs: Dict[str, Any] = {
        "cwd": cwd,
        "stdout": subprocess.PIPE,
        "stderr": subprocess.STDOUT,
        "text": True,
        "encoding": "utf-8",
        "errors": "replace",
        "bufsize": 1,
    }
    if os.name != "nt":
        popen_kwargs["start_new_session"] = True
    proc = subprocess.Popen(cmd, **popen_kwargs)
    with _CANCEL_LOCK:
        _PROCS[job_id] = proc
    try:
        assert proc.stdout is not None
        for line in proc.stdout:
            if is_cancelled(job_id):
                _kill_tree(proc.pid)
                raise JobStopped("Stopped by user.")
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
        if is_cancelled(job_id):
            raise JobStopped("Stopped by user.")
        if code != 0:
            raise RuntimeError(f"Command failed with exit code {code}: {' '.join(cmd)}")
    finally:
        with _CANCEL_LOCK:
            if _PROCS.get(job_id) is proc:
                _PROCS.pop(job_id, None)


def _save_spec(spec: Dict[str, Any]) -> str:
    slug = spec["slug"]
    proj_dir = os.path.join(ROOT_DIR, "projects", slug)
    os.makedirs(proj_dir, exist_ok=True)
    spec_path = os.path.join(proj_dir, "video_spec.json")
    with open(spec_path, "w", encoding="utf-8") as f:
        json.dump(spec, f, indent=2)
    return spec_path


def _generate_spec(
    job: Dict[str, Any],
    brand: Dict[str, Any],
    image_path: Optional[str],
    reference_profile: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    status = engine_status()
    topic = job.get("topic") or ""
    slug = job["slug"]
    voice = get_voice(job.get("voiceId"))
    language = job.get("language") or voice["language"]
    video_type = get_video_type(job.get("videoType"))["id"]
    gemini_topic = topic
    if reference_profile:
        style_note = (
            "Match the uploaded reference video as closely as possible: "
            f"aspect {'9:16 vertical' if reference_profile.get('portrait') else '16:9 landscape'}, "
            f"about {reference_profile.get('sceneCount')} scenes, "
            f"average shot length {reference_profile.get('paceSec')} seconds, "
            f"dominant color {reference_profile.get('avgColor')}, "
            f"theme {reference_profile.get('theme')}, "
            f"accent {reference_profile.get('accent')}."
        )
        gemini_topic = f"{topic}\n\n{style_note}".strip()
        store.append_log(job["id"], f"[reference] Matching style: {style_note}")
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
        if gemini_topic:
            cmd.extend(["--topic", gemini_topic])
        if image_path:
            cmd.extend(["--image", image_path])
        _run_logged(job["id"], cmd, ROOT_DIR)
        spec_path = os.path.join(ROOT_DIR, "projects", slug, "video_spec.json")
        with open(spec_path, "r", encoding="utf-8") as f:
            spec = json.load(f)
        apply_brand(spec, brand)
        if reference_profile:
            apply_reference_style(spec, reference_profile)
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
        image_path=image_path,
    )
    apply_brand(spec, brand)
    if reference_profile:
        apply_reference_style(spec, reference_profile)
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

    if is_cancelled(job_id) or job.get("status") == "stopped":
        mark_stopped(job_id, org_id)
        return
    store.update_job(job_id, status="running", stage="spec", error=None)
    store.append_log(job_id, "[engine] Starting BriefReel job.")
    try:
        ensure_not_stopped(job_id)
        ref_video = find_upload(job_id, "ref")
        voice_sample = find_upload(job_id, "voice")
        if ref_video:
            work_dir = os.path.join(ROOT_DIR, "projects", job["slug"], "reference")
            store.append_log(job_id, f"[reference] Analyzing uploaded video: {os.path.basename(ref_video)}")
            reference_profile = analyze_reference_video(ref_video, work_dir)
            store.append_log(
                job_id,
                "[reference] "
                f"{reference_profile['sourceWidth']}x{reference_profile['sourceHeight']} · "
                f"{reference_profile['durationSec']}s · {reference_profile['sceneCount']} scenes · "
                f"theme {reference_profile['theme']} · accent {reference_profile['accent']}",
            )
            job["_referenceProfile"] = reference_profile
        clone_source = voice_sample
        if not clone_source and ref_video and job.get("_referenceProfile") and job["_referenceProfile"].get("hasAudio"):
            clone_source = ref_video
            store.append_log(job_id, "[voice] No separate sample uploaded, cloning speech from the reference video.")
        if clone_source:
            hint_path = os.path.join(PRODUCT_DIR, "data", "uploads", f"{job_id}.voice.txt")
            hint = ""
            if os.path.exists(hint_path):
                with open(hint_path, "r", encoding="utf-8") as handle:
                    hint = handle.read().strip()
            try:
                store.append_log(job_id, "[voice] Preparing cloned voice from the uploaded sample.")
                clone = prepare_clone_profile(job_id, clone_source, transcript_hint=hint)
                store.update_job(job_id, voice_id="clone")
                job["voiceId"] = "clone"
                job["_voiceProfile"] = clone["profileId"]
                store.append_log(job_id, f"[voice] Clone ready ({clone['durationSec']}s). Transcript: {clone['refText'][:120]}")
            except Exception as clone_exc:
                if voice_sample:
                    raise
                store.append_log(job_id, f"[voice] Could not clone reference audio, using the selected studio voice. {clone_exc}")
        elif job.get("voiceId") == "clone":
            job["_voiceProfile"] = clone_profile_id(job_id)
        ensure_not_stopped(job_id)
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
            spec = _generate_spec({**job, "orgId": org_id}, brand, image_path, reference_profile=job.get("_referenceProfile"))
        ensure_not_stopped(job_id)
        store.update_job(job_id, spec_json=json.dumps(spec), title=spec.get("title") or job["title"], slug=spec["slug"])
        if job["mode"] == "storyboard":
            ensure_not_stopped(job_id)
            store.update_job(job_id, status="review", stage="storyboard")
            store.append_log(job_id, "[done] Storyboard is ready for review.")
            clear_cancel(job_id)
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
            job.get("_voiceProfile") or voice["id"],
        ]
        store.append_log(job_id, f"[engine] Voice: {voice['name']} ({voice['languageLabel']} {voice['gender']})")
        if job["mode"] == "preview":
            cmd.append("--dry-run-audio")
            store.append_log(job_id, "[engine] Preview mode: silent timed audio, branded Remotion render.")
        _run_logged(job_id, cmd, ROOT_DIR)
        ensure_not_stopped(job_id)

        final_mp4 = os.path.join(ROOT_DIR, "output", spec["slug"], f"{spec['slug']}.mp4")
        srt_path = os.path.join(ROOT_DIR, "output", spec["slug"], "subtitles.srt")
        if not os.path.exists(final_mp4):
            raise RuntimeError("Render finished without a final MP4.")
        store.update_job(
            job_id,
            status="review",
            stage="review",
            video_url=f"/media/output/{spec['slug']}/{spec['slug']}.mp4",
            source_video_url=f"/media/output/{spec['slug']}/{spec['slug']}.mp4",
            layout_json=None,
            srt_url=f"/media/output/{spec['slug']}/subtitles.srt" if os.path.exists(srt_path) else None,
        )
        store.append_log(job_id, f"[done] Video ready for review: {final_mp4}")
        clear_cancel(job_id)
    except JobStopped:
        mark_stopped(job_id, org_id)
        clear_cancel(job_id)
    except Exception as exc:
        if is_cancelled(job_id):
            mark_stopped(job_id, org_id)
            clear_cancel(job_id)
            return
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
        if is_cancelled(job["id"]):
            mark_stopped(job["id"], job.get("orgId"))
            clear_cancel(job["id"])
            continue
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
