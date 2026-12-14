"""
Lightweight local web dashboard server for CareersCloud Current Affairs Video Agent.
Zero external Python dependencies (uses stdlib http.server + threading).

Run:
  python scripts/agent/dashboard_server.py --open
  -> http://127.0.0.1:8787
"""

import argparse
import base64
import json
import mimetypes
import os
import re
import subprocess
import sys
import threading
import time
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from typing import Any, Dict, List, Optional
from urllib.parse import unquote, urlparse

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(os.path.dirname(SCRIPT_DIR))
DASHBOARD_HTML = os.path.join(ROOT_DIR, "dashboard", "index.html")
UPLOAD_DIR = os.path.join(ROOT_DIR, "projects", "_uploads")
OUTPUT_DIR = os.path.join(ROOT_DIR, "output")
os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(OUTPUT_DIR, exist_ok=True)

JOB_LOCK = threading.Lock()
JOB_STATE: Dict[str, Any] = {
    "running": False,
    "status": "idle",  # idle | running | done | error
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


def _detect_stage(line: str, current: str) -> str:
    low = line.lower()
    if "[gemini]" in low:
        return "spec"
    if "[search]" in low or "[local]" in low or "assets manifest written" in low:
        return "fetch"
    if "[tts]" in low or "[dry-run]" in low or "audio built:" in low:
        return "audio"
    if "[bundle]" in low:
        return "bundle"
    if "[preview]" in low:
        return "previews"
    if "[render]" in low or "rendered " in low:
        return "render"
    if "muxed final video" in low or "[done]" in low:
        return "mux"
    return current


def _list_videos() -> List[Dict[str, Any]]:
    videos: List[Dict[str, Any]] = []
    if not os.path.exists(OUTPUT_DIR):
        return videos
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


def _run_job(cmd: List[str], initial_slug: str) -> None:
    try:
        proc = subprocess.Popen(
            cmd,
            cwd=ROOT_DIR,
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
            with JOB_LOCK:
                JOB_STATE["logs"].append(clean)
                if len(JOB_STATE["logs"]) > 400:
                    JOB_STATE["logs"] = JOB_STATE["logs"][-400:]
                JOB_STATE["stage"] = _detect_stage(clean, JOB_STATE["stage"])
                m = re.search(r"\(slug=([a-z0-9\-]+)\)", clean)
                if m:
                    JOB_STATE["slug"] = m.group(1)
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
            if code == 0:
                JOB_STATE["status"] = "done"
                JOB_STATE["stage"] = "done"
                if not JOB_STATE["finalVideoUrl"] and (JOB_STATE["slug"] or initial_slug):
                    s = JOB_STATE["slug"] or initial_slug
                    candidate = os.path.join(OUTPUT_DIR, s, f"{s}.mp4")
                    if os.path.exists(candidate):
                        JOB_STATE["finalVideoUrl"] = f"/videos/{s}/{s}.mp4"
            else:
                JOB_STATE["status"] = "error"
                JOB_STATE["error"] = f"Pipeline exited with code {code}. Check logs above."
    except Exception as exc:
        with JOB_LOCK:
            JOB_STATE["running"] = False
            JOB_STATE["status"] = "error"
            JOB_STATE["finishedAt"] = time.time()
            JOB_STATE["error"] = str(exc)
            JOB_STATE["logs"].append(f"[ERROR] {exc}")


class DashboardHandler(BaseHTTPRequestHandler):
    def log_message(self, format: str, *args: Any) -> None:
        return  # Keep terminal output quiet

    def _send_json(self, payload: Dict[str, Any], status: int = 200) -> None:
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self) -> None:
        parsed = urlparse(self.path)
        path = unquote(parsed.path)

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
                snapshot = dict(JOB_STATE)
                snapshot["logs"] = list(JOB_STATE["logs"][-180:])
            snapshot["hasApiKey"] = _has_gemini_key()
            snapshot["videos"] = _list_videos()
            self._send_json(snapshot)
            return

        if path.startswith("/videos/"):
            rel = path[len("/videos/"):].replace("/", os.sep)
            abs_path = os.path.normpath(os.path.join(OUTPUT_DIR, rel))
            if not abs_path.startswith(os.path.normpath(OUTPUT_DIR)) or not os.path.isfile(abs_path):
                self._send_json({"error": "Video not found"}, 404)
                return
            size = os.path.getsize(abs_path)
            ctype = mimetypes.guess_type(abs_path)[0] or "application/octet-stream"
            range_header = self.headers.get("Range")
            if range_header and range_header.startswith("bytes="):
                rng = range_header[6:].split("-", 1)
                start = int(rng[0]) if rng[0] else 0
                end = int(rng[1]) if len(rng) > 1 and rng[1] else size - 1
                end = min(end, size - 1)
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
            self.send_header("Content-Length", str(size))
            self.end_headers()
            with open(abs_path, "rb") as f:
                while True:
                    chunk = f.read(65536)
                    if not chunk:
                        break
                    self.wfile.write(chunk)
            return

        self._send_json({"error": "Not found"}, 404)

    def do_POST(self) -> None:
        if self.path != "/api/generate":
            self._send_json({"error": "Not found"}, 404)
            return

        with JOB_LOCK:
            if JOB_STATE["running"]:
                self._send_json({"error": "A video job is already running. Please wait for it to finish."}, 409)
                return

        length = int(self.headers.get("Content-Length", "0"))
        try:
            body = json.loads(self.rfile.read(length).decode("utf-8"))
        except Exception:
            self._send_json({"error": "Invalid JSON body"}, 400)
            return

        topic = (body.get("topic") or "").strip()
        slug = re.sub(r"[^a-z0-9\-]+", "-", (body.get("slug") or "").lower()).strip("-")
        img_b64 = body.get("imageBase64")
        img_ext = (body.get("imageExt") or "png").lower().lstrip(".")
        if img_ext not in ("png", "jpg", "jpeg", "webp"):
            img_ext = "png"

        if not topic and not img_b64:
            self._send_json({"error": "Please enter a prompt/topic or paste/upload an infographic image."}, 400)
            return

        if not _has_gemini_key():
            self._send_json(
                {"error": "GEMINI_API_KEY not found in .env. Please add your Gemini API key to .env first."},
                400,
            )
            return

        saved_image: Optional[str] = None
        if img_b64:
            if "," in img_b64:
                img_b64 = img_b64.split(",", 1)[1]
            fname = f"upload_{int(time.time())}.{img_ext}"
            saved_image = os.path.join(UPLOAD_DIR, fname)
            with open(saved_image, "wb") as f:
                f.write(base64.b64decode(img_b64))

        cmd = [sys.executable, os.path.join(SCRIPT_DIR, "auto_generate.py")]
        if topic:
            cmd.extend(["--topic", topic])
        if saved_image:
            cmd.extend(["--image", saved_image])
        if slug:
            cmd.extend(["--slug", slug])
        if body.get("skipPreviews"):
            cmd.append("--skip-previews")
        if body.get("dryRunAudio"):
            cmd.append("--dry-run-audio")
        if body.get("specOnly"):
            cmd.append("--spec-only")

        with JOB_LOCK:
            JOB_STATE["running"] = True
            JOB_STATE["status"] = "running"
            JOB_STATE["stage"] = "spec"
            JOB_STATE["slug"] = slug
            JOB_STATE["startedAt"] = time.time()
            JOB_STATE["finishedAt"] = None
            JOB_STATE["finalVideoUrl"] = None
            JOB_STATE["error"] = None
            JOB_STATE["logs"] = ["[dashboard] Starting CareersCloud Video Agent..."]

        t = threading.Thread(target=_run_job, args=(cmd, slug), daemon=True)
        t.start()
        self._send_json({"ok": True, "message": "Generation started"})


def main() -> None:
    parser = argparse.ArgumentParser(description="CareersCloud Video Agent Local Dashboard")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8787)
    parser.add_argument("--open", action="store_true", help="Open dashboard in browser automatically")
    args = parser.parse_args()

    url = f"http://{args.host}:{args.port}"
    server = ThreadingHTTPServer((args.host, args.port), DashboardHandler)
    print(f"\nCareersCloud Video Agent Dashboard running at {url}")
    print("Press Ctrl+C to stop.\n", flush=True)
    if args.open:
        threading.Timer(0.6, lambda: webbrowser.open(url)).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down dashboard.")
        server.server_close()


if __name__ == "__main__":
    main()
