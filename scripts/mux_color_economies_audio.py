import json
import os
import subprocess
import wave
import numpy as np
import imageio_ffmpeg

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(ROOT, "public", "assets", "audio", "color_economies")
MANIFEST_PATH = os.path.join(ROOT, "src", "data", "colorEconomiesAudioManifest.json")
SILENT_MP4 = os.path.join(ROOT, "youtube-videos", "output", "color-economies-2026_silent.mp4")
FINAL_MP4 = os.path.join(ROOT, "youtube-videos", "output", "color-economies-2026.mp4")
MIX_WAV = os.path.join(AUDIO_DIR, "_master_mix.wav")
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
SR = 44100


def read_wav(path: str) -> np.ndarray:
    with wave.open(path, "rb") as w:
        sr = w.getframerate()
        ch = w.getnchannels()
        arr = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
    if ch > 1:
        arr = arr.reshape(-1, ch).mean(axis=1)
    if sr != SR:
        new_len = int(len(arr) * SR / sr)
        arr = np.interp(np.linspace(0, len(arr) - 1, new_len), np.arange(len(arr)), arr).astype(np.float32)
    return arr


def write_wav(path: str, data: np.ndarray):
    pcm = (np.clip(data, -0.98, 0.98) * 32767.0).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def main():
    with open(MANIFEST_PATH, "r", encoding="utf-8") as f:
        manifest = json.load(f)

    fps = manifest["fps"]
    total_samples = int(round((manifest["totalFrames"] / fps) * SR))
    voice = np.zeros(total_samples, dtype=np.float32)

    for seg in manifest["segments"]:
        wav_path = os.path.join(AUDIO_DIR, f"{seg['id']}.wav")
        if not os.path.exists(wav_path):
            print(f"[WARN] Missing {wav_path}")
            continue
        arr = read_wav(wav_path)
        start = int(round((seg["startFrame"] / fps) * SR))
        end = min(total_samples, start + len(arr))
        if end > start:
            voice[start:end] += arr[: end - start]

    bg_path = os.path.join(AUDIO_DIR, "bg_music.wav")
    mix = voice.copy()
    if os.path.exists(bg_path):
        bg = read_wav(bg_path)
        bg_len = min(total_samples, len(bg))
        env = np.full(bg_len, 0.14, dtype=np.float32)
        fade_len = min(bg_len, int(5.0 * SR))
        env[-fade_len:] = np.linspace(0.14, 0.0, fade_len) ** 1.5
        mix[:bg_len] += bg[:bg_len] * env

    peak = float(np.max(np.abs(mix)))
    if peak > 0.95:
        mix = mix * (0.95 / peak)

    write_wav(MIX_WAV, mix)
    print(f"Master mix written: {MIX_WAV} ({len(mix)/SR:.1f}s)")

    if not os.path.exists(SILENT_MP4):
        print(f"[WAIT] Silent video not found yet: {SILENT_MP4}")
        return

    os.makedirs(os.path.dirname(FINAL_MP4), exist_ok=True)
    cmd = [
        FFMPEG, "-y",
        "-i", SILENT_MP4,
        "-i", MIX_WAV,
        "-c:v", "copy",
        "-c:a", "aac",
        "-b:a", "192k",
        "-ar", "48000",
        "-shortest",
        "-movflags", "+faststart",
        FINAL_MP4,
    ]
    print("Muxing audio into final MP4...")
    subprocess.run(cmd, check=True)
    try:
        os.remove(MIX_WAV)
    except OSError:
        pass
    print(f"[DONE] Final YouTube video ready: {FINAL_MP4}")


if __name__ == "__main__":
    main()
