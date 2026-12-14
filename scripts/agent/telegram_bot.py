"""
CareersCloud Video Agent — Full Telegram Bot (Long-Polling, No Webhook Needed).

Send any current affairs topic text OR infographic photo (+ optional caption) to
your Telegram bot, and it will:
  1. Generate a validated video_spec.json via Gemini API (auto_generate.py)
  2. Fetch authentic Wikimedia Commons photos
  3. Generate natural-speed Shashmitha F5-TTS voiceover & dynamic subtitles
  4. Bundle, render (1080x1920 @ 30 FPS), and mux final MP4
  5. Send progress updates + final MP4 + subtitles.srt back to your Telegram chat!

Setup (in .env — NEVER commit or share tokens):
  GEMINI_API_KEY=...
  TELEGRAM_BOT_TOKEN=...
  TELEGRAM_ALLOWED_CHAT_ID=   # optional: restrict to your own chat ID(s), comma-separated

Run:
  python scripts/agent/telegram_bot.py
"""

import os
import re
import subprocess
import sys
import threading
import time
from typing import Any, Dict, List, Optional, Set
import requests

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(os.path.dirname(SCRIPT_DIR))
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

from telegram_notify import load_dotenv, send_document, send_message, send_video

UPLOAD_DIR = os.path.join(ROOT_DIR, "projects", "_uploads")
OUTPUT_DIR = os.path.join(ROOT_DIR, "output")
os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(OUTPUT_DIR, exist_ok=True)

JOB_LOCK = threading.Lock()
JOB_STATE: Dict[str, Any] = {
    "running": False,
    "stage": "idle",
    "slug": "",
    "chat_id": "",
}


def _api_url(token: str, method: str) -> str:
    return f"https://api.telegram.org/bot{token}/{method}"


def _download_telegram_photo(token: str, file_id: str, dest_path: str) -> None:
    meta = requests.get(_api_url(token, "getFile"), params={"file_id": file_id}, timeout=30).json()
    rel = meta["result"]["file_path"]
    dl_url = f"https://api.telegram.org/file/bot{token}/{rel}"
    data = requests.get(dl_url, timeout=60)
    data.raise_for_status()
    with open(dest_path, "wb") as f:
        f.write(data.content)


def _list_recent_videos(limit: int = 10) -> List[Dict[str, Any]]:
    vids: List[Dict[str, Any]] = []
    for entry in os.listdir(OUTPUT_DIR):
        folder = os.path.join(OUTPUT_DIR, entry)
        if not os.path.isdir(folder):
            continue
        for fname in os.listdir(folder):
            if fname.lower().endswith(".mp4") and fname != "video_silent.mp4":
                fpath = os.path.join(folder, fname)
                st = os.stat(fpath)
                vids.append({
                    "slug": entry,
                    "filename": fname,
                    "path": fpath,
                    "sizeMb": round(st.st_size / (1024 * 1024), 2),
                    "mtime": st.st_mtime,
                })
    vids.sort(key=lambda x: x["mtime"], reverse=True)
    return vids[:limit]


def _stage_from_line(line: str) -> Optional[str]:
    low = line.lower()
    if "[gemini]" in low:
        return "Generating video spec with Gemini..."
    if "assets manifest written" in low:
        return "Authentic images fetched."
    if "audio built:" in low:
        return "Voiceover & dynamic subtitles generated."
    if "[bundle]" in low:
        return "Bundling Remotion composition..."
    if "[render]" in low:
        return "Rendering 1080x1920 30 FPS video..."
    if "muxed final video" in low:
        return "Audio muxed! Uploading final MP4..."
    return None


def _run_generation_job(
    token: str,
    chat_id: str,
    topic: Optional[str],
    image_path: Optional[str],
) -> None:
    cmd = [sys.executable, os.path.join(SCRIPT_DIR, "auto_generate.py"), "--skip-previews"]
    if topic:
        cmd.extend(["--topic", topic])
    if image_path:
        cmd.extend(["--image", image_path])

    final_mp4: Optional[str] = None
    slug = ""
    last_sent_stage = ""
    tail_logs: List[str] = []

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
        for raw_line in proc.stdout:
            line = raw_line.rstrip("\r\n")
            if not line:
                continue
            tail_logs.append(line)
            if len(tail_logs) > 25:
                tail_logs = tail_logs[-25:]

            m = re.search(r"\(slug=([a-z0-9\-]+)\)", line)
            if m:
                slug = m.group(1)
                with JOB_LOCK:
                    JOB_STATE["slug"] = slug

            if "Final video ready:" in line:
                final_mp4 = line.split("Final video ready:", 1)[1].strip()

            msg = _stage_from_line(line)
            if msg and msg != last_sent_stage:
                last_sent_stage = msg
                with JOB_LOCK:
                    JOB_STATE["stage"] = msg
                try:
                    send_message(token, chat_id, f"⏳ {msg}")
                except Exception:
                    pass

        code = proc.wait()
        if code != 0:
            err_preview = "\n".join(tail_logs[-6:])
            send_message(token, chat_id, f"❌ Generation failed (exit {code}).\n\n{err_preview}")
            return

        if not final_mp4 and slug:
            candidate = os.path.join(OUTPUT_DIR, slug, f"{slug}.mp4")
            if os.path.exists(candidate):
                final_mp4 = candidate

        if final_mp4 and os.path.exists(final_mp4):
            caption = f"✅ CareersCloud Current Affairs Video Ready!\nSlug: {slug or os.path.basename(final_mp4)}"
            send_video(token, chat_id, final_mp4, caption=caption)
            srt_path = os.path.join(os.path.dirname(final_mp4), "subtitles.srt")
            if os.path.exists(srt_path):
                send_document(token, chat_id, srt_path, caption="Subtitles (SRT)")
        else:
            send_message(token, chat_id, "✅ Pipeline finished, but output MP4 path was not found.")
    except Exception as exc:
        try:
            send_message(token, chat_id, f"❌ Error: {exc}")
        except Exception:
            pass
    finally:
        with JOB_LOCK:
            JOB_STATE["running"] = False
            JOB_STATE["stage"] = "idle"


def _handle_update(token: str, upd: Dict[str, Any], allowed_chats: Set[str]) -> None:
    msg = upd.get("message") or upd.get("channel_post")
    if not msg:
        return
    chat_id = str(msg["chat"]["id"])
    if allowed_chats and chat_id not in allowed_chats:
        send_message(token, chat_id, f"⛔ Unauthorized chat ID ({chat_id}). Add it to TELEGRAM_ALLOWED_CHAT_ID in .env.")
        return

    text = (msg.get("text") or "").strip()
    caption = (msg.get("caption") or "").strip()
    photos = msg.get("photo") or []
    doc = msg.get("document")

    if text in ("/start", "/help"):
        send_message(
            token,
            chat_id,
            "🎬 CareersCloud Video Agent Bot\n\n"
            "• Send any current affairs topic text → generates a 9:16 video!\n"
            "• Send an infographic photo (+ optional caption) → extracts facts & generates a video!\n\n"
            "Commands:\n"
            "/status — Check active job status\n"
            "/videos — List recent generated videos\n"
            "/get <slug> — Send an existing rendered MP4\n"
            "/myid — Show your Telegram Chat ID",
        )
        return

    if text == "/myid":
        send_message(token, chat_id, f"Your Chat ID: {chat_id}")
        return

    if text == "/status":
        with JOB_LOCK:
            if JOB_STATE["running"]:
                send_message(token, chat_id, f"⏳ Running: {JOB_STATE['slug'] or 'starting'}\nStage: {JOB_STATE['stage']}")
            else:
                send_message(token, chat_id, "✅ Idle — ready for your next topic or infographic!")
        return

    if text == "/videos":
        vids = _list_recent_videos(10)
        if not vids:
            send_message(token, chat_id, "No generated MP4 videos found yet.")
            return
        lines = [f"• {v['slug']} ({v['sizeMb']} MB) — /get {v['slug']}" for v in vids]
        send_message(token, chat_id, "📁 Recent Videos:\n" + "\n".join(lines))
        return

    if text.startswith("/get "):
        target = text[5:].strip()
        match = next((v for v in _list_recent_videos(50) if v["slug"] == target), None)
        if not match:
            send_message(token, chat_id, f"Video not found for slug: {target}")
            return
        send_video(token, chat_id, match["path"], caption=f"🎬 {match['filename']} ({match['sizeMb']} MB)")
        return

    # Otherwise treat as a generation request (text prompt and/or infographic photo)
    image_path: Optional[str] = None
    if photos:
        best = photos[-1]  # Highest resolution
        image_path = os.path.join(UPLOAD_DIR, f"tg_{int(time.time())}.jpg")
        _download_telegram_photo(token, best["file_id"], image_path)
    elif doc and (doc.get("mime_type") or "").startswith("image/"):
        ext = (doc.get("mime_type", "image/png").split("/")[1] or "png").replace("jpeg", "jpg")
        image_path = os.path.join(UPLOAD_DIR, f"tg_{int(time.time())}.{ext}")
        _download_telegram_photo(token, doc["file_id"], image_path)

    prompt = caption if image_path else text
    if not prompt and not image_path:
        return

    with JOB_LOCK:
        if JOB_STATE["running"]:
            send_message(
                token,
                chat_id,
                f"⏳ A video job is already running ({JOB_STATE['stage']}). Please wait until it finishes!",
            )
            return
        JOB_STATE["running"] = True
        JOB_STATE["stage"] = "starting"
        JOB_STATE["slug"] = ""
        JOB_STATE["chat_id"] = chat_id

    send_message(
        token,
        chat_id,
        "🚀 Received! Starting CareersCloud Video Agent…\n"
        "You'll receive stage updates and the final MP4 here when done (~16–19 min on CPU).",
    )
    threading.Thread(
        target=_run_generation_job,
        args=(token, chat_id, prompt or None, image_path),
        daemon=True,
    ).start()


def main() -> None:
    load_dotenv(ROOT_DIR)
    token = os.environ.get("TELEGRAM_BOT_TOKEN", "").strip()
    if not token or "PASTE_YOUR" in token:
        raise EnvironmentError(
            "Missing TELEGRAM_BOT_TOKEN in .env!\n"
            "Add this line to your private .env file:\n"
            "  TELEGRAM_BOT_TOKEN=your_bot_token_here"
        )

    raw_allowed = os.environ.get("TELEGRAM_ALLOWED_CHAT_ID", "").strip()
    allowed_chats: Set[str] = {c.strip() for c in raw_allowed.split(",") if c.strip()}

    me = requests.get(_api_url(token, "getMe"), timeout=20).json()
    if not me.get("ok"):
        raise RuntimeError(f"Telegram getMe failed: {me}")
    username = me["result"].get("username", "bot")
    print(f"CareersCloud Telegram Bot ONLINE: @{username}", flush=True)
    if allowed_chats:
        print(f"  Restricted to chat IDs: {sorted(allowed_chats)}", flush=True)
    else:
        print("  Tip: send /myid to your bot and set TELEGRAM_ALLOWED_CHAT_ID in .env to lock access.", flush=True)

    offset = 0
    while True:
        try:
            r = requests.get(
                _api_url(token, "getUpdates"),
                params={"timeout": 25, "offset": offset},
                timeout=35,
            )
            data = r.json()
            for upd in data.get("result", []):
                offset = upd["update_id"] + 1
                _handle_update(token, upd, allowed_chats)
        except KeyboardInterrupt:
            print("\nStopping Telegram bot.")
            break
        except Exception as exc:
            print(f"[warn] polling error: {exc}", flush=True)
            time.sleep(3)


if __name__ == "__main__":
    main()
