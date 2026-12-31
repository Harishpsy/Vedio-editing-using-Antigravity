"""
CareersCloud Reels Agent v2 — Interactive Telegram Bot (Long-Polling + Approval Gate).

Workflow:
  1. Send any current affairs topic text OR infographic photo (+ optional caption)
     -> Gemini generates v2 60–72s hook-first spec + IG caption + pinned MCQ
     -> Fetches authentic Wikimedia photos (Category-first + Gemini Vision QA)
     -> Sends Contact Sheet + All-Scenes Preview Grid + Cover Thumbnail with inline buttons:
        [✅ Approve (CPU Voice)] [⚡ Approve (Colab WAVs)]
        [🖼 Swap Photo]          [❌ Cancel]
  2. Upload Colab T4 WAVs (or ZIP of WAVs) anytime to skip slow local CPU TTS!
  3. On QA PASS, bot delivers MP4 + cover thumbnail + SRT + QA mid-speech grid + copy-paste IG caption & MCQ!

Commands:
  /approve <slug> [skip-tts]
  /swap <slug> <assetKey> <new search query>
  /edit <slug> <instruction>
  /auto <topic text>
  /status  |  /videos  |  /get <slug>  |  /myid
"""

import io
import json
import os
import re
import subprocess
import sys
import threading
import time
import zipfile
from typing import Any, Dict, List, Optional, Set
import requests

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(os.path.dirname(SCRIPT_DIR))
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

from asset_fetcher import swap_asset
from schema import load_spec
from telegram_notify import (
    answer_callback_query,
    build_inline_keyboard,
    load_dotenv,
    send_document,
    send_message,
    send_photo,
    send_video,
)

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


def _download_telegram_file(token: str, file_id: str, dest_path: str) -> None:
    meta = requests.get(_api_url(token, "getFile"), params={"file_id": file_id}, timeout=30).json()
    rel = meta["result"]["file_path"]
    dl_url = f"https://api.telegram.org/file/bot{token}/{rel}"
    data = requests.get(dl_url, timeout=90)
    data.raise_for_status()
    with open(dest_path, "wb") as f:
        f.write(data.content)


def _list_recent_videos(limit: int = 10) -> List[Dict[str, Any]]:
    vids: List[Dict[str, Any]] = []
    if not os.path.exists(OUTPUT_DIR):
        return vids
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


def _format_post_copy(slug: str) -> str:
    pc_path = os.path.join(OUTPUT_DIR, slug, "post_copy.json")
    if not os.path.exists(pc_path):
        return ""
    try:
        with open(pc_path, "r", encoding="utf-8") as f:
            pc = json.load(f)
        tags = " ".join(pc.get("hashtags") or [])
        mcq = pc.get("pinnedMcq") or {}
        lines = [
            f"📌 {pc.get('title', slug)}",
            "",
            pc.get("caption", ""),
            tags,
        ]
        if mcq.get("question"):
            lines.extend(["", "🧠 PINNED MCQ COMMENT:", mcq["question"]])
            for opt in mcq.get("options") or []:
                lines.append(opt)
            lines.append(f"Answer: {mcq.get('answer', '')} — {mcq.get('explanation', '')}")
        return "\n".join(lines).strip()
    except Exception:
        return ""


def _send_preview_gate(token: str, chat_id: str, slug: str) -> None:
    contact = os.path.join(ROOT_DIR, "public", "assets", "images", slug, "assets_contact_sheet.png")
    prev_dir = os.path.join(OUTPUT_DIR, slug, "previews")
    grid = None
    if os.path.isdir(prev_dir):
        grids = sorted([f for f in os.listdir(prev_dir) if f.startswith("all_") and f.endswith("_grid.png")])
        if grids:
            grid = os.path.join(prev_dir, grids[-1])
    thumb = os.path.join(OUTPUT_DIR, slug, "thumbnail.png")

    if os.path.exists(contact):
        send_photo(token, chat_id, contact, caption=f"🖼 Asset Contact Sheet ({slug})")
    if os.path.exists(thumb):
        send_photo(token, chat_id, thumb, caption=f"🎨 Cover Thumbnail Preview ({slug})")

    kb = build_inline_keyboard([
        [
            {"text": "✅ Approve (CPU Voice)", "callback_data": f"approve_cpu:{slug}"},
            {"text": "⚡ Approve (Colab WAVs)", "callback_data": f"approve_colab:{slug}"},
        ],
        [
            {"text": "🖼 Swap Photo Help", "callback_data": f"swap_help:{slug}"},
            {"text": "❌ Cancel", "callback_data": f"cancel:{slug}"},
        ],
    ])
    summary = (
        f"👀 PREVIEW GATE READY — {slug}\n\n"
        f"Review the contact sheet, cover, and all-scenes grid above.\n"
        f"• Swap any photo: /swap {slug} <assetKey> <query>\n"
        f"• Tweak copy/facts: /edit {slug} <instruction>\n"
        f"• Upload Colab WAV zip to skip local CPU TTS!"
    )
    if grid and os.path.exists(grid):
        send_photo(token, chat_id, grid, caption=summary[:980], reply_markup=kb)
    else:
        send_message(token, chat_id, summary, reply_markup=kb)

    pc = _format_post_copy(slug)
    if pc:
        send_message(token, chat_id, pc)


def _deliver_final_bundle(token: str, chat_id: str, slug: str, final_mp4: str, qa_ok: bool) -> None:
    qa_grid = os.path.join(OUTPUT_DIR, slug, "qa_verify", "qa_midspeech_grid.png")
    thumb = os.path.join(OUTPUT_DIR, slug, "thumbnail.png")
    srt = os.path.join(OUTPUT_DIR, slug, "subtitles.srt")

    badge = "✅ QA PASSED" if qa_ok else "⚠️ QA NEEDS REVIEW"
    send_video(token, chat_id, final_mp4, caption=f"{badge} — {slug} (1080×1920 @ 30 FPS)")
    if os.path.exists(thumb):
        send_photo(token, chat_id, thumb, caption=f"Cover Thumbnail ({slug})")
    if os.path.exists(qa_grid):
        send_photo(token, chat_id, qa_grid, caption=f"Mid-Speech QA Grid ({slug})")
    if os.path.exists(srt):
        send_document(token, chat_id, srt, caption="Subtitles (SRT)")
    pc = _format_post_copy(slug)
    if pc:
        send_message(token, chat_id, pc)


def _stage_from_line(line: str) -> Optional[str]:
    low = line.lower()
    if "[gemini]" in low:
        return "Planning 60–72s hook-first spec..."
    if "assets manifest written" in low:
        return "Photos fetched & Vision QA checked."
    if "[preview]" in low or "[grid]" in low:
        return "Rendering all scene previews + cover..."
    if "[tts" in low or "[audio]" in low:
        return "Generating natural-speed Shashmitha voiceover..."
    if "[render]" in low:
        return "Rendering 1080×1920 video (JPEG-92)..."
    if "muxed final video" in low:
        return "Muxed audio! Running blind-spot-free QA gate..."
    return None


def _run_subprocess_job(token: str, chat_id: str, cmd: List[str], initial_slug: str, mode: str) -> None:
    slug = initial_slug
    last_sent = ""
    tail: List[str] = []
    awaiting_approval = False
    try:
        proc = subprocess.Popen(
            cmd, cwd=ROOT_DIR, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
            text=True, encoding="utf-8", errors="replace", bufsize=1,
        )
        assert proc.stdout is not None
        for raw in proc.stdout:
            line = raw.rstrip("\r\n")
            if not line:
                continue
            tail.append(line)
            tail = tail[-30:]
            m = re.search(r"slug=([a-z0-9\-]+)", line)
            if m:
                slug = m.group(1)
                with JOB_LOCK:
                    JOB_STATE["slug"] = slug
            if "[AWAITING_APPROVAL]" in line:
                awaiting_approval = True
            msg = _stage_from_line(line)
            if msg and msg != last_sent:
                last_sent = msg
                with JOB_LOCK:
                    JOB_STATE["stage"] = msg
                try:
                    send_message(token, chat_id, f"⏳ {msg}")
                except Exception:
                    pass

        code = proc.wait()
        if mode == "preview" and awaiting_approval and code == 0 and slug:
            _send_preview_gate(token, chat_id, slug)
            return

        if slug:
            final_mp4 = os.path.join(OUTPUT_DIR, slug, f"{slug}.mp4")
            qa_ok = (code == 0)
            if os.path.exists(final_mp4):
                _deliver_final_bundle(token, chat_id, slug, final_mp4, qa_ok=qa_ok)
                if not qa_ok:
                    send_message(token, chat_id, "⚠️ QA gate flagged an item. Check qa_midspeech_grid.png above!")
                return

        if code != 0:
            send_message(token, chat_id, f"❌ Job failed (exit {code}).\n\n" + "\n".join(tail[-8:]))
    except Exception as exc:
        try:
            send_message(token, chat_id, f"❌ Error: {exc}")
        except Exception:
            pass
    finally:
        with JOB_LOCK:
            JOB_STATE["running"] = False
            JOB_STATE["stage"] = "idle"


def _start_job(token: str, chat_id: str, cmd: List[str], slug: str, mode: str, start_msg: str) -> bool:
    with JOB_LOCK:
        if JOB_STATE["running"]:
            send_message(token, chat_id, f"⏳ A job is already running ({JOB_STATE['stage']}). Please wait!")
            return False
        JOB_STATE["running"] = True
        JOB_STATE["stage"] = "starting"
        JOB_STATE["slug"] = slug
        JOB_STATE["chat_id"] = chat_id
    send_message(token, chat_id, start_msg)
    threading.Thread(target=_run_subprocess_job, args=(token, chat_id, cmd, slug, mode), daemon=True).start()
    return True


def _handle_callback(token: str, cq: Dict[str, Any], allowed_chats: Set[str]) -> None:
    cid = cq["id"]
    data = cq.get("data") or ""
    chat_id = str(cq["message"]["chat"]["id"])
    if allowed_chats and chat_id not in allowed_chats:
        answer_callback_query(token, cid, "Unauthorized")
        return

    if data.startswith("approve_cpu:") or data.startswith("approve_colab:"):
        skip_tts = data.startswith("approve_colab:")
        slug = data.split(":", 1)[1].strip()
        spec_p = os.path.join(ROOT_DIR, "projects", slug, "video_spec.json")
        if not os.path.exists(spec_p):
            answer_callback_query(token, cid, "Spec not found")
            return
        cmd = [sys.executable, os.path.join(SCRIPT_DIR, "run_pipeline.py"), "--spec", spec_p, "--stage", "approve_and_build"]
        if skip_tts:
            cmd.append("--skip-tts")
        answer_callback_query(token, cid, f"Approved ({'Colab WAVs' if skip_tts else 'CPU TTS'})!")
        _start_job(
            token, chat_id, cmd, slug, "build",
            f"🚀 Approved {slug}! Running {'Colab WAV sync + render + QA' if skip_tts else 'CPU voiceover + render + QA'}...",
        )
        return

    if data.startswith("swap_help:"):
        slug = data.split(":", 1)[1].strip()
        spec_p = os.path.join(ROOT_DIR, "projects", slug, "video_spec.json")
        keys = []
        if os.path.exists(spec_p):
            with open(spec_p, "r", encoding="utf-8") as f:
                keys = list((json.load(f).get("assets") or {}).keys())
        answer_callback_query(token, cid, "Asset keys listed")
        send_message(
            token, chat_id,
            f"🖼 Asset keys for {slug}:\n" + ", ".join(keys) +
            f"\n\nSend:\n/swap {slug} <assetKey> <new search query>",
        )
        return

    if data.startswith("cancel:"):
        slug = data.split(":", 1)[1].strip()
        answer_callback_query(token, cid, "Cancelled")
        send_message(token, chat_id, f"🛑 Cancelled build for {slug}. Spec remains saved locally.")
        return


def _handle_update(token: str, upd: Dict[str, Any], allowed_chats: Set[str]) -> None:
    if upd.get("callback_query"):
        _handle_callback(token, upd["callback_query"], allowed_chats)
        return

    msg = upd.get("message") or upd.get("channel_post")
    if not msg:
        return
    chat_id = str(msg["chat"]["id"])
    if allowed_chats and chat_id not in allowed_chats:
        send_message(token, chat_id, f"⛔ Unauthorized chat ID ({chat_id}).")
        return

    text = (msg.get("text") or "").strip()
    caption = (msg.get("caption") or "").strip()
    photos = msg.get("photo") or []
    doc = msg.get("document")

    if text in ("/start", "/help"):
        send_message(
            token, chat_id,
            "🎬 CareersCloud Reels Agent v2\n\n"
            "• Send any topic text or infographic image → builds previews & asks for Approval!\n"
            "• /auto <topic> — Skip preview pause & run end-to-end\n"
            "• /approve <slug> [skip-tts] — Build after approval\n"
            "• /swap <slug> <assetKey> <query> — Swap one photo & refresh previews\n"
            "• /edit <slug> <instruction> — Edit script/facts & refresh previews\n"
            "• Upload a `.zip` of Colab WAVs with caption `/wavs <slug>`\n"
            "• /status | /videos | /get <slug> | /myid",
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

    # Upload ZIP of Colab T4 WAVs directly into public/assets/audio/<slug>/
    if doc and (doc.get("file_name", "").lower().endswith(".zip")) and caption.startswith("/wavs "):
        slug = caption[6:].strip()
        dest_dir = os.path.join(ROOT_DIR, "public", "assets", "audio", slug)
        os.makedirs(dest_dir, exist_ok=True)
        zip_p = os.path.join(UPLOAD_DIR, f"wavs_{slug}_{int(time.time())}.zip")
        _download_telegram_file(token, doc["file_id"], zip_p)
        count = 0
        with zipfile.ZipFile(zip_p, "r") as zf:
            for member in zf.namelist():
                bn = os.path.basename(member)
                if bn.lower().endswith(".wav"):
                    with zf.open(member) as src, open(os.path.join(dest_dir, bn), "wb") as out:
                        out.write(src.read())
                    count += 1
        os.remove(zip_p)
        send_message(token, chat_id, f"⚡ Imported {count} Colab WAV files into `{slug}`! Click Approve (Colab WAVs) or send `/approve {slug} skip-tts`.")
        return

    if text.startswith("/approve "):
        parts = text.split()
        slug = parts[1]
        skip_tts = len(parts) > 2 and parts[2].lower() in ("skip-tts", "colab")
        spec_p = os.path.join(ROOT_DIR, "projects", slug, "video_spec.json")
        if not os.path.exists(spec_p):
            send_message(token, chat_id, f"Spec not found: {slug}")
            return
        cmd = [sys.executable, os.path.join(SCRIPT_DIR, "run_pipeline.py"), "--spec", spec_p, "--stage", "approve_and_build"]
        if skip_tts:
            cmd.append("--skip-tts")
        _start_job(token, chat_id, cmd, slug, "build", f"🚀 Approved {slug}! Building final video + QA...")
        return

    if text.startswith("/swap "):
        parts = text.split(maxsplit=3)
        if len(parts) < 4:
            send_message(token, chat_id, "Usage: /swap <slug> <assetKey> <new search query>")
            return
        _, slug, akey, new_q = parts
        spec_p = os.path.join(ROOT_DIR, "projects", slug, "video_spec.json")
        try:
            spec = load_spec(spec_p)
            res = swap_asset(spec, akey, new_q, ROOT_DIR, enable_vision_qa=True)
            send_message(token, chat_id, f"🖼 Swapped `{akey}` -> {res['title']}. Refreshing previews...")
            cmd = [sys.executable, os.path.join(SCRIPT_DIR, "run_pipeline.py"), "--spec", spec_p, "--stage", "previews"]
            _start_job(token, chat_id, cmd, slug, "preview", f"🔄 Re-rendering previews for {slug}...")
        except Exception as exc:
            send_message(token, chat_id, f"❌ Swap failed: {exc}")
        return

    if text.startswith("/edit "):
        parts = text.split(maxsplit=2)
        if len(parts) < 3:
            send_message(token, chat_id, "Usage: /edit <slug> <instruction>")
            return
        _, slug, instr = parts
        spec_p = os.path.join(ROOT_DIR, "projects", slug, "video_spec.json")
        if not os.path.exists(spec_p):
            send_message(token, chat_id, f"Spec not found: {slug}")
            return
        cmd = [sys.executable, os.path.join(SCRIPT_DIR, "auto_generate.py"), "--edit-spec", spec_p, "--edit-instruction", instr]
        _start_job(token, chat_id, cmd, slug, "preview", f"✏️ Editing {slug} & regenerating previews...")
        return

    # New topic / infographic (preview-gated by default, or --auto via /auto)
    is_auto = text.startswith("/auto ")
    if is_auto:
        text = text[6:].strip()

    image_path: Optional[str] = None
    if photos:
        best = photos[-1]
        image_path = os.path.join(UPLOAD_DIR, f"tg_{int(time.time())}.jpg")
        _download_telegram_file(token, best["file_id"], image_path)
    elif doc and (doc.get("mime_type") or "").startswith("image/"):
        ext = (doc.get("mime_type", "image/png").split("/")[1] or "png").replace("jpeg", "jpg")
        image_path = os.path.join(UPLOAD_DIR, f"tg_{int(time.time())}.{ext}")
        _download_telegram_file(token, doc["file_id"], image_path)

    prompt = caption if image_path else text
    if not prompt and not image_path:
        return

    cmd = [sys.executable, os.path.join(SCRIPT_DIR, "auto_generate.py")]
    if prompt:
        cmd.extend(["--topic", prompt])
    if image_path:
        cmd.extend(["--image", image_path])
    if is_auto:
        cmd.append("--auto")

    _start_job(
        token, chat_id, cmd, "", "auto" if is_auto else "preview",
        "🚀 Received! Planning spec, fetching Vision-QA photos & rendering ALL scene previews (~1–2 min)..."
        if not is_auto else "🚀 Auto mode started! Planning, voicing, rendering & running QA...",
    )


def main() -> None:
    load_dotenv(ROOT_DIR)
    token = os.environ.get("TELEGRAM_BOT_TOKEN", "").strip()
    if not token or "PASTE_YOUR" in token:
        raise EnvironmentError("Missing TELEGRAM_BOT_TOKEN in .env!")

    raw_allowed = os.environ.get("TELEGRAM_ALLOWED_CHAT_ID", "").strip()
    allowed_chats: Set[str] = {c.strip() for c in raw_allowed.split(",") if c.strip()}

    me = requests.get(_api_url(token, "getMe"), timeout=20).json()
    if not me.get("ok"):
        raise RuntimeError(f"Telegram getMe failed: {me}")
    print(f"CareersCloud Reels Agent v2 Telegram Bot ONLINE: @{me['result'].get('username', 'bot')}", flush=True)

    offset = 0
    while True:
        try:
            r = requests.get(_api_url(token, "getUpdates"), params={"timeout": 25, "offset": offset}, timeout=35)
            for upd in r.json().get("result", []):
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
