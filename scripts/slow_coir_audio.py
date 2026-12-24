import json
import os
import subprocess
import wave
import numpy as np
import imageio_ffmpeg

from generate_coir_audio import (
    AUDIO_DIR,
    DATA_DIR,
    FPS,
    INTRO_SEC,
    OUTPUT_DIR,
    SCENES,
    SR,
    build_indian_doc_bgm,
    chunk_words,
    classify_words,
    format_srt_time,
    get_audio_duration,
    save_wav,
)

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
TEMPO = 0.84  # Pitch-preserving slowdown (~16% slower for clear, calm documentary narration)


def slow_wav(path: str, tempo: float = TEMPO) -> float:
    tmp = path.replace(".wav", "_slow.wav")
    subprocess.run(
        [
            FFMPEG, "-y", "-i", path,
            "-af", f"atempo={tempo},loudnorm=I=-16:TP=-1.5:LRA=8",
            "-ar", str(SR), "-ac", "1", tmp,
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    os.replace(tmp, path)
    return get_audio_duration(path)


def main():
    # Backup originals once if not already backed up
    backup_dir = os.path.join(AUDIO_DIR, "orig_fast")
    os.makedirs(backup_dir, exist_ok=True)

    scene_windows = {
        "scene1": {
            "startSec": 0.0,
            "endSec": round(INTRO_SEC, 3),
            "durationSec": round(INTRO_SEC, 3),
            "startFrame": 0,
            "endFrame": int(round(INTRO_SEC * FPS)),
            "durationFrames": int(round(INTRO_SEC * FPS)),
        }
    }

    cursor_sec = INTRO_SEC
    seg_records = []

    for sc in SCENES:
        wav_path = os.path.join(AUDIO_DIR, sc["wav_file"])
        backup_path = os.path.join(backup_dir, sc["wav_file"])
        if not os.path.exists(backup_path):
            subprocess.run(["cmd", "/c", "copy", "/y", wav_path, backup_path], check=True, stdout=subprocess.DEVNULL)
        else:
            # Always start from the original so re-running never double-slows
            subprocess.run(["cmd", "/c", "copy", "/y", backup_path, wav_path], check=True, stdout=subprocess.DEVNULL)

        dur = slow_wav(wav_path, TEMPO)
        start_sec = cursor_sec
        speech_start = start_sec + sc["lead_in"]
        speech_end = speech_start + dur
        end_sec = speech_end + sc["tail_pad"]

        start_frame = int(round(start_sec * FPS))
        end_frame = int(round(end_sec * FPS))

        scene_windows[sc["id"]] = {
            "startSec": round(start_sec, 3),
            "endSec": round(end_sec, 3),
            "durationSec": round(end_sec - start_sec, 3),
            "startFrame": start_frame,
            "endFrame": end_frame,
            "durationFrames": end_frame - start_frame,
        }
        seg_records.append({
            "scene": sc,
            "wav_path": wav_path,
            "speech_start": speech_start,
            "speech_end": speech_end,
            "dur": dur,
        })
        print(f"[{sc['id']}] slowed ({TEMPO}x): speech={dur:.2f}s | {start_sec:.2f}s -> {end_sec:.2f}s", flush=True)
        cursor_sec = end_sec

    total_sec = cursor_sec
    total_frames = int(round(total_sec * FPS))
    print(f"Total slowed duration: {total_sec:.2f}s ({total_frames} frames @ {FPS} FPS)", flush=True)

    voice_mix = np.zeros(int(np.ceil(total_sec * SR)), dtype=np.float32)
    for rec in seg_records:
        with wave.open(rec["wav_path"], "rb") as w:
            samples = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32767.0
        idx = int(round(rec["speech_start"] * SR))
        end_idx = min(len(voice_mix), idx + len(samples))
        voice_mix[idx:end_idx] += samples[: end_idx - idx]

    voice_wav = os.path.join(OUTPUT_DIR, "voiceover_only.wav")
    save_wav(voice_wav, voice_mix)

    bgm_wav = os.path.join(OUTPUT_DIR, "bgm_bed.wav")
    build_indian_doc_bgm(total_sec, bgm_wav)

    final_mix = os.path.join(OUTPUT_DIR, "final_mix.wav")
    subprocess.run(
        [
            FFMPEG, "-y",
            "-i", voice_wav,
            "-i", bgm_wav,
            "-filter_complex",
            "[1:a]volume=0.32[bgm];[0:a][bgm]amix=inputs=2:duration=first:dropout_transition=2,alimiter=limit=0.95[out]",
            "-map", "[out]",
            "-ar", str(SR), "-ac", "1",
            final_mix,
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    subtitle_chunks = []
    srt_lines = []
    srt_idx = 1

    for rec in seg_records:
        sc = rec["scene"]
        tagged = classify_words(sc["text"])
        chunks = chunk_words(tagged, max_words=8)
        total_chars = sum(max(2, len(w)) for w, _ in tagged)
        t_cur = rec["speech_start"]
        span = rec["dur"]

        for ch in chunks:
            ch_words = []
            ch_start = t_cur
            for w, tag in ch:
                w_dur = span * (max(2, len(w)) / float(total_chars))
                w_start = t_cur
                w_end = t_cur + w_dur
                ch_words.append({
                    "word": w,
                    "tag": tag,
                    "startSec": round(w_start, 3),
                    "endSec": round(w_end, 3),
                    "startFrame": int(round(w_start * FPS)),
                    "endFrame": int(round(w_end * FPS)),
                })
                t_cur = w_end

            ch_end = t_cur
            subtitle_chunks.append({
                "sceneId": sc["id"],
                "startSec": round(ch_start, 3),
                "endSec": round(ch_end, 3),
                "startFrame": int(round(ch_start * FPS)),
                "endFrame": int(round(ch_end * FPS)),
                "words": ch_words,
            })

            srt_lines.append(f"{srt_idx}")
            srt_lines.append(f"{format_srt_time(ch_start)} --> {format_srt_time(ch_end)}")
            srt_lines.append(" ".join(w for w, _ in ch))
            srt_lines.append("")
            srt_idx += 1

    manifest = {
        "fps": FPS,
        "totalSeconds": round(total_sec, 3),
        "totalFrames": total_frames,
        "voiceSpeed": round(0.96 * TEMPO, 2),
        "scenes": scene_windows,
        "subtitleChunks": subtitle_chunks,
    }

    manifest_path = os.path.join(DATA_DIR, "coirAudioManifest.json")
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)

    srt_path = os.path.join(OUTPUT_DIR, "subtitles.srt")
    with open(srt_path, "w", encoding="utf-8") as f:
        f.write("\n".join(srt_lines))

    print(f"Updated {manifest_path}, {srt_path}, and {final_mix} at {TEMPO}x tempo", flush=True)


if __name__ == "__main__":
    main()
