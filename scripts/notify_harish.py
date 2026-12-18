import os
import sys
import requests

TARGET_USERNAME = "harishpsy"


def load_env(root: str) -> dict[str, str]:
    env = {}
    p = os.path.join(root, ".env")
    if os.path.exists(p):
        with open(p, "r", encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith("#") and "=" in line:
                    k, v = line.split("=", 1)
                    env[k.strip()] = v.strip().strip('"').strip("'")
    return env


def find_chat_id(token: str, target_username: str) -> str | None:
    r = requests.get(f"https://api.telegram.org/bot{token}/getUpdates", timeout=15)
    r.raise_for_status()
    for upd in r.json().get("result", []):
        msg = upd.get("message") or upd.get("edited_message") or upd.get("my_chat_member") or {}
        chat = msg.get("chat") or {}
        sender = msg.get("from") or {}
        uname = (chat.get("username") or sender.get("username") or "").lower()
        if uname == target_username.lower():
            return str(chat.get("id"))
    return None


def main():
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    env = load_env(root)
    token = env.get("TELEGRAM_BOT_TOKEN", "").strip()
    if not token:
        print("ERROR: TELEGRAM_BOT_TOKEN missing in .env")
        sys.exit(1)

    chat_id = env.get("TELEGRAM_CHAT_ID", "").strip() or find_chat_id(token, TARGET_USERNAME)
    if not chat_id:
        print(f"No chat_id found yet for @{TARGET_USERNAME}. User must send /start to @CC_Video_Agentbot first.")
        sys.exit(2)

    msg = " ".join(sys.argv[1:]) or "Video generation complete! Your CM & Governors 2026 single-part video with slower, clear voiceover is ready."
    r = requests.post(
        f"https://api.telegram.org/bot{token}/sendMessage",
        json={"chat_id": chat_id, "text": msg},
        timeout=20,
    )
    r.raise_for_status()
    print(f"Notification sent to @{TARGET_USERNAME} (chat_id={chat_id})")


if __name__ == "__main__":
    main()
