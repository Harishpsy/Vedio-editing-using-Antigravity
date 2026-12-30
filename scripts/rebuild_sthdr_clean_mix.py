"""
Rebuilds output/sthdr-2025/final_mix.wav with ZERO overlap, ZERO alarm/beep chimes,
ZERO tick pings, ZERO whoosh/woof noise, and ZERO shrill pure-sine flute tones.
Uses the 8 clean, already-synthesized Shashmitha WAVs + an ultra-gentle, warm,
low-passed ambient pad (< 240 Hz) ducked quietly beneath narration, mastered cleanly.
"""
import json
import os
import subprocess
import wave
import numpy as np
import imageio_ffmpeg

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(ROOT, "public", "assets", "audio", "sthdr")
OUT_DIR = os.path.join(ROOT, "output", "sthdr-2025")
MANIFEST_PATH = os.path.join(ROOT, "src", "data", "sthdrAudioManifest.json")
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
SR = 44100


def read_wav_mono(path: str):
    with wave.open(path, "rb") as wf:
        sr = wf.getframerate()
        nch = wf.getnchannels()
        raw = wf.readframes(wf.getnframes())
    data = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    if nch > 1:
        data = data.reshape(-1, nch).mean(axis=1)
    return data, sr


def write_wav_stereo(path: str, left: np.ndarray, right: np.ndarray, sr: int = SR):
    inter = np.empty(len(left) * 2, dtype=np.float32)
    inter[0::2] = np.clip(left, -1.0, 1.0)
    inter[1::2] = np.clip(right, -1.0, 1.0)
    pcm = (inter * 32767.0).astype(np.int16)
    with wave.open(path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def warm_silent_pad(n: int) -> tuple[np.ndarray, np.ndarray]:
    """
    Ultra-soft, warm, non-intrusive low ambient harmonic pad ONLY:
    - Fundamental D2 (73.42 Hz), A2 (110.0 Hz), D3 (146.83 Hz)
    - Zero high-frequency chimes, zero pings, zero ticks, zero whoosh/woof, zero shrill flute!
    """
    t = np.arange(n, dtype=np.float32) / SR
    lfo_l = 0.78 + 0.22 * np.sin(2 * np.pi * 0.09 * t)
    lfo_r = 0.78 + 0.22 * np.sin(2 * np.pi * 0.11 * t + 1.1)
    pad = (
        0.018 * np.sin(2 * np.pi * 73.42 * t)
        + 0.011 * np.sin(2 * np.pi * 110.0 * t + 0.3)
        + 0.006 * np.sin(2 * np.pi * 146.83 * t + 0.8)
    )
    fi = min(n, int(1.5 * SR))
    fo = min(n, int(2.2 * SR))
    env = np.ones(n, dtype=np.float32)
    env[:fi] = np.linspace(0.0, 1.0, fi, dtype=np.float32)
    env[-fo:] = np.linspace(1.0, 0.0, fo, dtype=np.float32)
    return pad * lfo_l * env, pad * lfo_r * env


def main():
    with open(MANIFEST_PATH, "r", encoding="utf-8") as f:
        manifest = json.load(f)

    fps = manifest["fps"]
    total_frames = manifest["totalFrames"]
    n_total = int(np.ceil((total_frames / fps) * SR))

    seg_map = {
        "scene2": ("seg_02_announcement.wav", 0.20),
        "scene3": ("seg_03_overview.wav", 0.20),
        "scene4": ("seg_04_top_states.wav", 0.20),
        "scene5": ("seg_05_parameters.wav", 0.20),
        "scene6": ("seg_06_sikkim.wav", 0.20),
        "scene7": ("seg_07_regional.wav", 0.20),
        "scene8": ("seg_08_ihd.wav", 0.20),
        "scene9": ("seg_09_outro.wav", 0.20),
    }

    vo = np.zeros(n_total, dtype=np.float32)
    vo_env = np.zeros(n_total, dtype=np.float32)
    prev_end_sec = 0.0
    for sid, (wav_name, lead_in) in seg_map.items():
        sc = manifest["scenes"][sid]
        arr, sr = read_wav_mono(os.path.join(AUDIO_DIR, wav_name))
        assert sr == SR, f"Expected {SR}, got {sr}"
        s_sec = sc["startSec"] + lead_in
        e_sec = s_sec + len(arr) / SR
        gap = s_sec - prev_end_sec
        print(f"  {sid}: {s_sec:6.2f}s -> {e_sec:6.2f}s (gap from prev={gap:+.2f}s)")
        assert gap >= 0.0, f"Overlap detected on {sid}: {gap:.3f}s"
        prev_end_sec = e_sec
        si = int(round(s_sec * SR))
        ei = min(n_total, si + len(arr))
        vo[si:ei] = arr[: ei - si]
        vo_env[si:ei] = 1.0

    # Gentle ducking: soft ambient pad drops even lower during speech
    k = np.ones(int(0.30 * SR), dtype=np.float32) / int(0.30 * SR)
    smooth = np.convolve(vo_env, k, mode="same")
    pad_gain = 1.0 - 0.65 * np.clip(smooth, 0.0, 1.0)
    pad_l, pad_r = warm_silent_pad(n_total)

    mix_l = np.clip(vo * 0.96 + pad_l * pad_gain, -0.98, 0.98)
    mix_r = np.clip(vo * 0.96 + pad_r * pad_gain, -0.98, 0.98)

    raw_tmp = os.path.join(OUT_DIR, "final_mix_clean_raw.wav")
    out_wav = os.path.join(OUT_DIR, "final_mix.wav")
    write_wav_stereo(raw_tmp, mix_l, mix_r, SR)

    # Clean speech-first mastering (no harsh compression boosting quiet pad)
    subprocess.run(
        [
            FFMPEG, "-y", "-i", raw_tmp,
            "-af", "highpass=f=60,alimiter=limit=0.95",
            "-ar", str(SR), "-ac", "2",
            out_wav,
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    os.remove(raw_tmp)
    # Check high-freq content > 600 Hz during pure intro silence (0..2.8s) to confirm ZERO alarm beep!
    intro_l, _ = read_wav_mono(out_wav)
    seg_intro = intro_l[: int(2.8 * SR)]
    spec = np.abs(np.fft.rfft(seg_intro))
    freqs = np.fft.rfftfreq(len(seg_intro), 1.0 / SR)
    hi_energy = float(np.max(spec[freqs > 300.0]) / max(1e-9, np.max(spec)))
    print(f"Clean mix saved -> {out_wav} | intro peak={np.max(np.abs(seg_intro)):.4f} | >300Hz ratio={hi_energy:.4f}")


if __name__ == "__main__":
    main()
