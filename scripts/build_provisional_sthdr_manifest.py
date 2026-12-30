import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
import generate_sthdr_audio as g

FPS = 30
# Provisional natural-timing plan matching storyboard ~69s (replaced by exact F5-TTS WAV durations before final render)
durations = {
    "scene1": 3.0,
    "scene2": 8.2,
    "scene3": 9.8,
    "scene4": 11.4,
    "scene5": 8.6,
    "scene6": 8.2,
    "scene7": 9.8,
    "scene8": 5.6,
    "scene9": 4.4,
}

cursor = 0.0
scenes = {}
for k, d in durations.items():
    sf = int(round(cursor * FPS))
    ef = int(round((cursor + d) * FPS))
    scenes[k] = {
        "startSec": round(cursor, 3),
        "endSec": round(cursor + d, 3),
        "durationSec": d,
        "startFrame": sf,
        "endFrame": ef,
        "durationFrames": ef - sf,
    }
    cursor += d

chunks = []
for sc in g.SCENES:
    win = scenes[sc["id"]]
    s_start = win["startSec"] + sc["lead_in"]
    s_dur = max(1.0, win["durationSec"] - sc["lead_in"] - sc["tail_pad"])
    chunks.extend(g.build_subtitle_chunks(sc["id"], sc["text"], s_start, s_dur))

m = {
    "fps": FPS,
    "totalSeconds": round(cursor, 3),
    "totalFrames": scenes["scene9"]["endFrame"],
    "voiceSpeed": 1.0,
    "provisional": True,
    "scenes": scenes,
    "subtitleChunks": chunks,
}

out_path = os.path.join(ROOT, "src", "data", "sthdrAudioManifest.json")
with open(out_path, "w", encoding="utf-8") as f:
    json.dump(m, f, indent=2)

print(f"Wrote {out_path}: {m['totalSeconds']}s, {m['totalFrames']} frames, {len(chunks)} chunks")
for k, v in scenes.items():
    mid = v["startFrame"] + int(v["durationFrames"] * 0.65)
    print(f"  {k}: {v['startFrame']}..{v['endFrame']} -> preview frame {mid}")
