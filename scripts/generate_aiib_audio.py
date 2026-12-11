import json
import math
import os
import subprocess
import wave
import numpy as np
import imageio_ffmpeg

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(ROOT, "public", "assets", "audio", "aiib")
OUTPUT_DIR = os.path.join(ROOT, "output", "aiib-climate-2026")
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
TOTAL_SECONDS = 45.0
TOTAL_FRAMES = int(TOTAL_SECONDS * FPS)  # 1350 frames
F5_SPEED = 0.98

SCENES = [
    {
        "id": "scene1",
        "wav_file": "seg_01_intro.wav",
        "startSec": 0.0,
        "endSec": 6.0,
        "lead_in": 0.25,
        "tail_pad": 0.25,
        "text": "India's climate finance milestone! AIIB commits USD 1.25 billion across seven Indian institutions.",
        "tts_text": "India's climate finance milestone! A-I-I-B commits 1.25 billion US dollars across seven Indian institutions.",
        "cues": [
            ("India's climate finance milestone!", ["climate finance milestone"]),
            ("AIIB commits USD 1.25 billion across seven Indian institutions.", ["AIIB", "USD 1.25 billion", "seven Indian institutions"]),
        ],
    },
    {
        "id": "scene2",
        "wav_file": "seg_02_overview.wav",
        "startSec": 6.0,
        "endSec": 13.0,
        "lead_in": 0.25,
        "tail_pad": 0.25,
        "text": "Signed on 7 December 2026, the India Climate Mitigation On-Lending Program totals USD 1.25 billion, or about Rs. 11,591 crore.",
        "tts_text": "Signed on 7 December 2026, the India Climate Mitigation On-Lending Program totals 1.25 billion dollars, or about 11,591 crore rupees.",
        "cues": [
            ("Signed on 7 December 2026, the India Climate Mitigation On-Lending Program", ["7 December 2026", "India Climate Mitigation On-Lending Program"]),
            ("totals USD 1.25 billion, or about Rs. 11,591 crore.", ["USD 1.25 billion", "Rs. 11,591 crore"]),
        ],
    },
    {
        "id": "scene3",
        "wav_file": "seg_03_allocations.wav",
        "startSec": 13.0,
        "endSec": 24.0,
        "lead_in": 0.25,
        "tail_pad": 0.25,
        "text": "Funding powers seven pillars: IIFCL, NABARD, and Union Bank of India receive USD 200 million each; NaBFID leads with USD 300 million; RBL Bank gets USD 150 million; while AU Small Finance and IDFC FIRST Bank receive USD 100 million each.",
        "tts_text": "Funding powers seven pillars: I-I-F-C-L, NABARD, and Union Bank of India receive 200 million dollars each; NaBFID leads with 300 million; R-B-L Bank gets 150 million; while A-U Small Finance and I-D-F-C First Bank receive 100 million each.",
        "cues": [
            ("Funding powers seven pillars: IIFCL, NABARD, and Union Bank of India receive USD 200 million each;", ["IIFCL", "NABARD", "Union Bank of India", "USD 200 million"]),
            ("NaBFID leads with USD 300 million; RBL Bank gets USD 150 million;", ["NaBFID", "USD 300 million", "RBL Bank", "USD 150 million"]),
            ("while AU Small Finance and IDFC FIRST Bank receive USD 100 million each.", ["AU Small Finance", "IDFC FIRST Bank", "USD 100 million"]),
        ],
    },
    {
        "id": "scene4",
        "wav_file": "seg_04_focus_areas.wav",
        "startSec": 24.0,
        "endSec": 34.0,
        "lead_in": 0.25,
        "tail_pad": 0.25,
        "text": "The program targets three core sectors: Renewable Energy from solar and wind, Battery Energy Storage Systems, and Sustainable Transportation, cutting greenhouse gas emissions.",
        "tts_text": "The program targets three core sectors: Renewable Energy from solar and wind, Battery Energy Storage Systems, and Sustainable Transportation, cutting greenhouse gas emissions.",
        "cues": [
            ("The program targets three core sectors: Renewable Energy from solar and wind,", ["Renewable Energy", "solar and wind"]),
            ("Battery Energy Storage Systems, and Sustainable Transportation,", ["Battery Energy Storage Systems", "Sustainable Transportation"]),
            ("cutting greenhouse gas emissions.", ["greenhouse gas emissions"]),
        ],
    },
    {
        "id": "scene5",
        "wav_file": "seg_05_about_outro.wav",
        "startSec": 34.0,
        "endSec": 45.0,
        "lead_in": 0.25,
        "tail_pad": 0.85,
        "text": "Incorporated in 2016 and headquartered in Beijing under President Zou Jiayi, AIIB backs USD 1.25 billion for a greener, low-carbon India.",
        "tts_text": "Incorporated in 2016 and headquartered in Beijing under President Zou Jiayi, A-I-I-B backs 1.25 billion dollars for a greener, low-carbon India.",
        "cues": [
            ("Incorporated in 2016 and headquartered in Beijing under President Zou Jiayi,", ["2016", "Beijing", "Zou Jiayi"]),
            ("AIIB backs USD 1.25 billion for a greener, low-carbon India.", ["AIIB", "USD 1.25 billion", "greener, low-carbon India"]),
        ],
    },
]


def save_wav(path: str, samples: np.ndarray):
    pcm = np.int16(np.clip(samples, -1.0, 1.0) * 32767)
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def get_audio_duration(path: str) -> float:
    with wave.open(path, "rb") as w:
        return w.getnframes() / float(w.getframerate())


def convert_to_wav(src_audio: str, dst_wav: str, tempo: float = 1.0):
    filters = [
        "silenceremove=start_periods=1:start_threshold=-42dB",
        "areverse",
        "silenceremove=start_periods=1:start_threshold=-42dB",
        "areverse",
        "highpass=f=85",
        "acompressor=threshold=-18dB:ratio=3:attack=5:release=80",
    ]
    if abs(tempo - 1.0) > 0.01:
        filters.append(f"atempo={tempo:.4f}")
    af = ",".join(filters)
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


def normalize_wav_rms(wav_path: str, target_rms: float = 0.072):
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


def synth_scene(scene: dict):
    wav_path = os.path.join(AUDIO_DIR, scene["wav_file"])
    raw_wav = os.path.join(AUDIO_DIR, f"{scene['id']}_f5raw.wav")

    model = get_f5_model()
    model.infer(
        ref_file=REF_VOICE,
        ref_text=REF_TEXT,
        gen_text=scene["tts_text"],
        nfe_step=24,
        speed=F5_SPEED,
        seed=42,
        file_wave=raw_wav,
    )
    convert_to_wav(raw_wav, wav_path, tempo=1.0)
    dur = get_audio_duration(wav_path)
    max_speech = (scene["endSec"] - scene["startSec"]) - scene["lead_in"] - scene["tail_pad"]
    if dur > max_speech:
        tempo = min(1.35, max(1.02, (dur / max_speech) * 1.02))
        print(f"  [{scene['id']}] Trimming duration {dur:.2f}s -> <= {max_speech:.2f}s (atempo={tempo:.3f})")
        convert_to_wav(raw_wav, wav_path, tempo=tempo)
        dur = get_audio_duration(wav_path)

    if os.path.exists(raw_wav):
        os.remove(raw_wav)

    normalize_wav_rms(wav_path, target_rms=0.072)
    return wav_path, dur


def generate_bg_music(total_sec: float, out_wav: str, transition_marks: list[float]):
    """Inspiring cinematic orchestral + soft electronic ambient score in E minor / G major."""
    n = int(round(total_sec * SR))
    t = np.linspace(0, total_sec, n, endpoint=False)

    # Em -> C -> G -> D -> Em -> C -> Am7 -> Dsus4 -> G/Em resolution
    chords = [
        (82.41, 164.81, 246.94, 329.63, 392.00),  # Em
        (65.41, 130.81, 196.00, 261.63, 329.63),  # C
        (98.00, 196.00, 246.94, 293.66, 392.00),  # G
        (73.42, 146.83, 220.00, 293.66, 369.99),  # D
        (82.41, 164.81, 246.94, 329.63, 493.88),  # Em9
        (65.41, 130.81, 196.00, 261.63, 392.00),  # Cmaj7
        (110.00, 164.81, 220.00, 261.63, 392.00), # Am7
        (98.00, 146.83, 196.00, 293.66, 392.00),  # G5/G
    ]
    chord_len = total_sec / len(chords)
    chord_idx = np.minimum((t // chord_len).astype(int), len(chords) - 1)
    local_t = t % chord_len
    env_chord = np.sin(np.pi * np.clip(local_t / chord_len, 0, 1)) ** 0.32

    freqs = [np.array([chords[k][i] for k in chord_idx]) for i in range(5)]
    phases = [2 * np.pi * np.cumsum(f) / SR for f in freqs]

    strings = (
        0.35 * np.sin(phases[0])
        + 0.28 * np.sin(phases[1])
        + 0.12 * np.sin(phases[1] * 2.0)
        + 0.24 * np.sin(phases[2])
        + 0.18 * np.sin(phases[3])
        + 0.14 * np.sin(phases[4])
    ) * env_chord

    # Subtle electronic ambient pulse that builds intensity over 45s
    intensity = np.clip(0.45 + 0.55 * (t / total_sec), 0.45, 1.0)
    beat_t = t % 0.5
    pulse = np.exp(-beat_t * 14.0) * np.sin(2 * np.pi * 65.41 * t) * 0.18 * intensity

    # Soft orchestral swell at scene transitions
    swell = np.zeros_like(t)
    for mark in transition_marks:
        dist = np.abs(t - mark)
        swell += np.exp(-(dist ** 2) / 0.45) * 0.25

    mix = (strings * (0.62 + 0.18 * intensity) + pulse) * (1.0 + swell)
    fade_in = np.minimum(1.0, t / 1.0)
    fade_out = np.minimum(1.0, np.maximum(0.0, (total_sec - t) / 3.2)) ** 1.4
    mix = mix * fade_in * fade_out

    peak = np.max(np.abs(mix)) or 1.0
    mix = (mix / peak) * 0.16
    save_wav(out_wav, mix)


def generate_sfx():
    # 1. Pure-tone digital HUD chime
    dur_h = 0.32
    th = np.linspace(0, dur_h, int(SR * dur_h), endpoint=False)
    ping1 = np.sin(2 * np.pi * 1318.5 * th) * np.exp(-th * 24.0)
    ping2_t = np.maximum(0.0, th - 0.07)
    ping2 = np.where(th >= 0.07, np.sin(2 * np.pi * 1760.0 * ping2_t) * np.exp(-ping2_t * 20.0), 0.0)
    hud = 0.55 * ping1 + 0.65 * ping2
    hud = hud / (np.max(np.abs(hud)) or 1.0) * 0.48
    save_wav(os.path.join(AUDIO_DIR, "sfx_hud.wav"), hud)

    # 2. Deep cinematic impact for major financial figure reveals
    dur_i = 1.1
    ti = np.linspace(0, dur_i, int(SR * dur_i), endpoint=False)
    sub = np.sin(2 * np.pi * (82.0 * np.exp(-ti * 1.4) + 38.0) * ti) * np.exp(-ti * 3.5)
    shimmer = np.sin(2 * np.pi * 523.25 * ti) * np.exp(-ti * 6.0) * 0.25
    impact = sub + shimmer
    impact = impact / (np.max(np.abs(impact)) or 1.0) * 0.55
    save_wav(os.path.join(AUDIO_DIR, "sfx_impact.wav"), impact)

    # 3. Smooth filtered energy activation / transition whoosh
    dur_w = 0.55
    tw = np.linspace(0, dur_w, int(SR * dur_w), endpoint=False)
    env_w = np.sin(np.pi * (tw / dur_w)) ** 1.6
    tone_sweep = np.sin(2 * np.pi * np.cumsum(np.linspace(220.0, 660.0, len(tw))) / SR)
    whoosh = tone_sweep * env_w * 0.35
    save_wav(os.path.join(AUDIO_DIR, "sfx_whoosh.wav"), whoosh)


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
    assert os.path.exists(REF_VOICE), f"Missing Shashmitha reference voice: {REF_VOICE}"

    for fn in os.listdir(AUDIO_DIR):
        if fn.startswith("seg_") and fn.endswith(".wav"):
            os.remove(os.path.join(AUDIO_DIR, fn))

    synthesized = []
    scenes_dict = {}
    subtitle_cues = []

    for idx, scene in enumerate(SCENES):
        wav_path, speech_dur = synth_scene(scene)
        start_sec = scene["startSec"]
        end_sec = scene["endSec"]
        s_frame = int(round(start_sec * FPS))
        e_frame = int(round(end_sec * FPS))
        speech_start_sec = start_sec + scene["lead_in"]

        synthesized.append((idx, scene, wav_path, speech_dur, speech_start_sec))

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

        scenes_dict[scene["id"]] = {
            "id": scene["id"],
            "startSec": start_sec,
            "endSec": end_sec,
            "startFrame": s_frame,
            "endFrame": e_frame,
            "speechDur": round(speech_dur, 3),
        }

    total_samples = int(round(TOTAL_SECONDS * SR))
    full_voice = np.zeros(total_samples, dtype=np.int16)

    for idx, scene, wav_path, speech_dur, speech_start_sec in synthesized:
        with wave.open(wav_path, "rb") as w:
            pcm = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16)
        start_sample = int(round(speech_start_sec * SR))
        end_sample = min(total_samples, start_sample + len(pcm))
        seg_len = end_sample - start_sample
        if seg_len > 0:
            seg_pcm = pcm[:seg_len].astype(np.float64)
            if idx == len(SCENES) - 1 and seg_len > int(0.6 * SR):
                fade_n = int(0.6 * SR)
                seg_pcm[-fade_n:] *= np.linspace(1.0, 0.0, fade_n) ** 1.3
            full_voice[start_sample:end_sample] = np.int16(np.clip(seg_pcm, -32768, 32767))

    voice_wav = os.path.join(AUDIO_DIR, "voiceover.wav")
    with wave.open(voice_wav, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(full_voice.tobytes())

    transition_marks = [6.0, 13.0, 24.0, 34.0]
    generate_bg_music(TOTAL_SECONDS, os.path.join(AUDIO_DIR, "bg_music.wav"), transition_marks)
    generate_sfx()

    srt_path = os.path.join(OUTPUT_DIR, "subtitles.srt")
    with open(srt_path, "w", encoding="utf-8") as f:
        for i, cue in enumerate(subtitle_cues, 1):
            f.write(f"{i}\n")
            f.write(f"{format_srt_time(cue['startSec'])} --> {format_srt_time(cue['endSec'])}\n")
            f.write(f"{cue['text']}\n\n")

    payload = {
        "fps": FPS,
        "totalFrames": TOTAL_FRAMES,
        "totalSeconds": TOTAL_SECONDS,
        "scenes": scenes_dict,
        "subtitles": subtitle_cues,
    }
    ts_path = os.path.join(DATA_DIR, "aiibTimeline.ts")
    with open(ts_path, "w", encoding="utf-8") as f:
        f.write("// Auto-generated by scripts/generate_aiib_audio.py\n")
        f.write("export interface SubtitleCue {\n")
        f.write("  startSec: number;\n  endSec: number;\n  startFrame: number;\n  endFrame: number;\n  text: string;\n  highlights: string[];\n}\n\n")
        f.write("export interface SceneTiming {\n")
        f.write("  id: string;\n  startSec: number;\n  endSec: number;\n  startFrame: number;\n  endFrame: number;\n  speechDur: number;\n}\n\n")
        f.write(f"export const AIIB_TIMELINE = {json.dumps(payload, indent=2)} as const;\n")

    print(f"Generated Shashmitha AIIB audio: {TOTAL_SECONDS:.2f}s ({TOTAL_FRAMES} frames @ {FPS}fps)")
    for k, s in scenes_dict.items():
        slot = s["endSec"] - s["startSec"]
        print(f"  {k:8s}: {s['startFrame']:4d} -> {s['endFrame']:4d} ({s['startSec']:.2f}s - {s['endSec']:.2f}s), speech={s['speechDur']:.2f}s / {slot:.2f}s")


if __name__ == "__main__":
    main()
