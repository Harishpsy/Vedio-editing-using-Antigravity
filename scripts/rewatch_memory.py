#!/usr/bin/env python3
"""
rewatch_memory.py — Persistent searchable video memory index & Q&A over watch reports.

Usage:
    python scripts/rewatch_memory.py index "output/watch_report/video/report.json" --title "My Video"
    python scripts/rewatch_memory.py query "your question or keyword" --top 5
    python scripts/rewatch_memory.py list
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path
from typing import Any

DEFAULT_INDEX = Path("output") / "video_memory" / "index.json"


def fmt_ts(sec: float) -> str:
    sec_i = max(0, int(sec))
    return f"{sec_i // 60:02d}:{sec_i % 60:02d}"


def load_index(index_path: Path) -> dict[str, Any]:
    if index_path.exists():
        return json.loads(index_path.read_text(encoding="utf-8"))
    return {"videos": [], "chunks": []}


def save_index(index_path: Path, data: dict[str, Any]) -> None:
    index_path.parent.mkdir(parents=True, exist_ok=True)
    index_path.write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding="utf-8")


def cmd_index(args: argparse.Namespace) -> int:
    if not args.report.exists():
        print(f"ERROR: Report not found: {args.report}", file=sys.stderr)
        return 1

    report = json.loads(args.report.read_text(encoding="utf-8"))
    meta = report.get("metadata", {})
    video_file = meta.get("file", str(args.report.resolve()))
    title = args.title or Path(video_file).stem

    idx = load_index(args.index)
    # Remove previous chunks for the same video file
    idx["videos"] = [v for v in idx["videos"] if v["file"] != video_file]
    idx["chunks"] = [c for c in idx["chunks"] if c["file"] != video_file]

    idx["videos"].append(
        {
            "title": title,
            "file": video_file,
            "report": str(args.report.resolve()),
            "duration_sec": meta.get("duration_sec", 0),
            "width": meta.get("width", 0),
            "height": meta.get("height", 0),
        }
    )

    added = 0
    for seg in report.get("transcript", []):
        text = (seg.get("text") or "").strip()
        if not text:
            continue
        idx["chunks"].append(
            {
                "title": title,
                "file": video_file,
                "kind": "transcript",
                "start": float(seg.get("start", 0)),
                "end": float(seg.get("end", 0)),
                "text": text,
            }
        )
        added += 1

    for kf in report.get("keyframes", []):
        ocr_lines = [item.get("text", "") for item in kf.get("ocr_text", []) if item.get("text")]
        if not ocr_lines:
            continue
        ts = float(kf.get("timestamp_sec", 0))
        idx["chunks"].append(
            {
                "title": title,
                "file": video_file,
                "kind": "ocr",
                "start": ts,
                "end": ts,
                "text": " | ".join(ocr_lines),
            }
        )
        added += 1

    save_index(args.index, idx)
    print(f"[re-watch] Indexed '{title}' with {added} searchable chunks into {args.index}")
    return 0


def tokenize(text: str) -> set[str]:
    return {w for w in re.findall(r"[a-z0-9]+", text.lower()) if len(w) > 1}


def cmd_query(args: argparse.Namespace) -> int:
    idx = load_index(args.index)
    chunks = idx.get("chunks", [])
    if not chunks:
        print("[re-watch] Video memory is empty. Run 'index' first.")
        return 0

    query_text = args.question.strip()
    scored: list[tuple[float, dict[str, Any]]] = []

    if not args.lexical:
        try:
            import numpy as np
            from sentence_transformers import SentenceTransformer

            model = SentenceTransformer("all-MiniLM-L6-v2")
            corpus = [c["text"] for c in chunks]
            emb_corpus = model.encode(corpus, normalize_embeddings=True)
            emb_q = model.encode([query_text], normalize_embeddings=True)[0]
            sims = np.dot(emb_corpus, emb_q)
            for s, c in zip(sims, chunks):
                scored.append((float(s), c))
        except Exception:
            pass

    if not scored:
        q_tokens = tokenize(query_text)
        for c in chunks:
            c_tokens = tokenize(c["text"])
            if not q_tokens or not c_tokens:
                continue
            overlap = len(q_tokens & c_tokens) / max(1, len(q_tokens))
            if overlap > 0:
                scored.append((overlap, c))

    scored.sort(key=lambda x: x[0], reverse=True)
    results = scored[: args.top]

    if not results:
        print(f"[re-watch] No matches found for: {query_text}")
        return 0

    print(f"[re-watch] Top {len(results)} matches for: {query_text}\n")
    for score, c in results:
        span = f"{fmt_ts(c['start'])}"
        if c["end"] > c["start"]:
            span += f"-{fmt_ts(c['end'])}"
        print(f"- [{score:.3f}] {c['title']} ({c['kind']} @ {span}): {c['text']}")
    return 0


def cmd_list(args: argparse.Namespace) -> int:
    idx = load_index(args.index)
    videos = idx.get("videos", [])
    if not videos:
        print("[re-watch] No videos indexed yet.")
        return 0
    print(f"[re-watch] {len(videos)} indexed video(s):")
    for v in videos:
        print(f"- {v['title']} ({v['width']}x{v['height']}, {v['duration_sec']}s) -> {v['file']}")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Searchable video memory index & Q&A.")
    parser.add_argument("--index", type=Path, default=DEFAULT_INDEX, help="Path to memory index JSON")
    sub = parser.add_subparsers(dest="command", required=True)

    p_idx = sub.add_parser("index", help="Index a watch report.json")
    p_idx.add_argument("report", type=Path, help="Path to report.json")
    p_idx.add_argument("--title", default=None, help="Friendly video title")
    p_idx.set_defaults(func=cmd_index)

    p_q = sub.add_parser("query", help="Query indexed video memory")
    p_q.add_argument("question", help="Search query or question")
    p_q.add_argument("--top", type=int, default=5, help="Number of results")
    p_q.add_argument("--lexical", action="store_true", help="Force fast keyword matching")
    p_q.set_defaults(func=cmd_query)

    p_l = sub.add_parser("list", help="List indexed videos")
    p_l.set_defaults(func=cmd_list)

    args = parser.parse_args()
    return args.func(args)


if __name__ == "__main__":
    raise SystemExit(main())
