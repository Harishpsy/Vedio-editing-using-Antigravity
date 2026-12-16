---
name: re-watch
description: Index watched video reports (transcripts, OCR text, scene timestamps) into a persistent searchable video memory store and answer instant Q&A across past renders. Use when checking what topics, stats, scenes, or phrasing were used in previous videos.
---

# Re-Watch Skill (Video Memory & Instant Q&A)

Use `scripts/rewatch_memory.py` to build a searchable local memory of videos analyzed by the `watch` skill (`report.json`).

## Commands

### 1. Add a watched video report to memory
```powershell
python scripts/rewatch_memory.py index "output/watch_report/my-video/report.json" --title "My Video Title"
```

### 2. Query across all indexed videos
```powershell
python scripts/rewatch_memory.py query "what did we say about climate funding?" --top 5
```

### 3. List indexed videos
```powershell
python scripts/rewatch_memory.py list
```

## How It Works
- Stores normalized scene chunks (timestamp + OCR text + transcript text) in `output/video_memory/index.json`.
- Uses semantic search via `sentence-transformers` when available, with an automatic fast keyword/overlap fallback so it works offline instantly.
- Returns matched video title, exact timestamp range (`mm:ss`), and snippet so you can jump straight to the right scene or avoid repeating hooks.
