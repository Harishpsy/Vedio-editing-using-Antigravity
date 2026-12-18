import json
import os
import subprocess
import wave
import numpy as np
import imageio_ffmpeg

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(ROOT, "public", "assets", "audio", "chess2026")
OUTPUT_DIR = os.path.join(ROOT, "output", "chess-2026")
DATA_DIR = os.path.join(ROOT, "src", "data")
os.makedirs(AUDIO_DIR, exist_ok=True)
os.makedirs(OUTPUT_DIR, exist_ok=True)
os.makedirs(DATA_DIR, exist_ok=True)

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
os.environ["PATH"] = os.path.dirname(FFMPEG) + os.pathsep + os.environ.get("PATH", "")
os.environ.setdefault("HF_HOME", r"E:\.hf_cache")

# Shashmitha cloned voice derived from voices/shashmitha/shashmitha_raw.wav
REF_VOICE = os.path.join(ROOT, "voices", "shashmitha", "shashmitha_ref_10s.wav")
REF_TEXT = (
    "Hello aspirants, we are having a banking awareness course which is a one-stop "
    "solution for the banking awareness as it covers both current and static banking."
)
_F5_MODEL = None

FPS = 30
SR = 44100
F5_SPEED = 0.96  # Natural, relaxed reading speed — ZERO artificial acceleration!

# Tightened natural script to stay comfortably under 70 seconds at 1.0x reading speed.
# All detailed infographic figures remain visible on screen.
# Note: Panel 04 (About Javokhir Sindarov) is STRICTLY EXCLUDED.
SCENES = [
    {
        "id": "scene1",
        "wav_file": None,
        "fixed_dur": 2.6,
        "lead_in": 0.0,
        "tail_pad": 0.0,
        "text": "",
        "tts_text": "",
        "gold_keywords": [],
        "cyan_keywords": [],
    },
    {
        "id": "scene2",
        "wav_file": "seg_02_v2.wav",
        "lead_in": 0.25,
        "tail_pad": 0.35,
        "text": "At the 2026 World Chess Championship, Javokhir Sindarov defeated D Gukesh 7.5 – 5.5 to become the 19th World Champion.",
        "tts_text": "At the 2026 World Chess Championship, Javokhir Sindarov defeated D Gukesh seven point five to five point five, to become the nineteenth World Champion.",
        "gold_keywords": ["Javokhir Sindarov", "D Gukesh", "7.5 – 5.5", "19th World Champion"],
        "cyan_keywords": ["2026 World Chess Championship"],
    },
    {
        "id": "scene3",
        "wav_file": "seg_03_v2.wav",
        "lead_in": 0.25,
        "tail_pad": 0.35,
        "text": "Held 22 November – 12 December 2026 at Geneva's Fondation Martin Bodmer, Sindarov won 7.5 – 5.5 across 14 games.",
        "tts_text": "Held twenty-second November to twelfth December 2026 at Geneva's Fondation Martin Bodmer, Sindarov won seven point five to five point five across fourteen games.",
        "gold_keywords": ["22 November – 12 December 2026", "7.5 – 5.5", "14 games"],
        "cyan_keywords": ["Geneva's", "Fondation Martin Bodmer", "Sindarov"],
    },
    {
        "id": "scene4",
        "wav_file": "seg_04_v2.wav",
        "lead_in": 0.25,
        "tail_pad": 0.35,
        "text": "Sindarov is Uzbekistan's first match-play champion and the second-youngest undisputed winner after Carlsen. Switzerland hosted again since 2004.",
        "tts_text": "Sindarov is Uzbekistan's first match-play champion, and the second-youngest undisputed winner after Carlsen. Switzerland hosted again since two thousand four.",
        "gold_keywords": ["first match-play champion", "second-youngest undisputed winner", "2004"],
        "cyan_keywords": ["Sindarov", "Uzbekistan's", "Carlsen", "Switzerland"],
    },
    {
        "id": "scene5",
        "wav_file": "seg_05_v2.wav",
        "lead_in": 0.25,
        "tail_pad": 0.35,
        "text": "In the world rankings, Carlsen leads with 2,840, ahead of Nakamura and Caruana. Sindarov is fourth, and Gukesh is 28th.",
        "tts_text": "In the world rankings, Carlsen leads with two thousand eight hundred forty, ahead of Nakamura and Caruana. Sindarov is fourth, and Gukesh is twenty-eighth.",
        "gold_keywords": ["2,840", "fourth", "28th"],
        "cyan_keywords": ["Carlsen", "Nakamura", "Caruana", "Sindarov", "Gukesh"],
    },
    {
        "id": "scene6",
        "wav_file": "seg_06_v2.wav",
        "lead_in": 0.25,
        "tail_pad": 0.35,
        "text": "The prize fund was USD 2.5 Million: USD 1.45 Million for Sindarov, USD 1.05 Million for Gukesh, and USD 200,000 per win.",
        "tts_text": "The prize fund was two point five million dollars: one point four five million for Sindarov, one point zero five million for Gukesh, and two hundred thousand per win.",
        "gold_keywords": ["USD 2.5 Million", "USD 1.45 Million", "USD 1.05 Million", "USD 200,000"],
        "cyan_keywords": ["Sindarov", "Gukesh"],
    },
    {
        "id": "scene7",
        "wav_file": "seg_07_v2.wav",
        "lead_in": 0.25,
        "tail_pad": 0.35,
        "text": "Founded in 1924 in Lausanne, Switzerland, FIDE is led by Arkady Dvorkovich. Its motto: Gens una sumus, We Are One Family.",
        "tts_text": "Founded in nineteen twenty-four in Lausanne, Switzerland, FIDE is led by Arkady Dvorkovich. Its motto: Gens una sumus, We Are One Family.",
        "gold_keywords": ["1924", "Lausanne, Switzerland", "Arkady Dvorkovich"],
        "cyan_keywords": ["FIDE", "Gens una sumus", "We Are One Family"],
    },
    {
        "id": "scene8",
        "wav_file": "seg_08_ending.wav",  # reuse cached natural-speed ending!
        "lead_in": 0.25,
        "tail_pad": 1.05,
        "text": "Follow CareersCloud for more current affairs.",
        "tts_text": "Follow CareersCloud for more current affairs.",
        "gold_keywords": ["CareersCloud"],
        "cyan_keywords": ["current affairs"],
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


def convert_to_wav(src_audio: str, dst_wav: str):
    af = (
        "silenceremove=start_periods=1:start_duration=0.04:start_threshold=-45dB,"
        "areverse,silenceremove=start_periods=1:start_duration=0.05:start_threshold=-45dB,areverse"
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


def normalize_wav_rms(wav_path: str, target_rms: float = 0.082):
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

    if not os.path.exists(wav_path):
        print(f"Synthesizing {scene['id']} ({scene['wav_file']}) at natural speed {F5_SPEED}...")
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
        # NO atempo speedup — pure natural Shashmitha reading speed!
        convert_to_wav(raw_wav, wav_path)
        if os.path.exists(raw_wav):
            os.remove(raw_wav)
        normalize_wav_rms(wav_path, target_rms=0.082)

    dur = get_audio_duration(wav_path)
    return wav_path, dur


def build_word_timings(text: str, speech_start: float, speech_dur: float, gold_kws: list[str], cyan_kws: list[str]):
    words = text.split()
    if not words:
        return []

    weights = []
    for w in words:
        base = max(len(w.strip(".,;:!?'\"–—-")), 2) * 0.75 + 2.2
        if w.endswith((".", "!", "?")):
            base += 4.0
        elif w.endswith((",", ";", ":", "–")):
            base += 2.2
        weights.append(base)
    total_w = sum(weights)

    lower_words = [w.lower().strip(".,;:!?\"–—") for w in words]

    def mark_phrase(kws, tag, tags):
        for kw in kws:
            kw_tokens = [tok.lower().strip(".,;:!?\"–—") for tok in kw.split()]
            klen = len(kw_tokens)
            for i in range(len(lower_words) - klen + 1):
                ok = True
                for j in range(klen):
                    if kw_tokens[j] == "" or lower_words[i + j] != kw_tokens[j]:
                        ok = False
                        break
                if ok:
                    for j in range(klen):
                        if tags[i + j] == "normal":
                            tags[i + j] = tag

    tags = ["normal"] * len(words)
    mark_phrase(gold_kws, "gold", tags)
    mark_phrase(cyan_kws, "cyan", tags)

    result = []
    cur_t = speech_start
    for w, wt, tag in zip(words, weights, tags):
        wdur = speech_dur * (wt / total_w)
        result.append({
            "word": w,
            "startSec": round(cur_t, 3),
            "endSec": round(cur_t + wdur, 3),
            "startFrame": int(round(cur_t * FPS)),
            "endFrame": int(round((cur_t + wdur) * FPS)),
            "color": tag,
        })
        cur_t += wdur

    chunks = []
    cur_chunk = []
    for item in result:
        cur_chunk.append(item)
        ends_sentence = item["word"].endswith((".", "!", "?"))
        ends_clause = item["word"].endswith((",", ";", ":")) and len(cur_chunk) >= 5
        if ends_sentence or ends_clause or len(cur_chunk) >= 8:
            chunks.append({
                "startSec": cur_chunk[0]["startSec"],
                "endSec": cur_chunk[-1]["endSec"],
                "startFrame": cur_chunk[0]["startFrame"],
                "endFrame": cur_chunk[-1]["endFrame"],
                "words": cur_chunk,
            })
            cur_chunk = []
    if cur_chunk:
        chunks.append({
            "startSec": cur_chunk[0]["startSec"],
            "endSec": cur_chunk[-1]["endSec"],
            "startFrame": cur_chunk[0]["startFrame"],
            "endFrame": cur_chunk[-1]["endFrame"],
            "words": cur_chunk,
        })
    return chunks


def generate_bg_music(total_sec: float, out_wav: str, transition_marks: list[float]):
    n = int(round(total_sec * SR))
    t = np.linspace(0, total_sec, n, endpoint=False)

    chords = [
        (73.42, 146.83, 220.00, 261.63, 349.23),
        (58.27, 116.54, 174.61, 220.00, 293.66),
        (98.00, 146.83, 196.00, 233.08, 293.66),
        (55.00, 110.00, 164.81, 220.00, 277.18),
        (73.42, 146.83, 220.00, 293.66, 349.23),
        (65.41, 130.81, 196.00, 261.63, 329.63),
        (58.27, 116.54, 174.61, 233.08, 293.66),
        (55.00, 110.00, 164.81, 207.65, 277.18),
    ]
    chord_len = total_sec / len(chords)
    chord_idx = np.minimum((t // chord_len).astype(int), len(chords) - 1)
    local_t = t % chord_len
    env_chord = np.sin(np.pi * np.clip(local_t / chord_len, 0, 1)) ** 0.36

    freqs = [np.array([chords[k][i] for k in chord_idx]) for i in range(5)]
    phases = [2 * np.pi * np.cumsum(f) / SR for f in freqs]

    vibrato = 1.0 + 0.002 * np.sin(2 * np.pi * 4.6 * t)
    strings = (
        0.42 * np.sin(phases[0])
        + 0.28 * np.sin(phases[1] * vibrato)
        + 0.14 * np.sin(phases[1] * 2.0)
        + 0.22 * np.sin(phases[2])
        + 0.14 * np.sin(phases[3])
        + 0.10 * np.sin(phases[4])
    ) * env_chord

    intensity = np.clip(0.45 + 0.55 * (t / total_sec), 0.45, 1.0)
    beat_t = t % 0.60
    sub_bass = np.exp(-beat_t * 10.5) * np.sin(2 * np.pi * 65.41 * t) * 0.20 * intensity
    tick_t = t % 1.20
    tick = np.exp(-tick_t * 85.0) * np.sin(2 * np.pi * 1950.0 * t) * 0.025 * intensity

    swell = np.zeros_like(t)
    for mark in transition_marks:
        dist = np.abs(t - mark)
        swell += np.exp(-(dist ** 2) / 0.55) * 0.28

    mix = (strings * (0.68 + 0.14 * intensity) + sub_bass + tick) * (1.0 + swell)
    fade_in = np.minimum(1.0, t / 0.8)
    fade_out = np.minimum(1.0, np.maximum(0.0, (total_sec - t) / 2.6)) ** 1.4
    mix = mix * fade_in * fade_out

    peak = np.max(np.abs(mix)) or 1.0
    mix = (mix / peak) * 0.042
    save_wav(out_wav, mix)


def generate_sfx():
    t_clk = np.linspace(0, 0.14, int(0.14 * SR), endpoint=False)
    rng = np.random.default_rng(77)
    knock = (
        0.65 * np.sin(2 * np.pi * 420.0 * t_clk) * np.exp(-t_clk * 65.0)
        + 0.35 * np.sin(2 * np.pi * 1120.0 * t_clk) * np.exp(-t_clk * 95.0)
        + 0.20 * rng.normal(0, 1, len(t_clk)) * np.exp(-t_clk * 120.0)
    )
    knock = knock / (np.max(np.abs(knock)) or 1.0) * 0.38
    save_wav(os.path.join(AUDIO_DIR, "sfx_chess_move.wav"), knock)

    t_imp = np.linspace(0, 0.68, int(0.68 * SR), endpoint=False)
    imp_freq = 112.0 * np.exp(-t_imp * 4.5) + 38.0
    imp_phase = 2 * np.pi * np.cumsum(imp_freq) / SR
    impact = np.sin(imp_phase) * np.exp(-t_imp * 5.6) * np.minimum(1.0, t_imp / 0.010)
    save_wav(os.path.join(AUDIO_DIR, "sfx_impact.wav"), impact * 0.54)

    t_hud = np.linspace(0, 0.30, int(0.30 * SR), endpoint=False)
    hud = (
        0.55 * np.sin(2 * np.pi * 880.0 * t_hud)
        + 0.35 * np.sin(2 * np.pi * 1318.5 * t_hud)
    ) * np.exp(-t_hud * 13.0) * np.minimum(1.0, t_hud / 0.008)
    save_wav(os.path.join(AUDIO_DIR, "sfx_hud.wav"), hud * 0.30)

    t_who = np.linspace(0, 0.42, int(0.42 * SR), endpoint=False)
    noise = rng.normal(0, 1, len(t_who))
    kernel = np.ones(34) / 34.0
    smooth = np.convolve(noise, kernel, mode="same")
    env = np.sin(np.pi * t_who / 0.42) ** 1.5
    whoosh = (smooth * env) / (np.max(np.abs(smooth * env)) or 1.0) * 0.24
    save_wav(os.path.join(AUDIO_DIR, "sfx_whoosh.wav"), whoosh)


def format_srt_time(sec: float) -> str:
    ms = int(round((sec % 1) * 1000))
    total_s = int(sec)
    s = total_s % 60
    m = (total_s // 60) % 60
    h = total_s // 3600
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def main():
    cur_sec = 0.0
    segments_to_place = []
    timeline_scenes = {}
    subtitle_chunks = []
    transition_marks = []

    for sc in SCENES:
        start_sec = round(cur_sec, 3)
        if sc["wav_file"] is None:
            dur = sc["fixed_dur"]
            speech_dur = 0.0
            end_sec = round(start_sec + dur, 3)
        else:
            wav_path, speech_dur = synth_scene(sc)
            speech_start = start_sec + sc["lead_in"]
            total_sc_dur = sc["lead_in"] + speech_dur + sc["tail_pad"]
            end_sec = round(start_sec + total_sc_dur, 3)
            segments_to_place.append((wav_path, speech_start))

            chunks = build_word_timings(
                sc["text"],
                speech_start,
                speech_dur,
                sc["gold_keywords"],
                sc["cyan_keywords"],
            )
            subtitle_chunks.extend(chunks)

        if start_sec > 0.1:
            transition_marks.append(start_sec)

        timeline_scenes[sc["id"]] = {
            "id": sc["id"],
            "startSec": start_sec,
            "endSec": end_sec,
            "startFrame": int(round(start_sec * FPS)),
            "endFrame": int(round(end_sec * FPS)),
            "speechDur": round(speech_dur, 3),
        }
        print(f"  [{sc['id']}] {start_sec:.2f}s -> {end_sec:.2f}s (dur={end_sec - start_sec:.2f}s, speech={speech_dur:.2f}s)")
        cur_sec = end_sec

    total_seconds = round(cur_sec, 3)
    total_frames = int(round(total_seconds * FPS))
    total_samples = int(round(total_seconds * SR))

    full_vo = np.zeros(total_samples, dtype=np.float64)
    for wav_path, speech_start in segments_to_place:
        with wave.open(wav_path, "rb") as w:
            seg = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768.0
        s_idx = int(round(speech_start * SR))
        e_idx = min(total_samples, s_idx + len(seg))
        full_vo[s_idx:e_idx] += seg[: e_idx - s_idx]

    vo_wav = os.path.join(AUDIO_DIR, "voiceover.wav")
    save_wav(vo_wav, full_vo)

    bg_wav = os.path.join(AUDIO_DIR, "bg_music.wav")
    generate_bg_music(total_seconds, bg_wav, transition_marks)
    generate_sfx()

    srt_path = os.path.join(OUTPUT_DIR, "subtitles.srt")
    with open(srt_path, "w", encoding="utf-8") as f:
        for i, ch in enumerate(subtitle_chunks, 1):
            line = " ".join(w["word"] for w in ch["words"])
            f.write(f"{i}\n{format_srt_time(ch['startSec'])} --> {format_srt_time(ch['endSec'])}\n{line}\n\n")

    timeline_obj = {
        "fps": FPS,
        "totalSeconds": total_seconds,
        "totalFrames": total_frames,
        "scenes": timeline_scenes,
        "subtitles": subtitle_chunks,
    }
    ts_path = os.path.join(DATA_DIR, "chessTimeline.ts")
    with open(ts_path, "w", encoding="utf-8") as f:
        f.write("// Auto-generated by scripts/generate_chess_audio.py\n")
        f.write("export const CHESS_TIMELINE = ")
        f.write(json.dumps(timeline_obj, indent=2))
        f.write(" as const;\n")

    print(f"\nDONE! Total duration: {total_seconds:.2f}s ({total_frames} frames) at NATURAL 1.0x reading speed!")


if __name__ == "__main__":
    main()
