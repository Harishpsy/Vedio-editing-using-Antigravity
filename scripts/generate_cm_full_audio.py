"""
Generate Shashmitha F5-TTS voiceover + ducked background music mix
for the single-part CMGovernorsFull video, and emit src/data/cmGovernorsFullAudioManifest.json
so every State/UT scene duration matches its exact narration length.
"""
import json
import math
import os
import subprocess
import time
import wave
from pathlib import Path

import imageio_ffmpeg
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
os.environ["PATH"] = str(Path(FFMPEG).parent) + os.pathsep + os.environ.get("PATH", "")
os.environ.setdefault("HF_HOME", r"E:\.hf_cache")

VOICE_DIR = ROOT / "voices" / "shashmitha"
with open(VOICE_DIR / "voice_config.json", "r", encoding="utf-8") as f:
    VOICE_CFG = json.load(f)

REF_10S = VOICE_DIR / VOICE_CFG["ref_file"]
REF_RAW = VOICE_DIR / VOICE_CFG["raw_file"]
REF_VOICE = str(REF_10S if REF_10S.exists() else REF_RAW)
REF_TEXT = VOICE_CFG["ref_text"]
F5_SPEED = 0.88
F5_NFE = 16  # Higher steps for clearer, crisper pronunciation

FPS = 30
SR = 44100

GEO_TOUR_ORDER = [
    "Ladakh",
    "Jammu & Kashmir",
    "Himachal Pradesh",
    "Punjab",
    "Chandigarh",
    "Uttarakhand",
    "Haryana",
    "Delhi",
    "Uttar Pradesh",
    "Rajasthan",
    "Gujarat",
    "Dadra and Nagar Haveli and Daman and Diu",
    "Madhya Pradesh",
    "Chhattisgarh",
    "Maharashtra",
    "Goa",
    "Telangana",
    "Andhra Pradesh",
    "Karnataka",
    "Keralam",
    "Lakshadweep",
    "Tamil Nadu",
    "Puducherry",
    "Andaman & Nicobar Islands",
    "Odisha",
    "Jharkhand",
    "Bihar",
    "West Bengal",
    "Sikkim",
    "Assam",
    "Meghalaya",
    "Arunachal Pradesh",
    "Nagaland",
    "Manipur",
    "Tripura",
    "Mizoram",
]

_F5_MODEL = None


def get_f5():
    global _F5_MODEL
    if _F5_MODEL is None:
        import torch
        import torchaudio
        import soundfile as sf

        def _sf_load(uri, *args, **kwargs):
            data, sr = sf.read(str(uri), dtype="float32")
            t = torch.from_numpy(data)
            if t.ndim == 1:
                t = t.unsqueeze(0)
            else:
                t = t.T
            return t, sr

        torchaudio.load = _sf_load
        from f5_tts.api import F5TTS

        device = "cuda" if torch.cuda.is_available() else "cpu"
        print(f"Loading F5-TTS on {device} (nfe={F5_NFE}, speed={F5_SPEED})...", flush=True)
        _F5_MODEL = F5TTS(device=device)
    return _F5_MODEL


def synth_segment(text: str, wav_path: Path):
    if wav_path.exists() and wav_path.stat().st_size > 4000:
        return
    raw_tmp = str(wav_path) + ".raw.wav"
    model = get_f5()
    model.infer(
        ref_file=REF_VOICE,
        ref_text=REF_TEXT,
        gen_text=text,
        file_wave=raw_tmp,
        nfe_step=F5_NFE,
        speed=F5_SPEED,
        seed=42,
        remove_silence=True,
    )
    subprocess.run(
        [
            FFMPEG,
            "-y",
            "-i",
            raw_tmp,
            "-ar",
            str(SR),
            "-ac",
            "1",
            "-af",
            "loudnorm=I=-16:TP=-1.5:LRA=11",
            str(wav_path),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    if os.path.exists(raw_tmp):
        os.remove(raw_tmp)


def read_wav_f32(path: Path) -> np.ndarray:
    with wave.open(str(path), "rb") as w:
        assert w.getnchannels() == 1 and w.getsampwidth() == 2
        frames = w.readframes(w.getnframes())
    return np.frombuffer(frames, dtype=np.int16).astype(np.float32) / 32768.0


def write_wav_f32(path: Path, samples: np.ndarray):
    clipped = np.clip(samples, -1.0, 1.0)
    pcm = (clipped * 32767.0).astype(np.int16)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def clean_for_tts(text: str) -> str:
    """Expand abbreviations and symbols so F5-TTS pronounces every name clearly."""
    t = text
    t = t.replace("Lt. General (Retired)", "Lieutenant General Retired")
    t = t.replace("Lt. General", "Lieutenant General")
    t = t.replace("(Dr.)", "Doctor")
    t = t.replace("Dr.", "Doctor")
    t = t.replace("Prof.", "Professor")
    t = t.replace("PU Lalduhoma", "Pu Lalduhoma")
    t = t.replace("Jammu(winter), Srinagar(summer)", "Jammu in winter, and Srinagar in summer")
    t = t.replace("Bhararisain/Gairsain(summer), Dehradun(Winter)", "Gairsain in summer, and Dehradun in winter")
    t = t.replace("Sri Vijaya Puram (Formerly known as Port Blair)", "Sri Vijaya Puram, formerly Port Blair")
    t = t.replace("Sri Vijaya Puram, Formerly known as Port Blair", "Sri Vijaya Puram, formerly Port Blair")
    t = t.replace("&", "and")
    # Clean dots after single-letter initials (e.g., "D. K." -> "D K") for smoother flow
    import re
    t = re.sub(r"\b([A-Z])\.\s*", r"\1 ", t)
    t = re.sub(r"\s+", " ", t).strip()
    return t


def build_narration_text(entry: dict) -> str:
    name = clean_for_tts(entry["name"])
    capital = clean_for_tts(entry.get("capital") or "")
    cm = clean_for_tts(entry.get("chief_minister") or "")
    gov = clean_for_tts(entry.get("governor") or entry.get("governor_or_lg") or "")
    adm = clean_for_tts(entry.get("administrator") or "")

    parts = [f"{name}."]
    if capital:
        parts.append(f"Capital, {capital}.")
    if cm:
        parts.append(f"Chief Minister, {cm}.")
    if gov:
        role = "Lieutenant Governor" if entry.get("type") != "State" else "Governor"
        parts.append(f"{role}, {gov}.")
    elif adm:
        parts.append(f"Administrator, {adm}.")
    return " ".join(parts)


def main():
    with open(ROOT / "AFFAIRSCLOUD_CM_GOVERNORS_REELS" / "02_Content" / "Extracted_Source_Data.json", "r", encoding="utf-8") as f:
        src = json.load(f)

    by_name = {}
    for e in src.get("states", []) + src.get("union_territories", []):
        by_name[e["name"]] = e

    ordered = [by_name[n] for n in GEO_TOUR_ORDER if n in by_name]

    seg_dir = ROOT / "output" / "cm_governors" / "voice_segments"
    seg_dir.mkdir(parents=True, exist_ok=True)

    # 1. Intro (1.0s visual intro, no long speech needed, or quick hook into #1)
    intro_frames = 30  # 1.0s

    # 2. Synthesize each of the 36 States & UTs
    items_manifest = []
    cur_frame = intro_frames

    for idx, entry in enumerate(ordered, 1):
        name = entry["name"]
        slug = name.lower().replace("&", "and").replace(" ", "_")
        wav_path = seg_dir / f"{idx:02d}_{slug}.wav"
        text = build_narration_text(entry)
        t0 = time.time()
        print(f"[{idx}/{len(ordered)}] Synthesizing {name}: {text}", flush=True)
        synth_segment(text, wav_path)
        samples = read_wav_f32(wav_path)
        dur_sec = len(samples) / SR
        # 0.15s lead-in + voice + 0.30s tail pad
        scene_dur_sec = max(2.4, dur_sec + 0.45)
        dur_frames = int(math.ceil(scene_dur_sec * FPS))
        print(f"  -> {dur_sec:.2f}s ({dur_frames} frames) [{time.time()-t0:.1f}s]", flush=True)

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

    # 3. Outro CTA
    outro_wav = seg_dir / "99_outro.wav"
    outro_text = "Follow Careers Cloud for more current affairs!"
    print(f"[OUTRO] Synthesizing: {outro_text}", flush=True)
    synth_segment(outro_text, outro_wav)
    outro_samples = read_wav_f32(outro_wav)
    outro_dur = len(outro_samples) / SR
    outro_frames = max(120, int(math.ceil((outro_dur + 1.2) * FPS)))

    total_frames = cur_frame + outro_frames
    total_sec = total_frames / FPS
    total_samples = int(math.ceil(total_sec * SR))

    # 4. Mix voiceover + background music
    voice_bus = np.zeros(total_samples, dtype=np.float32)
    speech_mask = np.zeros(total_samples, dtype=np.float32)

    for it in items_manifest:
        s_idx = int((it["startFrame"] / FPS + it["voiceOffsetSec"]) * SR)
        seg = read_wav_f32(Path(it["wavPath"]))
        end_idx = min(total_samples, s_idx + len(seg))
        voice_bus[s_idx:end_idx] += seg[: end_idx - s_idx]
        speech_mask[max(0, s_idx - 4410) : min(total_samples, end_idx + 4410)] = 1.0

    # Place outro voice
    outro_s_idx = int((cur_frame / FPS + 0.35) * SR)
    outro_end = min(total_samples, outro_s_idx + len(outro_samples))
    voice_bus[outro_s_idx:outro_end] += outro_samples[: outro_end - outro_s_idx]
    speech_mask[max(0, outro_s_idx - 4410) : min(total_samples, outro_end + 4410)] = 1.0

    # Load & loop background music
    bg_wav = ROOT / "public" / "assets" / "audio" / "bg_music.wav"
    bg_raw = read_wav_f32(bg_wav)
    repeats = int(math.ceil(total_samples / len(bg_raw))) + 1
    bg_loop = np.tile(bg_raw, repeats)[:total_samples]

    # Smooth ducking envelope: 0.14 during speech, 0.34 otherwise
    gain_env = 0.34 - 0.20 * speech_mask
    # Smooth envelope with moving average (~0.15s)
    win = int(SR * 0.15)
    gain_env = np.convolve(gain_env, np.ones(win, dtype=np.float32) / win, mode="same")

    # Fade out last 1.5s of music
    fade_n = int(SR * 1.5)
    gain_env[-fade_n:] *= np.linspace(1.0, 0.0, fade_n, dtype=np.float32)

    mixed = voice_bus * 0.95 + bg_loop * gain_env
    mix_wav = ROOT / "output" / "cm_governors" / "CM_Governors_2026_Single_Part_audio.wav"
    write_wav_f32(mix_wav, mixed)
    print(f"Saved mixed audio: {mix_wav} ({total_sec:.2f}s / {total_frames} frames)", flush=True)

    # 5. Write manifest for Remotion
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
    manifest_path = ROOT / "src" / "data" / "cmGovernorsFullAudioManifest.json"
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
    print(f"Saved manifest: {manifest_path}", flush=True)


if __name__ == "__main__":
    main()
