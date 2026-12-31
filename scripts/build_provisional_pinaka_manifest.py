"""
Builds provisional src/data/pinakaAudioManifest.json matching the storyboard windows
(total 69.0s @ 30 FPS = 2070 frames) so all 8 scene preview frames & contact sheet
render with realistic word-highlighted subtitles BEFORE final F5-TTS voiceover generation.
"""
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_PATH = os.path.join(ROOT, "src", "data", "pinakaAudioManifest.json")
FPS = 30

WINDOWS = [
    ("scene1", 0.0, 3.0, ""),
    (
        "scene2",
        3.0,
        11.0,
        "India's Defence Research and Development Organisation has successfully flight-tested its advanced Pinaka Long Range Guided Rocket at Chandipur in Odisha.",
    ),
    (
        "scene3",
        11.0,
        21.0,
        "The trial was conducted at the Integrated Test Range in Chandipur, Odisha, in coordination with the Proof and Experimental Establishment. The rocket demonstrated its intended long-range capability exceeding 120 kilometres.",
    ),
    (
        "scene4",
        21.0,
        31.0,
        "The rocket was developed under the leadership of the Armament Research and Development Establishment, supported by specialised DRDO laboratories in Pune and Hyderabad.",
    ),
    (
        "scene5",
        31.0,
        43.0,
        "The rocket measures 4.8 metres in length, with a 300-millimetre calibre and a total weight of 535 kilograms. Its warhead weighs 110 kilograms, with an expected accuracy of under 30 metres.",
    ),
    (
        "scene6",
        43.0,
        54.0,
        "The system uses the Pinaka Multi-Barrel Rocket Launcher, named after Lord Shiva's divine bow. Earlier trials included a 120-kilometre flight test in November 2025 and validation of the 60-kilometre minimum range in July 2026.",
    ),
    (
        "scene7",
        54.0,
        61.0,
        "Established in 1958, DRDO is headquartered in New Delhi. Its motto, Balasya Mulam Vigyanam, highlights the importance of science in building strength.",
    ),
    (
        "scene8",
        61.0,
        69.0,
        "Follow CareersCloud for more current affairs.",
    ),
]

CYAN_WORDS = {
    "120", "kilometres", "120-kilometre", "60-kilometre", "4.8", "metres",
    "300-millimetre", "535", "kilograms", "110", "30", "under", "1958",
    "2025", "2026", "november", "december", "july",
}
ORG_WORDS = {
    "drdo", "odisha", "chandipur", "pune", "hyderabad", "delhi", "new",
    "india's", "armament", "integrated", "range", "proof", "experimental",
    "establishment", "careerscloud", "lord", "shiva's",
}
GOLD_WORDS = {
    "pinaka", "long", "guided", "rocket", "balasya", "mulam", "vigyanam",
    "multi-barrel", "launcher", "warhead", "accuracy", "flight-tested",
    "successfully", "divine", "bow",
}


def tag_word(w: str) -> str:
    clean = re.sub(r"[^a-z0-9\-']", "", w.lower())
    if clean in CYAN_WORDS or any(ch.isdigit() for ch in clean):
        return "cyan"
    if clean in ORG_WORDS:
        return "org"
    if clean in GOLD_WORDS:
        return "gold"
    return "normal"


def chunk_words(words, max_chars=44, max_words=7):
    chunks = []
    cur = []
    cur_len = 0
    for w in words:
        add_len = len(w) + (1 if cur else 0)
        if cur and (len(cur) >= max_words or cur_len + add_len > max_chars):
            chunks.append(cur)
            cur = [w]
            cur_len = len(w)
        else:
            cur.append(w)
            cur_len += add_len
    if cur:
        chunks.append(cur)
    return chunks


def main():
    scenes = {}
    all_chunks = []
    for sid, st, en, text in WINDOWS:
        dur = en - st
        sf = int(round(st * FPS))
        ef = int(round(en * FPS))
        scenes[sid] = {
            "startSec": round(st, 3),
            "endSec": round(en, 3),
            "durationSec": round(dur, 3),
            "startFrame": sf,
            "endFrame": ef,
            "durationFrames": ef - sf,
        }
        if not text:
            continue
        words = text.split()
        groups = chunk_words(words)
        speak_start = st + 0.25
        speak_end = en - (1.8 if sid == "scene8" else 0.45)
        total_chars = max(1, sum(len(w) for w in words))
        cursor = speak_start
        for g in groups:
            g_start = cursor
            w_objs = []
            for w in g:
                wdur = (speak_end - speak_start) * (len(w) / total_chars)
                ws = cursor
                we = cursor + wdur
                w_objs.append({
                    "word": w,
                    "tag": tag_word(w),
                    "startSec": round(ws, 3),
                    "endSec": round(we, 3),
                    "startFrame": int(round(ws * FPS)),
                    "endFrame": int(round(we * FPS)),
                })
                cursor = we
            all_chunks.append({
                "sceneId": sid,
                "startSec": round(g_start, 3),
                "endSec": round(cursor, 3),
                "startFrame": int(round(g_start * FPS)),
                "endFrame": int(round(cursor * FPS)),
                "words": w_objs,
            })

    manifest = {
        "topic": "DRDO Pinaka Long Range Guided Rocket (LRGR-120)",
        "provisional": True,
        "fps": FPS,
        "totalSeconds": 69.0,
        "totalFrames": 69 * FPS,
        "voiceSpeed": 1.0,
        "scenes": scenes,
        "subtitleChunks": all_chunks,
    }
    os.makedirs(os.path.dirname(OUT_PATH), exist_ok=True)
    with open(OUT_PATH, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
    print(f"Wrote provisional manifest: {OUT_PATH} ({len(scenes)} scenes, {len(all_chunks)} chunks, {manifest['totalFrames']} frames)")


if __name__ == "__main__":
    main()
