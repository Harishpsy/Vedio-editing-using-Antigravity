import sqlite3

conn = sqlite3.connect(r"D:\Vedio-editing-using-Antigravity\product\data\briefreel.db")
conn.row_factory = sqlite3.Row
row = conn.execute(
    "SELECT id, title, slug, status, stage, mode, error, updated_at, logs FROM jobs WHERE slug = ?",
    ("create-a-highly-realistic-cinematic-defenc-ccd938",),
).fetchone()
print("ID", row["id"])
print("STATUS", row["status"], row["stage"], row["mode"])
print("ERROR", row["error"])
print("UPDATED", row["updated_at"])
logs = row["logs"] or ""
print("LOG_LEN", len(logs))
print("---TAIL---")
print(logs[-8000:])
