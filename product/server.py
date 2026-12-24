"""BriefReel product server: marketing site, studio app, and pipeline API."""

from __future__ import annotations

import argparse
import base64
import json
import mimetypes
import os
import secrets
import sys
import threading
import time
import webbrowser
from http.cookies import SimpleCookie
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from typing import Any, Dict, Optional
from urllib.parse import unquote, urlparse

PRODUCT_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(PRODUCT_DIR)
WEB_DIR = os.path.join(PRODUCT_DIR, "web")
DATA_DIR = os.path.join(PRODUCT_DIR, "data")
UPLOAD_DIR = os.path.join(DATA_DIR, "uploads")
BRAND_ASSET_DIR = os.path.join(ROOT_DIR, "public", "assets", "brands")

if PRODUCT_DIR not in sys.path:
    sys.path.insert(0, PRODUCT_DIR)

import engine  # noqa: E402
import layout_export  # noqa: E402
import store  # noqa: E402
from video_types import get_video_type, public_video_types  # noqa: E402
from voices import ensure_preview, get_voice, public_voices  # noqa: E402

os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(BRAND_ASSET_DIR, exist_ok=True)
os.makedirs(os.path.join(DATA_DIR, "brands"), exist_ok=True)


def _json_bytes(payload: Dict[str, Any]) -> bytes:
    return json.dumps(payload).encode("utf-8")


def _decode_upload(raw: Any, max_bytes: int) -> bytes:
    text = str(raw or "")
    if "," in text:
        text = text.split(",", 1)[1]
    data = base64.b64decode(text)
    if len(data) > max_bytes:
        raise ValueError(f"Upload is too large. Keep it under {max_bytes // (1024 * 1024)} MB.")
    if len(data) < 64:
        raise ValueError("Upload is empty or unreadable.")
    return data


class BriefReelHandler(BaseHTTPRequestHandler):
    def log_message(self, format: str, *args: Any) -> None:
        return

    def _cookie_token(self) -> Optional[str]:
        raw = self.headers.get("Cookie")
        if not raw:
            return None
        cookie = SimpleCookie()
        cookie.load(raw)
        morsel = cookie.get("briefreel_session")
        return morsel.value if morsel else None

    def _current_user(self) -> Optional[Dict[str, Any]]:
        return store.get_session_user(self._cookie_token())

    def _send(self, status: int, body: bytes, content_type: str, extra: Optional[Dict[str, str]] = None) -> None:
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        if extra:
            for key, value in extra.items():
                self.send_header(key, value)
        self.end_headers()
        self.wfile.write(body)

    def _send_json(self, payload: Dict[str, Any], status: int = 200, extra: Optional[Dict[str, str]] = None) -> None:
        self._send(status, _json_bytes(payload), "application/json; charset=utf-8", extra)

    def _read_json(self) -> Dict[str, Any]:
        length = int(self.headers.get("Content-Length", "0") or 0)
        if length <= 0:
            return {}
        raw = self.rfile.read(length)
        if not raw:
            return {}
        return json.loads(raw.decode("utf-8"))

    def _require_user(self) -> Optional[Dict[str, Any]]:
        user = self._current_user()
        if not user:
            self._send_json({"error": "Please sign in to continue."}, 401)
            return None
        return user

    def _serve_file(self, path: str, download_name: Optional[str] = None) -> None:
        if not os.path.isfile(path):
            self._send_json({"error": "File not found"}, 404)
            return
        size = os.path.getsize(path)
        ctype = mimetypes.guess_type(path)[0] or "application/octet-stream"
        range_header = self.headers.get("Range")
        extra = {}
        if download_name:
            extra["Content-Disposition"] = f'attachment; filename="{download_name}"'
        if range_header and range_header.startswith("bytes=") and not download_name:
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
            with open(path, "rb") as f:
                f.seek(start)
                self.wfile.write(f.read(length))
            return
        self.send_response(200)
        self.send_header("Content-Type", ctype)
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Length", str(size))
        for key, value in extra.items():
            self.send_header(key, value)
        self.end_headers()
        with open(path, "rb") as f:
            while True:
                chunk = f.read(65536)
                if not chunk:
                    break
                self.wfile.write(chunk)

    def _safe_join(self, root: str, rel: str) -> Optional[str]:
        abs_path = os.path.normpath(os.path.join(root, rel.replace("/", os.sep)))
        if not abs_path.startswith(os.path.normpath(root)):
            return None
        return abs_path

    def do_GET(self) -> None:
        parsed = urlparse(self.path)
        path = unquote(parsed.path)

        if path in ("/app.css", "/app.js", "/favicon.svg"):
            file_path = os.path.join(WEB_DIR, path.lstrip("/"))
            if os.path.isfile(file_path):
                ctype = {
                    ".css": "text/css; charset=utf-8",
                    ".js": "application/javascript; charset=utf-8",
                    ".svg": "image/svg+xml",
                }.get(os.path.splitext(file_path)[1], "application/octet-stream")
                with open(file_path, "rb") as f:
                    self._send(200, f.read(), ctype)
                return

        if path == "/api/health":
            self._send_json({"ok": True, "product": "BriefReel", "engine": engine.engine_status()})
            return

        if path == "/api/plans":
            self._send_json({"plans": list(store.PLANS.values())})
            return

        if path == "/api/voices":
            self._send_json({"voices": public_voices()})
            return

        if path == "/api/video-types":
            self._send_json({"videoTypes": public_video_types()})
            return

        if path.startswith("/media/voices/") and path.endswith(".mp3"):
            voice_id = os.path.basename(path)[:-4]
            try:
                preview = ensure_preview(voice_id)
            except Exception as exc:
                self._send_json({"error": f"Could not synthesize voice preview: {exc}"}, 500)
                return
            self._serve_file(preview)
            return

        if path == "/api/me":
            user = self._current_user()
            if not user:
                self._send_json({"user": None, "engine": engine.engine_status()})
                return
            self._send_json({"user": store.public_user(user), "engine": engine.engine_status()})
            return

        if path == "/api/admin/overview":
            user = self._require_user()
            if not user:
                return
            if not store.is_admin(user):
                self._send_json({"error": "Admin access required."}, 403)
                return
            jobs = store.list_all_jobs()
            self._send_json({
                "accounts": store.list_accounts(),
                "jobs": jobs[:50],
                "stats": {
                    "users": len(store.list_accounts()),
                    "jobs": len(jobs),
                    "running": len([job for job in jobs if job["status"] in ("queued", "running")]),
                },
            })
            return

        if path == "/api/jobs":
            user = self._require_user()
            if not user:
                return
            org = store.get_org_for_user(user["id"])
            self._send_json({"jobs": store.list_jobs(org["id"])})
            return

        if path.startswith("/api/jobs/"):
            user = self._require_user()
            if not user:
                return
            job_id = path.split("/")[-1]
            job = store.get_job(job_id)
            org = store.get_org_for_user(user["id"])
            raw_ok = False
            if job:
                jobs = store.list_jobs(org["id"])
                raw_ok = any(item["id"] == job_id for item in jobs) or store.is_admin(user)
            if not job or not raw_ok:
                self._send_json({"error": "Job not found"}, 404)
                return
            self._send_json({"job": job})
            return

        if path == "/media/showcase.mp4":
            showcase = os.path.join(ROOT_DIR, "output", "air-india-saf-2026", "AirIndia_IOCL_SAF_2026_Final.mp4")
            self._serve_file(showcase)
            return

        if path.startswith("/media/output/"):
            rel = path[len("/media/output/") :]
            abs_path = self._safe_join(os.path.join(ROOT_DIR, "output"), rel)
            if not abs_path:
                self._send_json({"error": "Invalid path"}, 400)
                return
            self._serve_file(abs_path)
            return

        if path.startswith("/media/brand/"):
            rel = path[len("/media/brand/") :]
            abs_path = self._safe_join(BRAND_ASSET_DIR, rel)
            if not abs_path:
                self._send_json({"error": "Invalid path"}, 400)
                return
            self._serve_file(abs_path)
            return

        if path.startswith("/assets/"):
            rel = path[len("/assets/") :]
            abs_path = self._safe_join(os.path.join(ROOT_DIR, "public", "assets"), rel)
            if not abs_path:
                self._send_json({"error": "Invalid path"}, 400)
                return
            self._serve_file(abs_path)
            return

        index_path = os.path.join(WEB_DIR, "index.html")
        with open(index_path, "rb") as f:
            self._send(200, f.read(), "text/html; charset=utf-8")

    def do_POST(self) -> None:
        parsed = urlparse(self.path)
        path = unquote(parsed.path)
        try:
            body = self._read_json()
        except Exception:
            self._send_json({"error": "Invalid JSON body"}, 400)
            return

        if path == "/api/auth/signup":
            email = str(body.get("email") or "").strip()
            password = str(body.get("password") or "")
            name = str(body.get("name") or "").strip()
            org_name = str(body.get("orgName") or "").strip()
            if not email or "@" not in email or len(password) < 6 or not org_name:
                self._send_json({"error": "Enter a valid email, a 6+ character password, and your institute name."}, 400)
                return
            try:
                created = store.create_account(email, password, name or org_name, org_name)
            except ValueError as exc:
                self._send_json({"error": str(exc)}, 409)
                return
            token = store.create_session(created["user_id"])
            user = store.get_user(created["user_id"])
            self._send_json(
                {"user": store.public_user(user)},
                extra={"Set-Cookie": f"briefreel_session={token}; Path=/; HttpOnly; SameSite=Lax"},
            )
            return

        if path == "/api/auth/login":
            email = str(body.get("email") or "").strip().lower()
            password = str(body.get("password") or "")
            user = store.get_user_by_email(email)
            if not user or not store.verify_password(password, user["password_hash"]):
                self._send_json({"error": "Email or password is incorrect."}, 401)
                return
            token = store.create_session(user["id"])
            self._send_json(
                {"user": store.public_user(user)},
                extra={"Set-Cookie": f"briefreel_session={token}; Path=/; HttpOnly; SameSite=Lax"},
            )
            return

        if path == "/api/auth/logout":
            store.delete_session(self._cookie_token())
            self._send_json({"ok": True}, extra={"Set-Cookie": "briefreel_session=; Path=/; Max-Age=0"})
            return

        if path == "/api/brand":
            user = self._require_user()
            if not user:
                return
            org = store.get_org_for_user(user["id"])
            brand = store.save_brand(org["id"], body)
            logo_b64 = body.get("logoBase64")
            if logo_b64:
                ext = str(body.get("logoExt") or "png").lower().lstrip(".")
                if ext not in ("png", "jpg", "jpeg", "webp", "svg"):
                    ext = "png"
                if "," in logo_b64:
                    logo_b64 = logo_b64.split(",", 1)[1]
                org_dir = os.path.join(BRAND_ASSET_DIR, org["slug"])
                os.makedirs(org_dir, exist_ok=True)
                filename = f"logo.{ext}"
                abs_logo = os.path.join(org_dir, filename)
                with open(abs_logo, "wb") as f:
                    f.write(base64.b64decode(logo_b64))
                rel = f"assets/brands/{org['slug']}/{filename}"
                brand = store.save_brand(org["id"], {"logoDark": rel, "logoLight": rel})
            self._send_json({"brand": brand, "user": store.public_user(user)})
            return

        if path == "/api/jobs":
            user = self._require_user()
            if not user:
                return
            org = store.get_org_for_user(user["id"])
            topic = str(body.get("topic") or "").strip()
            image_b64 = body.get("imageBase64")
            ref_b64 = body.get("referenceVideoBase64")
            voice_b64 = body.get("voiceSampleBase64")
            module = str(body.get("module") or "studio")
            if module not in ("studio", "match"):
                module = "studio"
            mode = str(body.get("mode") or "storyboard")
            if mode not in ("storyboard", "preview", "full"):
                mode = "storyboard"
            default_voice = store.get_brand(org["id"]).get("voiceId") or "en-neerja"
            voice = get_voice(str(body.get("voiceId") or default_voice))
            video_type = get_video_type(str(body.get("videoType") or "current_affairs"))
            if ref_b64 or voice_b64:
                module = "match"
            if module == "match":
                if not topic:
                    self._send_json({"error": "Paste a prompt for the new video."}, 400)
                    return
            elif not topic and not image_b64:
                self._send_json({"error": "Paste a brief or upload a source image."}, 400)
                return
            credits = 0 if mode == "storyboard" else 1
            if credits and not store.org_has_credits(org, credits):
                self._send_json({"error": "You are out of credits. Upgrade your plan to keep rendering."}, 402)
                return
            title = (topic.splitlines()[0] if topic else "Infographic brief")[:90]
            voice_id = "clone" if voice_b64 else voice["id"]
            job = store.create_job(
                org["id"],
                user["id"],
                title=title,
                topic=topic,
                slug=engine.unique_slug(title, secrets.token_hex(3)),
                mode=mode,
                credits=credits,
                voice_id=voice_id,
                language=voice["language"] if voice_id != "clone" else str(body.get("language") or voice["language"] or "en"),
                video_type=video_type["id"],
                module=module,
            )
            if credits:
                store.adjust_credits(org["id"], -credits)
            try:
                if image_b64:
                    ext = str(body.get("imageExt") or "png").lower().lstrip(".")
                    if ext not in ("png", "jpg", "jpeg", "webp"):
                        ext = "png"
                    with open(os.path.join(UPLOAD_DIR, f"{job['id']}.{ext}"), "wb") as f:
                        f.write(_decode_upload(image_b64, 12 * 1024 * 1024))
                if ref_b64:
                    ext = str(body.get("referenceVideoExt") or "mp4").lower().lstrip(".")
                    if ext == "quicktime":
                        ext = "mov"
                    if ext not in ("mp4", "webm", "mov", "mkv", "m4v"):
                        ext = "mp4"
                    with open(os.path.join(UPLOAD_DIR, f"{job['id']}.ref.{ext}"), "wb") as f:
                        f.write(_decode_upload(ref_b64, 80 * 1024 * 1024))
                if voice_b64:
                    ext = str(body.get("voiceSampleExt") or "wav").lower().lstrip(".")
                    if ext in ("mpeg", "mpga"):
                        ext = "mp3"
                    if ext not in ("wav", "mp3", "m4a", "aac", "ogg", "webm", "flac"):
                        ext = "wav"
                    with open(os.path.join(UPLOAD_DIR, f"{job['id']}.voice.{ext}"), "wb") as f:
                        f.write(_decode_upload(voice_b64, 20 * 1024 * 1024))
                    transcript = str(body.get("voiceTranscript") or "").strip()
                    if transcript:
                        with open(os.path.join(UPLOAD_DIR, f"{job['id']}.voice.txt"), "w", encoding="utf-8") as f:
                            f.write(transcript)
            except Exception as exc:
                store.update_job(job["id"], status="error", stage="error", error=str(exc))
                if credits:
                    store.adjust_credits(org["id"], credits)
                self._send_json({"error": str(exc)}, 400)
                return
            self._send_json({"job": store.get_job(job["id"]), "user": store.public_user(user)})
            return

        if path.startswith("/api/jobs/") and path.endswith("/render"):
            user = self._require_user()
            if not user:
                return
            job_id = path.split("/")[-2]
            job = store.get_job(job_id)
            org = store.get_org_for_user(user["id"])
            if not job or (not store.is_admin(user) and not any(item["id"] == job_id for item in store.list_jobs(org["id"]))):
                self._send_json({"error": "Job not found"}, 404)
                return
            if not job.get("spec"):
                self._send_json({"error": "Storyboard is not ready yet."}, 400)
                return
            mode = str(body.get("mode") or "preview")
            if mode not in ("preview", "full"):
                mode = "preview"
            if not store.org_has_credits(org, 1):
                self._send_json({"error": "You are out of credits. Upgrade your plan to keep rendering."}, 402)
                return
            store.adjust_credits(org["id"], -1)
            engine.clear_cancel(job_id)
            voice = get_voice(str(body.get("voiceId") or job.get("voiceId") or "en-neerja"))
            store.update_job(
                job_id,
                mode=mode,
                status="queued",
                stage="queued",
                credits_charged=1,
                error=None,
                video_url=None,
                source_video_url=None,
                layout_json=None,
                voice_id=voice["id"],
                language=voice["language"],
            )
            store.append_log(job_id, f"[engine] Queued {mode} render from reviewed storyboard.")
            self._send_json({"job": store.get_job(job_id), "user": store.public_user(store.get_user(user["id"]))})
            return

        if path.startswith("/api/jobs/") and path.endswith("/layout"):
            user = self._require_user()
            if not user:
                return
            job_id = path.split("/")[-2]
            job = store.get_job(job_id)
            org = store.get_org_for_user(user["id"])
            if not job or (not store.is_admin(user) and not any(item["id"] == job_id for item in store.list_jobs(org["id"]))):
                self._send_json({"error": "Job not found"}, 404)
                return
            if not job.get("videoUrl") and not job.get("sourceVideoUrl"):
                self._send_json({"error": "Render the video before adjusting size and position."}, 400)
                return
            try:
                layout = layout_export.normalize_layout(body)
                src_path, source_url = layout_export.resolve_source(job)
                if layout_export.is_identity(layout):
                    video_url = source_url
                else:
                    dest = layout_export.layout_video_path(job["slug"])
                    layout_export.export_layout(src_path, dest, layout)
                    video_url = layout_export.layout_public_url(job["slug"])
                store.update_job(
                    job_id,
                    layout_json=json.dumps(layout),
                    source_video_url=source_url,
                    video_url=video_url,
                )
                store.append_log(job_id, "[layout] Applied size and position from the finished MP4. No Remotion re-render.")
            except Exception as exc:
                self._send_json({"error": str(exc)}, 400)
                return
            self._send_json({"job": store.get_job(job_id)})
            return

        if path.startswith("/api/jobs/") and path.endswith("/stop"):
            user = self._require_user()
            if not user:
                return
            job_id = path.split("/")[-2]
            job = store.get_job(job_id)
            org = store.get_org_for_user(user["id"])
            if not job or (not store.is_admin(user) and not any(item["id"] == job_id for item in store.list_jobs(org["id"]))):
                self._send_json({"error": "Job not found"}, 404)
                return
            if job.get("status") not in ("queued", "running"):
                self._send_json({"error": "Only a queued or running video can be stopped."}, 400)
                return
            engine.request_stop(job_id)
            fresh = store.get_job(job_id)
            if fresh and fresh.get("status") in ("queued", "running"):
                engine.mark_stopped(job_id, store.job_org_id(job_id))
            self._send_json({
                "job": store.get_job(job_id),
                "user": store.public_user(store.get_user(user["id"])),
            })
            return

        if path.startswith("/api/jobs/") and path.endswith("/approve"):
            user = self._require_user()
            if not user:
                return
            job_id = path.split("/")[-2]
            job = store.get_job(job_id)
            org = store.get_org_for_user(user["id"])
            if not job or (not store.is_admin(user) and not any(item["id"] == job_id for item in store.list_jobs(org["id"]))):
                self._send_json({"error": "Job not found"}, 404)
                return
            store.update_job(job_id, status="approved", stage="approved")
            self._send_json({"job": store.get_job(job_id)})
            return

        if path == "/api/billing/upgrade":
            user = self._require_user()
            if not user:
                return
            plan = str(body.get("plan") or "")
            org = store.get_org_for_user(user["id"])
            try:
                store.set_plan(org["id"], plan)
            except ValueError as exc:
                self._send_json({"error": str(exc)}, 400)
                return
            self._send_json({"user": store.public_user(store.get_user(user["id"])), "demo": True})
            return

        self._send_json({"error": "Not found"}, 404)


def main() -> None:
    parser = argparse.ArgumentParser(description="BriefReel product server")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8790)
    parser.add_argument("--open", action="store_true")
    args = parser.parse_args()

    store.init_db()
    engine.ensure_voice_profiles()
    engine.start_worker()

    url = f"http://{args.host}:{args.port}"
    server = ThreadingHTTPServer((args.host, args.port), BriefReelHandler)
    print(f"\nBriefReel is running at {url}")
    print("Demo login: xena.w@example.org / briefreel")
    print("Admin login: hannah.h@example.com / BriefReelAdmin1")
    print("Press Ctrl+C to stop.\n", flush=True)
    if args.open:
        threading.Timer(0.6, lambda: webbrowser.open(url)).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down BriefReel.")
        server.server_close()


if __name__ == "__main__":
    main()
