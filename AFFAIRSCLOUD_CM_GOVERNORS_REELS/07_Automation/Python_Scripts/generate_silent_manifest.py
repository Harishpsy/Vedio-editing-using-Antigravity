"""
Generates dynamic readability-driven timelines, background music tracks,
SRT caption files, and src/data/cmGovernorsManifest.json WITHOUT TTS voiceover.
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
FPS = 30
SR = 44100


def read_wav_float(wav_path: str) -> np.ndarray:
    with wave.open(wav_path, "rb") as w:
        sr = w.getframerate()
        ch = w.getnchannels()
        frames = w.readframes(w.getnframes())
    arr = np.frombuffer(frames, dtype=np.int16).astype(np.float32) / 32768.0
    if ch > 1:
        arr = arr.reshape(-1, ch).mean(axis=1)
    if sr != SR:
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

    cyan_words = {"28", "8", "1", "2", "3", "4"}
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


def scene_duration_sec(sc: dict) -> float:
    t = sc["type"]
    words = len(sc["narration"].split())
    if t == "intro_3d":
        return 4.2
    if t == "glance_3d":
        return 4.0
    if t == "part_intro":
        return 3.4
    if t == "revision_quiz":
        return 6.0
    if t in ("part_outro", "brand_closing"):
        return 4.0
    # State & UT cards: enough time to read State/UT, Capital, CM, Governor comfortably
    return round(max(4.4, min(5.6, 2.4 + words * 0.16)), 2)


def make_chunks(text: str, start_sec: float, dur_sec: float, gold_words: set[str], cyan_words: set[str]) -> list[dict]:
    words = text.split()
    if not words:
        return []
    lead = 0.25
    span = max(1.0, dur_sec - 0.55)
    weights = [max(2, len(re.sub(r"[^a-zA-Z0-9]", "", w))) for w in words]
    total_w = sum(weights)
    cur = start_sec + lead
    out = []
    for w, wt in zip(words, weights):
        w_dur = span * (wt / total_w)
        out.append({
            "text": w,
            "startFrame": int(round(cur * FPS)),
            "endFrame": int(round((cur + w_dur) * FPS)),
            "tone": word_tone(w, gold_words, cyan_words),
        })
        cur += w_dur

    chunks = []
    for i in range(0, len(out), 6):
        grp = out[i : i + 6]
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
        cursor_sec = 0.0
        scene_entries = []
        all_chunks = []
        srt_lines = []
        srt_idx = 1

        for sc in reel["scenes"]:
            sc_dur = scene_duration_sec(sc)
            start_frame = int(round(cursor_sec * FPS))
            end_frame = int(round((cursor_sec + sc_dur) * FPS))
            dur_frames = max(15, end_frame - start_frame)

            chunks = make_chunks(sc["narration"], cursor_sec, sc_dur, gold_words, cyan_words)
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
            })
            cursor_sec += sc_dur

        total_frames = int(round(cursor_sec * FPS))
        total_samples = int(round((total_frames / FPS) * SR))

        reps = (total_samples // len(bg_mono)) + 2
        bg_tiled = np.tile(bg_mono, reps)[:total_samples] * 0.34
        fade_in = min(int(1.0 * SR), total_samples)
        fade_out = min(int(1.4 * SR), total_samples)
        bg_tiled[:fade_in] *= np.linspace(0.0, 1.0, fade_in, dtype=np.float32)
        bg_tiled[-fade_out:] *= np.linspace(1.0, 0.0, fade_out, dtype=np.float32)

        mix_wav = os.path.join(AUDIO_WORK, f"{part_id}_mix.wav")
        write_wav_stereo(mix_wav, bg_tiled, bg_tiled)

        mp3_out = os.path.join(OUT_AUDIO, f"Audio_Track_{part_id}.mp3")
        subprocess.run(
            [FFMPEG, "-y", "-i", mix_wav, "-b:a", "192k", mp3_out],
            check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        )

        srt_out = os.path.join(OUT_SUBS, f"Subtitles_{part_id}.srt")
        with open(srt_out, "w", encoding="utf-8") as f:
            f.write("\n".join(srt_lines))

        manifest["reels"][part_id] = {
            "part": reel["part"],
            "title": reel["title"],
            "subtitle": reel["subtitle"],
            "theme": reel["theme"],
            "durationInFrames": total_frames,
            "durationSec": round(total_frames / FPS, 2),
            "audioFile": f"assets/audio/cm_governors/{part_id}_mix.wav",
            "scenes": scene_entries,
            "subtitleChunks": all_chunks,
        }
        print(f"Prepared {part_id}: {total_frames / FPS:.1f}s ({total_frames} frames), {len(scene_entries)} scenes")

    with open(MANIFEST_OUT, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2, ensure_ascii=False)
    print(f"Saved manifest -> {MANIFEST_OUT}")


if __name__ == "__main__":
    main()
