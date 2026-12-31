"""
CareersCloud Reels Agent v2 — Local Web Dashboard Server.
Zero external Python dependencies (stdlib http.server + threading).

Run:
  python scripts/agent/dashboard_server.py --open
  -> http://127.0.0.1:8787
"""

import argparse
import base64
import io
import json
import mimetypes
import os
import re
import subprocess
import sys
import threading
import time
import webbrowser
import zipfile
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from typing import Any, Dict, List, Optional
from urllib.parse import unquote, urlparse

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(os.path.dirname(SCRIPT_DIR))
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

from asset_fetcher import swap_asset
from schema import SpecValidationError, load_spec, to_reels_spec, validate_spec

DASHBOARD_HTML = os.path.join(ROOT_DIR, "dashboard", "index.html")
UPLOAD_DIR = os.path.join(ROOT_DIR, "projects", "_uploads")
PROJECTS_DIR = os.path.join(ROOT_DIR, "projects")
OUTPUT_DIR = os.path.join(ROOT_DIR, "output")
PUBLIC_IMAGES_DIR = os.path.join(ROOT_DIR, "public", "assets", "images")
PUBLIC_AUDIO_DIR = os.path.join(ROOT_DIR, "public", "assets", "audio")
for _d in (UPLOAD_DIR, PROJECTS_DIR, OUTPUT_DIR, PUBLIC_IMAGES_DIR, PUBLIC_AUDIO_DIR):
    os.makedirs(_d, exist_ok=True)

JOB_LOCK = threading.Lock()
JOB_STATE: Dict[str, Any] = {
    "running": False,
    "status": "idle",  # idle | running | awaiting_approval | done | qa_failed | error
    "stage": "",
    "slug": "",
    "startedAt": None,
    "finishedAt": None,
    "finalVideoUrl": None,
    "error": None,
    "logs": [],
}


def _has_gemini_key() -> bool:
    if os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY"):
        return True
    env_path = os.path.join(ROOT_DIR, ".env")
    if not os.path.exists(env_path):
        return False
    with open(env_path, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if line.startswith("GEMINI_API_KEY=") or line.startswith("GOOGLE_API_KEY="):
                val = line.split("=", 1)[1].strip().strip('"').strip("'")
                if val and "PASTE_YOUR" not in val:
                    return True
    return False


def _safe_slug(raw: str) -> str:
    return re.sub(r"[^a-z0-9\-]+", "-", (raw or "").lower()).strip("-")


def _detect_stage(line: str, current: str) -> str:
    low = line.lower()
    if "[gemini]" in low:
        return "spec"
    if "[search]" in low or "[local]" in low or "assets manifest written" in low:
        return "fetch"
    if "[preview]" in low or "[grid]" in low or "[thumb]" in low:
        return "previews"
    if "[awaiting_approval]" in low:
        return "awaiting_approval"
    if "[tts" in low or "[audio]" in low or "audio built:" in low:
        return "audio"
    if "[bundle]" in low:
        return "bundle"
    if "[render]" in low:
        return "render"
    if "muxed final video" in low:
        return "mux"
    if "[qa " in low or "[qa]" in low:
        return "qa"
    return current


def _list_videos() -> List[Dict[str, Any]]:
    videos: List[Dict[str, Any]] = []
    for entry in os.listdir(OUTPUT_DIR):
        folder = os.path.join(OUTPUT_DIR, entry)
        if not os.path.isdir(folder):
            continue
        for fname in os.listdir(folder):
            if fname.lower().endswith(".mp4") and fname != "video_silent.mp4":
                fpath = os.path.join(folder, fname)
                st = os.stat(fpath)
                videos.append({
                    "slug": entry,
                    "filename": fname,
                    "sizeMb": round(st.st_size / (1024 * 1024), 2),
                    "updatedAt": int(st.st_mtime),
                    "url": f"/videos/{entry}/{fname}",
                })
    videos.sort(key=lambda x: x["updatedAt"], reverse=True)
    return videos


def _list_projects() -> List[Dict[str, Any]]:
    items: List[Dict[str, Any]] = []
    for entry in os.listdir(PROJECTS_DIR):
        if entry.startswith("_"):
            continue
        spec_p = os.path.join(PROJECTS_DIR, entry, "video_spec.json")
        if not os.path.exists(spec_p):
            continue
        st_p = os.path.join(PROJECTS_DIR, entry, "job_state.json")
        status = "draft"
        if os.path.exists(st_p):
            try:
                with open(st_p, "r", encoding="utf-8") as f:
                    status = json.load(f).get("status", "draft")
            except Exception:
                pass
        items.append({"slug": entry, "status": status, "updatedAt": int(os.path.getmtime(spec_p))})
    items.sort(key=lambda x: x["updatedAt"], reverse=True)
    return items[:25]


def _project_detail(slug: str) -> Optional[Dict[str, Any]]:
    spec_p = os.path.join(PROJECTS_DIR, slug, "video_spec.json")
    if not os.path.exists(spec_p):
        return None
    with open(spec_p, "r", encoding="utf-8") as f:
        spec = json.load(f)

    out_dir = os.path.join(OUTPUT_DIR, slug)
    prev_dir = os.path.join(out_dir, "previews")
    grid_url = None
    if os.path.isdir(prev_dir):
        grids = sorted([f for f in os.listdir(prev_dir) if f.startswith("all_") and f.endswith("_grid.png")])
        if grids:
            grid_url = f"/videos/{slug}/previews/{grids[-1]}"

    thumb_p = os.path.join(out_dir, "thumbnail.png")
    contact_p = os.path.join(PUBLIC_IMAGES_DIR, slug, "assets_contact_sheet.png")
    qa_grid_p = os.path.join(out_dir, "qa_verify", "qa_midspeech_grid.png")
    qa_rep_p = os.path.join(out_dir, "qa_verify", "qa_report.json")
    pc_p = os.path.join(out_dir, "post_copy.json")
    st_p = os.path.join(PROJECTS_DIR, slug, "job_state.json")

    qa_report = None
    if os.path.exists(qa_rep_p):
        with open(qa_rep_p, "r", encoding="utf-8") as f:
            qa_report = json.load(f)
    post_copy = spec.get("postCopy")
    if os.path.exists(pc_p):
        with open(pc_p, "r", encoding="utf-8") as f:
            post_copy = json.load(f)
    job_state = {}
    if os.path.exists(st_p):
        with open(st_p, "r", encoding="utf-8") as f:
            job_state = json.load(f)

    audio_dir = os.path.join(PUBLIC_AUDIO_DIR, slug)
    wav_count = len([f for f in os.listdir(audio_dir) if f.lower().endswith(".wav")]) if os.path.isdir(audio_dir) else 0

    return {
        "slug": slug,
        "status": job_state.get("status", "draft"),
        "assetKeys": list((spec.get("assets") or {}).keys()),
        "spec": spec,
        "postCopy": post_copy,
        "qaReport": qa_report,
        "wavCount": wav_count,
        "gridUrl": grid_url,
        "thumbUrl": f"/videos/{slug}/thumbnail.png" if os.path.exists(thumb_p) else None,
        "contactSheetUrl": f"/public-images/{slug}/assets_contact_sheet.png" if os.path.exists(contact_p) else None,
        "qaGridUrl": f"/videos/{slug}/qa_verify/qa_midspeech_grid.png" if os.path.exists(qa_grid_p) else None,
        "finalVideoUrl": f"/videos/{slug}/{slug}.mp4" if os.path.exists(os.path.join(out_dir, f"{slug}.mp4")) else None,
        "srtUrl": f"/videos/{slug}/subtitles.srt" if os.path.exists(os.path.join(out_dir, "subtitles.srt")) else None,
    }


def _run_job(cmd: List[str], initial_slug: str) -> None:
    awaiting = False
    try:
        proc = subprocess.Popen(
            cmd, cwd=ROOT_DIR, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
            text=True, encoding="utf-8", errors="replace", bufsize=1,
        )
        assert proc.stdout is not None
        for line in proc.stdout:
            clean = line.rstrip("\r\n")
            if not clean:
                continue
            with JOB_LOCK:
                JOB_STATE["logs"].append(clean)
                JOB_STATE["logs"] = JOB_STATE["logs"][-400:]
                JOB_STATE["stage"] = _detect_stage(clean, JOB_STATE["stage"])
                m = re.search(r"slug=([a-z0-9\-]+)", clean)
                if m:
                    JOB_STATE["slug"] = m.group(1)
                if "[AWAITING_APPROVAL]" in clean:
                    awaiting = True
                if "Final video ready:" in clean:
                    path_part = clean.split("Final video ready:", 1)[1].strip()
                    fname = os.path.basename(path_part)
                    slug_name = os.path.basename(os.path.dirname(path_part))
                    JOB_STATE["slug"] = slug_name
                    JOB_STATE["finalVideoUrl"] = f"/videos/{slug_name}/{fname}"

        code = proc.wait()
        with JOB_LOCK:
            JOB_STATE["running"] = False
            JOB_STATE["finishedAt"] = time.time()
            if awaiting and code == 0:
                JOB_STATE["status"] = "awaiting_approval"
                JOB_STATE["stage"] = "awaiting_approval"
            elif code == 0:
                JOB_STATE["status"] = "done"
                JOB_STATE["stage"] = "done"
                s = JOB_STATE["slug"] or initial_slug
                if not JOB_STATE["finalVideoUrl"] and s and os.path.exists(os.path.join(OUTPUT_DIR, s, f"{s}.mp4")):
                    JOB_STATE["finalVideoUrl"] = f"/videos/{s}/{s}.mp4"
            elif code == 2:
                JOB_STATE["status"] = "qa_failed"
                JOB_STATE["stage"] = "qa"
                JOB_STATE["error"] = "QA gate flagged an issue — inspect qa_midspeech_grid.png."
            else:
                JOB_STATE["status"] = "error"
                JOB_STATE["error"] = f"Pipeline exited with code {code}. Check logs."
    except Exception as exc:
        with JOB_LOCK:
            JOB_STATE["running"] = False
            JOB_STATE["status"] = "error"
            JOB_STATE["finishedAt"] = time.time()
            JOB_STATE["error"] = str(exc)
            JOB_STATE["logs"].append(f"[ERROR] {exc}")


class DashboardHandler(BaseHTTPRequestHandler):
    def log_message(self, format: str, *args: Any) -> None:
        return

    def _send_json(self, payload: Dict[str, Any], status: int = 200) -> None:
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _serve_file(self, base_dir: str, rel: str) -> None:
        abs_path = os.path.normpath(os.path.join(base_dir, rel.replace("/", os.sep)))
        if not abs_path.startswith(os.path.normpath(base_dir)) or not os.path.isfile(abs_path):
            self._send_json({"error": "File not found"}, 404)
            return
        size = os.path.getsize(abs_path)
        ctype = mimetypes.guess_type(abs_path)[0] or "application/octet-stream"
        range_header = self.headers.get("Range")
        if range_header and range_header.startswith("bytes="):
            rng = range_header[6:].split("-", 1)
            start = int(rng[0]) if rng[0] else 0
            end = min(int(rng[1]) if len(rng) > 1 and rng[1] else size - 1, size - 1)
            length = max(0, end - start + 1)
            self.send_response(206)
            self.send_header("Content-Type", ctype)
            self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
            self.send_header("Accept-Ranges", "bytes")
            self.send_header("Content-Length", str(length))
            self.end_headers()
            with open(abs_path, "rb") as f:
                f.seek(start)
                self.wfile.write(f.read(length))
            return
        self.send_response(200)
        self.send_header("Content-Type", ctype)
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Cache-Control", "no-cache")
        self.send_header("Content-Length", str(size))
        self.end_headers()
        with open(abs_path, "rb") as f:
            while True:
                chunk = f.read(65536)
                if not chunk:
                    break
                self.wfile.write(chunk)

    def _read_json(self) -> Optional[Dict[str, Any]]:
        try:
            length = int(self.headers.get("Content-Length", "0"))
            return json.loads(self.rfile.read(length).decode("utf-8"))
        except Exception:
            self._send_json({"error": "Invalid JSON body"}, 400)
            return None

    def _launch(self, cmd: List[str], slug: str, label: str, stage: str = "spec") -> None:
        with JOB_LOCK:
            if JOB_STATE["running"]:
                self._send_json({"error": "A job is already running. Please wait."}, 409)
                return
            JOB_STATE.update({
                "running": True,
                "status": "running",
                "stage": stage,
                "slug": slug,
                "startedAt": time.time(),
                "finishedAt": None,
                "finalVideoUrl": None,
                "error": None,
                "logs": [f"[dashboard] {label}"],
            })
        threading.Thread(target=_run_job, args=(cmd, slug), daemon=True).start()
        self._send_json({"ok": True, "slug": slug})

    def do_GET(self) -> None:
        path = unquote(urlparse(self.path).path)
        if path in ("/", "/index.html"):
            if not os.path.exists(DASHBOARD_HTML):
                self._send_json({"error": "Missing dashboard/index.html"}, 404)
                return
            data = open(DASHBOARD_HTML, "rb").read()
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)
            return

        if path == "/api/status":
            with JOB_LOCK:
                snap = dict(JOB_STATE)
                snap["logs"] = list(JOB_STATE["logs"][-200:])
            snap["hasApiKey"] = _has_gemini_key()
            snap["videos"] = _list_videos()
            snap["projects"] = _list_projects()
            self._send_json(snap)
            return

        if path.startswith("/api/project/"):
            slug = _safe_slug(path[len("/api/project/"):])
            detail = _project_detail(slug)
            if not detail:
                self._send_json({"error": "Project not found"}, 404)
                return
            self._send_json(detail)
            return

        if path.startswith("/videos/"):
            self._serve_file(OUTPUT_DIR, path[len("/videos/"):])
            return

        if path.startswith("/public-images/"):
            self._serve_file(PUBLIC_IMAGES_DIR, path[len("/public-images/"):])
            return

        self._send_json({"error": "Not found"}, 404)

    def do_POST(self) -> None:
        path = unquote(urlparse(self.path).path)
        body = self._read_json()
        if body is None:
            return

        if path == "/api/generate":
            topic = (body.get("topic") or "").strip()
            slug = _safe_slug(body.get("slug") or "")
            img_b64 = body.get("imageBase64")
            img_ext = (body.get("imageExt") or "png").lower().lstrip(".")
            if img_ext not in ("png", "jpg", "jpeg", "webp"):
                img_ext = "png"
            if not topic and not img_b64:
                self._send_json({"error": "Provide a topic brief or infographic image."}, 400)
                return
            if not _has_gemini_key():
                self._send_json({"error": "GEMINI_API_KEY not found in .env."}, 400)
                return
            saved_image: Optional[str] = None
            if img_b64:
                if "," in img_b64:
                    img_b64 = img_b64.split(",", 1)[1]
                saved_image = os.path.join(UPLOAD_DIR, f"upload_{int(time.time())}.{img_ext}")
                with open(saved_image, "wb") as f:
                    f.write(base64.b64decode(img_b64))

            cmd = [sys.executable, os.path.join(SCRIPT_DIR, "auto_generate.py")]
            cmd.extend(["--preset", body.get("preset") or "hook_first_60s"])
            if topic:
                cmd.extend(["--topic", topic])
            if saved_image:
                cmd.extend(["--image", saved_image])
            if slug:
                cmd.extend(["--slug", slug])
            if body.get("specOnly"):
                cmd.append("--spec-only")
            if body.get("autoMode"):
                cmd.append("--auto")
            if body.get("noVisionQa"):
                cmd.append("--no-vision-qa")
            if body.get("dryRunAudio"):
                cmd.append("--dry-run-audio")
            self._launch(cmd, slug, "Starting Reels Agent v2...")
            return

        if path == "/api/approve":
            slug = _safe_slug(body.get("slug") or "")
            spec_p = os.path.join(PROJECTS_DIR, slug, "video_spec.json")
            if not os.path.exists(spec_p):
                self._send_json({"error": "Spec not found"}, 404)
                return
            cmd = [sys.executable, os.path.join(SCRIPT_DIR, "run_pipeline.py"), "--spec", spec_p, "--stage", "approve_and_build"]
            if body.get("voiceMode") == "colab_skip_tts":
                cmd.append("--skip-tts")
            bgm = (body.get("bgmPath") or "").strip()
            if bgm:
                cmd.extend(["--bgm", bgm])
            self._launch(cmd, slug, f"Approved {slug} — running voice, render, mux & QA...", stage="audio")
            return

        if path == "/api/save-spec":
            slug = _safe_slug(body.get("slug") or "")
            spec = body.get("spec")
            try:
                validate_spec(spec)
            except SpecValidationError as exc:
                self._send_json({"error": str(exc)}, 400)
                return
            proj_dir = os.path.join(PROJECTS_DIR, slug)
            os.makedirs(proj_dir, exist_ok=True)
            spec_p = os.path.join(proj_dir, "video_spec.json")
            with open(spec_p, "w", encoding="utf-8") as f:
                json.dump(spec, f, indent=2, ensure_ascii=False)
            with open(os.path.join(proj_dir, "spec.json"), "w", encoding="utf-8") as f:
                json.dump(to_reels_spec(spec), f, indent=2, ensure_ascii=False)
            if spec.get("postCopy"):
                os.makedirs(os.path.join(OUTPUT_DIR, slug), exist_ok=True)
                with open(os.path.join(OUTPUT_DIR, slug, "post_copy.json"), "w", encoding="utf-8") as f:
                    json.dump(spec["postCopy"], f, indent=2, ensure_ascii=False)
            cmd = [sys.executable, os.path.join(SCRIPT_DIR, "run_pipeline.py"), "--spec", spec_p, "--stage", "previews"]
            self._launch(cmd, slug, f"Saved spec for {slug} — refreshing previews...", stage="previews")
            return

        if path == "/api/swap-photo":
            slug = _safe_slug(body.get("slug") or "")
            akey = (body.get("assetKey") or "").strip()
            query = (body.get("query") or "").strip()
            spec_p = os.path.join(PROJECTS_DIR, slug, "video_spec.json")
            if not (os.path.exists(spec_p) and akey and query):
                self._send_json({"error": "slug, assetKey, and query are required."}, 400)
                return
            try:
                spec = load_spec(spec_p)
                swap_asset(spec, akey, query, ROOT_DIR, enable_vision_qa=not body.get("noVisionQa"))
            except Exception as exc:
                self._send_json({"error": str(exc)}, 400)
                return
            cmd = [sys.executable, os.path.join(SCRIPT_DIR, "run_pipeline.py"), "--spec", spec_p, "--stage", "previews"]
            self._launch(cmd, slug, f"Swapped {akey} — refreshing previews...", stage="previews")
            return

        if path == "/api/upload-wavs":
            slug = _safe_slug(body.get("slug") or "")
            zip_b64 = body.get("zipBase64") or ""
            if not (slug and zip_b64):
                self._send_json({"error": "slug and zipBase64 are required."}, 400)
                return
            if "," in zip_b64:
                zip_b64 = zip_b64.split(",", 1)[1]
            dest_dir = os.path.join(PUBLIC_AUDIO_DIR, slug)
            os.makedirs(dest_dir, exist_ok=True)
            count = 0
            try:
                raw = base64.b64decode(zip_b64)
                with zipfile.ZipFile(io.BytesIO(raw), "r") as zf:
                    for member in zf.namelist():
                        bn = os.path.basename(member)
                        if bn.lower().endswith(".wav"):
                            with zf.open(member) as src, open(os.path.join(dest_dir, bn), "wb") as out:
                                out.write(src.read())
                            count += 1
            except Exception as exc:
                self._send_json({"error": f"Invalid WAV zip: {exc}"}, 400)
                return
            self._send_json({"ok": True, "imported": count})
            return

        self._send_json({"error": "Not found"}, 404)


def main() -> None:
    parser = argparse.ArgumentParser(description="CareersCloud Reels Agent v2 Dashboard")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8787)
    parser.add_argument("--open", action="store_true")
    args = parser.parse_args()

    url = f"http://{args.host}:{args.port}"
    server = ThreadingHTTPServer((args.host, args.port), DashboardHandler)
    print(f"\nCareersCloud Reels Agent v2 Dashboard running at {url}\n", flush=True)
    if args.open:
        threading.Timer(0.6, lambda: webbrowser.open(url)).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        server.server_close()


if __name__ == "__main__":
    main()
