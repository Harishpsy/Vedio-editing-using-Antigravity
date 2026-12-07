import asyncio
import json
import math
import os
import subprocess
import wave
import edge_tts
import numpy as np
from gtts import gTTS
import imageio_ffmpeg

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(ROOT, "public", "assets", "audio", "soil")
OUTPUT_DIR = os.path.join(ROOT, "output", "world-soil-day-2026")
DATA_DIR = os.path.join(ROOT, "src", "data")
os.makedirs(AUDIO_DIR, exist_ok=True)
os.makedirs(OUTPUT_DIR, exist_ok=True)
os.makedirs(DATA_DIR, exist_ok=True)

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
os.environ["PATH"] = os.path.dirname(FFMPEG) + os.pathsep + os.environ.get("PATH", "")

FPS = 30
SR = 44100

SCENES = [
    {
        "id": "intro",
        "min_sec": 4.8,
        "text": "Healthy soil is the foundation of life! On December 5, the world observes World Soil Day 2026.",
        "cues": [
            ("Healthy soil is the foundation of life!", ["Healthy soil", "foundation of life"]),
            ("On December 5, the world observes World Soil Day 2026.", ["December 5", "World Soil Day 2026"]),
        ],
    },
    {
        "id": "theme",
        "min_sec": 5.8,
        "text": "This year's theme highlights the importance of tackling soil compaction to boost food production.",
        "cues": [
            ("This year's theme highlights tackling soil compaction", ["soil compaction"]),
            ("to boost food production.", ["boost food production"]),
        ],
    },
    {
        "id": "overview",
        "min_sec": 6.8,
        "text": "Observed annually on December 5, World Soil Day promotes soil health and sustainable soil management. The 2026 observance marks its 13th edition.",
        "cues": [
            ("Observed annually on December 5,", ["December 5"]),
            ("World Soil Day promotes soil health and sustainable soil management.", ["soil health", "sustainable soil management"]),
            ("The 2026 observance marks its 13th edition.", ["2026", "13th edition"]),
        ],
    },
    {
        "id": "background",
        "min_sec": 7.0,
        "text": "The initiative was proposed by the International Union of Soil Sciences with the Food and Agriculture Organization. The United Nations officially recognized the day in December 2013, and it was first observed in 2014.",
        "cues": [
            ("Proposed by the International Union of Soil Sciences with FAO.", ["International Union of Soil Sciences", "FAO"]),
            ("The United Nations officially recognized the day in December 2013,", ["United Nations", "December 2013"]),
            ("and it was first observed in 2014.", ["2014"]),
        ],
    },
    {
        "id": "celebration",
        "min_sec": 7.0,
        "text": "The 2026 global celebration features an international conference in Tashkent, Uzbekistan, organized by FAO, the Global Soil Partnership and the Government of Uzbekistan.",
        "cues": [
            ("2026 global celebration: international conference in Tashkent, Uzbekistan,", ["Tashkent, Uzbekistan"]),
            ("organized by FAO, the Global Soil Partnership", ["FAO", "Global Soil Partnership"]),
            ("and the Government of Uzbekistan.", ["Government of Uzbekistan"]),
        ],
    },
    {
        "id": "awards_1",
        "parent_id": "awards",
        "min_sec": 5.2,
        "text": "The ninth King Bhumibol World Soil Day Award goes to the Indian Society of Soil Science for its Healthy Soils for Healthy Cities campaign.",
        "cues": [
            ("9th King Bhumibol World Soil Day Award:", ["King Bhumibol World Soil Day Award"]),
            ("Indian Society of Soil Science — Healthy Soils for Healthy Cities.", ["Indian Society of Soil Science", "Healthy Soils for Healthy Cities"]),
        ],
    },
    {
        "id": "awards_2",
        "parent_id": "awards",
        "min_sec": 5.6,
        "text": "The eleventh Glinka World Soil Prize recognizes Professor Lazizakhon Akramovna Gafurova of Uzbekistan for her contributions to soil research and sustainable soil management.",
        "cues": [
            ("11th Glinka World Soil Prize:", ["Glinka World Soil Prize"]),
            ("Professor Lazizakhon Akramovna Gafurova of Uzbekistan", ["Lazizakhon Akramovna Gafurova", "Uzbekistan"]),
            ("for soil research and sustainable soil management.", ["soil research", "sustainable soil management"]),
        ],
    },
    {
        "id": "fao",
        "min_sec": 5.8,
        "text": "The Food and Agriculture Organization is headquartered in Rome, Italy. It was established in 1945 and is headed by Director-General QU Dongyu.",
        "cues": [
            ("The Food and Agriculture Organization is headquartered in Rome, Italy.", ["Rome, Italy"]),
            ("Established in 1945, headed by Director-General QU Dongyu.", ["1945", "QU Dongyu"]),
        ],
    },
    {
        "id": "closing",
        "min_sec": 5.5,
        "text": "Protect our soil today for a sustainable tomorrow. Follow CareersCloud for more important current affairs updates.",
        "cues": [
            ("Protect our soil today for a sustainable tomorrow.", ["soil today", "sustainable tomorrow"]),
            ("Follow CareersCloud for more important current affairs updates.", ["CareersCloud", "current affairs"]),
        ],
    },
]


def get_audio_duration(path: str) -> float:
    with wave.open(path, "rb") as w:
        return w.getnframes() / float(w.getframerate())


def convert_to_wav(src_audio: str, dst_wav: str, tempo: float = 1.06):
    af = (
        f"silenceremove=start_periods=1:start_threshold=-42dB,"
        f"atempo={tempo},highpass=f=85,acompressor=threshold=-18dB:ratio=3:attack=5:release=80"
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


def normalize_wav_rms(wav_path: str, target_rms: float = 0.058):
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


async def _edge_tts_save(text: str, out_mp3: str, voice: str = "en-IN-PrabhatNeural", rate: str = "+26%"):
    comm = edge_tts.Communicate(text, voice=voice, rate=rate)
    await comm.save(out_mp3)


def synth_scene(scene: dict, idx: int):
    wav_path = os.path.join(AUDIO_DIR, f"seg_{idx}_{scene['id']}.wav")
    mp3_path = os.path.join(AUDIO_DIR, f"seg_{idx}_{scene['id']}.mp3")
    try:
        asyncio.run(_edge_tts_save(scene["text"], mp3_path, voice="en-IN-PrabhatNeural", rate="+15%"))
        convert_to_wav(mp3_path, wav_path, tempo=1.12)
    except Exception as e:
        print(f"edge-tts fallback to gTTS for {scene['id']}: {e}")
        tts = gTTS(text=scene["text"], lang="en", tld="co.in", slow=False)
        tts.save(mp3_path)
        convert_to_wav(mp3_path, wav_path, tempo=1.28)
    normalize_wav_rms(wav_path, target_rms=0.058)
    dur = get_audio_duration(wav_path)
    return wav_path, dur


def generate_bg_music(total_sec: float, out_wav: str):
    n = int(total_sec * SR)
    t = np.linspace(0, total_sec, n, endpoint=False)

    # Inspiring uplifting cinematic corporate progression: D - A - Bm - G (warm, hopeful, earthy)
    chords = [
        (146.83, 185.00, 220.00, 293.66),  # D major
        (110.00, 164.81, 220.00, 277.18),  # A major
        (123.47, 146.83, 185.00, 246.94),  # Bm
        (98.00, 146.83, 196.00, 246.94),   # G major
    ]
    chord_len = 4.0
    chord_idx = (t // chord_len).astype(int) % len(chords)
    local_t = t % chord_len
    env_chord = np.sin(np.pi * np.clip(local_t / chord_len, 0, 1)) ** 0.45

    f1 = np.array([chords[k][0] for k in chord_idx])
    f2 = np.array([chords[k][1] for k in chord_idx])
    f3 = np.array([chords[k][2] for k in chord_idx])
    f4 = np.array([chords[k][3] for k in chord_idx])

    p1 = 2 * np.pi * np.cumsum(f1) / SR
    p2 = 2 * np.pi * np.cumsum(f2) / SR
    p3 = 2 * np.pi * np.cumsum(f3) / SR
    p4 = 2 * np.pi * np.cumsum(f4) / SR

    pad = (0.38 * np.sin(p1) + 0.28 * np.sin(p2) + 0.22 * np.sin(p3) + 0.12 * np.sin(p4)) * env_chord

    # Gentle uplifting arpeggio (2 notes per second)
    arp_step = (t * 2.0).astype(int) % 4
    arp_local = (t * 2.0) % 1.0
    arp_freq = np.choose(arp_step, [f1 * 2, f2 * 2, f3 * 2, f4 * 2])
    arp_phase = 2 * np.pi * np.cumsum(arp_freq) / SR
    arp_env = np.exp(-arp_local * 5.5) * 0.22
    arp = np.sin(arp_phase) * arp_env

    # Soft warm kick/pulse at 110 BPM
    beat_t = t % (60.0 / 110.0)
    pulse = np.exp(-beat_t * 16.0) * np.sin(2 * np.pi * 68.0 * t) * 0.22

    # Subtle agricultural breeze ambience (heavily smoothed pink-ish noise)
    rng = np.random.default_rng(7)
    raw_noise = rng.normal(0, 1, n)
    kernel = np.ones(180) / 180.0
    breeze = np.convolve(raw_noise, kernel, mode="same")
    breeze_mod = 0.5 + 0.5 * np.sin(2 * np.pi * 0.12 * t)
    ambience = breeze * breeze_mod * 0.12

    mix = pad * 0.52 + arp + pulse + ambience

    fade_in = np.minimum(1.0, t / 1.4)
    fade_out = np.minimum(1.0, np.maximum(0.0, (total_sec - t) / 2.6))
    mix = mix * fade_in * fade_out

    peak = np.max(np.abs(mix)) or 1.0
    mix = (mix / peak) * 0.13

    pcm = np.int16(np.clip(mix, -1.0, 1.0) * 32767)
    with wave.open(out_wav, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def write_wav(path: str, samples: np.ndarray):
    pcm = np.int16(np.clip(samples, -1.0, 1.0) * 32767)
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def generate_sfx():
    # 1. Gentle whoosh transition
    dur = 0.42
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    rng = np.random.default_rng(42)
    noise = np.convolve(rng.normal(0, 1, len(t)), np.ones(45) / 45.0, mode="same")
    env = np.sin(np.pi * (t / dur)) ** 1.6
    chime = 0.30 * np.sin(2 * np.pi * 880.0 * t) * np.exp(-t * 9.0)
    write_wav(os.path.join(AUDIO_DIR, "sfx_whoosh.wav"), (noise * 0.6 * env + chime) * 0.18)

    # 2. Soft soil movement / earthy rumble
    dur_s = 0.65
    t_s = np.linspace(0, dur_s, int(SR * dur_s), endpoint=False)
    noise_s = np.convolve(rng.normal(0, 1, len(t_s)), np.ones(110) / 110.0, mode="same")
    rumble = 0.45 * np.sin(2 * np.pi * 75.0 * t_s) * np.exp(-t_s * 4.0)
    env_s = np.sin(np.pi * (t_s / dur_s)) ** 1.2
    write_wav(os.path.join(AUDIO_DIR, "sfx_soil.wav"), (noise_s * 0.8 * env_s + rumble) * 0.22)

    # 3. Subtle notification pop for fact reveals
    dur_p = 0.25
    t_p = np.linspace(0, dur_p, int(SR * dur_p), endpoint=False)
    pop = (0.6 * np.sin(2 * np.pi * 1046.5 * t_p) + 0.4 * np.sin(2 * np.pi * 1318.5 * t_p)) * np.exp(-t_p * 18.0)
    write_wav(os.path.join(AUDIO_DIR, "sfx_pop.wav"), pop * 0.14)

    # 4. Premium award impact
    dur_i = 0.90
    t_i = np.linspace(0, dur_i, int(SR * dur_i), endpoint=False)
    sub = 0.65 * np.sin(2 * np.pi * 55.0 * t_i) * np.exp(-t_i * 5.0)
    bell = (0.4 * np.sin(2 * np.pi * 587.33 * t_i) + 0.3 * np.sin(2 * np.pi * 880.0 * t_i)) * np.exp(-t_i * 3.8)
    write_wav(os.path.join(AUDIO_DIR, "sfx_impact.wav"), (sub + bell) * 0.26)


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
    pad_between = 0.10
    lead_in = 0.10
    tail_out = 0.45

    raw_timings = []
    subtitle_cues = []
    voice_chunks = [np.zeros(int(lead_in * SR), dtype=np.int16)]
    cursor_sec = lead_in

    for idx, scene in enumerate(SCENES):
        wav_path, speech_dur = synth_scene(scene, idx)
        with wave.open(wav_path, "rb") as w:
            pcm = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16)

        scene_start = 0.0 if idx == 0 else cursor_sec - 0.14

        cues = scene["cues"]
        total_chars = sum(len(c[0]) for c in cues)
        cue_cursor = cursor_sec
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

        voice_chunks.append(pcm)
        actual_scene_dur = max(scene["min_sec"], speech_dur + pad_between + (0.20 if idx == 0 else 0.0))
        extra_silence = max(pad_between, actual_scene_dur - speech_dur - (0.20 if idx == 0 else 0.0))
        if idx == len(SCENES) - 1:
            extra_silence = max(tail_out, extra_silence)

        voice_chunks.append(np.zeros(int(extra_silence * SR), dtype=np.int16))
        cursor_sec += speech_dur + extra_silence

        raw_timings.append({
            "id": scene["id"],
            "parent_id": scene.get("parent_id"),
            "startSec": round(scene_start, 3),
            "endSec": round(cursor_sec, 3),
            "startFrame": int(round(scene_start * FPS)),
            "endFrame": int(round(cursor_sec * FPS)),
            "speechDur": round(speech_dur, 3),
        })

    full_voice = np.concatenate(voice_chunks)
    total_sec = len(full_voice) / float(SR)
    total_frames = int(math.ceil(total_sec * FPS))

    voice_wav = os.path.join(AUDIO_DIR, "voiceover.wav")
    with wave.open(voice_wav, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(full_voice.tobytes())

    voice_mp3 = os.path.join(OUTPUT_DIR, "world_soil_day_voiceover.mp3")
    subprocess.run(
        [FFMPEG, "-y", "-i", voice_wav, "-b:a", "192k", voice_mp3],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    generate_bg_music(total_sec, os.path.join(AUDIO_DIR, "bg_music.wav"))
    generate_sfx()

    srt_path = os.path.join(OUTPUT_DIR, "world_soil_day_subtitles.srt")
    with open(srt_path, "w", encoding="utf-8") as f:
        for i, cue in enumerate(subtitle_cues, 1):
            f.write(f"{i}\n")
            f.write(f"{format_srt_time(cue['startSec'])} --> {format_srt_time(cue['endSec'])}\n")
            f.write(f"{cue['text']}\n\n")

    # Merge awards_1 and awards_2 into a single "awards" scene while preserving splitFrame
    for i in range(len(raw_timings)):
        raw_timings[i]["startFrame"] = 0 if i == 0 else raw_timings[i - 1]["endFrame"]
        if i == len(raw_timings) - 1:
            raw_timings[i]["endFrame"] = total_frames

    scenes_dict = {}
    awards_parts = [t for t in raw_timings if t.get("parent_id") == "awards"]
    for t in raw_timings:
        if t.get("parent_id") == "awards":
            continue
        scenes_dict[t["id"]] = {
            "id": t["id"],
            "startSec": t["startSec"],
            "endSec": t["endSec"],
            "startFrame": t["startFrame"],
            "endFrame": t["endFrame"],
            "speechDur": t["speechDur"],
        }

    if len(awards_parts) == 2:
        a1, a2 = awards_parts
        scenes_dict["awards"] = {
            "id": "awards",
            "startSec": a1["startSec"],
            "endSec": a2["endSec"],
            "startFrame": a1["startFrame"],
            "endFrame": a2["endFrame"],
            "splitFrame": a2["startFrame"] - a1["startFrame"],
            "speechDur": round(a1["speechDur"] + a2["speechDur"], 3),
        }

    # Re-order scenes_dict in chronological order
    ordered_keys = ["intro", "theme", "overview", "background", "celebration", "awards", "fao", "closing"]
    ordered_scenes = {k: scenes_dict[k] for k in ordered_keys if k in scenes_dict}

    payload = {
        "fps": FPS,
        "totalFrames": total_frames,
        "totalSeconds": round(total_sec, 2),
        "scenes": ordered_scenes,
        "subtitles": subtitle_cues,
    }
    ts_path = os.path.join(DATA_DIR, "soilTimeline.ts")
    with open(ts_path, "w", encoding="utf-8") as f:
        f.write("// Auto-generated by scripts/generate_soil_audio.py\n")
        f.write("export interface SubtitleCue {\n")
        f.write("  startSec: number;\n  endSec: number;\n  startFrame: number;\n  endFrame: number;\n  text: string;\n  highlights: string[];\n}\n\n")
        f.write("export interface SceneTiming {\n")
        f.write("  id: string;\n  startSec: number;\n  endSec: number;\n  startFrame: number;\n  endFrame: number;\n  speechDur: number;\n  splitFrame?: number;\n}\n\n")
        f.write(f"export const SOIL_TIMELINE = {json.dumps(payload, indent=2)} as const;\n")

    print(f"Generated World Soil Day voiceover: {total_sec:.2f}s ({total_frames} frames @ {FPS}fps)")
    for k, s in ordered_scenes.items():
        print(f"  Scene {k:14s}: {s['startFrame']:4d} -> {s['endFrame']:4d} ({(s['endFrame']-s['startFrame'])/FPS:.2f}s)")


if __name__ == "__main__":
    main()
