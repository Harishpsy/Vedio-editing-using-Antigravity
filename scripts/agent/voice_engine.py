"""CareersCloud Agent v2 Voice & Timing Engine.

Reuses `scripts/reels_generate_audio.py` (clean <240 Hz ambient pad OR optional `--bgm`,
zero chimes/pings/whoosh sweeps, offline-cached F5-TTS or `--skip-tts` Colab T4 WAVs,
16 kHz numpy `faster-whisper` word-level alignment), adds fast instant preview timing
(`build_preview_manifest`) for the mandatory Preview Gate, and attaches Whisper-synced
`spotlightFrames` per scene row/item/step!
"""

import json
import os
import re
import subprocess
import sys
from typing import Any, Dict, List, Optional

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
SCRIPTS_DIR = os.path.dirname(SCRIPT_DIR)
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)
if SCRIPTS_DIR not in sys.path:
    sys.path.insert(0, SCRIPTS_DIR)

from schema import get_subtitles_config, to_reels_spec
import reels_generate_audio as rga


def _collect_spotlight_keywords(scene: Dict[str, Any]) -> List[str]:
    kws: List[str] = []
    if scene.get("template") == "ranking_map":
        for it in (scene.get("mapConfig", {}) or {}).get("items", []) or []:
            kws.append(str(it.get("spotlightKeyword") or it.get("name") or "").lower().strip())
    elif scene.get("template") == "overview":
        for row in scene.get("rows", []) or []:
            kws.append(str(row.get("spotlightKeyword") or row.get("label") or "").lower().strip())
    elif scene.get("template") == "process_steps":
        src = scene.get("pillars") or scene.get("steps") or []
        for item in src:
            kws.append(str(item.get("spotlightKeyword") or item.get("title") or "").lower().strip())
    elif scene.get("template") == "timeline_bio":
        for m in scene.get("milestones", []) or []:
            kws.append(str(m.get("spotlightKeyword") or m.get("year") or m.get("title") or "").lower().strip())
    elif scene.get("template") == "static_gk":
        for f in scene.get("facts", []) or []:
            kws.append(str(f.get("spotlightKeyword") or f.get("value") or f.get("label") or "").lower().strip())
    return kws


def compute_spotlight_frames(spec: Dict[str, Any], manifest: Dict[str, Any]) -> Dict[str, List[int]]:
    """Find scene-relative frame where each item/row/step is first spoken using Whisper words."""
    chunks = manifest.get("subtitleChunks", [])
    result: Dict[str, List[int]] = {}
    for sc in spec.get("scenes", []):
        sid = sc["id"]
        win = manifest.get("scenes", {}).get(sid)
        if not win:
            continue
        kws = _collect_spotlight_keywords(sc)
        if not kws:
            continue
        sc_start = int(win["startFrame"])
        sc_dur = int(win["durationFrames"])
        words = [
            w
            for c in chunks
            if c.get("sceneId") == sid
            for w in c.get("words", [])
        ]
        frames: List[int] = []
        cursor = 0
        for idx, kw in enumerate(kws):
            toks = [re.sub(r"[^a-z0-9]", "", t) for t in kw.split() if t.strip()]
            tok = toks[0] if toks else ""
            matched_f: Optional[int] = None
            if tok and words:
                for wi in range(cursor, len(words)):
                    wn = re.sub(r"[^a-z0-9]", "", str(words[wi].get("word", "")).lower())
                    if wn and (wn == tok or (len(tok) >= 4 and wn.startswith(tok[:4]))):
                        matched_f = max(0, int(words[wi]["startFrame"]) - sc_start)
                        cursor = wi + 1
                        break
            if matched_f is None:
                # Monotonic gentle fallback when exact keyword differs slightly from narration
                matched_f = int((idx / max(1, len(kws))) * max(30, sc_dur - 45))
            frames.append(matched_f)
        result[sid] = frames
    return result


def build_preview_manifest(spec: Dict[str, Any], root_dir: str) -> Dict[str, Any]:
    """Instant (~0.1s) estimated timeline + 5-color subtitle chunks for the mandatory Preview Gate."""
    slug = spec["slug"]
    fps = int(spec.get("fps", 30))
    preset = spec.get("preset", "hook_first_60s")
    first_has_vo = bool((spec["scenes"][0].get("voiceover") or "").strip()) if spec.get("scenes") else False
    intro_sec = float(spec.get("introSec", 0.15 if (preset == "hook_first_60s" or first_has_vo) else 3.0))
    sub_cfg = get_subtitles_config(spec)
    max_w = int(sub_cfg.get("maxWordsPerChunk", 6))

    scenes_m: Dict[str, Any] = {}
    chunks: List[Dict[str, Any]] = []
    cursor = 0.0

    for idx, sc in enumerate(spec.get("scenes", [])):
        sid = sc["id"]
        vo = (sc.get("voiceover") or "").strip()
        if not vo:
            dur = float(sc.get("durationSec", intro_sec if idx == 0 else 3.2))
            sf, ef = int(round(cursor * fps)), int(round((cursor + dur) * fps))
            scenes_m[sid] = {
                "startSec": round(cursor, 3),
                "endSec": round(cursor + dur, 3),
                "durationSec": round(dur, 3),
                "startFrame": sf,
                "endFrame": ef,
                "durationFrames": max(1, ef - sf),
            }
            cursor += dur
            continue

        lead = float(sc.get("leadIn", intro_sec if (idx == 0 and intro_sec < 1.0) else 0.20))
        tail = float(sc.get("tailPad", 1.50 if idx == len(spec["scenes"]) - 1 else 0.35))
        words = rga.tag_words(vo, sub_cfg)
        est_speech = max(2.4, len(words) / 2.55)  # ~153 WPM natural Shashmitha cadence
        s_start = cursor + lead
        we = s_start + est_speech + tail
        sf, ef = int(round(cursor * fps)), int(round(we * fps))
        scenes_m[sid] = {
            "startSec": round(cursor, 3),
            "endSec": round(we, 3),
            "durationSec": round(we - cursor, 3),
            "startFrame": sf,
            "endFrame": ef,
            "durationFrames": max(1, ef - sf),
        }

        wobjs = []
        wstep = est_speech / max(1, len(words))
        for wi, (w, tag) in enumerate(words):
            ws = s_start + wi * wstep
            wed = ws + wstep * 0.96
            wobjs.append({
                "word": w,
                "tag": tag,
                "startSec": round(ws, 3),
                "endSec": round(wed, 3),
                "startFrame": int(round(ws * fps)),
                "endFrame": int(round(wed * fps)),
            })
        buf: List[Dict[str, Any]] = []
        for wo in wobjs:
            buf.append(wo)
            if len(buf) >= max_w or (len(buf) >= 3 and wo["word"].endswith((".", ",", ";", ":"))):
                chunks.append({
                    "sceneId": sid,
                    "startSec": buf[0]["startSec"],
                    "endSec": buf[-1]["endSec"],
                    "startFrame": buf[0]["startFrame"],
                    "endFrame": buf[-1]["endFrame"],
                    "words": buf,
                })
                buf = []
        if buf:
            chunks.append({
                "sceneId": sid,
                "startSec": buf[0]["startSec"],
                "endSec": buf[-1]["endSec"],
                "startFrame": buf[0]["startFrame"],
                "endFrame": buf[-1]["endFrame"],
                "words": buf,
            })
        cursor = we

    total_frames = list(scenes_m.values())[-1]["endFrame"] if scenes_m else fps * 4
    manifest = {
        "fps": fps,
        "totalSeconds": round(total_frames / fps, 3),
        "totalFrames": total_frames,
        "voiceSpeed": float(spec.get("voiceSpeed", 1.0)),
        "whisperAligned": False,
        "previewEstimated": True,
        "scenes": scenes_m,
        "subtitleChunks": chunks,
    }
    proj_dir = os.path.join(root_dir, "projects", slug)
    os.makedirs(proj_dir, exist_ok=True)
    m_path = os.path.join(proj_dir, "preview_manifest.json")
    with open(m_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
    print(f"[preview-manifest] {manifest['totalSeconds']:.1f}s estimated -> {m_path}", flush=True)
    return manifest


def build_audio_and_manifest(
    spec: Dict[str, Any],
    root_dir: str,
    voice_profile: Optional[str] = None,
    dry_run: bool = False,
    skip_tts: bool = False,
    bgm_path: Optional[str] = None,
) -> Dict[str, Any]:
    """Generate real F5-TTS voiceover (or reuse Colab T4 WAVs via skip_tts) & Whisper manifest."""
    if dry_run:
        return build_preview_manifest(spec, root_dir)

    slug = spec["slug"]
    proj_dir = os.path.join(root_dir, "projects", slug)
    os.makedirs(proj_dir, exist_ok=True)
    reels_spec = to_reels_spec(spec)
    if voice_profile:
        reels_spec["voice"]["profileDir"] = f"voices/{voice_profile}"
    reels_spec_path = os.path.join(proj_dir, "spec.json")
    with open(reels_spec_path, "w", encoding="utf-8") as f:
        json.dump(reels_spec, f, indent=2, ensure_ascii=False)

    cmd = [sys.executable, os.path.join(SCRIPTS_DIR, "reels_generate_audio.py"), "--spec", reels_spec_path]
    if skip_tts:
        cmd.append("--skip-tts")
    if bgm_path:
        cmd.extend(["--bgm", bgm_path])
    print(f"[audio] Launching: {' '.join(cmd)}", flush=True)
    subprocess.run(cmd, cwd=root_dir, check=True)

    src_manifest = os.path.join(root_dir, "src", "data", f"{slug}AudioManifest.json")
    with open(src_manifest, "r", encoding="utf-8") as f:
        manifest = json.load(f)

    dst_manifest = os.path.join(proj_dir, "audio_manifest.json")
    with open(dst_manifest, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)

    print(f"Audio built: {manifest['totalSeconds']:.2f}s ({manifest['totalFrames']} frames, whisper={manifest.get('whisperAligned')})", flush=True)
    return manifest
