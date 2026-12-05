import json
import math
import os
import subprocess
import wave
import numpy as np
from gtts import gTTS
import imageio_ffmpeg

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(ROOT, "public", "assets", "audio")
OUTPUT_DIR = os.path.join(ROOT, "output")
DATA_DIR = os.path.join(ROOT, "src", "data")
os.makedirs(AUDIO_DIR, exist_ok=True)
os.makedirs(OUTPUT_DIR, exist_ok=True)
os.makedirs(DATA_DIR, exist_ok=True)

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
VOICE = "en-IN-PrabhatNeural"
RATE = "+6%"
FPS = 30

SCENES = [
    {
        "id": "intro",
        "min_sec": 4.2,
        "text": "Sweden has re-elected Ulf Kristersson as Prime Minister for a second term!",
        "cues": [
            ("Sweden has re-elected Ulf Kristersson", ["Sweden", "re-elected", "Ulf Kristersson"]),
            ("as Prime Minister for a second term!", ["Prime Minister", "second term"]),
        ],
    },
    {
        "id": "profile",
        "min_sec": 6.2,
        "text": "Moderate Party leader Ulf Kristersson served his first term from 2022 to 2026.",
        "cues": [
            ("Moderate Party leader Ulf Kristersson", ["Moderate Party", "Ulf Kristersson"]),
            ("served his first term from 2022 to 2026.", ["2022 to 2026"]),
        ],
    },
    {
        "id": "parliamentary",
        "min_sec": 10.5,
        "text": "After the 13 September 2026 election, the Riksdag voted: 127 in favour, 158 against, 63 abstained, 1 absent. Under the 175-vote rejection rule, he was approved.",
        "cues": [
            ("13 September 2026 Election — Riksdag Vote:", ["13 September 2026", "Riksdag"]),
            ("127 in favour, 158 against,", ["127", "158"]),
            ("63 abstained, and 1 absent.", ["63", "1"]),
            ("Under the 175-vote rejection rule, he was approved.", ["175-vote", "approved"]),
        ],
    },
    {
        "id": "coalition",
        "min_sec": 7.5,
        "text": "His four-party coalition — Moderate, Centre, Christian Democrats, and Liberal Party — took office on 4 December 2026 in Stockholm.",
        "cues": [
            ("Four-party coalition: Moderate, Centre,", ["Four-party coalition", "Moderate", "Centre"]),
            ("Christian Democrats, and Liberal Party.", ["Christian Democrats", "Liberal Party"]),
            ("Formal change: 4 December 2026, Stockholm.", ["4 December 2026", "Stockholm"]),
        ],
    },
    {
        "id": "career",
        "min_sec": 7.5,
        "text": "Party leader since October 2017, Kristersson was Youth League Chairman, MP, Stockholm Vice Mayor, and Social Security Minister.",
        "cues": [
            ("Party leader since October 2017.", ["October 2017"]),
            ("Youth League Chairman, MP, Stockholm Vice Mayor,", ["Youth League Chairman", "MP"]),
            ("and Minister for Social Security.", ["Minister for Social Security"]),
        ],
    },
    {
        "id": "sweden_gk",
        "min_sec": 7.0,
        "text": "Static GK: Sweden's Monarch is King Carl XVI Gustaf, capital Stockholm, currency Swedish Krona.",
        "cues": [
            ("Static GK: Sweden's Monarch is King Carl XVI Gustaf,", ["Static GK", "King Carl XVI Gustaf"]),
            ("Capital: Stockholm | Currency: Swedish Krona.", ["Stockholm", "Swedish Krona"]),
        ],
    },
    {
        "id": "outro",
        "min_sec": 5.0,
        "text": "Stay exam ready! Follow CareersCloud for daily current affairs.",
        "cues": [
            ("Stay updated. Stay exam ready!", ["exam ready"]),
            ("Follow CareersCloud for daily current affairs.", ["CareersCloud", "current affairs"]),
        ],
    },
]


def get_audio_duration(path: str) -> float:
    with wave.open(path, "rb") as w:
        return w.getnframes() / float(w.getframerate())


def convert_to_wav(src_mp3: str, dst_wav: str):
    subprocess.run(
        [
            FFMPEG, "-y", "-i", src_mp3,
            "-af", "silenceremove=start_periods=1:start_threshold=-42dB:stop_periods=-1:stop_threshold=-42dB:stop_duration=0.14,atempo=1.25,highpass=f=85,acompressor=threshold=-18dB:ratio=3:attack=5:release=80",
            "-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le", dst_wav,
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )


def synth_scene(scene: dict, idx: int):
    mp3_path = os.path.join(AUDIO_DIR, f"seg_{idx}_{scene['id']}.mp3")
    wav_path = os.path.join(AUDIO_DIR, f"seg_{idx}_{scene['id']}.wav")
    tts = gTTS(text=scene["text"], lang="en", tld="co.in", slow=False)
    tts.save(mp3_path)
    convert_to_wav(mp3_path, wav_path)
    dur = get_audio_duration(wav_path)
    return wav_path, dur


def generate_bg_music(total_sec: float, out_wav: str):
    sr = 44100
    n = int(total_sec * sr)
    t = np.linspace(0, total_sec, n, endpoint=False)

    # Subtle corporate news chord progression: Cm - Ab - Eb - Bb (warm, authoritative)
    chords = [
        (130.81, 155.56, 196.00),  # Cm
        (103.83, 155.56, 207.65),  # Ab
        (155.56, 196.00, 233.08),  # Eb
        (116.54, 174.61, 233.08),  # Bb
    ]
    chord_len = 4.0
    pad = np.zeros(n, dtype=np.float64)
    for i, chord in enumerate(chords):
        pass

    # Vectorized chord synthesis
    chord_idx = (t // chord_len).astype(int) % len(chords)
    local_t = t % chord_len
    env_chord = np.sin(np.pi * np.clip(local_t / chord_len, 0, 1)) ** 0.45

    f1 = np.array([chords[k][0] for k in chord_idx])
    f2 = np.array([chords[k][1] for k in chord_idx])
    f3 = np.array([chords[k][2] for k in chord_idx])

    phase1 = 2 * np.pi * np.cumsum(f1) / sr
    phase2 = 2 * np.pi * np.cumsum(f2) / sr
    phase3 = 2 * np.pi * np.cumsum(f3) / sr

    pad = (0.45 * np.sin(phase1) + 0.30 * np.sin(phase2) + 0.25 * np.sin(phase3)) * env_chord

    # Gentle soft news pulse at 120 BPM (every 0.5s)
    beat_t = t % 0.5
    pulse = np.exp(-beat_t * 18.0) * np.sin(2 * np.pi * 65.41 * t) * 0.28

    # Soft high shimmer
    shimmer = 0.06 * np.sin(2 * np.pi * 523.25 * t) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.25 * t))

    mix = pad * 0.55 + pulse + shimmer

    # Fade in 1.2s, fade out 2.5s
    fade_in = np.minimum(1.0, t / 1.2)
    fade_out = np.minimum(1.0, np.maximum(0.0, (total_sec - t) / 2.5))
    mix = mix * fade_in * fade_out

    # Normalize to -18 dB peak so it's subtle under voiceover
    peak = np.max(np.abs(mix)) or 1.0
    mix = (mix / peak) * 0.14

    pcm = np.int16(np.clip(mix, -1.0, 1.0) * 32767)
    with wave.open(out_wav, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm.tobytes())


def generate_sfx_whoosh(out_wav: str):
    sr = 44100
    dur = 0.42
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    # Soft filtered-style sweep + subtle bell chime
    rng = np.random.default_rng(42)
    noise = rng.normal(0, 1, n)
    # Moving average smoothing for soft whoosh
    kernel = np.ones(45) / 45.0
    soft_noise = np.convolve(noise, kernel, mode="same")
    env = np.sin(np.pi * (t / dur)) ** 1.6
    chime = 0.35 * np.sin(2 * np.pi * 880.0 * t) * np.exp(-t * 9.0)
    mix = (soft_noise * 0.6 * env + chime) * 0.18
    pcm = np.int16(np.clip(mix, -1.0, 1.0) * 32767)
    with wave.open(out_wav, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm.tobytes())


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
    sr = 44100
    pad_between = 0.28
    lead_in = 0.20
    tail_out = 1.2

    scene_timings = []
    subtitle_cues = []
    voice_chunks = [np.zeros(int(lead_in * sr), dtype=np.int16)]
    cursor_sec = lead_in

    for idx, scene in enumerate(SCENES):
        wav_path, speech_dur = synth_scene(scene, idx)
        with wave.open(wav_path, "rb") as w:
            pcm = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16)

        scene_start = cursor_sec - (0.25 if idx == 0 else 0.15)
        if idx == 0:
            scene_start = 0.0

        # Distribute subtitle cues proportionally by character length across speech_dur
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
        # Ensure scene meets min_sec or speech_dur + pad_between
        actual_scene_dur = max(scene["min_sec"], speech_dur + pad_between + (0.25 if idx == 0 else 0.0))
        extra_silence = max(pad_between, actual_scene_dur - speech_dur - (0.25 if idx == 0 else 0.0))
        if idx == len(SCENES) - 1:
            extra_silence = max(tail_out, extra_silence)

        voice_chunks.append(np.zeros(int(extra_silence * sr), dtype=np.int16))
        cursor_sec += speech_dur + extra_silence
        scene_end = cursor_sec if idx < len(SCENES) - 1 else cursor_sec

        scene_timings.append({
            "id": scene["id"],
            "startSec": round(scene_start, 3),
            "endSec": round(scene_end, 3),
            "startFrame": int(round(scene_start * FPS)),
            "endFrame": int(round(scene_end * FPS)),
            "speechDur": round(speech_dur, 3),
        })

    # Concatenate full voiceover
    full_voice = np.concatenate(voice_chunks)
    total_sec = len(full_voice) / float(sr)
    total_frames = int(math.ceil(total_sec * FPS))

    voice_wav = os.path.join(AUDIO_DIR, "voiceover.wav")
    with wave.open(voice_wav, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(full_voice.tobytes())

    # Export deliverable MP3
    voice_mp3 = os.path.join(OUTPUT_DIR, "voiceover.mp3")
    subprocess.run(
        [FFMPEG, "-y", "-i", voice_wav, "-b:a", "192k", voice_mp3],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    # Generate BG music and SFX
    bg_wav = os.path.join(AUDIO_DIR, "bg_music.wav")
    generate_bg_music(total_sec, bg_wav)
    sfx_wav = os.path.join(AUDIO_DIR, "sfx_whoosh.wav")
    generate_sfx_whoosh(sfx_wav)

    # Write SRT
    srt_path = os.path.join(OUTPUT_DIR, "subtitles.srt")
    with open(srt_path, "w", encoding="utf-8") as f:
        for i, cue in enumerate(subtitle_cues, 1):
            f.write(f"{i}\n")
            f.write(f"{format_srt_time(cue['startSec'])} --> {format_srt_time(cue['endSec'])}\n")
            f.write(f"{cue['text']}\n\n")

    # Write src/data/timeline.ts
    ts_path = os.path.join(DATA_DIR, "timeline.ts")
    # Ensure contiguous frames
    for i in range(len(scene_timings)):
        if i == 0:
            scene_timings[i]["startFrame"] = 0
        else:
            scene_timings[i]["startFrame"] = scene_timings[i - 1]["endFrame"]
        if i == len(scene_timings) - 1:
            scene_timings[i]["endFrame"] = total_frames

    payload = {
        "fps": FPS,
        "totalFrames": total_frames,
        "totalSeconds": round(total_sec, 2),
        "scenes": {s["id"]: s for s in scene_timings},
        "subtitles": subtitle_cues,
    }
    with open(ts_path, "w", encoding="utf-8") as f:
        f.write("// Auto-generated by scripts/generate_audio.py\n")
        f.write("export interface SubtitleCue {\n")
        f.write("  startSec: number;\n  endSec: number;\n  startFrame: number;\n  endFrame: number;\n  text: string;\n  highlights: string[];\n}\n\n")
        f.write("export interface SceneTiming {\n")
        f.write("  id: string;\n  startSec: number;\n  endSec: number;\n  startFrame: number;\n  endFrame: number;\n  speechDur: number;\n}\n\n")
        f.write(f"export const TIMELINE = {json.dumps(payload, indent=2)} as const;\n")

    print(f"Generated voiceover: {total_sec:.2f}s ({total_frames} frames @ {FPS}fps)")
    for s in scene_timings:
        print(f"  Scene {s['id']:14s}: {s['startFrame']:4d} -> {s['endFrame']:4d} ({(s['endFrame']-s['startFrame'])/FPS:.2f}s)")


if __name__ == "__main__":
    main()
