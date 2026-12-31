#!/usr/bin/env python3
"""
generate_meme_reel_bgm.py — Synthesize a copyright-free, beat-synced cinematic
anthem BGM (tension buildup -> proof hits -> huge hero cut drop -> payoff lift)
for CareersCloud 9:16 real-footage meme/metaphor Reels.
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt


SR = 48000


def lowpass(x: np.ndarray, cutoff: float, order: int = 4) -> np.ndarray:
    cutoff = float(np.clip(cutoff, 40.0, SR * 0.45))
    sos = butter(order, cutoff, btype="low", fs=SR, output="sos")
    return sosfilt(sos, x, axis=0)


def highpass(x: np.ndarray, cutoff: float, order: int = 2) -> np.ndarray:
    cutoff = float(np.clip(cutoff, 20.0, SR * 0.45))
    sos = butter(order, cutoff, btype="high", fs=SR, output="sos")
    return sosfilt(sos, x, axis=0)


def bandpass(x: np.ndarray, lo: float, hi: float, order: int = 2) -> np.ndarray:
    lo = float(np.clip(lo, 30.0, SR * 0.42))
    hi = float(np.clip(hi, lo + 50.0, SR * 0.46))
    sos = butter(order, [lo, hi], btype="band", fs=SR, output="sos")
    return sosfilt(sos, x, axis=0)


def detuned_saw(freq: float, dur: float, detune_cents: float = 9.0) -> np.ndarray:
    t = np.arange(int(dur * SR), dtype=np.float64) / SR
    out = np.zeros_like(t)
    for c in (-detune_cents, 0.0, detune_cents):
        f = freq * (2.0 ** (c / 1200.0))
        # Band-limited-ish stacked harmonics (warm brass/string character)
        sig = np.zeros_like(t)
        for h in range(1, 9):
            if f * h < SR * 0.4:
                sig += np.sin(2.0 * np.pi * f * h * t) / (h ** 1.05)
        out += sig / 3.0
    return out


def env_ad(n: int, att_s: float, dec_s: float, sustain: float = 0.0) -> np.ndarray:
    t = np.arange(n, dtype=np.float64) / SR
    att = np.clip(t / max(att_s, 1e-4), 0.0, 1.0)
    if sustain <= 0.0:
        rel = np.exp(-np.maximum(t - att_s, 0.0) / max(dec_s, 1e-4))
        return att * rel
    rel = sustain + (1.0 - sustain) * np.exp(-np.maximum(t - att_s, 0.0) / max(dec_s, 1e-4))
    return att * rel


def add_stereo(mix: np.ndarray, sig: np.ndarray, start_s: float, gain: float = 1.0, pan: float = 0.0) -> None:
    i0 = int(start_s * SR)
    if i0 >= mix.shape[0] or i0 + len(sig) <= 0:
        return
    s0 = max(0, -i0)
    d0 = max(0, i0)
    length = min(len(sig) - s0, mix.shape[0] - d0)
    if length <= 0:
        return
    angle = (np.clip(pan, -1.0, 1.0) + 1.0) * (np.pi / 4.0)
    lg = np.cos(angle) * gain
    rg = np.sin(angle) * gain
    if sig.ndim == 1:
        mix[d0 : d0 + length, 0] += sig[s0 : s0 + length] * lg
        mix[d0 : d0 + length, 1] += sig[s0 : s0 + length] * rg
    else:
        mix[d0 : d0 + length, 0] += sig[s0 : s0 + length, 0] * lg * 1.414
        mix[d0 : d0 + length, 1] += sig[s0 : s0 + length, 1] * rg * 1.414


def make_boom(dur: float = 1.4, f_start: float = 135.0, f_end: float = 38.0) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    freqs = f_end + (f_start - f_end) * np.exp(-t * 8.5)
    phase = 2.0 * np.pi * np.cumsum(freqs) / SR
    sub = np.sin(phase) * np.exp(-t * 2.4)
    punch = np.sin(2.0 * np.pi * 62.0 * t) * np.exp(-t * 14.0) * 0.5
    rng = np.random.default_rng(42)
    noise = lowpass(rng.standard_normal(n), 420.0) * np.exp(-t * 9.0) * 0.55
    return np.tanh((sub + punch + noise) * 1.35) * 0.85


def make_taiko(dur: float = 0.55, pitch: float = 82.0) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    freqs = pitch * (1.0 + 0.65 * np.exp(-t * 26.0))
    phase = 2.0 * np.pi * np.cumsum(freqs) / SR
    body = np.sin(phase) * np.exp(-t * 6.8)
    rng = np.random.default_rng(int(pitch * 17))
    skin = bandpass(rng.standard_normal(n), 180.0, 950.0) * np.exp(-t * 18.0) * 0.45
    return np.tanh((body + skin) * 1.2)


def make_snare(dur: float = 0.28, seed: int = 7) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    rng = np.random.default_rng(seed)
    snap = bandpass(rng.standard_normal(n), 900.0, 7500.0) * np.exp(-t * 20.0)
    tone = np.sin(2.0 * np.pi * 195.0 * t) * np.exp(-t * 24.0) * 0.55
    return (snap * 0.75 + tone) * 0.75


def make_stat_ping(freq: float = 880.0, dur: float = 0.35) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    sig = (
        np.sin(2.0 * np.pi * freq * t)
        + 0.4 * np.sin(2.0 * np.pi * freq * 1.5 * t)
        + 0.2 * np.sin(2.0 * np.pi * freq * 2.0 * t)
    )
    return sig * env_ad(n, 0.004, 0.14) * 0.45


def make_riser(dur: float = 1.6) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    prog = t / dur
    rng = np.random.default_rng(99)
    noise = rng.standard_normal(n)
    # Chunked sweeping bandpass effect
    out = np.zeros(n, dtype=np.float64)
    chunks = 16
    clen = n // chunks
    for i in range(chunks):
        c0 = i * clen
        c1 = n if i == chunks - 1 else (i + 1) * clen
        p = (i + 0.5) / chunks
        lo = 250.0 + 1800.0 * (p ** 2)
        hi = lo + 1200.0 + 3500.0 * (p ** 1.5)
        out[c0:c1] = bandpass(noise[c0:c1], lo, hi)
    # Harmonic synth sweep
    f_sweep = 110.0 * (4.5 ** prog)
    phase = 2.0 * np.pi * np.cumsum(f_sweep) / SR
    tonal = np.sin(phase) * 0.35 + np.sin(2.0 * phase) * 0.18
    fade_out = np.where(t > dur - 0.04, np.clip((dur - t) / 0.04, 0.0, 1.0), 1.0)
    return (out * 0.8 + tonal) * (prog ** 2.1) * fade_out


def make_chord_pad(freqs: list[float], dur: float, cutoff_lo: float, cutoff_hi: float) -> np.ndarray:
    n = int(dur * SR)
    left = np.zeros(n, dtype=np.float64)
    right = np.zeros(n, dtype=np.float64)
    for idx, f in enumerate(freqs):
        s_l = detuned_saw(f, dur, detune_cents=8.0 + idx * 1.1)
        s_r = detuned_saw(f * 1.0018, dur, detune_cents=10.5 + idx * 0.9)
        left += s_l / len(freqs)
        right += s_r / len(freqs)
    # Smooth filter open across chord
    out_l = np.zeros(n, dtype=np.float64)
    out_r = np.zeros(n, dtype=np.float64)
    steps = 10
    step_len = n // steps
    for i in range(steps):
        a = i * step_len
        b = n if i == steps - 1 else (i + 1) * step_len
        p = (i + 0.5) / steps
        fc = cutoff_lo + (cutoff_hi - cutoff_lo) * (p ** 1.1)
        out_l[a:b] = lowpass(left[a:b], fc)
        out_r[a:b] = lowpass(right[a:b], fc)
    t = np.arange(n, dtype=np.float64) / SR
    env = np.clip(t / 0.18, 0.0, 1.0) * np.clip((dur - t) / 0.25, 0.0, 1.0)
    return np.stack([out_l * env, out_r * env], axis=1)


def generate_bgm(
    out_wav: Path,
    duration_sec: float,
    cut_sec: float,
    payoff_sec: float,
    stat_times: list[float],
) -> None:
    total_samples = int(duration_sec * SR)
    mix = np.zeros((total_samples, 2), dtype=np.float64)

    # --- PHASE 1: Tension / "Fear" (0 -> cut_sec) ---
    # Deep D minor drone + dark pad
    drone_pad = make_chord_pad([73.42, 110.0, 146.83, 174.61], max(0.5, cut_sec - 0.02), 240.0, 720.0)
    add_stereo(mix, drone_pad, 0.0, gain=0.42)

    # Dramatic heartbeat taiko pulses accelerating slightly toward the cut
    pulse_t = 0.08
    pulse_step = 0.68
    idx = 0
    while pulse_t < cut_sec - 0.85:
        add_stereo(mix, make_taiko(0.6, pitch=76.0), pulse_t, gain=0.52, pan=-0.12 if idx % 2 == 0 else 0.12)
        if pulse_t + pulse_step * 0.5 < cut_sec - 0.9:
            add_stereo(mix, make_taiko(0.35, pitch=96.0), pulse_t + pulse_step * 0.5, gain=0.22, pan=0.22)
        pulse_t += pulse_step
        pulse_step = max(0.38, pulse_step * 0.93)
        idx += 1

    # Snare roll build right before cut_sec
    roll_start = max(0.2, cut_sec - 1.25)
    roll_t = roll_start
    roll_gap = 0.22
    r_idx = 0
    while roll_t < cut_sec - 0.06:
        p = (roll_t - roll_start) / max(cut_sec - roll_start, 0.1)
        add_stereo(mix, make_snare(0.2, seed=10 + r_idx), roll_t, gain=0.14 + 0.34 * p, pan=(-0.25 if r_idx % 2 == 0 else 0.25))
        roll_t += roll_gap
        roll_gap = max(0.085, roll_gap * 0.82)
        r_idx += 1

    # Whoosh riser into the hero cut
    riser_dur = min(1.8, max(0.7, cut_sec - 0.3))
    add_stereo(mix, make_riser(riser_dur), cut_sec - riser_dur, gain=0.50)

    # Crisp stat pop-in pings (aligned to RRB PO / RRB Clerk / IBPS Clerk)
    ping_freqs = [659.25, 783.99, 987.77]  # E5, G5, B5 rising urgency
    for i, st in enumerate(stat_times):
        if 0.0 <= st < duration_sec:
            add_stereo(mix, make_stat_ping(ping_freqs[i % len(ping_freqs)], 0.32), st, gain=0.38, pan=0.15 if i % 2 else -0.15)
            add_stereo(mix, make_taiko(0.28, pitch=118.0), st, gain=0.26)

    # --- PHASE 2: Hero Backup Arrival Drop (cut_sec -> payoff_sec) ---
    # Huge cinematic boom + bright noise crash
    add_stereo(mix, make_boom(1.5, 145.0, 36.0), cut_sec, gain=0.92)
    rng = np.random.default_rng(777)
    crash_n = int(1.8 * SR)
    crash_t = np.arange(crash_n, dtype=np.float64) / SR
    crash = highpass(rng.standard_normal(crash_n), 2400.0) * np.exp(-crash_t * 2.6)
    add_stereo(mix, crash, cut_sec, gain=0.22)

    # Heroic anthem progression: Bb -> C -> Dm -> F/C leading into triumphant D major payoff!
    hero_span = max(1.0, payoff_sec - cut_sec)
    chords = [
        ([116.54, 174.61, 233.08, 293.66, 349.23], 0.0, hero_span * 0.34),  # Bb maj7 power
        ([130.81, 196.00, 261.63, 329.63, 392.00], hero_span * 0.34, hero_span * 0.67),  # C maj
        ([146.83, 220.00, 293.66, 349.23, 440.00], hero_span * 0.67, hero_span),  # Dm power
    ]
    for freqs, a_off, b_off in chords:
        cdur = max(0.3, b_off - a_off)
        pad = make_chord_pad(freqs, cdur + 0.08, 900.0, 2600.0)
        add_stereo(mix, pad, cut_sec + a_off, gain=0.46)
        # Bass octave punch on chord change
        add_stereo(mix, make_boom(0.65, freqs[0] * 1.6, freqs[0] * 0.5), cut_sec + a_off, gain=0.35)

    # Driving half-time trailer drums between cut and payoff
    beat_gap = 0.48
    bt = cut_sec
    b_i = 0
    while bt < payoff_sec - 0.15:
        if b_i % 2 == 0:
            add_stereo(mix, make_taiko(0.45, pitch=70.0), bt, gain=0.58)
        else:
            add_stereo(mix, make_snare(0.28, seed=40 + b_i), bt, gain=0.48)
        bt += beat_gap
        b_i += 1

    # --- PHASE 3: Payoff Victory Lift (payoff_sec -> duration_sec) ---
    tail_dur = max(1.0, duration_sec - payoff_sec)
    add_stereo(mix, make_boom(1.6, 130.0, 36.7), payoff_sec, gain=0.80)
    # Triumphant D major chord (Picardy third resolution!)
    victory_pad = make_chord_pad([73.42, 146.83, 220.00, 293.66, 369.99, 440.00], tail_dur, 1200.0, 3400.0)
    add_stereo(mix, victory_pad, payoff_sec, gain=0.50)
    # Ascending victory chime sparkle
    for j, nf in enumerate([587.33, 739.99, 880.00, 1174.66]):
        add_stereo(mix, make_stat_ping(nf, 0.9), payoff_sec + j * 0.065, gain=0.22, pan=-0.35 + 0.23 * j)

    # Gentle master fade-in (0.06s) and fade-out (0.95s)
    fi = int(0.06 * SR)
    fo = min(int(0.95 * SR), total_samples // 3)
    mix[:fi] *= np.linspace(0.0, 1.0, fi)[:, None]
    mix[-fo:] *= np.linspace(1.0, 0.0, fo)[:, None]

    # Soft limiter / peak safety
    peak = float(np.max(np.abs(mix)))
    if peak > 0:
        mix = np.tanh((mix / peak) * 1.45) * 0.88

    out_wav.parent.mkdir(parents=True, exist_ok=True)
    sf.write(str(out_wav), mix.astype(np.float32), SR, subtype="PCM_16")
    print(json.dumps({"out": str(out_wav), "duration_sec": duration_sec, "cut_sec": cut_sec, "payoff_sec": payoff_sec, "sr": SR}))


def main() -> int:
    p = argparse.ArgumentParser()
    p.add_argument("--out", type=Path, required=True)
    p.add_argument("--duration", type=float, default=13.0)
    p.add_argument("--cut", type=float, default=5.8)
    p.add_argument("--payoff", type=float, default=10.2)
    p.add_argument("--stats", type=str, default="2.6,3.6,4.6", help="Comma-separated stat ping times in sec")
    args = p.parse_args()
    stat_times = [float(x) for x in args.stats.split(",") if x.strip()]
    generate_bgm(args.out, args.duration, args.cut, args.payoff, stat_times)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
