import asyncio
import json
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
os.environ.setdefault("HF_HOME", r"E:\.hf_cache")

REF_VOICE = os.path.join(ROOT, "voices", "shashmitha", "shashmitha_ref_10s.wav")
REF_TEXT = (
    "Hello aspirants, we are having a banking awareness course which is a one-stop "
    "solution for the banking awareness as it covers both current and static banking."
)
_F5_MODEL = None

FPS = 30
SR = 44100
TOTAL_SECONDS = 65.0
TOTAL_FRAMES = int(TOTAL_SECONDS * FPS)  # 1950 frames

SCENES = [
    {
        "id": "intro",
        "wav_file": "seg60_intro_hook.wav",
        "start_sec": 0.0,
        "end_sec": 3.5,
        "lead_in": 0.15,
        "tail_pad": 0.15,
        "text": "CareersCloud Current Affairs presents: World Soil Day 2026!",
        "cues": [
            ("CareersCloud Current Affairs presents:", ["CareersCloud", "Current Affairs"]),
            ("World Soil Day 2026!", ["World Soil Day 2026"]),
        ],
    },
    {
        "id": "scene1",
        "wav_file": "seg60_0_scene1.wav",
        "start_sec": 3.5,
        "end_sec": 14.0,
        "lead_in": 0.35,
        "tail_pad": 0.45,
        "text": "World Soil Day 2026, observed on December 5, highlights the theme: Tackle soil compaction, boost food production.",
        "cues": [
            ("World Soil Day 2026, observed on December 5,", ["World Soil Day 2026", "December 5"]),
            ("highlights the theme: Tackle soil compaction, boost food production.", ["soil compaction", "boost food production"]),
        ],
    },
    {
        "id": "scene2",
        "wav_file": "seg60_1_scene2.wav",
        "start_sec": 14.0,
        "end_sec": 23.0,
        "lead_in": 0.30,
        "tail_pad": 0.40,
        "text": "Proposed by the International Union of Soil Sciences and FAO, it was first observed in 2014.",
        "cues": [
            ("Proposed by the International Union of Soil Sciences and FAO,", ["International Union of Soil Sciences", "FAO"]),
            ("it was first observed in 2014.", ["2014"]),
        ],
    },
    {
        "id": "scene3",
        "wav_file": "seg60_2_scene3.wav",
        "start_sec": 23.0,
        "end_sec": 32.5,
        "lead_in": 0.30,
        "tail_pad": 0.40,
        "text": "The 2026 global celebration features an international conference in Tashkent, Uzbekistan, on December 3.",
        "cues": [
            ("The 2026 global celebration features an international conference", ["2026 global celebration", "international conference"]),
            ("in Tashkent, Uzbekistan, on December 3.", ["Tashkent, Uzbekistan", "December 3"]),
        ],
    },
    {
        "id": "scene4",
        "wav_file": "seg60_3_scene4.wav",
        "start_sec": 32.5,
        "end_sec": 44.5,
        "lead_in": 0.35,
        "tail_pad": 0.45,
        "split_sec": 6.0,
        "text": "The King Bhumibol Award goes to the Indian Society of Soil Science, while the Glinka Prize recognizes Professor Lazizakhon Gafurova of Uzbekistan.",
        "cues": [
            ("The King Bhumibol Award goes to the Indian Society of Soil Science,", ["King Bhumibol Award", "Indian Society of Soil Science"]),
            ("while the Glinka Prize recognizes Professor Lazizakhon Gafurova of Uzbekistan.", ["Glinka Prize", "Lazizakhon Gafurova", "Uzbekistan"]),
        ],
    },
    {
        "id": "scene5",
        "wav_file": "seg60_4_scene5.wav",
        "start_sec": 44.5,
        "end_sec": 53.5,
        "lead_in": 0.30,
        "tail_pad": 0.40,
        "text": "FAO, headquartered in Rome, was established in 1945 and is led by Director-General QU Dongyu.",
        "cues": [
            ("FAO, headquartered in Rome, was established in 1945", ["FAO", "Rome", "1945"]),
            ("and is led by Director-General QU Dongyu.", ["QU Dongyu"]),
        ],
    },
    {
        "id": "scene6",
        "wav_file": "seg60_5_scene6.wav",
        "start_sec": 53.5,
        "end_sec": 65.0,
        "lead_in": 0.30,
        "tail_pad": 2.50,
        "text": "Healthy soil means healthy food and a sustainable future. Follow CareersCloud for more important current affairs updates!",
        "cues": [
            ("Healthy soil means healthy food and a sustainable future.", ["Healthy soil", "healthy food", "sustainable future"]),
            ("Follow CareersCloud for more important current affairs updates!", ["CareersCloud", "current affairs"]),
        ],
    },
]


def get_audio_duration(path: str) -> float:
    with wave.open(path, "rb") as w:
        return w.getnframes() / float(w.getframerate())


def convert_to_wav(src_audio: str, dst_wav: str, tempo: float = 1.0):
    t_filters = []
    rem = tempo
    while rem > 1.95:
        t_filters.append("atempo=1.95")
        rem /= 1.95
    if abs(rem - 1.0) > 0.01:
        t_filters.append(f"atempo={rem:.4f}")
    tempo_str = ",".join(t_filters) if t_filters else "anull"
    af = (
        f"silenceremove=start_periods=1:start_threshold=-42dB,"
        f"areverse,silenceremove=start_periods=1:start_threshold=-42dB,areverse,"
        f"{tempo_str},highpass=f=85,acompressor=threshold=-18dB:ratio=3:attack=5:release=80"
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


def normalize_wav_rms(wav_path: str, target_rms: float = 0.062):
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


async def _edge_tts_save(text: str, out_mp3: str, voice: str = "en-IN-PrabhatNeural", rate: str = "-5%"):
    comm = edge_tts.Communicate(text, voice=voice, rate=rate)
    await comm.save(out_mp3)


def synth_scene(scene: dict, idx: int):
    wav_path = os.path.join(AUDIO_DIR, scene.get("wav_file", f"seg60_{idx}_{scene['id']}.wav"))
    if os.path.exists(wav_path):
        normalize_wav_rms(wav_path, target_rms=0.062)
        return wav_path, get_audio_duration(wav_path)
    raw_wav = os.path.join(AUDIO_DIR, f"seg60_{idx}_{scene['id']}_f5raw.wav")
    slot_dur = scene["end_sec"] - scene["start_sec"]
    max_speech_dur = slot_dur - scene["lead_in"] - scene["tail_pad"]

    if os.path.exists(REF_VOICE):
        model = get_f5_model()
        model.infer(
            ref_file=REF_VOICE,
            ref_text=REF_TEXT,
            gen_text=scene["text"],
            nfe_step=24,
            speed=0.96,
            seed=42,
            file_wave=raw_wav,
        )
        convert_to_wav(raw_wav, wav_path, tempo=1.0)
        dur = get_audio_duration(wav_path)
        if dur > max_speech_dur:
            scale = min(1.08, (dur / max_speech_dur) * 1.01)
            convert_to_wav(raw_wav, wav_path, tempo=scale)
            dur = get_audio_duration(wav_path)
        if os.path.exists(raw_wav):
            os.remove(raw_wav)
    else:
        mp3_path = os.path.join(AUDIO_DIR, f"seg60_{idx}_{scene['id']}.mp3")
        asyncio.run(_edge_tts_save(scene["text"], mp3_path, voice="en-IN-PrabhatNeural", rate="-5%"))
        convert_to_wav(mp3_path, wav_path, tempo=1.0)
        dur = get_audio_duration(wav_path)

    normalize_wav_rms(wav_path, target_rms=0.062)
    return wav_path, dur


def generate_bg_music(total_sec: float, out_wav: str):
    n = int(round(total_sec * SR))
    t = np.linspace(0, total_sec, n, endpoint=False)

    chords = [
        (146.83, 220.00, 261.63, 349.23),
        (116.54, 174.61, 233.08, 293.66),
        (174.61, 220.00, 261.63, 349.23),
        (130.81, 196.00, 261.63, 329.63),
        (98.00, 146.83, 196.00, 233.08),
        (146.83, 220.00, 293.66, 349.23),
        (116.54, 174.61, 233.08, 349.23),
        (130.81, 196.00, 261.63, 392.00),
    ]
    chord_len = 5.0
    chord_idx = np.minimum((t // chord_len).astype(int), len(chords) - 1)
    local_t = t % chord_len
    env_chord = np.sin(np.pi * np.clip(local_t / chord_len, 0, 1)) ** 0.38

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
        + 0.18 * np.sin(p1 * 0.5)
        + 0.26 * np.sin(p2)
        + 0.20 * np.sin(p3)
        + 0.14 * np.sin(p4)
    ) * env_chord

    arp_step = (t * 2.0).astype(int) % 4
    arp_local = (t * 2.0) % 1.0
    arp_freq = np.choose(arp_step, [f1 * 2, f2 * 2, f3 * 2, f4 * 2])
    arp_phase = 2 * np.pi * np.cumsum(arp_freq) / SR
    arp_env = np.exp(-arp_local * 5.0) * 0.24
    arp = (np.sin(arp_phase) + 0.3 * np.sin(arp_phase * 2.0)) * arp_env

    beat_t = t % 0.5
    pulse = np.exp(-beat_t * 14.0) * np.sin(2 * np.pi * 62.0 * t) * 0.22

    swell = np.zeros_like(t)
    for mark in [6.2, 11.4, 18.0, 27.0, 33.2, 37.5]:
        dist = np.abs(t - mark)
        swell += np.exp(-(dist ** 2) / 0.35) * 0.25

    mix = (pad * 0.55 + arp + pulse) * (1.0 + swell)

    fade_in = np.minimum(1.0, t / 1.0)
    fade_out = np.minimum(1.0, np.maximum(0.0, (total_sec - t) / 3.8)) ** 1.5
    mix = mix * fade_in * fade_out

    peak = np.max(np.abs(mix)) or 1.0
    mix = (mix / peak) * 0.14

    pcm = np.int16(np.clip(mix, -1.0, 1.0) * 32767)
    with wave.open(out_wav, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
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
    total_samples = int(round(TOTAL_SECONDS * SR))
    full_voice = np.zeros(total_samples, dtype=np.int16)

    scenes_dict = {}
    subtitle_cues = []

    for idx, scene in enumerate(SCENES):
        wav_path, speech_dur = synth_scene(scene, idx)
        with wave.open(wav_path, "rb") as w:
            pcm = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16)

        speech_start_sec = scene["start_sec"] + scene["lead_in"]
        start_sample = int(round(speech_start_sec * SR))
        end_sample = min(total_samples, start_sample + len(pcm))
        seg_len = end_sample - start_sample
        seg_pcm = pcm[:seg_len].astype(np.float64)
        # Smoothly fade out the tail of the final voiceover for a polished finish
        if idx == len(SCENES) - 1 and seg_len > int(0.8 * SR):
            fade_n = int(0.8 * SR)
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

        s_frame = int(round(scene["start_sec"] * FPS))
        e_frame = int(round(scene["end_sec"] * FPS))
        entry = {
            "id": scene["id"],
            "startSec": scene["start_sec"],
            "endSec": scene["end_sec"],
            "startFrame": s_frame,
            "endFrame": e_frame,
            "speechDur": round(speech_dur, 3),
        }
        if "split_sec" in scene:
            entry["splitFrame"] = int(round(scene["split_sec"] * FPS))
        scenes_dict[scene["id"]] = entry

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

    generate_bg_music(TOTAL_SECONDS, os.path.join(AUDIO_DIR, "bg_music.wav"))

    srt_path = os.path.join(OUTPUT_DIR, "world_soil_day_subtitles.srt")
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
    ts_path = os.path.join(DATA_DIR, "soilTimeline.ts")
    with open(ts_path, "w", encoding="utf-8") as f:
        f.write("// Auto-generated by scripts/generate_soil_audio.py\n")
        f.write("export interface SubtitleCue {\n")
        f.write("  startSec: number;\n  endSec: number;\n  startFrame: number;\n  endFrame: number;\n  text: string;\n  highlights: string[];\n}\n\n")
        f.write("export interface SceneTiming {\n")
        f.write("  id: string;\n  startSec: number;\n  endSec: number;\n  startFrame: number;\n  endFrame: number;\n  speechDur: number;\n  splitFrame?: number;\n}\n\n")
        f.write(f"export const SOIL_TIMELINE = {json.dumps(payload, indent=2)} as const;\n")

    print(f"Generated natural-speed 40s voiceover: {TOTAL_SECONDS:.2f}s ({TOTAL_FRAMES} frames @ {FPS}fps)")
    for k, s in scenes_dict.items():
        print(f"  {k:8s}: {s['startFrame']:4d} -> {s['endFrame']:4d} ({s['startSec']:.1f}s - {s['endSec']:.1f}s), speech={s['speechDur']:.2f}s")


if __name__ == "__main__":
    main()
