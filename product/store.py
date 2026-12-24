"""SQLite persistence for the BriefReel product."""

from __future__ import annotations

import hashlib
import json
import os
import secrets
import sqlite3
import threading
import time
from typing import Any, Dict, List, Optional

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data")
DB_PATH = os.path.join(DATA_DIR, "briefreel.db")

PLANS = {
    "starter": {"id": "starter", "name": "Starter", "priceInr": 0, "credits": 8, "brands": 1, "blurb": "Try BriefReel with a free monthly pack."},
    "studio": {"id": "studio", "name": "Studio", "priceInr": 2999, "credits": 40, "brands": 1, "blurb": "For a studio publishing branded videos every week."},
    "institute": {"id": "institute", "name": "Institute", "priceInr": 7999, "credits": 150, "brands": 5, "blurb": "For teams running multiple brands and video formats."},
    "admin": {"id": "admin", "name": "Admin", "priceInr": 0, "credits": 999999, "brands": 99, "blurb": "Full owner access with unlimited testing credits."},
}

ADMIN_EMAIL = "hannah.h@example.com"
ADMIN_PASSWORD = "BriefReelAdmin1"

_LOCK = threading.Lock()


def _connect() -> sqlite3.Connection:
    os.makedirs(DATA_DIR, exist_ok=True)
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def hash_password(password: str, salt: Optional[bytes] = None) -> str:
    salt = salt or os.urandom(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, 120_000)
    return f"{salt.hex()}:{digest.hex()}"


def verify_password(password: str, stored: str) -> bool:
    try:
        salt_hex, digest_hex = stored.split(":", 1)
    except ValueError:
        return False
    check = hash_password(password, bytes.fromhex(salt_hex))
    return secrets.compare_digest(check, stored)


def init_db() -> None:
    with _LOCK:
        conn = _connect()
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
              id TEXT PRIMARY KEY,
              email TEXT UNIQUE NOT NULL,
              name TEXT NOT NULL,
              password_hash TEXT NOT NULL,
              role TEXT NOT NULL DEFAULT 'producer',
              created_at REAL NOT NULL
            );
            CREATE TABLE IF NOT EXISTS orgs (
              id TEXT PRIMARY KEY,
              name TEXT NOT NULL,
              slug TEXT UNIQUE NOT NULL,
              plan TEXT NOT NULL,
              credits INTEGER NOT NULL,
              unlimited INTEGER NOT NULL DEFAULT 0,
              owner_id TEXT NOT NULL,
              created_at REAL NOT NULL
            );
            CREATE TABLE IF NOT EXISTS sessions (
              token TEXT PRIMARY KEY,
              user_id TEXT NOT NULL,
              created_at REAL NOT NULL
            );
            CREATE TABLE IF NOT EXISTS brands (
              org_id TEXT PRIMARY KEY,
              name TEXT NOT NULL,
              logo_dark TEXT,
              logo_light TEXT,
              follow_title TEXT,
              cta_text TEXT,
              cta_button TEXT,
              accent TEXT,
              voice_id TEXT,
              updated_at REAL NOT NULL
            );
            CREATE TABLE IF NOT EXISTS jobs (
              id TEXT PRIMARY KEY,
              org_id TEXT NOT NULL,
              user_id TEXT NOT NULL,
              title TEXT NOT NULL,
              topic TEXT,
              slug TEXT NOT NULL,
              mode TEXT NOT NULL,
              status TEXT NOT NULL,
              stage TEXT NOT NULL,
              credits_charged INTEGER NOT NULL,
              spec_json TEXT,
              logs TEXT,
              video_url TEXT,
              srt_url TEXT,
              error TEXT,
              voice_id TEXT,
              language TEXT,
              video_type TEXT,
              module TEXT,
              created_at REAL NOT NULL,
              updated_at REAL NOT NULL
            );
            """
        )
        _ensure_column(conn, "brands", "voice_id", "TEXT")
        _ensure_column(conn, "jobs", "voice_id", "TEXT")
        _ensure_column(conn, "jobs", "language", "TEXT")
        _ensure_column(conn, "jobs", "video_type", "TEXT")
        _ensure_column(conn, "jobs", "module", "TEXT")
        _ensure_column(conn, "jobs", "layout_json", "TEXT")
        _ensure_column(conn, "jobs", "source_video_url", "TEXT")
        _ensure_column(conn, "users", "role", "TEXT NOT NULL DEFAULT 'producer'")
        _ensure_column(conn, "orgs", "unlimited", "INTEGER NOT NULL DEFAULT 0")
        conn.commit()
        conn.close()
    seed_demo()
    seed_admin()


def _ensure_column(conn: sqlite3.Connection, table: str, column: str, decl: str) -> None:
    cols = [row[1] for row in conn.execute(f"PRAGMA table_info({table})").fetchall()]
    if column not in cols:
        conn.execute(f"ALTER TABLE {table} ADD COLUMN {column} {decl}")


def _row(row: Optional[sqlite3.Row]) -> Optional[Dict[str, Any]]:
    return dict(row) if row is not None else None


def seed_demo() -> None:
    if get_user_by_email("xena.w@example.org"):
        return
    create_account(
        email="xena.w@example.org",
        password="briefreel",
        name="Demo Producer",
        org_name="Demo Institute",
        plan="studio",
    )
    user = get_user_by_email("xena.w@example.org")
    org = get_org_for_user(user["id"])
    save_brand(
        org["id"],
        {
            "name": "Demo Institute",
            "followTitle": "FOLLOW DEMO INSTITUTE",
            "ctaText": "FOR DAILY CURRENT AFFAIRS",
            "ctaButton": "SUBSCRIBE • LIKE • SHARE",
            "accent": "#E8A317",
        },
    )
    showcase = os.path.join(ROOT_DIR, "output", "air-india-saf-2026", "AirIndia_IOCL_SAF_2026_Final.mp4")
    if os.path.exists(showcase):
        job_id = "showcase-saf-2026"
        now = time.time()
        with _LOCK:
            conn = _connect()
            conn.execute(
                """
                INSERT OR IGNORE INTO jobs (
                  id, org_id, user_id, title, topic, slug, mode, status, stage,
                  credits_charged, spec_json, logs, video_url, srt_url, error, created_at, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    job_id,
                    org["id"],
                    user["id"],
                    "Air India × IOCL Sustainable Aviation Fuel",
                    "Showcase render from the BriefReel production engine.",
                    "air-india-saf-2026",
                    "full",
                    "approved",
                    "done",
                    0,
                    None,
                    "Showcase video from the existing cinematic pipeline.",
                    "/media/showcase.mp4",
                    None,
                    None,
                    now,
                    now,
                ),
            )
            conn.commit()
            conn.close()


def seed_admin() -> None:
    user = get_user_by_email(ADMIN_EMAIL)
    created = False
    if not user:
        create_account(
            email=ADMIN_EMAIL,
            password=ADMIN_PASSWORD,
            name="Product Owner",
            org_name="BriefReel Admin",
            plan="admin",
            role="admin",
        )
        user = get_user_by_email(ADMIN_EMAIL)
        created = True
    org = get_org_for_user(user["id"]) if user else None
    with _LOCK:
        conn = _connect()
        conn.execute("UPDATE users SET role = 'admin', name = 'Product Owner' WHERE email = ?", (ADMIN_EMAIL,))
        if org:
            conn.execute(
                "UPDATE orgs SET plan = 'admin', credits = ?, unlimited = 1, name = 'BriefReel Admin' WHERE id = ?",
                (PLANS["admin"]["credits"], org["id"]),
            )
        conn.commit()
        conn.close()
    if created and org:
        save_brand(
            org["id"],
            {
                "name": "BriefReel Admin",
                "followTitle": "FOLLOW BRIEFREEL",
                "ctaText": "FOR MORE VIDEOS",
                "ctaButton": "SUBSCRIBE • LIKE • SHARE",
                "accent": "#E8A317",
            },
        )


def create_account(
    email: str,
    password: str,
    name: str,
    org_name: str,
    plan: str = "starter",
    role: str = "producer",
) -> Dict[str, Any]:
    email = email.strip().lower()
    if get_user_by_email(email):
        raise ValueError("An account with this email already exists.")
    if plan not in PLANS:
        plan = "starter"
    if role not in ("producer", "admin"):
        role = "producer"
    user_id = secrets.token_hex(8)
    org_id = secrets.token_hex(8)
    slug_base = "".join(ch if ch.isalnum() else "-" for ch in org_name.lower()).strip("-") or "studio"
    slug = f"{slug_base}-{org_id[:4]}"
    now = time.time()
    with _LOCK:
        conn = _connect()
        conn.execute(
            "INSERT INTO users (id, email, name, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?)",
            (user_id, email, name.strip() or "Producer", hash_password(password), role, now),
        )
        conn.execute(
            "INSERT INTO orgs (id, name, slug, plan, credits, unlimited, owner_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            (org_id, org_name.strip() or "My Studio", slug, plan, PLANS[plan]["credits"], 1 if role == "admin" or plan == "admin" else 0, user_id, now),
        )
        conn.execute(
            """
            INSERT INTO brands (org_id, name, logo_dark, logo_light, follow_title, cta_text, cta_button, accent, voice_id, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                org_id,
                org_name.strip() or "My Studio",
                None,
                None,
                f"FOLLOW {(org_name.strip() or 'MY STUDIO').upper()}",
                "FOR MORE CURRENT AFFAIRS",
                "SUBSCRIBE • LIKE • SHARE",
                "#E8A317",
                "en-neerja",
                now,
            ),
        )
        conn.commit()
        conn.close()
    return {"user_id": user_id, "org_id": org_id}


def get_user_by_email(email: str) -> Optional[Dict[str, Any]]:
    with _LOCK:
        conn = _connect()
        row = conn.execute("SELECT * FROM users WHERE email = ?", (email.strip().lower(),)).fetchone()
        conn.close()
    return _row(row)


def get_user(user_id: str) -> Optional[Dict[str, Any]]:
    with _LOCK:
        conn = _connect()
        row = conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
        conn.close()
    return _row(row)


def get_org_for_user(user_id: str) -> Optional[Dict[str, Any]]:
    with _LOCK:
        conn = _connect()
        row = conn.execute("SELECT * FROM orgs WHERE owner_id = ?", (user_id,)).fetchone()
        conn.close()
    return _row(row)


def create_session(user_id: str) -> str:
    token = secrets.token_urlsafe(32)
    with _LOCK:
        conn = _connect()
        conn.execute(
            "INSERT INTO sessions (token, user_id, created_at) VALUES (?, ?, ?)",
            (token, user_id, time.time()),
        )
        conn.commit()
        conn.close()
    return token


def get_session_user(token: Optional[str]) -> Optional[Dict[str, Any]]:
    if not token:
        return None
    with _LOCK:
        conn = _connect()
        row = conn.execute("SELECT user_id FROM sessions WHERE token = ?", (token,)).fetchone()
        conn.close()
    if not row:
        return None
    return get_user(row["user_id"])


def delete_session(token: Optional[str]) -> None:
    if not token:
        return
    with _LOCK:
        conn = _connect()
        conn.execute("DELETE FROM sessions WHERE token = ?", (token,))
        conn.commit()
        conn.close()


def get_brand(org_id: str) -> Dict[str, Any]:
    with _LOCK:
        conn = _connect()
        row = conn.execute("SELECT * FROM brands WHERE org_id = ?", (org_id,)).fetchone()
        conn.close()
    data = _row(row) or {}
    return {
        "name": data.get("name") or "My Studio",
        "logoDark": data.get("logo_dark"),
        "logoLight": data.get("logo_light"),
        "followTitle": data.get("follow_title"),
        "ctaText": data.get("cta_text"),
        "ctaButton": data.get("cta_button"),
        "accent": data.get("accent") or "#E8A317",
        "voiceId": data.get("voice_id") or "en-neerja",
    }


def save_brand(org_id: str, payload: Dict[str, Any]) -> Dict[str, Any]:
    current = get_brand(org_id)
    name = str(payload.get("name") or current["name"]).strip() or current["name"]
    logo_dark = payload.get("logoDark", current.get("logoDark"))
    logo_light = payload.get("logoLight", current.get("logoLight"))
    follow_title = payload.get("followTitle") or f"FOLLOW {name.upper()}"
    cta_text = payload.get("ctaText") or current.get("ctaText") or "FOR MORE CURRENT AFFAIRS"
    cta_button = payload.get("ctaButton") or current.get("ctaButton") or "SUBSCRIBE • LIKE • SHARE"
    accent = payload.get("accent") or current.get("accent") or "#E8A317"
    voice_id = payload.get("voiceId") or current.get("voiceId") or "en-neerja"
    with _LOCK:
        conn = _connect()
        conn.execute(
            """
            INSERT INTO brands (org_id, name, logo_dark, logo_light, follow_title, cta_text, cta_button, accent, voice_id, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(org_id) DO UPDATE SET
              name=excluded.name,
              logo_dark=excluded.logo_dark,
              logo_light=excluded.logo_light,
              follow_title=excluded.follow_title,
              cta_text=excluded.cta_text,
              cta_button=excluded.cta_button,
              accent=excluded.accent,
              voice_id=excluded.voice_id,
              updated_at=excluded.updated_at
            """,
            (org_id, name, logo_dark, logo_light, follow_title, cta_text, cta_button, accent, voice_id, time.time()),
        )
        conn.commit()
        conn.close()
    return get_brand(org_id)


def public_user(user: Dict[str, Any]) -> Dict[str, Any]:
    org = get_org_for_user(user["id"])
    brand = get_brand(org["id"]) if org else None
    plan = PLANS.get(org["plan"], PLANS["starter"]) if org else PLANS["starter"]
    unlimited = bool(org and (org.get("unlimited") or user.get("role") == "admin" or org.get("plan") == "admin"))
    return {
        "id": user["id"],
        "email": user["email"],
        "name": user["name"],
        "role": user.get("role") or "producer",
        "org": {
            "id": org["id"],
            "name": org["name"],
            "slug": org["slug"],
            "plan": org["plan"],
            "planName": plan["name"],
            "credits": org["credits"],
            "unlimited": unlimited,
        }
        if org
        else None,
        "brand": brand,
    }


def org_has_credits(org: Optional[Dict[str, Any]], needed: int = 1) -> bool:
    if not org:
        return False
    if org.get("unlimited") or org.get("plan") == "admin":
        return True
    return int(org.get("credits") or 0) >= needed


def is_admin(user: Optional[Dict[str, Any]]) -> bool:
    return bool(user and (user.get("role") == "admin" or user.get("email") == ADMIN_EMAIL))


def adjust_credits(org_id: str, delta: int) -> int:
    with _LOCK:
        conn = _connect()
        org = conn.execute("SELECT unlimited, plan FROM orgs WHERE id = ?", (org_id,)).fetchone()
        if org and (org["unlimited"] or org["plan"] == "admin"):
            row = conn.execute("SELECT credits FROM orgs WHERE id = ?", (org_id,)).fetchone()
            conn.close()
            return int(row["credits"]) if row else 0
        conn.execute("UPDATE orgs SET credits = credits + ? WHERE id = ?", (delta, org_id))
        row = conn.execute("SELECT credits FROM orgs WHERE id = ?", (org_id,)).fetchone()
        conn.commit()
        conn.close()
    return int(row["credits"]) if row else 0


def set_plan(org_id: str, plan: str) -> Dict[str, Any]:
    if plan not in PLANS:
        raise ValueError("Unknown plan.")
    with _LOCK:
        conn = _connect()
        conn.execute(
            "UPDATE orgs SET plan = ?, credits = credits + ? WHERE id = ?",
            (plan, PLANS[plan]["credits"], org_id),
        )
        conn.commit()
        conn.close()
    return PLANS[plan]


def create_job(
    org_id: str,
    user_id: str,
    title: str,
    topic: str,
    slug: str,
    mode: str,
    credits: int,
    voice_id: str = "en-neerja",
    language: str = "en",
    video_type: str = "current_affairs",
    module: str = "studio",
) -> Dict[str, Any]:
    job_id = secrets.token_hex(8)
    now = time.time()
    with _LOCK:
        conn = _connect()
        conn.execute(
            """
            INSERT INTO jobs (
              id, org_id, user_id, title, topic, slug, mode, status, stage,
              credits_charged, spec_json, logs, video_url, srt_url, error, voice_id, language, video_type, module, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (job_id, org_id, user_id, title, topic, slug, mode, "queued", "queued", credits, None, "", None, None, None, voice_id, language, video_type, module, now, now),
        )
        conn.commit()
        conn.close()
    return get_job(job_id)


def update_job(job_id: str, **fields: Any) -> None:
    if not fields:
        return
    fields["updated_at"] = time.time()
    assignments = ", ".join(f"{key} = ?" for key in fields)
    values = list(fields.values()) + [job_id]
    with _LOCK:
        conn = _connect()
        conn.execute(f"UPDATE jobs SET {assignments} WHERE id = ?", values)
        conn.commit()
        conn.close()


def append_log(job_id: str, line: str) -> None:
    job = get_job(job_id)
    if not job:
        return
    logs = (job.get("logs") or "") + line.rstrip() + "\n"
    if len(logs) > 40_000:
        logs = logs[-40_000:]
    update_job(job_id, logs=logs)


def get_job(job_id: str) -> Optional[Dict[str, Any]]:
    with _LOCK:
        conn = _connect()
        row = conn.execute("SELECT * FROM jobs WHERE id = ?", (job_id,)).fetchone()
        conn.close()
    return _serialize_job(_row(row))


def list_jobs(org_id: str) -> List[Dict[str, Any]]:
    with _LOCK:
        conn = _connect()
        rows = conn.execute(
            "SELECT * FROM jobs WHERE org_id = ? ORDER BY created_at DESC",
            (org_id,),
        ).fetchall()
        conn.close()
    return [_serialize_job(dict(row)) for row in rows]


def next_queued_job() -> Optional[Dict[str, Any]]:
    with _LOCK:
        conn = _connect()
        row = conn.execute(
            "SELECT * FROM jobs WHERE status = 'queued' ORDER BY created_at ASC LIMIT 1"
        ).fetchone()
        conn.close()
    return _serialize_job(_row(row))


def _parse_layout(raw: Optional[str]) -> Dict[str, Any]:
    if not raw:
        return {"scale": 1.0, "x": 0.0, "y": 0.0}
    try:
        data = json.loads(raw)
    except json.JSONDecodeError:
        return {"scale": 1.0, "x": 0.0, "y": 0.0}
    if not isinstance(data, dict):
        return {"scale": 1.0, "x": 0.0, "y": 0.0}
    return {
        "scale": float(data.get("scale") or 1.0),
        "x": float(data.get("x") or 0.0),
        "y": float(data.get("y") or 0.0),
    }


def _serialize_job(job: Optional[Dict[str, Any]]) -> Optional[Dict[str, Any]]:
    if not job:
        return None
    spec = None
    if job.get("spec_json"):
        try:
            spec = json.loads(job["spec_json"])
        except json.JSONDecodeError:
            spec = None
    return {
        "id": job["id"],
        "title": job["title"],
        "topic": job["topic"],
        "slug": job["slug"],
        "mode": job["mode"],
        "status": job["status"],
        "stage": job["stage"],
        "creditsCharged": job["credits_charged"],
        "spec": spec,
        "logs": job.get("logs") or "",
        "videoUrl": job.get("video_url"),
        "sourceVideoUrl": job.get("source_video_url") or job.get("video_url"),
        "layout": _parse_layout(job.get("layout_json")),
        "srtUrl": job.get("srt_url"),
        "error": job.get("error"),
        "voiceId": job.get("voice_id") or "en-neerja",
        "language": job.get("language") or "en",
        "videoType": job.get("video_type") or "current_affairs",
        "module": job.get("module") or "studio",
        "orgId": job.get("org_id"),
        "userId": job.get("user_id"),
        "createdAt": job["created_at"],
        "updatedAt": job["updated_at"],
    }


def job_org_id(job_id: str) -> Optional[str]:
    with _LOCK:
        conn = _connect()
        row = conn.execute("SELECT org_id FROM jobs WHERE id = ?", (job_id,)).fetchone()
        conn.close()
    return row["org_id"] if row else None


def list_all_jobs() -> List[Dict[str, Any]]:
    with _LOCK:
        conn = _connect()
        rows = conn.execute("SELECT * FROM jobs ORDER BY created_at DESC").fetchall()
        conn.close()
    return [_serialize_job(dict(row)) for row in rows]


def list_accounts() -> List[Dict[str, Any]]:
    with _LOCK:
        conn = _connect()
        rows = conn.execute(
            """
            SELECT users.id, users.email, users.name, users.role, users.created_at,
                   orgs.id AS org_id, orgs.name AS org_name, orgs.plan, orgs.credits, orgs.unlimited
            FROM users
            LEFT JOIN orgs ON orgs.owner_id = users.id
            ORDER BY users.created_at DESC
            """
        ).fetchall()
        conn.close()
    return [dict(row) for row in rows]
