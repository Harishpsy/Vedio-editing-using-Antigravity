"""
Automated Voiceover, Music Mixing, Word-Level Subtitle Alignment & Manifest Generator
for the 4-Part AffairsCloud CMs & Governors Reels Series.
Uses Shashmitha F5-TTS + faster_whisper + imageio_ffmpeg.
"""
import json
import os
import re
import shutil
import subprocess
import wave
import numpy as np
import imageio_ffmpeg

BASE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ROOT = os.path.dirname(BASE)

PLAN_JSON = os.path.join(BASE, "02_Content", "narration_plan.json")
EXTRACTED_JSON = os.path.join(BASE, "02_Content", "Extracted_Source_Data.json")
AUDIO_WORK = os.path.join(ROOT, "public", "assets", "audio", "cm_governors")
OUT_AUDIO = os.path.join(BASE, "03_Audio")
OUT_SUBS = os.path.join(BASE, "04_Subtitles")
MANIFEST_OUT = os.path.join(ROOT, "src", "data", "cmGovernorsManifest.json")
BG_MUSIC_SRC = os.path.join(ROOT, "public", "assets", "audio", "bg_music.wav")

os.makedirs(AUDIO_WORK, exist_ok=True)
os.makedirs(os.path.join(OUT_AUDIO, "Background_Music"), exist_ok=True)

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
F5_NFE = 10  # Balanced speed & crisp natural quality on CPU

FPS = 30
SR = 44100

_F5_MODEL = None
_WHISPER = None


def get_f5():
    global _F5_MODEL
    if _F5_MODEL is None:
        import torch
        import torchaudio
        import soundfile as sf

        def _sf_load(uri, *args, **kwargs):
            data, sr = sf.read(str(uri), dtype="float32")
            t = torch.from_numpy(data)
            if t.ndim == 1:
                t = t.unsqueeze(0)
            else:
                t = t.T
            return t, sr

        torchaudio.load = _sf_load
        from f5_tts.api import F5TTS
        device = "cuda" if torch.cuda.is_available() else "cpu"
        print(f"Loading F5-TTS on {device} (nfe={F5_NFE}, speed={F5_SPEED})...", flush=True)
        _F5_MODEL = F5TTS(device=device)
    return _F5_MODEL


def get_whisper():
    global _WHISPER
    if _WHISPER is None:
        from faster_whisper import WhisperModel
        print("Loading faster_whisper base model for word alignment...", flush=True)
        _WHISPER = WhisperModel("base", device="cpu", compute_type="int8")
    return _WHISPER


def synth_segment(text: str, wav_path: str):
    if os.path.exists(wav_path) and os.path.getsize(wav_path) > 4000:
        return
    raw_tmp = wav_path + ".raw.wav"
    model = get_f5()
    model.infer(
        ref_file=REF_VOICE,
        ref_text=REF_TEXT,
        gen_text=text,
        file_wave=raw_tmp,
        nfe_step=F5_NFE,
        speed=F5_SPEED,
        seed=42,
        remove_silence=True,
    )
    # Normalize to 44.1kHz mono 16-bit PCM with gentle loudness norm
    subprocess.run(
        [
            FFMPEG, "-y", "-i", raw_tmp,
            "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
            "-ar", str(SR), "-ac", "1", "-sample_fmt", "s16",
            wav_path,
        ],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    if os.path.exists(raw_tmp):
        os.remove(raw_tmp)


def wav_duration(wav_path: str) -> float:
    with wave.open(wav_path, "rb") as w:
        return w.getnframes() / float(w.getframerate())


def read_wav_float(wav_path: str) -> np.ndarray:
    with wave.open(wav_path, "rb") as w:
        sr = w.getframerate()
        ch = w.getnchannels()
        frames = w.readframes(w.getnframes())
    arr = np.frombuffer(frames, dtype=np.int16).astype(np.float32) / 32768.0
    if ch > 1:
        arr = arr.reshape(-1, ch).mean(axis=1)
    if sr != SR:
        # Simple linear resample if needed
        x_old = np.linspace(0, 1, len(arr))
        x_new = np.linspace(0, 1, int(len(arr) * SR / sr))
        arr = np.interp(x_new, x_old, arr).astype(np.float32)
    return arr


def write_wav_stereo(path: str, left: np.ndarray, right: np.ndarray):
    stereo = np.stack([left, right], axis=1)
    stereo = np.clip(stereo, -0.98, 0.98)
    pcm = (stereo * 32767.0).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def build_highlight_sets(extracted: dict) -> tuple[set[str], set[str]]:
    gold_phrases = {
        "affairscloud", "careerscloud", "chief minister", "chief ministers",
        "governor", "governors", "lieutenant governor", "administrator",
        "union territory", "union territories", "capital",
        "banking", "ssc", "upsc",
        "northern india", "central india", "western india",
        "southern india", "eastern india", "north-eastern india",
        "sri vijaya puram", "port blair", "bhararisain", "gairsain", "dehradun",
    }
    for s in extracted["states"]:
        for field in (s["name"], s["capital"], s["chief_minister"], s["governor"]):
            if field:
                gold_phrases.add(field.lower())
    for u in extracted["union_territories"]:
        for field in (u["name"], u["capital"], u.get("chief_minister"), u.get("governor_or_lg"), u.get("administrator")):
            if field:
                gold_phrases.add(field.lower())

    gold_words = set()
    stop = {"and", "of", "the", "in", "for", "to", "a", "an", "is", "are", "all", "part", "your", "more", "next", "with"}
    for ph in gold_phrases:
        for tok in re.findall(r"[a-zA-Z]+", ph.lower()):
            if len(tok) > 1 and tok not in stop:
                gold_words.add(tok)

    cyan_words = {"28", "8", "1", "2", "3", "4", "one", "two", "three", "four"}
    return gold_words, cyan_words


def word_tone(word: str, gold_words: set[str], cyan_words: set[str]) -> str:
    clean = re.sub(r"[^a-zA-Z0-9]", "", word).lower()
    if not clean:
        return "normal"
    if clean.isdigit() or clean in cyan_words:
        return "cyan"
    if clean in gold_words:
        return "gold"
    return "normal"


def align_words(wav_path: str, text: str, seg_start_sec: float, gold_words: set[str], cyan_words: set[str]) -> list[dict]:
    dur = wav_duration(wav_path)
    words = text.split()
    if not words:
        return []

    whisper = get_whisper()
    segments, _ = whisper.transcribe(wav_path, word_timestamps=True, language="en")
    w_times = []
    for seg in segments:
        if seg.words:
            for w in seg.words:
                w_times.append((w.start, w.end))

    # Map cleanly to original display words so spelling matches source 100%
    out = []
    if len(w_times) == len(words):
        for w, (ws, we) in zip(words, w_times):
            s_sec = seg_start_sec + ws
            e_sec = seg_start_sec + max(we, ws + 0.08)
            out.append({
                "text": w,
                "startFrame": int(round(s_sec * FPS)),
                "endFrame": int(round(e_sec * FPS)),
                "tone": word_tone(w, gold_words, cyan_words),
            })
    else:
        # Proportional fallback anchored to actual speech window
        speech_start = w_times[0][0] if w_times else 0.04
        speech_end = w_times[-1][1] if w_times else max(dur - 0.04, 0.25)
        span = max(0.25, speech_end - speech_start)
        weights = [max(2, len(re.sub(r"[^a-zA-Z0-9]", "", w))) for w in words]
        total_w = sum(weights)
        cur = speech_start
        for w, wt in zip(words, weights):
            w_dur = span * (wt / total_w)
            s_sec = seg_start_sec + cur
            e_sec = seg_start_sec + cur + w_dur
            cur += w_dur
            out.append({
                "text": w,
                "startFrame": int(round(s_sec * FPS)),
                "endFrame": int(round(e_sec * FPS)),
                "tone": word_tone(w, gold_words, cyan_words),
            })

    # Chunk into 5-7 words per subtitle pill
    chunks = []
    max_words = 6
    for i in range(0, len(out), max_words):
        grp = out[i : i + max_words]
        chunks.append({
            "startFrame": grp[0]["startFrame"],
            "endFrame": grp[-1]["endFrame"] + 4,
            "words": grp,
        })
    return chunks


def fmt_srt_time(sec: float) -> str:
    ms = int(round(sec * 1000))
    h = ms // 3600000
    ms %= 3600000
    m = ms // 60000
    ms %= 60000
    s = ms // 1000
    ms %= 1000
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def main():
    with open(PLAN_JSON, "r", encoding="utf-8") as f:
        plan = json.load(f)
    with open(EXTRACTED_JSON, "r", encoding="utf-8") as f:
        extracted = json.load(f)

    gold_words, cyan_words = build_highlight_sets(extracted)

    if os.path.exists(BG_MUSIC_SRC):
        bg_mono = read_wav_float(BG_MUSIC_SRC)
        shutil.copy2(BG_MUSIC_SRC, os.path.join(OUT_AUDIO, "Background_Music", "bg_music.wav"))
    else:
        bg_mono = np.zeros(SR * 30, dtype=np.float32)

    manifest = {
        "fps": FPS,
        "seriesTitle": plan["series_title"],
        "reels": {},
    }

    for reel in plan["reels"]:
        part_id = reel["id"]
        print(f"\n=== Generating Audio for {part_id}: {reel['title']} ===", flush=True)
        cursor_sec = 0.0
        scene_entries = []
        all_chunks = []
        srt_lines = []
        srt_idx = 1

        # First pass: synthesize & compute exact dynamic timeline
        for idx, sc in enumerate(reel["scenes"]):
            wav_path = os.path.join(AUDIO_WORK, f"{sc['id']}.wav")
            print(f"  [{idx+1}/{len(reel['scenes'])}] {sc['id']}: {sc['title']}", flush=True)
            synth_segment(sc["narration"], wav_path)
            dur = wav_duration(wav_path)
            lead = float(sc.get("lead_in", 0.20))
            tail = float(sc.get("tail_pad", 0.40))
            sc_dur = lead + dur + tail
            start_frame = int(round(cursor_sec * FPS))
            end_frame = int(round((cursor_sec + sc_dur) * FPS))
            dur_frames = max(15, end_frame - start_frame)

            chunks = align_words(wav_path, sc["narration"], cursor_sec + lead, gold_words, cyan_words)
            all_chunks.extend(chunks)

            for ch in chunks:
                s_t = fmt_srt_time(ch["startFrame"] / FPS)
                e_t = fmt_srt_time(ch["endFrame"] / FPS)
                txt = " ".join(w["text"] for w in ch["words"])
                srt_lines.append(f"{srt_idx}\n{s_t} --> {e_t}\n{txt}\n")
                srt_idx += 1

            scene_entries.append({
                "id": sc["id"],
                "type": sc["type"],
                "title": sc["title"],
                "data": sc.get("data"),
                "startFrame": start_frame,
                "durationFrames": dur_frames,
                "wavFile": f"assets/audio/cm_governors/{sc['id']}.wav",
                "voiceStartSec": round(cursor_sec + lead, 3),
                "voiceDurSec": round(dur, 3),
                "_wav_path": wav_path,
                "_lead": lead,
                "_sc_start": cursor_sec,
            })
            cursor_sec += sc_dur

        total_frames = int(round(cursor_sec * FPS))
        total_samples = int(round((total_frames / FPS) * SR))

        # Mix voiceover + ducked background music
        voice_track = np.zeros(total_samples, dtype=np.float32)
        duck_env = np.ones(total_samples, dtype=np.float32)
        for se in scene_entries:
            arr = read_wav_float(se["_wav_path"])
            start_samp = int(round(se["voiceStartSec"] * SR))
            end_samp = min(total_samples, start_samp + len(arr))
            voice_track[start_samp:end_samp] += arr[: end_samp - start_samp]
            duck_s = max(0, start_samp - int(0.12 * SR))
            duck_e = min(total_samples, end_samp + int(0.15 * SR))
            duck_env[duck_s:duck_e] = 0.28

        # Tile bg music
        reps = (total_samples // len(bg_mono)) + 2
        bg_tiled = np.tile(bg_mono, reps)[:total_samples] * 0.14 * duck_env
        # Fade in/out music
        fade_in = min(int(1.0 * SR), total_samples)
        fade_out = min(int(1.2 * SR), total_samples)
        bg_tiled[:fade_in] *= np.linspace(0.0, 1.0, fade_in, dtype=np.float32)
        bg_tiled[-fade_out:] *= np.linspace(1.0, 0.0, fade_out, dtype=np.float32)

        mix = voice_track * 0.92 + bg_tiled
        mix_wav = os.path.join(AUDIO_WORK, f"{part_id}_mix.wav")
        write_wav_stereo(mix_wav, mix, mix)

        # Export MP3 voiceover+mix to 03_Audio/
        mp3_out = os.path.join(OUT_AUDIO, f"Voiceover_{part_id}.mp3")
        subprocess.run(
            [FFMPEG, "-y", "-i", mix_wav, "-b:a", "192k", mp3_out],
            check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        )

        # Export SRT
        srt_out = os.path.join(OUT_SUBS, f"Subtitles_{part_id}.srt")
        with open(srt_out, "w", encoding="utf-8") as f:
            f.write("\n".join(srt_lines))

        # Strip internal keys before saving manifest
        clean_scenes = [
            {k: v for k, v in se.items() if not k.startswith("_")}
            for se in scene_entries
        ]
        manifest["reels"][part_id] = {
            "part": reel["part"],
            "title": reel["title"],
            "subtitle": reel["subtitle"],
            "theme": reel["theme"],
            "durationInFrames": total_frames,
            "durationSec": round(total_frames / FPS, 2),
            "audioFile": f"assets/audio/cm_governors/{part_id}_mix.wav",
            "scenes": clean_scenes,
            "subtitleChunks": all_chunks,
        }
        print(f"  -> {part_id}: {total_frames / FPS:.1f}s ({total_frames} frames), {len(all_chunks)} subtitle chunks", flush=True)

    with open(MANIFEST_OUT, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2, ensure_ascii=False)
    print(f"\nSaved manifest -> {MANIFEST_OUT}", flush=True)


if __name__ == "__main__":
    main()
