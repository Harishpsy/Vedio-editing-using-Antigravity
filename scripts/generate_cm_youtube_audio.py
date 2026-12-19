"""
Build YouTube Landscape (1920x1080) audio mix & manifest by reusing the 36
cached State/UT Shashmitha F5-TTS WAVs + Outro WAV, and synthesizing a crisp
5-second Intro voiceover clip (00_intro.wav).
"""
import json
import math
from pathlib import Path

import numpy as np

from generate_cm_full_audio import (
    FPS,
    GEO_TOUR_ORDER,
    ROOT,
    SR,
    read_wav_f32,
    synth_segment,
    write_wav_f32,
)


def main():
    with open(ROOT / "AFFAIRSCLOUD_CM_GOVERNORS_REELS" / "02_Content" / "Extracted_Source_Data.json", "r", encoding="utf-8") as f:
        src = json.load(f)

    by_name = {e["name"]: e for e in src.get("states", []) + src.get("union_territories", [])}
    ordered = [by_name[n] for n in GEO_TOUR_ORDER if n in by_name]

    seg_dir = ROOT / "output" / "cm_governors" / "voice_segments"
    seg_dir.mkdir(parents=True, exist_ok=True)

    # 1. Synthesize Hero Intro (for YouTube Landscape)
    intro_wav = seg_dir / "00_intro.wav"
    intro_text = (
        "Welcome to Careers Cloud! Let us revise the Chief Ministers and Governors "
        "of all 28 Indian States and 8 Union Territories for 2026."
    )
    print(f"[INTRO] Synthesizing: {intro_text}", flush=True)
    synth_segment(intro_text, intro_wav)
    intro_samples = read_wav_f32(intro_wav)
    intro_dur = len(intro_samples) / SR
    intro_frames = max(120, int(math.ceil((intro_dur + 0.9) * FPS)))
    print(f"  -> {intro_dur:.2f}s ({intro_frames} frames)", flush=True)

    # 2. Reuse all 36 cached State/UT segments
    items_manifest = []
    cur_frame = intro_frames
    for idx, entry in enumerate(ordered, 1):
        name = entry["name"]
        slug = name.lower().replace("&", "and").replace(" ", "_")
        wav_path = seg_dir / f"{idx:02d}_{slug}.wav"
        samples = read_wav_f32(wav_path)
        dur_sec = len(samples) / SR
        scene_dur_sec = max(2.4, dur_sec + 0.45)
        dur_frames = int(math.ceil(scene_dur_sec * FPS))
        items_manifest.append({
            "index": idx,
            "name": name,
            "wavPath": str(wav_path),
            "startFrame": cur_frame,
            "durationFrames": dur_frames,
            "voiceOffsetSec": 0.15,
            "voiceDurSec": round(dur_sec, 3),
        })
        cur_frame += dur_frames

    # 3. Reuse Outro WAV
    outro_wav = seg_dir / "99_outro.wav"
    outro_samples = read_wav_f32(outro_wav)
    outro_dur = len(outro_samples) / SR
    outro_frames = max(135, int(math.ceil((outro_dur + 1.4) * FPS)))

    total_frames = cur_frame + outro_frames
    total_sec = total_frames / FPS
    total_samples = int(math.ceil(total_sec * SR))

    # 4. Mix voiceover + ducked background music
    voice_bus = np.zeros(total_samples, dtype=np.float32)
    speech_mask = np.zeros(total_samples, dtype=np.float32)

    # Intro voice at 0.35s
    in_s = int(0.35 * SR)
    in_e = min(total_samples, in_s + len(intro_samples))
    voice_bus[in_s:in_e] += intro_samples[: in_e - in_s]
    speech_mask[max(0, in_s - 4410) : min(total_samples, in_e + 4410)] = 1.0

    for it in items_manifest:
        s_idx = int((it["startFrame"] / FPS + it["voiceOffsetSec"]) * SR)
        seg = read_wav_f32(Path(it["wavPath"]))
        end_idx = min(total_samples, s_idx + len(seg))
        voice_bus[s_idx:end_idx] += seg[: end_idx - s_idx]
        speech_mask[max(0, s_idx - 4410) : min(total_samples, end_idx + 4410)] = 1.0

    outro_s = int((cur_frame / FPS + 0.35) * SR)
    outro_e = min(total_samples, outro_s + len(outro_samples))
    voice_bus[outro_s:outro_e] += outro_samples[: outro_e - outro_s]
    speech_mask[max(0, outro_s - 4410) : min(total_samples, outro_e + 4410)] = 1.0

    bg_raw = read_wav_f32(ROOT / "public" / "assets" / "audio" / "bg_music.wav")
    repeats = int(math.ceil(total_samples / len(bg_raw))) + 1
    bg_loop = np.tile(bg_raw, repeats)[:total_samples]

    gain_env = 0.34 - 0.20 * speech_mask
    win = int(SR * 0.15)
    gain_env = np.convolve(gain_env, np.ones(win, dtype=np.float32) / win, mode="same")
    fade_n = int(SR * 1.5)
    gain_env[-fade_n:] *= np.linspace(1.0, 0.0, fade_n, dtype=np.float32)

    mixed = voice_bus * 0.95 + bg_loop * gain_env
    mix_wav = ROOT / "output" / "cm_governors" / "CM_Governors_2026_YouTube_audio.wav"
    write_wav_f32(mix_wav, mixed)
    print(f"Saved YouTube mixed audio: {mix_wav} ({total_sec:.2f}s / {total_frames} frames)", flush=True)

    manifest = {
        "fps": FPS,
        "introFrames": intro_frames,
        "outroStartFrame": cur_frame,
        "outroFrames": outro_frames,
        "totalFrames": total_frames,
        "items": [
            {
                "index": it["index"],
                "name": it["name"],
                "startFrame": it["startFrame"],
                "durationFrames": it["durationFrames"],
            }
            for it in items_manifest
        ],
    }
    manifest_path = ROOT / "src" / "data" / "cmGovernorsYouTubeAudioManifest.json"
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
    print(f"Saved manifest: {manifest_path}", flush=True)


if __name__ == "__main__":
    main()
