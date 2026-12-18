import json
import math
import os
import re
import subprocess
import wave
import numpy as np
import imageio_ffmpeg

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(ROOT, "public", "assets", "audio", "gaganyaan")
OUTPUT_DIR = os.path.join(ROOT, "output", "gaganyaan-2026")
DATA_DIR = os.path.join(ROOT, "src", "data")
os.makedirs(AUDIO_DIR, exist_ok=True)
os.makedirs(OUTPUT_DIR, exist_ok=True)
os.makedirs(DATA_DIR, exist_ok=True)

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
os.environ["PATH"] = os.path.dirname(FFMPEG) + os.pathsep + os.environ.get("PATH", "")
os.environ.setdefault("HF_HOME", r"E:\.hf_cache")

VOICE_DIR = os.path.join(ROOT, "voices", "shashmitha")
with open(os.path.join(VOICE_DIR, "voice_config.json"), "r", encoding="utf-8") as f:
    VOICE_CFG = json.load(f)

REF_10S = os.path.join(VOICE_DIR, VOICE_CFG["ref_file"])
REF_RAW = os.path.join(VOICE_DIR, VOICE_CFG["raw_file"])
REF_VOICE = REF_10S if os.path.exists(REF_10S) else REF_RAW
REF_TEXT = VOICE_CFG["ref_text"]
F5_SPEED = float(VOICE_CFG["recommended_params"].get("speed", 0.96))
F5_NFE = 12
_F5_MODEL = None

FPS = 30
SR = 44100

SCENES = [
    {
        "id": "scene1",
        "wav_file": "seg_01_intro.wav",
        "lead_in": 0.95,
        "tail_pad": 0.95,
        "text": "Today, we look at ISRO's 5.25-tonne parachute system test for the Gaganyaan mission.",
        "tts_text": "Today, we look at ISRO's 5.25-tonne parachute system test for the Gaganyaan mission.",
    },
    {
        "id": "scene2",
        "wav_file": "seg_02_headline.wav",
        "lead_in": 0.30,
        "tail_pad": 0.55,
        "text": "The Indian Space Research Organisation has tested a 5.25-tonne parachute system designed to ensure safe astronaut recovery during the Gaganyaan mission.",
        "tts_text": "The Indian Space Research Organisation has tested a 5.25-tonne parachute system designed to ensure safe astronaut recovery during the Gaganyaan mission.",
    },
    {
        "id": "scene3",
        "wav_file": "seg_03_overview.wav",
        "lead_in": 0.30,
        "tail_pad": 0.55,
        "text": "The test was conducted by ISRO in December 2026 at Sheopur in Madhya Pradesh. It validated India's first two-stage reefing parachute system, with support from DRDO, the Indian Air Force and the Indian Army.",
        "tts_text": "The test was conducted by ISRO in December 2026 at Sheopur in Madhya Pradesh. It validated India's first two-stage reefing parachute system, with support from D R D O, the Indian Air Force and the Indian Army.",
    },
    {
        "id": "scene4",
        "wav_file": "seg_04_process.wav",
        "lead_in": 0.30,
        "tail_pad": 0.65,
        "text": "The test involved an IL-76 aircraft drop. First, the drogue parachute stabilised and slowed the descending test article. At around one kilometre, the main parachute deployed. Its two-stage reefing mechanism enabled controlled inflation and gradual deceleration.",
        "tts_text": "The test involved an I L 76 aircraft drop. First, the drogue parachute stabilised and slowed the descending test article. At around one kilometre, the main parachute deployed. Its two-stage reefing mechanism enabled controlled inflation and gradual deceleration.",
    },
    {
        "id": "scene5",
        "wav_file": "seg_05_significance.wav",
        "lead_in": 0.30,
        "tail_pad": 0.55,
        "text": "The system is designed to reduce sudden forces during deployment, limit structural stress on the parachute and crew module, and improve overall recovery reliability.",
        "tts_text": "The system is designed to reduce sudden forces during deployment, limit structural stress on the parachute and crew module, and improve overall recovery reliability.",
    },
    {
        "id": "scene6",
        "wav_file": "seg_06_mission.wav",
        "lead_in": 0.30,
        "tail_pad": 0.60,
        "text": "Gaganyaan is India's first human spaceflight capability programme led by ISRO. The infographic lists a crewed flight target in the first quarter of 2027, a Low Earth Orbit mission using the human-rated LVM3 launch vehicle, and recovery in the Indian Ocean. The mission parameters include three crew members, an orbital altitude of 400 kilometres and a duration of three days.",
        "tts_text": "Gaganyaan is India's first human spaceflight capability programme led by ISRO. The infographic lists a crewed flight target in the first quarter of 2027, a Low Earth Orbit mission using the human-rated L V M 3 launch vehicle, and recovery in the Indian Ocean. The mission parameters include three crew members, an orbital altitude of 400 kilometres and a duration of three days.",
    },
    {
        "id": "scene7",
        "wav_file": "seg_07_about_isro.wav",
        "lead_in": 0.30,
        "tail_pad": 0.55,
        "text": "ISRO is headed by Chairman V. Narayanan, with its headquarters in Bengaluru, Karnataka. The organisation was established in 1969.",
        "tts_text": "ISRO is headed by Chairman V. Narayanan, with its headquarters in Bengaluru, Karnataka. The organisation was established in 1969.",
    },
    {
        "id": "scene8",
        "wav_file": "seg_08_closing.wav",
        "lead_in": 0.30,
        "tail_pad": 1.85,
        "text": "Follow CareersCloud for more current affairs.",
        "tts_text": "Follow CareersCloud for more current affairs.",
    },
]

PRIMARY_GOLD_PHRASES = [
    "indian space research organisation",
    "current affairs explained",
    "gaganyaan mission",
    "gaganyaan",
    "december 2026",
    "sheopur",
    "madhya pradesh",
    "two-stage reefing",
    "drogue parachute",
    "main parachute",
    "indian ocean",
    "v. narayanan",
    "bengaluru, karnataka",
    "bengaluru",
    "indian air force",
    "indian army",
    "low earth orbit",
    "human spaceflight capability",
    "careerscloud",
    "isro",
    "drdo",
    "lvm3",
]

SECONDARY_CYAN_PHRASES = [
    "5.25-tonne",
    "il-76",
    "one kilometre",
    "first quarter of 2027",
    "2027",
    "400 kilometres",
    "three crew members",
    "three days",
    "1969",
]


def get_f5_model():
    global _F5_MODEL
    if _F5_MODEL is None:
        import soundfile as sf
        import torch
        import torchaudio

        def _sf_load(uri, *args, **kwargs):
            data, sr = sf.read(str(uri), dtype="float32", always_2d=True)
            return torch.from_numpy(data.T.copy()), sr

        torchaudio.load = _sf_load
        from f5_tts.api import F5TTS

        device = "cuda" if torch.cuda.is_available() else "cpu"
        nfe = 24 if device == "cuda" else F5_NFE
        print(f"Loading F5TTS on device={device} (nfe_step={nfe})...", flush=True)
        _F5_MODEL = (F5TTS(model="F5TTS_v1_Base", device=device), nfe)
    return _F5_MODEL


def convert_to_wav(src_path: str, dst_path: str):
    subprocess.run(
        [FFMPEG, "-y", "-i", src_path, "-ar", str(SR), "-ac", "1", "-c:a", "pcm_s16le", dst_path],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )


def get_audio_duration(wav_path: str) -> float:
    with wave.open(wav_path, "rb") as w:
        return w.getnframes() / float(w.getframerate())


def normalize_wav_rms(wav_path: str, target_rms: float = 0.068):
    with wave.open(wav_path, "rb") as w:
        pcm = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768.0
    rms = float(np.sqrt(np.mean(pcm ** 2))) or 1e-6
    gain = min(4.0, target_rms / rms)
    pcm = np.clip(pcm * gain, -0.95, 0.95)
    out = np.int16(pcm * 32767.0)
    with wave.open(wav_path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(out.tobytes())


def save_wav(path: str, arr: np.ndarray):
    arr_i16 = np.int16(np.clip(arr, -1.0, 1.0) * 32767.0)
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(arr_i16.tobytes())


def synth_scene(scene: dict):
    wav_path = os.path.join(AUDIO_DIR, scene["wav_file"])
    raw_wav = os.path.join(AUDIO_DIR, f"{scene['id']}_f5raw.wav")
    model, nfe = get_f5_model()
    print(f"Synthesizing {scene['id']}...", flush=True)
    model.infer(
        ref_file=REF_VOICE,
        ref_text=REF_TEXT,
        gen_text=scene["tts_text"],
        nfe_step=nfe,
        speed=F5_SPEED,
        seed=42,
        file_wave=raw_wav,
    )
    convert_to_wav(raw_wav, wav_path)
    if os.path.exists(raw_wav):
        os.remove(raw_wav)
    normalize_wav_rms(wav_path, target_rms=0.068)
    return wav_path, get_audio_duration(wav_path)


def generate_space_music(total_sec: float, voice_pcm: np.ndarray, out_wav: str, transition_marks: list[float]):
    """Cinematic space exploration documentary soundtrack (ambient pads + orbital shimmer + deep sub pulse)."""
    n = len(voice_pcm)
    t = np.linspace(0, total_sec, n, endpoint=False)

    # Lush D-minor / F-major space documentary chords
    chords = [
        (73.42, 146.83, 220.00, 293.66, 349.23),   # Dm
        (65.41, 130.81, 196.00, 261.63, 329.63),   # C
        (58.27, 116.54, 174.61, 233.08, 293.66),   # Bb
        (87.31, 174.61, 261.63, 329.63, 392.00),   # Fmaj7
        (73.42, 146.83, 220.00, 261.63, 349.23),   # Dm7
        (98.00, 146.83, 196.00, 293.66, 349.23),   # Gsus
        (58.27, 116.54, 174.61, 220.00, 293.66),   # Bbmaj7
        (110.00, 164.81, 220.00, 277.18, 329.63),  # A
    ]
    chord_len = total_sec / len(chords)
    chord_idx = np.minimum((t // chord_len).astype(int), len(chords) - 1)
    local_t = t % chord_len
    env_chord = np.sin(np.pi * np.clip(local_t / chord_len, 0, 1)) ** 0.35

    freqs = [np.array([chords[k][i] for k in chord_idx]) for i in range(5)]
    phases = [2 * np.pi * np.cumsum(f) / SR for f in freqs]

    pad = (
        0.38 * np.sin(phases[0])
        + 0.28 * np.sin(phases[1])
        + 0.24 * np.sin(phases[2])
        + 0.18 * np.sin(phases[3])
        + 0.14 * np.sin(phases[4])
    ) * env_chord

    # Subtle orbital arpeggio shimmer
    shimmer = 0.04 * np.sin(2 * np.pi * 587.33 * t) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.18 * t))
    beat_phase = t % 0.65
    pulse = np.exp(-beat_phase * 14.0) * np.sin(2 * np.pi * 55.0 * t) * 0.16

    swell = np.zeros_like(t)
    for mark in transition_marks:
        dist = np.abs(t - mark)
        swell += np.exp(-(dist ** 2) / 0.45) * 0.25

    music = (pad * 0.68 + pulse + shimmer) * (1.0 + swell)
    fi = min(n, int(1.2 * SR))
    fo = min(n, int(2.4 * SR))
    music[:fi] *= np.linspace(0.0, 1.0, fi)
    music[-fo:] *= np.linspace(1.0, 0.0, fo)

    # Envelope-follower ducking under narration
    abs_v = np.abs(voice_pcm.astype(np.float64) / 32768.0)
    win = int(0.18 * SR)
    kernel = np.ones(win) / win
    env = np.convolve(abs_v, kernel, mode="same")
    env = np.clip(env / 0.08, 0.0, 1.0)
    duck = 0.22 - 0.13 * env

    peak = np.max(np.abs(music)) or 1.0
    music = (music / peak) * duck
    save_wav(out_wav, music)
    return music


def compute_word_timings(text: str, start_sec: float, duration_sec: float):
    raw_words = text.split()
    weights = []
    for w in raw_words:
        base = max(1.0, len(re.sub(r"[^A-Za-z0-9]", "", w)) * 0.65 + 1.2)
        if w.endswith((".", "!", "?")):
            base += 2.0
        elif w.endswith((",", ";", ":")):
            base += 1.1
        weights.append(base)
    total_w = sum(weights) or 1.0
    clean_words = [re.sub(r"[^a-z0-9'’\-.]", "", w.lower()).rstrip(".,;:!?") for w in raw_words]
    tags = ["normal"] * len(raw_words)

    def mark_phrases(phrases, tag_name):
        for phrase in phrases:
            p_tokens = [re.sub(r"[^a-z0-9'’\-.]", "", tok.lower()).rstrip(".,;:!?") for tok in phrase.split()]
            plen = len(p_tokens)
            for i in range(len(clean_words) - plen + 1):
                if clean_words[i : i + plen] == p_tokens:
                    for j in range(i, i + plen):
                        if tags[j] == "normal":
                            tags[j] = tag_name

    mark_phrases(PRIMARY_GOLD_PHRASES, "gold")
    mark_phrases(SECONDARY_CYAN_PHRASES, "cyan")

    out = []
    cur = start_sec
    for i, w in enumerate(raw_words):
        wdur = duration_sec * (weights[i] / total_w)
        out.append({
            "word": w,
            "tag": tags[i],
            "startSec": round(cur, 3),
            "endSec": round(cur + wdur, 3),
            "startFrame": int(round(cur * FPS)),
            "endFrame": int(round((cur + wdur) * FPS)),
        })
        cur += wdur
    return out


def chunk_words(scene_id: str, words_out, max_words=5):
    chunks = []
    buf = []
    for idx, w in enumerate(words_out):
        buf.append(w)
        if (
            len(buf) >= max_words
            or w["word"].endswith((".", "!", "?"))
            or (w["word"].endswith((",", ";", ":")) and len(buf) >= 3)
            or idx == len(words_out) - 1
        ):
            chunks.append({
                "sceneId": scene_id,
                "startFrame": buf[0]["startFrame"],
                "endFrame": buf[-1]["endFrame"],
                "startSec": buf[0]["startSec"],
                "endSec": buf[-1]["endSec"],
                "words": buf,
            })
            buf = []
    return chunks


def format_srt_time(sec: float) -> str:
    ms = int(round(sec * 1000))
    hrs, ms = divmod(ms, 3_600_000)
    mins, ms = divmod(ms, 60_000)
    secs, ms = divmod(ms, 1000)
    return f"{hrs:02d}:{mins:02d}:{secs:02d},{ms:03d}"


def main():
    assert os.path.exists(REF_VOICE), f"Missing Shashmitha reference voice: {REF_VOICE}"

    for fn in os.listdir(AUDIO_DIR):
        if fn.startswith("seg_") and fn.endswith(".wav"):
            os.remove(os.path.join(AUDIO_DIR, fn))

    synthesized = []
    cursor_frame = 0
    scenes_dict = {}
    subtitle_chunks = []

    for idx, scene in enumerate(SCENES):
        wav_path, speech_dur = synth_scene(scene)
        s_frame = cursor_frame
        start_sec = round(s_frame / FPS, 3)
        speech_start_sec = start_sec + scene["lead_in"]
        raw_end_sec = speech_start_sec + speech_dur + scene["tail_pad"]
        e_frame = int(math.ceil(raw_end_sec * FPS))
        end_sec = round(e_frame / FPS, 3)
        cursor_frame = e_frame

        synthesized.append((idx, scene, wav_path, speech_dur, speech_start_sec))
        words_out = compute_word_timings(scene["text"], speech_start_sec, speech_dur)
        subtitle_chunks.extend(chunk_words(scene["id"], words_out, max_words=5))

        scenes_dict[scene["id"]] = {
            "id": scene["id"],
            "startSec": start_sec,
            "endSec": end_sec,
            "durationSec": round(end_sec - start_sec, 3),
            "startFrame": s_frame,
            "endFrame": e_frame,
            "durationFrames": e_frame - s_frame,
            "speechDur": round(speech_dur, 3),
        }

    total_frames = cursor_frame
    total_seconds = round(total_frames / FPS, 3)
    total_samples = int(round(total_seconds * SR))
    full_voice = np.zeros(total_samples, dtype=np.int16)

    for idx, scene, wav_path, speech_dur, speech_start_sec in synthesized:
        with wave.open(wav_path, "rb") as w:
            pcm = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16)
        start_sample = int(round(speech_start_sec * SR))
        end_sample = min(total_samples, start_sample + len(pcm))
        seg_len = end_sample - start_sample
        seg_pcm = pcm[:seg_len].astype(np.float64)
        if idx == len(SCENES) - 1 and seg_len > int(0.85 * SR):
            fade_n = int(0.85 * SR)
            seg_pcm[-fade_n:] *= np.linspace(1.0, 0.0, fade_n) ** 1.4
        full_voice[start_sample:end_sample] = np.int16(np.clip(seg_pcm, -32768, 32767))

    voice_wav = os.path.join(AUDIO_DIR, "voiceover.wav")
    with wave.open(voice_wav, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(full_voice.tobytes())

    transition_marks = [max(0.5, s["startSec"]) for s in scenes_dict.values()]
    bg_wav = os.path.join(AUDIO_DIR, "bg_music.wav")
    music_arr = generate_space_music(total_seconds, full_voice, bg_wav, transition_marks)

    # Mix final_mix.wav
    voice_f = full_voice.astype(np.float64) / 32768.0
    final_mix = np.clip(voice_f + music_arr, -0.96, 0.96)
    final_mix_wav = os.path.join(AUDIO_DIR, "final_mix.wav")
    save_wav(final_mix_wav, final_mix)

    srt_path = os.path.join(OUTPUT_DIR, "subtitles.srt")
    with open(srt_path, "w", encoding="utf-8") as f:
        for i, chunk in enumerate(subtitle_chunks, 1):
            text_line = " ".join(w["word"] for w in chunk["words"])
            f.write(f"{i}\n")
            f.write(f"{format_srt_time(chunk['startSec'])} --> {format_srt_time(chunk['endSec'])}\n")
            f.write(f"{text_line}\n\n")

    manifest = {
        "fps": FPS,
        "totalFrames": total_frames,
        "totalSeconds": total_seconds,
        "scenes": scenes_dict,
        "chunks": subtitle_chunks,
    }
    json_path = os.path.join(DATA_DIR, "gaganyaanAudioManifest.json")
    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)

    print(f"Generated Gaganyaan audio: {total_seconds:.2f}s ({total_frames} frames @ {FPS}fps)", flush=True)
    for k, s in scenes_dict.items():
        print(f"  {k:8s}: {s['startFrame']:4d} -> {s['endFrame']:4d} ({s['startSec']:.2f}s - {s['endSec']:.2f}s), speech={s['speechDur']:.2f}s", flush=True)


if __name__ == "__main__":
    main()
