"""
Lightweight Telegram Bot API helper (send message, video MP4, document SRT).
Reads TELEGRAM_BOT_TOKEN and optional TELEGRAM_CHAT_ID from environment / .env.
"""

import os
from typing import Optional
import requests


def load_dotenv(root_dir: str) -> None:
    env_path = os.path.join(root_dir, ".env")
    if not os.path.exists(env_path):
        return
    with open(env_path, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            k = k.strip()
            v = v.strip().strip('"').strip("'")
            if k and k not in os.environ:
                os.environ[k] = v


def _api_url(token: str, method: str) -> str:
    return f"https://api.telegram.org/bot{token}/{method}"


def send_message(token: str, chat_id: str, text: str) -> dict:
    r = requests.post(
        _api_url(token, "sendMessage"),
        json={"chat_id": chat_id, "text": text},
        timeout=30,
    )
    r.raise_for_status()
    return r.json()


def send_video(token: str, chat_id: str, video_path: str, caption: str = "") -> dict:
    if not os.path.exists(video_path):
        raise FileNotFoundError(f"Video not found: {video_path}")
    size_mb = os.path.getsize(video_path) / (1024 * 1024)
    if size_mb > 49.0:
        send_message(
            token,
            chat_id,
            f"Video generated ({size_mb:.1f} MB), which exceeds Telegram's 50 MB bot upload limit.\nSaved locally: {video_path}",
        )
        return {"ok": False, "reason": "file_too_large"}
    with open(video_path, "rb") as f:
        r = requests.post(
            _api_url(token, "sendVideo"),
            data={
                "chat_id": chat_id,
                "caption": caption[:1000],
                "supports_streaming": "true",
                "width": "1080",
                "height": "1920",
            },
            files={"video": (os.path.basename(video_path), f, "video/mp4")},
            timeout=180,
        )
    r.raise_for_status()
    return r.json()


def send_document(token: str, chat_id: str, doc_path: str, caption: str = "") -> dict:
    if not os.path.exists(doc_path):
        return {"ok": False, "reason": "missing"}
    with open(doc_path, "rb") as f:
        r = requests.post(
            _api_url(token, "sendDocument"),
            data={"chat_id": chat_id, "caption": caption[:1000]},
            files={"document": (os.path.basename(doc_path), f)},
            timeout=90,
        )
    r.raise_for_status()
    return r.json()


def notify_channel_video(root_dir: str, video_path: str, caption: str, srt_path: Optional[str] = None) -> None:
    """Optional one-shot auto-send if TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID are configured."""
    load_dotenv(root_dir)
    token = os.environ.get("TELEGRAM_BOT_TOKEN", "").strip()
    chat_id = os.environ.get("TELEGRAM_CHAT_ID", "").strip()
    if not token or not chat_id or "PASTE_YOUR" in token:
        return
    try:
        send_video(token, chat_id, video_path, caption=caption)
        if srt_path and os.path.exists(srt_path):
            send_document(token, chat_id, srt_path, caption="Subtitles (SRT)")
        print("[telegram] Delivered video to configured chat.", flush=True)
    except Exception as exc:
        print(f"[telegram] Delivery warning: {exc}", flush=True)
