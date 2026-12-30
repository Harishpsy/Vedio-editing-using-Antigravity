"""
Fast standalone Whisper word-level resync bypassing PyAV `metadata_errors` bug
by decoding each WAV via Python wave + linear resample to 16 kHz float32 numpy.
Updates src/data/sthdrAudioManifest.json and output/sthdr-2025/subtitles.srt.
"""
import json
import os
import re
import sys
import wave
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
import generate_sthdr_audio as g

AUDIO_DIR = os.path.join(ROOT, "public", "assets", "audio", "sthdr")
MANIFEST_PATH = os.path.join(ROOT, "src", "data", "sthdrAudioManifest.json")
SRT_PATH = os.path.join(ROOT, "output", "sthdr-2025", "subtitles.srt")


def load_wav_16k(path: str) -> np.ndarray:
    arr, sr = g.read_wav_mono(path)
    if sr == 16000:
        return arr.astype(np.float32)
    # High-quality linear resampling to 16 kHz mono float32
    new_len = int(round(len(arr) * 16000.0 / sr))
    x_old = np.linspace(0.0, 1.0, num=len(arr), endpoint=False)
    x_new = np.linspace(0.0, 1.0, num=new_len, endpoint=False)
    return np.interp(x_new, x_old, arr).astype(np.float32)


def align_one(model, wav_path: str, text: str, speech_start: float, speech_dur: float, fps: int):
    tagged = g.tag_words(text)
    audio_16k = load_wav_16k(wav_path)
    segments, _ = model.transcribe(audio_16k, language="en", word_timestamps=True, vad_filter=False)
    wh_words = []
    for seg in segments:
        for w in (seg.words or []):
            tok = (w.word or "").strip()
            if tok:
                wh_words.append((re.sub(r"[^a-z0-9]", "", tok.lower()), float(w.start), float(w.end), tok))
    transcript = " ".join(x[3] for x in wh_words)
    print(f"  [QA] {transcript}", flush=True)

    # Monotonic anchor alignment preserving exact display tokens & 5-color tags
    aligned = []
    wi = 0
    n_wh = len(wh_words)
    n_disp = len(tagged)
    for di, (disp_w, tag) in enumerate(tagged):
        d_norm = re.sub(r"[^a-z0-9]", "", disp_w.lower())
        match_idx = None
        for k in range(wi, min(n_wh, wi + 6)):
            w_norm = wh_words[k][0]
            if w_norm and d_norm and (w_norm == d_norm or (len(d_norm) >= 3 and w_norm.startswith(d_norm[:3])) or (len(w_norm) >= 3 and d_norm.startswith(w_norm[:3]))):
                match_idx = k
                break
        if match_idx is not None:
            ws_rel = wh_words[match_idx][1]
            we_rel = wh_words[match_idx][2]
            wi = match_idx + 1
        elif aligned:
            # Interpolate smoothly forward from previous word end
            ws_rel = aligned[-1][3] - speech_start
            we_rel = ws_rel + max(0.16, speech_dur / max(1, n_disp))
        else:
            ws_rel = (di / max(1, n_disp)) * speech_dur
            we_rel = ((di + 1) / max(1, n_disp)) * speech_dur
        ws_rel = max(0.0, min(speech_dur - 0.05, ws_rel))
        we_rel = max(ws_rel + 0.08, min(speech_dur, we_rel))
        aligned.append((disp_w, tag, speech_start + ws_rel, speech_start + we_rel))

    # Enforce monotonic start times
    for i in range(1, len(aligned)):
        if aligned[i][2] < aligned[i - 1][2]:
            ns = min(aligned[i - 1][2] + 0.05, speech_start + speech_dur - 0.06)
            aligned[i] = (aligned[i][0], aligned[i][1], ns, max(ns + 0.06, aligned[i][3]))

    word_objs = [
        {
            "word": w,
            "tag": tag,
            "startSec": round(ws, 3),
            "endSec": round(we, 3),
            "startFrame": int(round(ws * fps)),
            "endFrame": int(round(we * fps)),
        }
        for w, tag, ws, we in aligned
    ]
    return word_objs


def chunk_words(scene_id: str, word_objs: list, max_words: int = 6):
    chunks, buf = [], []
    for wo in word_objs:
        buf.append(wo)
        if len(buf) >= max_words or (len(buf) >= 3 and wo["word"].endswith((".", ",", ";", ":"))):
            chunks.append({
                "sceneId": scene_id,
                "startSec": buf[0]["startSec"],
                "endSec": buf[-1]["endSec"],
                "startFrame": buf[0]["startFrame"],
                "endFrame": buf[-1]["endFrame"],
                "words": buf,
            })
            buf = []
    if buf:
        chunks.append({
            "sceneId": scene_id,
            "startSec": buf[0]["startSec"],
            "endSec": buf[-1]["endSec"],
            "startFrame": buf[0]["startFrame"],
            "endFrame": buf[-1]["endFrame"],
            "words": buf,
        })
    return chunks


def main():
    from faster_whisper import WhisperModel
    with open(MANIFEST_PATH, "r", encoding="utf-8") as f:
        manifest = json.load(f)
    fps = manifest["fps"]
    print("Loading faster-whisper base (numpy input, bypassing PyAV)...", flush=True)
    model = WhisperModel("base", device="cpu", compute_type="int8")

    all_chunks = []
    for sc in g.SCENES:
        sid = sc["id"]
        win = manifest["scenes"][sid]
        wav_path = os.path.join(AUDIO_DIR, sc["wav_file"])
        arr, sr = g.read_wav_mono(wav_path)
        speech_dur = len(arr) / sr
        speech_start = win["startSec"] + sc["lead_in"]
        print(f"[{sid}] ({speech_dur:.2f}s @ {speech_start:.2f}s)", flush=True)
        wos = align_one(model, wav_path, sc["text"], speech_start, speech_dur, fps)
        all_chunks.extend(chunk_words(sid, wos))

    manifest["subtitleChunks"] = all_chunks
    manifest["whisperAligned"] = True
    with open(MANIFEST_PATH, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)

    with open(SRT_PATH, "w", encoding="utf-8") as f:
        for i, ch in enumerate(all_chunks, start=1):
            text = " ".join(w["word"] for w in ch["words"])
            f.write(f"{i}\n{g.format_srt_time(ch['startSec'])} --> {g.format_srt_time(ch['endSec'])}\n{text}\n\n")
    print(f"Done! Whisper-aligned {len(all_chunks)} subtitle chunks -> {MANIFEST_PATH} & {SRT_PATH}", flush=True)


if __name__ == "__main__":
    main()
