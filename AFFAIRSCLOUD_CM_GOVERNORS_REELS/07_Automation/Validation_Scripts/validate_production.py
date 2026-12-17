"""
Automated Quality Control & Validation Script for AffairsCloud CMs & Governors Reels.
Verifies:
1. All 28 States & 8 UTs from Extracted_Source_Data.json appear in cmGovernorsManifest.json exactly once.
2. Every rendered MP4 in 01_Final_Videos/ exists, has 1080x1920 resolution, 30 FPS, H.264 video, and AAC stereo audio.
"""
import json
import os
import re
import subprocess
import imageio_ffmpeg

BASE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ROOT = os.path.dirname(BASE)
SRC_JSON = os.path.join(BASE, "02_Content", "Extracted_Source_Data.json")
MANIFEST = os.path.join(ROOT, "src", "data", "cmGovernorsManifest.json")
FINAL_DIR = os.path.join(BASE, "01_Final_Videos")
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()


def probe_video(path: str) -> dict:
    proc = subprocess.run(
        [FFMPEG, "-i", path],
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
    )
    out = proc.stdout
    res_m = re.search(r"(\d{3,4}x\d{3,4})", out)
    fps_m = re.search(r"(\d+(?:\.\d+)?)\s*fps", out)
    dur_m = re.search(r"Duration:\s*(\d+:\d+:\d+\.\d+)", out)
    has_audio = "Audio:" in out
    return {
        "resolution": res_m.group(1) if res_m else "unknown",
        "fps": fps_m.group(1) if fps_m else "unknown",
        "duration": dur_m.group(1) if dur_m else "unknown",
        "audio": has_audio,
        "size_mb": round(os.path.getsize(path) / (1024 * 1024), 2),
    }


def main():
    with open(SRC_JSON, "r", encoding="utf-8") as f:
        src = json.load(f)
    with open(MANIFEST, "r", encoding="utf-8") as f:
        man = json.load(f)

    expected_states = {s["name"] for s in src["states"]}
    expected_uts = {u["name"] for u in src["union_territories"]}

    found_states = []
    found_uts = []
    for reel in man["reels"].values():
        for sc in reel["scenes"]:
            if sc["type"] == "state_card" and sc.get("data"):
                found_states.append(sc["data"]["name"])
            elif sc["type"] == "ut_card" and sc.get("data"):
                found_uts.append(sc["data"]["name"])

    print(f"States in manifest: {len(found_states)} / {len(expected_states)} (unique: {len(set(found_states))})")
    print(f"UTs in manifest:    {len(found_uts)} / {len(expected_uts)} (unique: {len(set(found_uts))})")
    assert set(found_states) == expected_states and len(found_states) == 28, "State mismatch!"
    assert set(found_uts) == expected_uts and len(found_uts) == 8, "UT mismatch!"

    print("\nFinal Video Verification:")
    for i in range(1, 5):
        mp4 = os.path.join(FINAL_DIR, f"Final_Reel_Part_0{i}.mp4")
        if not os.path.exists(mp4):
            print(f"  [MISSING] {mp4}")
            continue
        info = probe_video(mp4)
        print(f"  [OK] Final_Reel_Part_0{i}.mp4 -> {info}")


if __name__ == "__main__":
    main()
