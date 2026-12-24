"""Analyze a reference video and prepare a cloned voice profile for BriefReel."""

from __future__ import annotations

import json
import os
import re
import subprocess
import wave
from typing import Any, Dict, List, Optional, Tuple

from PIL import Image

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PRODUCT_DIR = os.path.dirname(os.path.abspath(__file__))
UPLOAD_DIR = os.path.join(PRODUCT_DIR, "data", "uploads")
VOICES_DIR = os.path.join(ROOT_DIR, "voices")

VIDEO_EXTS = ("mp4", "webm", "mov", "mkv", "m4v")
VOICE_EXTS = ("wav", "mp3", "m4a", "aac", "ogg", "webm", "flac")

THEME_SWATCHES = {
    "sunrise_heritage": (212, 154, 42),
    "breaking_news": (180, 48, 48),
    "govt_architecture": (168, 132, 72),
    "parliament_vote": (40, 140, 110),
    "civic_process": (32, 150, 148),
    "defence_history": (120, 118, 72),
    "economy_banking": (46, 160, 120),
    "environment_nature": (36, 140, 78),
    "sports_awards": (168, 120, 48),
    "science_tech": (48, 110, 190),
    "static_gk": (196, 150, 58),
    "closing_finale": (150, 70, 78),
}


def _ffmpeg() -> str:
    import imageio_ffmpeg

    exe = imageio_ffmpeg.get_ffmpeg_exe()
    os.environ["PATH"] = os.path.dirname(exe) + os.pathsep + os.environ.get("PATH", "")
    return exe


def find_upload(job_id: str, kind: str) -> Optional[str]:
    exts = VIDEO_EXTS if kind == "ref" else VOICE_EXTS
    for ext in exts:
        path = os.path.join(UPLOAD_DIR, f"{job_id}.{kind}.{ext}")
        if os.path.exists(path) and os.path.getsize(path) > 1000:
            return path
    return None


def clone_profile_id(job_id: str) -> str:
    return f"clone_{job_id}"


def _run(cmd: List[str]) -> None:
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def extract_wav(src_path: str, dest_wav: str, max_sec: float = 12.0) -> str:
    os.makedirs(os.path.dirname(dest_wav), exist_ok=True)
    ffmpeg = _ffmpeg()
    _run([
        ffmpeg, "-y", "-i", src_path,
        "-t", str(max_sec),
        "-vn", "-ac", "1", "-ar", "24000", "-c:a", "pcm_s16le",
        dest_wav,
    ])
    return dest_wav


def wav_duration(path: str) -> float:
    with wave.open(path, "rb") as handle:
        rate = float(handle.getframerate() or 1)
        return handle.getnframes() / rate


def wav_rms(path: str) -> float:
    with wave.open(path, "rb") as handle:
        frames = handle.readframes(handle.getnframes())
        width = handle.getsampwidth()
    if width != 2 or not frames:
        return 0.0
    import array

    samples = array.array("h")
    samples.frombytes(frames)
    if not samples:
        return 0.0
    acc = 0.0
    for sample in samples:
        acc += float(sample) * float(sample)
    return (acc / len(samples)) ** 0.5 / 32768.0


def probe_video(video_path: str) -> Dict[str, Any]:
    ffmpeg = _ffmpeg()
    proc = subprocess.run(
        [ffmpeg, "-i", video_path],
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
        encoding="utf-8",
        errors="replace",
    )
    info = proc.stderr or ""
    width = height = 0
    fps = 30.0
    duration = 0.0
    match = re.search(r"(\d{2,5})x(\d{2,5})", info)
    if match:
        width, height = int(match.group(1)), int(match.group(2))
    fps_match = re.search(r"(\d+(?:\.\d+)?)\s*fps", info)
    if fps_match:
        fps = float(fps_match.group(1))
    dur_match = re.search(r"Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)", info)
    if dur_match:
        duration = int(dur_match.group(1)) * 3600 + int(dur_match.group(2)) * 60 + float(dur_match.group(3))
    return {
        "width": width or 1080,
        "height": height or 1920,
        "fps": fps,
        "durationSec": round(duration, 3),
        "hasAudio": "Audio:" in info,
    }


def extract_keyframes(video_path: str, out_dir: str, count: int = 8) -> List[str]:
    os.makedirs(out_dir, exist_ok=True)
    meta = probe_video(video_path)
    duration = max(0.4, float(meta.get("durationSec") or 1.0))
    ffmpeg = _ffmpeg()
    paths: List[str] = []
    for idx in range(count):
        ts = min(duration - 0.05, (idx + 0.5) * duration / count)
        dest = os.path.join(out_dir, f"frame_{idx:02d}.jpg")
        try:
            _run([
                ffmpeg, "-y", "-ss", f"{ts:.2f}", "-i", video_path,
                "-frames:v", "1", "-q:v", "3", dest,
            ])
        except Exception:
            continue
        if os.path.exists(dest) and os.path.getsize(dest) > 2000:
            paths.append(dest)
    return paths


def _avg_color(path: str) -> Tuple[int, int, int]:
    with Image.open(path) as image:
        small = image.convert("RGB").resize((48, 48))
        pixels = list(small.getdata())
    if not pixels:
        return (32, 32, 32)
    r = sum(p[0] for p in pixels) // len(pixels)
    g = sum(p[1] for p in pixels) // len(pixels)
    b = sum(p[2] for p in pixels) // len(pixels)
    return (r, g, b)


def _hex(rgb: Tuple[int, int, int]) -> str:
    return "#{:02X}{:02X}{:02X}".format(*rgb)


def _color_distance(a: Tuple[int, int, int], b: Tuple[int, int, int]) -> float:
    return ((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2) ** 0.5


def _saturation(rgb: Tuple[int, int, int]) -> float:
    mx = max(rgb)
    mn = min(rgb)
    return 0.0 if mx == 0 else (mx - mn) / mx


def _boost_accent(rgb: Tuple[int, int, int]) -> Tuple[int, int, int]:
    mx = max(rgb)
    if mx < 90 or _saturation(rgb) < 0.18:
        return (232, 163, 23)
    scale = 220 / mx
    return tuple(min(255, int(channel * scale)) for channel in rgb)  # type: ignore[return-value]


def closest_theme(rgb: Tuple[int, int, int]) -> str:
    if max(rgb) < 55 or _saturation(rgb) < 0.16:
        return "breaking_news" if rgb[2] >= rgb[0] else "static_gk"
    return min(THEME_SWATCHES, key=lambda key: _color_distance(rgb, THEME_SWATCHES[key]))


def _hist_diff(path_a: str, path_b: str) -> float:
    with Image.open(path_a) as a, Image.open(path_b) as b:
        ha = a.convert("RGB").resize((64, 64)).histogram()
        hb = b.convert("RGB").resize((64, 64)).histogram()
    total = 0.0
    for left, right in zip(ha, hb):
        total += abs(left - right)
    return total / (64 * 64 * 3 * 2)


def analyze_reference_video(video_path: str, work_dir: str) -> Dict[str, Any]:
    os.makedirs(work_dir, exist_ok=True)
    meta = probe_video(video_path)
    frames = extract_keyframes(video_path, os.path.join(work_dir, "frames"), count=8)
    colors = [_avg_color(path) for path in frames] or [(24, 22, 18)]
    avg = (
        sum(c[0] for c in colors) // len(colors),
        sum(c[1] for c in colors) // len(colors),
        sum(c[2] for c in colors) // len(colors),
    )
    cuts = 0
    for prev, cur in zip(frames, frames[1:]):
        if _hist_diff(prev, cur) >= 0.18:
            cuts += 1
    scene_count = max(1, cuts + 1)
    duration = float(meta.get("durationSec") or 0)
    pace = round(duration / scene_count, 2) if duration else 4.0
    portrait = int(meta["height"]) >= int(meta["width"])
    theme = closest_theme(avg)
    profile = {
        "source": os.path.basename(video_path),
        "width": 1080 if portrait else 1920,
        "height": 1920 if portrait else 1080,
        "sourceWidth": meta["width"],
        "sourceHeight": meta["height"],
        "durationSec": duration,
        "fps": meta.get("fps") or 30,
        "sceneCount": scene_count,
        "paceSec": pace,
        "avgColor": _hex(avg),
        "accent": _hex(_boost_accent(avg)),
        "theme": theme,
        "hasAudio": bool(meta.get("hasAudio")),
        "keyframes": frames,
        "portrait": portrait,
    }
    with open(os.path.join(work_dir, "reference_style.json"), "w", encoding="utf-8") as handle:
        json.dump({k: v for k, v in profile.items() if k != "keyframes"}, handle, indent=2)
    return profile


def apply_reference_style(spec: Dict[str, Any], profile: Dict[str, Any]) -> Dict[str, Any]:
    spec["referenceStyle"] = {k: v for k, v in profile.items() if k != "keyframes"}
    spec["width"] = int(profile.get("width") or 1080)
    spec["height"] = int(profile.get("height") or 1920)
    theme = str(profile.get("theme") or "breaking_news")
    pace = float(profile.get("paceSec") or 4.0)
    scenes = spec.get("scenes") or []
    for idx, scene in enumerate(scenes):
        if scene.get("template") == "intro":
            scene["durationSec"] = 3.2 if pace < 3.2 else 3.8
            scene["theme"] = theme if idx == 0 else scene.get("theme")
        elif scene.get("template") == "closing":
            scene["theme"] = "closing_finale"
            scene["tailPad"] = 1.2 if pace < 3.5 else 1.65
        else:
            scene["theme"] = theme
            scene["leadIn"] = 0.22 if pace < 3.5 else 0.30
            scene["tailPad"] = 0.38 if pace < 3.5 else 0.55
    brand = spec.setdefault("brand", {})
    if profile.get("accent"):
        brand["accent"] = profile["accent"]
    spec["brand"] = brand
    return spec


def transcribe_wav(wav_path: str, hint: str = "") -> str:
    hint = (hint or "").strip()
    if hint:
        return hint[:400]
    try:
        from faster_whisper import WhisperModel

        model = WhisperModel("tiny", device="cpu", compute_type="int8")
        segments, _info = model.transcribe(wav_path, beam_size=1)
        text = " ".join(seg.text.strip() for seg in segments if seg.text).strip()
        if text:
            return text[:400]
    except Exception:
        pass
    try:
        api_key = os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY")
        if api_key:
            from google import genai

            client = genai.Client(api_key=api_key)
            uploaded = client.files.upload(file=wav_path)
            response = client.models.generate_content(
                model="gemini-2.0-flash",
                contents=["Transcribe this speech exactly. Return only the spoken words.", uploaded],
            )
            text = (response.text or "").strip()
            if text:
                return text[:400]
    except Exception:
        pass
    return "This is a clear sample of the speaker's natural voice."


def prepare_clone_profile(
    job_id: str,
    source_path: str,
    transcript_hint: str = "",
) -> Dict[str, Any]:
    profile_id = clone_profile_id(job_id)
    folder = os.path.join(VOICES_DIR, profile_id)
    os.makedirs(folder, exist_ok=True)
    wav_path = os.path.join(folder, "ref.wav")
    extract_wav(source_path, wav_path, max_sec=12.0)
    duration = wav_duration(wav_path)
    rms = wav_rms(wav_path)
    if duration < 1.2 or rms < 0.008:
        raise RuntimeError("The voice sample is too short or too quiet. Upload at least 3 seconds of clear speech.")
    ref_text = transcribe_wav(wav_path, transcript_hint)
    config = {
        "name": "Cloned sample",
        "language": "en-IN",
        "engine": "f5",
        "model": "F5TTS_v1_Base",
        "ref_file": "ref.wav",
        "raw_file": "ref.wav",
        "ref_text": ref_text,
        "recommended_params": {"nfe_step": 24, "speed": 0.96, "seed": 42},
    }
    with open(os.path.join(folder, "voice_config.json"), "w", encoding="utf-8") as handle:
        json.dump(config, handle, indent=2, ensure_ascii=False)
    return {
        "profileId": profile_id,
        "wavPath": wav_path,
        "durationSec": round(duration, 2),
        "refText": ref_text,
    }
