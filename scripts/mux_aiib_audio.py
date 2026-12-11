import json
import os
import re
import subprocess
import wave
import numpy as np
import imageio_ffmpeg

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(ROOT, "public", "assets", "audio", "aiib")
OUTPUT_DIR = os.path.join(ROOT, "output", "aiib-climate-2026")
TIMELINE_TS = os.path.join(ROOT, "src", "data", "aiibTimeline.ts")
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()


def load_wav_float(path: str) -> np.ndarray:
    with wave.open(path, "rb") as w:
        sr = w.getframerate()
        assert sr == 44100, f"Expected 44100Hz, got {sr}"
        data = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768.0
    return data


def place_sfx(mix: np.ndarray, sfx: np.ndarray, frame_idx: int, fps: int, gain: float):
    sample_idx = max(0, int((frame_idx / fps) * 44100))
    end_idx = min(len(mix), sample_idx + len(sfx))
    if end_idx > sample_idx:
        mix[sample_idx:end_idx] += sfx[: end_idx - sample_idx] * gain


def main():
    with open(TIMELINE_TS, "r", encoding="utf-8") as f:
        text = f.read()
    m = re.search(r"export const AIIB_TIMELINE = (\{.*\}) as const;", text, re.S)
    timeline = json.loads(m.group(1))
    fps = timeline["fps"]
    scenes = timeline["scenes"]

    voice = load_wav_float(os.path.join(AUDIO_DIR, "voiceover.wav"))
    bg = load_wav_float(os.path.join(AUDIO_DIR, "bg_music.wav"))
    sfx_hud = load_wav_float(os.path.join(AUDIO_DIR, "sfx_hud.wav"))
    sfx_impact = load_wav_float(os.path.join(AUDIO_DIR, "sfx_impact.wav"))
    sfx_whoosh = load_wav_float(os.path.join(AUDIO_DIR, "sfx_whoosh.wav"))

    n = len(voice)
    mix = voice.copy()

    # Keep background music clearly below the voiceover, swelling smoothly at transitions
    bg_len = min(n, len(bg))
    bg_env = np.ones(bg_len, dtype=np.float64) * 0.52
    duck_samples = min(bg_len, int(3.0 * 44100))
    bg_env[-duck_samples:] = np.linspace(0.52, 0.0, duck_samples) ** 1.4
    mix[:bg_len] += bg[:bg_len] * bg_env

    # Scene 1: Impact on USD 1.25 Billion reveal
    place_sfx(mix, sfx_impact, 48, fps, 0.24)

    # Scene 2: Whoosh transition + HUD ping
    s2 = scenes["scene2"]["startFrame"]
    place_sfx(mix, sfx_whoosh, s2, fps, 0.16)
    place_sfx(mix, sfx_hud, s2 + 18, fps, 0.22)

    # Scene 3: Whoosh + 7 pillar activations + NaBFID golden impact
    s3 = scenes["scene3"]["startFrame"]
    place_sfx(mix, sfx_whoosh, s3, fps, 0.16)
    place_sfx(mix, sfx_hud, s3 + 20, fps, 0.20)
    place_sfx(mix, sfx_impact, s3 + 110, fps, 0.22)
    place_sfx(mix, sfx_hud, s3 + 210, fps, 0.20)

    # Scene 4: Energy transitions across RE, BESS, Sustainable Transport
    s4 = scenes["scene4"]["startFrame"]
    place_sfx(mix, sfx_whoosh, s4, fps, 0.16)
    place_sfx(mix, sfx_hud, s4 + 100, fps, 0.20)
    place_sfx(mix, sfx_hud, s4 + 200, fps, 0.20)

    # Scene 5: Beijing HQ + Final USD 1.25 Billion impact
    s5 = scenes["scene5"]["startFrame"]
    place_sfx(mix, sfx_whoosh, s5, fps, 0.16)
    place_sfx(mix, sfx_impact, s5 + 165, fps, 0.24)

    peak = np.max(np.abs(mix))
    if peak > 0.95:
        mix = mix * (0.95 / peak)

    master_wav = os.path.join(OUTPUT_DIR, "master_audio.wav")
    pcm = np.int16(np.clip(mix, -1.0, 1.0) * 32767)
    with wave.open(master_wav, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(44100)
        w.writeframes(pcm.tobytes())

    silent_mp4 = os.path.join(OUTPUT_DIR, "video_silent.mp4")
    final_mp4 = os.path.join(OUTPUT_DIR, "aiib-climate-financing-shorts.mp4")

    subprocess.run(
        [
            FFMPEG, "-y",
            "-i", silent_mp4,
            "-i", master_wav,
            "-c:v", "copy",
            "-c:a", "aac",
            "-b:a", "192k",
            "-shortest",
            "-movflags", "+faststart",
            final_mp4,
        ],
        check=True,
    )
    print(f"Muxed final 45s AIIB Climate Financing Shorts: {final_mp4}")


if __name__ == "__main__":
    main()
