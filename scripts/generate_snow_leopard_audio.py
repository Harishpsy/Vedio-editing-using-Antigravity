import json
import os
import subprocess
import wave
import numpy as np
import imageio_ffmpeg

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(ROOT, "public", "assets", "audio", "snow_leopard")
OUTPUT_DIR = os.path.join(ROOT, "output", "snow-leopard-2026")
DATA_DIR = os.path.join(ROOT, "src", "data")
os.makedirs(AUDIO_DIR, exist_ok=True)
os.makedirs(OUTPUT_DIR, exist_ok=True)
os.makedirs(DATA_DIR, exist_ok=True)

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
os.environ["PATH"] = os.path.dirname(FFMPEG) + os.pathsep + os.environ.get("PATH", "")
os.environ.setdefault("HF_HOME", r"E:\.hf_cache")

REF_VOICE = os.path.join(ROOT, "voices", "shashmitha", "shashmitha_ref_10s.wav")
REF_TEXT = (
    "Hello aspirants, we are having a banking awareness course which is a one-stop "
    "solution for the banking awareness as it covers both current and static banking."
)
_F5_MODEL = None

FPS = 30
SR = 44100

SCENES = [
    {
        "id": "scene1",
        "lead_in": 0.45,
        "tail_pad": 0.45,
        "min_dur": 5.0,
        "tts_text": "According to the 2026 I U C N assessment, the global snow leopard population stands at just 6,118.",
        "cues": [
            ("According to the 2026 IUCN assessment,", ["2026 IUCN assessment"]),
            ("the global snow leopard population stands at just 6,118.", ["6,118"]),
        ],
    },
    {
        "id": "scene2",
        "lead_in": 0.35,
        "tail_pad": 0.45,
        "min_dur": 7.0,
        "tts_text": (
            "The International Union for Conservation of Nature classifies the species as Vulnerable, "
            "warning of at least a 10 percent decline in the next 24 years across nearly 2.36 million square kilometres."
        ),
        "cues": [
            ("The International Union for Conservation of Nature classifies it as Vulnerable,", ["Vulnerable"]),
            ("warning of at least a 10% decline in the next 24 years", ["10% decline", "24 years"]),
            ("across nearly 2.36 million sq. km of habitat.", ["2.36 million sq. km"]),
        ],
    },
    {
        "id": "scene3",
        "lead_in": 0.35,
        "tail_pad": 0.45,
        "min_dur": 7.0,
        "tts_text": (
            "Key findings reveal 1,980 square kilometres of extinct areas and 12,890 square kilometres of possibly extinct range. "
            "Populations remain stable in Uzbekistan, Mongolia, and India, while Bhutan saw a 39 percent increase."
        ),
        "cues": [
            ("Key findings reveal 1,980 sq. km of extinct areas", ["1,980 sq. km"]),
            ("and 12,890 sq. km of possibly extinct range.", ["12,890 sq. km"]),
            ("Stable in Uzbekistan, Mongolia, and India; Bhutan saw a 39% increase.", ["Uzbekistan", "Mongolia", "India", "Bhutan", "39% increase"]),
        ],
    },
    {
        "id": "scene4",
        "lead_in": 0.35,
        "tail_pad": 0.45,
        "min_dur": 7.0,
        "tts_text": (
            "Climate change threatens 9 to 30 percent habitat loss by 2050. "
            "Nepal faces a 15 percent decline by 2030 and 22 percent by 2050, while China's Qinghai region faces a 24 percent decline by 2050."
        ),
        "cues": [
            ("Climate change threatens 9 to 30% habitat loss by 2050.", ["9–30%", "2050"]),
            ("Nepal faces a 15% decline by 2030 and 22% by 2050,", ["Nepal", "15%", "22%"]),
            ("while China's Qinghai region faces a 24% decline by 2050.", ["Qinghai", "24%"]),
        ],
    },
    {
        "id": "scene5",
        "lead_in": 0.35,
        "tail_pad": 0.45,
        "min_dur": 6.0,
        "tts_text": (
            "Major threats include habitat loss and inbreeding, illegal hunting and trade, "
            "mining and infrastructure development, and free-ranging dogs."
        ),
        "cues": [
            ("Major threats include habitat loss and inbreeding,", ["habitat loss", "inbreeding"]),
            ("illegal hunting and trade, mining and infrastructure,", ["illegal hunting", "mining"]),
            ("and free-ranging dogs.", ["free-ranging dogs"]),
        ],
    },
    {
        "id": "scene6",
        "lead_in": 0.35,
        "tail_pad": 0.45,
        "min_dur": 8.0,
        "tts_text": (
            "Across 12 range countries, India holds 718 snow leopards, with 477 in Ladakh, 124 in Uttarakhand, and 51 in Himachal Pradesh, "
            "protected under CITES and C M S."
        ),
        "cues": [
            ("Across 12 range countries, India holds 718 snow leopards,", ["12 range countries", "718"]),
            ("with 477 in Ladakh, 124 in Uttarakhand, and 51 in Himachal Pradesh,", ["Ladakh 477", "Uttarakhand 124", "Himachal Pradesh 51"]),
            ("protected under CITES and CMS.", ["CITES", "CMS"]),
        ],
    },
    {
        "id": "scene7",
        "lead_in": 0.35,
        "tail_pad": 0.85,
        "min_dur": 5.0,
        "tts_text": "Protect the snow leopard. Preserve the Himalayas. Follow CareersCloud for more current affairs.",
        "cues": [
            ("Protect the snow leopard. Preserve the Himalayas.", ["Protect the snow leopard", "Preserve the Himalayas"]),
            ("Follow CareersCloud for more current affairs.", ["CareersCloud", "current affairs"]),
        ],
    },
]


def get_audio_duration(path: str) -> float:
    with wave.open(path, "rb") as w:
        return w.getnframes() / float(w.getframerate())


def convert_to_wav(src_audio: str, dst_wav: str):
    af = (
        "silenceremove=start_periods=1:start_threshold=-42dB,"
        "areverse,silenceremove=start_periods=1:start_threshold=-42dB,areverse,"
        "highpass=f=85,acompressor=threshold=-18dB:ratio=3:attack=5:release=80"
    )
    subprocess.run(
        [
            FFMPEG, "-y", "-i", src_audio,
            "-af", af,
            "-ar", str(SR), "-ac", "1", "-c:a", "pcm_s16le", dst_wav,
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )


def normalize_wav_rms(wav_path: str, target_rms: float = 0.065):
    with wave.open(wav_path, "rb") as w:
        sr = w.getframerate()
        pcm = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768.0
    rms = float(np.sqrt(np.mean(pcm ** 2))) or 1.0
    scaled = pcm * (target_rms / rms)
    peak = float(np.max(np.abs(scaled)))
    if peak > 0.92:
        scaled = scaled * (0.92 / peak)
    out_pcm = np.int16(np.clip(scaled, -1.0, 1.0) * 32767)
    with wave.open(wav_path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(out_pcm.tobytes())


def get_f5_model():
    global _F5_MODEL
    if _F5_MODEL is None:
        import torch
        import torchaudio
        import soundfile as sf

        def _sf_load(uri, *args, **kwargs):
            data, sr = sf.read(str(uri), dtype="float32", always_2d=True)
            return torch.from_numpy(data.T.copy()), sr

        torchaudio.load = _sf_load
        from f5_tts.api import F5TTS
        _F5_MODEL = F5TTS(model="F5TTS_v1_Base", device="cpu")
    return _F5_MODEL


def synth_scene(scene: dict, idx: int):
    wav_path = os.path.join(AUDIO_DIR, f"seg_{idx}_{scene['id']}.wav")
    if os.path.exists(wav_path):
        normalize_wav_rms(wav_path, target_rms=0.065)
        return wav_path, get_audio_duration(wav_path)

    raw_wav = os.path.join(AUDIO_DIR, f"seg_{idx}_{scene['id']}_f5raw.wav")
    model = get_f5_model()
    model.infer(
        ref_file=REF_VOICE,
        ref_text=REF_TEXT,
        gen_text=scene["tts_text"],
        nfe_step=24,
        speed=1.0,
        seed=42 + idx,
        file_wave=raw_wav,
    )
    convert_to_wav(raw_wav, wav_path)
    if os.path.exists(raw_wav):
        os.remove(raw_wav)
    normalize_wav_rms(wav_path, target_rms=0.065)
    return wav_path, get_audio_duration(wav_path)


def save_wav(path: str, samples: np.ndarray):
    pcm = np.int16(np.clip(samples, -1.0, 1.0) * 32767)
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def generate_bg_music(total_sec: float, out_wav: str):
    n = int(round(total_sec * SR))
    t = np.linspace(0, total_sec, n, endpoint=False)

    # Cinematic wildlife documentary progression (D minor / F major / C major / Bb major)
    chords = [
        (146.83, 220.00, 261.63, 349.23),
        (174.61, 220.00, 261.63, 349.23),
        (130.81, 196.00, 261.63, 329.63),
        (116.54, 174.61, 233.08, 293.66),
        (146.83, 220.00, 293.66, 349.23),
        (98.00, 146.83, 196.00, 233.08),
        (130.81, 196.00, 261.63, 392.00),
        (146.83, 220.00, 261.63, 349.23),
    ]
    chord_len = max(4.5, total_sec / len(chords))
    chord_idx = np.minimum((t // chord_len).astype(int), len(chords) - 1)
    local_t = t % chord_len
    env_chord = np.sin(np.pi * np.clip(local_t / chord_len, 0, 1)) ** 0.42

    f1 = np.array([chords[k][0] for k in chord_idx])
    f2 = np.array([chords[k][1] for k in chord_idx])
    f3 = np.array([chords[k][2] for k in chord_idx])
    f4 = np.array([chords[k][3] for k in chord_idx])

    p1 = 2 * np.pi * np.cumsum(f1) / SR
    p2 = 2 * np.pi * np.cumsum(f2) / SR
    p3 = 2 * np.pi * np.cumsum(f3) / SR
    p4 = 2 * np.pi * np.cumsum(f4) / SR

    pad = (
        0.34 * np.sin(p1)
        + 0.20 * np.sin(p1 * 0.5)
        + 0.25 * np.sin(p2)
        + 0.18 * np.sin(p3)
        + 0.12 * np.sin(p4)
    ) * env_chord

    # Gentle piano/harp arpeggio
    arp_step = (t * 2.0).astype(int) % 4
    arp_local = (t * 2.0) % 1.0
    arp_freq = np.choose(arp_step, [f1 * 2, f2 * 2, f3 * 2, f4 * 2])
    arp_phase = 2 * np.pi * np.cumsum(arp_freq) / SR
    arp_env = np.exp(-arp_local * 5.2) * 0.20
    arp = (np.sin(arp_phase) + 0.25 * np.sin(arp_phase * 2.0)) * arp_env

    # Subtle Himalayan low pulse
    beat_t = t % 1.0
    pulse = np.exp(-beat_t * 10.0) * np.sin(2 * np.pi * 58.0 * t) * 0.16

    mix = pad * 0.62 + arp + pulse
    fade_in = np.minimum(1.0, t / 1.2)
    fade_out = np.minimum(1.0, np.maximum(0.0, (total_sec - t) / 3.5)) ** 1.5
    mix = mix * fade_in * fade_out

    peak = np.max(np.abs(mix)) or 1.0
    mix = (mix / peak) * 0.12
    save_wav(out_wav, mix)


def generate_sfx():
    # 1. Cinematic low impact
    n = int(0.9 * SR)
    t = np.linspace(0, 0.9, n, endpoint=False)
    freq = 95.0 * np.exp(-t * 4.5) + 36.0
    phase = 2 * np.pi * np.cumsum(freq) / SR
    impact = np.sin(phase) * np.exp(-t * 4.2) * 0.65
    save_wav(os.path.join(AUDIO_DIR, "sfx_impact.wav"), impact)

    # 2. Smooth whoosh
    n = int(0.55 * SR)
    t = np.linspace(0, 0.55, n, endpoint=False)
    rng = np.random.default_rng(7)
    noise = rng.normal(0, 1, n)
    # Simple moving average lowpass
    kernel = np.ones(45) / 45.0
    filtered = np.convolve(noise, kernel, mode="same")
    env = np.sin(np.pi * (t / 0.55)) ** 1.4
    save_wav(os.path.join(AUDIO_DIR, "sfx_whoosh.wav"), filtered * env * 0.35)

    # 3. Subtle stat pop / tick
    n = int(0.22 * SR)
    t = np.linspace(0, 0.22, n, endpoint=False)
    pop = (np.sin(2 * np.pi * 880.0 * t) + 0.4 * np.sin(2 * np.pi * 1320.0 * t)) * np.exp(-t * 28.0) * 0.35
    save_wav(os.path.join(AUDIO_DIR, "sfx_pop.wav"), pop)

    # 4. Mountain wind ambience
    n = int(2.2 * SR)
    t = np.linspace(0, 2.2, n, endpoint=False)
    noise = rng.normal(0, 1, n)
    kernel = np.ones(110) / 110.0
    wind = np.convolve(noise, kernel, mode="same") * np.sin(np.pi * (t / 2.2)) ** 1.2 * 0.28
    save_wav(os.path.join(AUDIO_DIR, "sfx_wind.wav"), wind)


def format_srt_time(sec: float) -> str:
    ms = int(round(sec * 1000))
    h = ms // 3600000
    ms %= 3600000
    m = ms // 60000
    ms %= 60000
    s = ms // 1000
    ms %= 1000
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def main():
    generate_sfx()

    synthesized = []
    cursor_sec = 0.0
    for idx, scene in enumerate(SCENES):
        wav_path, speech_dur = synth_scene(scene, idx)
        slot_dur = max(scene["min_dur"], scene["lead_in"] + speech_dur + scene["tail_pad"])
        start_sec = round(cursor_sec, 3)
        end_sec = round(cursor_sec + slot_dur, 3)
        cursor_sec = end_sec
        synthesized.append((scene, wav_path, speech_dur, start_sec, end_sec))

    total_seconds = round(cursor_sec, 3)
    total_frames = int(round(total_seconds * FPS))
    total_samples = int(round(total_seconds * SR))
    full_voice = np.zeros(total_samples, dtype=np.int16)

    scenes_dict = {}
    subtitle_cues = []

    for idx, (scene, wav_path, speech_dur, start_sec, end_sec) in enumerate(synthesized):
        with wave.open(wav_path, "rb") as w:
            pcm = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16)

        speech_start_sec = start_sec + scene["lead_in"]
        start_sample = int(round(speech_start_sec * SR))
        end_sample = min(total_samples, start_sample + len(pcm))
        seg_len = end_sample - start_sample
        seg_pcm = pcm[:seg_len].astype(np.float64)
        if idx == len(synthesized) - 1 and seg_len > int(0.6 * SR):
            fade_n = int(0.6 * SR)
            seg_pcm[-fade_n:] *= np.linspace(1.0, 0.0, fade_n) ** 1.4
        full_voice[start_sample:end_sample] = np.int16(np.clip(seg_pcm, -32768, 32767))

        cues = scene["cues"]
        total_chars = sum(len(c[0]) for c in cues)
        cue_cursor = speech_start_sec
        for text, highlights in cues:
            frac = len(text) / total_chars
            c_dur = speech_dur * frac
            subtitle_cues.append({
                "startSec": round(cue_cursor, 3),
                "endSec": round(cue_cursor + c_dur, 3),
                "startFrame": int(round(cue_cursor * FPS)),
                "endFrame": int(round((cue_cursor + c_dur) * FPS)),
                "text": text,
                "highlights": highlights,
            })
            cue_cursor += c_dur

        s_frame = int(round(start_sec * FPS))
        e_frame = int(round(end_sec * FPS))
        scenes_dict[scene["id"]] = {
            "id": scene["id"],
            "startSec": start_sec,
            "endSec": end_sec,
            "startFrame": s_frame,
            "endFrame": e_frame,
            "speechDur": round(speech_dur, 3),
        }

    voice_wav = os.path.join(AUDIO_DIR, "voiceover.wav")
    with wave.open(voice_wav, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(full_voice.tobytes())

    generate_bg_music(total_seconds, os.path.join(AUDIO_DIR, "bg_music.wav"))

    srt_path = os.path.join(OUTPUT_DIR, "snow_leopard_subtitles.srt")
    with open(srt_path, "w", encoding="utf-8") as f:
        for i, cue in enumerate(subtitle_cues, 1):
            f.write(f"{i}\n")
            f.write(f"{format_srt_time(cue['startSec'])} --> {format_srt_time(cue['endSec'])}\n")
            f.write(f"{cue['text']}\n\n")

    payload = {
        "fps": FPS,
        "totalFrames": total_frames,
        "totalSeconds": total_seconds,
        "scenes": scenes_dict,
        "subtitles": subtitle_cues,
    }
    ts_path = os.path.join(DATA_DIR, "snowLeopardTimeline.ts")
    with open(ts_path, "w", encoding="utf-8") as f:
        f.write("// Auto-generated by scripts/generate_snow_leopard_audio.py\n")
        f.write("export interface SubtitleCue {\n")
        f.write("  startSec: number;\n  endSec: number;\n  startFrame: number;\n  endFrame: number;\n  text: string;\n  highlights: string[];\n}\n\n")
        f.write("export interface SceneTiming {\n")
        f.write("  id: string;\n  startSec: number;\n  endSec: number;\n  startFrame: number;\n  endFrame: number;\n  speechDur: number;\n}\n\n")
        f.write(f"export const SNOW_LEOPARD_TIMELINE = {json.dumps(payload, indent=2)} as const;\n")

    print(f"Generated normal-speed voiceover: {total_seconds:.2f}s ({total_frames} frames @ {FPS}fps)")
    for k, s in scenes_dict.items():
        print(f"  {k:8s}: {s['startFrame']:4d} -> {s['endFrame']:4d} ({s['startSec']:.2f}s - {s['endSec']:.2f}s), speech={s['speechDur']:.2f}s")


if __name__ == "__main__":
    main()
