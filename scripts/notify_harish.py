import os
import sys
import requests

TARGET_USERNAMES = ["harishpsy", "s0me1r"]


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


def collect_chat_ids(token: str, target_usernames: list[str], extra_ids: list[str]) -> tuple[dict[str, str], list[str]]:
    found: dict[str, str] = {}
    wanted = {u.lower(): u for u in target_usernames}

    r = requests.get(f"https://api.telegram.org/bot{token}/getUpdates", timeout=15)
    r.raise_for_status()
    for upd in r.json().get("result", []):
        msg = upd.get("message") or upd.get("edited_message") or upd.get("my_chat_member") or {}
        chat = msg.get("chat") or {}
        sender = msg.get("from") or {}
        uname = (chat.get("username") or sender.get("username") or "").lower()
        cid = str(chat.get("id") or "")
        if uname in wanted and cid:
            found[uname] = cid

    # Fallback to env-stored IDs (e.g. TELEGRAM_CHAT_ID for harishpsy, TELEGRAM_CHAT_IDS comma-separated)
    if "harishpsy" not in found and extra_ids:
        found["harishpsy"] = extra_ids[0]
    for idx, cid in enumerate(extra_ids):
        if cid and cid not in found.values():
            found[f"extra_{idx}"] = cid

    missing = [u for u in target_usernames if u.lower() not in found]
    return found, missing


def main():
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    env = load_env(root)
    token = env.get("TELEGRAM_BOT_TOKEN", "").strip()
    if not token:
        print("ERROR: TELEGRAM_BOT_TOKEN missing in .env")
        sys.exit(1)

    extra_raw = ",".join(
        x for x in [env.get("TELEGRAM_CHAT_ID", ""), env.get("TELEGRAM_CHAT_IDS", "")] if x.strip()
    )
    extra_ids = [c.strip() for c in extra_raw.split(",") if c.strip()]

    found, missing = collect_chat_ids(token, TARGET_USERNAMES, extra_ids)
    msg = " ".join(sys.argv[1:]) or "Video generation complete!"

    sent = []
    for uname, cid in found.items():
        r = requests.post(
            f"https://api.telegram.org/bot{token}/sendMessage",
            json={"chat_id": cid, "text": msg},
            timeout=20,
        )
        r.raise_for_status()
        sent.append(f"@{uname} (chat_id={cid})")

    if sent:
        print("Notification sent to:", ", ".join(sent))
    if missing:
        print("Missing chat_id (must send /start to @CC_Video_Agentbot first):", ", ".join(f"@{m}" for m in missing))


if __name__ == "__main__":
    main()
