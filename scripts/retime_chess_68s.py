import json
import os
import shutil
import subprocess
import wave
import numpy as np
import imageio_ffmpeg

# Reuse helpers from generate_chess_audio
from generate_chess_audio import (
    AUDIO_DIR,
    DATA_DIR,
    FPS,
    OUTPUT_DIR,
    SCENES,
    SR,
    build_word_timings,
    format_srt_time,
    generate_bg_music,
    generate_sfx,
    get_audio_duration,
    normalize_wav_rms,
    save_wav,
)

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
BACKUP_DIR = os.path.join(AUDIO_DIR, "orig_untrimmed")
os.makedirs(BACKUP_DIR, exist_ok=True)

TARGET_TOTAL_SEC = 68.0  # comfortably within 70 seconds!


def trim_silence(src_wav: str, dst_wav: str):
    """Trim leading/trailing silence and tighten long internal pauses naturally."""
    af = (
        "silenceremove=start_periods=1:start_duration=0.04:start_threshold=-42dB,"
        "areverse,silenceremove=start_periods=1:start_duration=0.06:start_threshold=-42dB,areverse,"
        "silenceremove=stop_periods=-1:stop_duration=0.28:stop_threshold=-40dB:stop_silence=0.14"
    )
    subprocess.run(
        [
            FFMPEG, "-y", "-i", src_wav,
            "-af", af,
            "-ar", str(SR), "-ac", "1", "-c:a", "pcm_s16le", dst_wav,
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )


def apply_atempo(src_wav: str, dst_wav: str, tempo: float):
    """Pitch-preserving time stretch via FFmpeg atempo."""
    if abs(tempo - 1.0) < 0.005:
        shutil.copy2(src_wav, dst_wav)
        return
    subprocess.run(
        [
            FFMPEG, "-y", "-i", src_wav,
            "-af", f"atempo={tempo:.4f}",
            "-ar", str(SR), "-ac", "1", "-c:a", "pcm_s16le", dst_wav,
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )


def main():
    # 1. Back up original untrimmed WAVs once (idempotent)
    trimmed_durs = {}
    for sc in SCENES:
        if sc["wav_file"] is None:
            continue
        live_path = os.path.join(AUDIO_DIR, sc["wav_file"])
        backup_path = os.path.join(BACKUP_DIR, sc["wav_file"])
        if not os.path.exists(backup_path):
            shutil.copy2(live_path, backup_path)
        trimmed_tmp = os.path.join(BACKUP_DIR, f"trim_{sc['wav_file']}")
        trim_silence(backup_path, trimmed_tmp)
        trimmed_durs[sc["id"]] = get_audio_duration(trimmed_tmp)
        print(f"  [{sc['id']}] orig={get_audio_duration(backup_path):.2f}s -> silence-trimmed={trimmed_durs[sc['id']]:.2f}s")

    # 2. Compute exact uniform tempo so total video hits TARGET_TOTAL_SEC (68.0s)
    intro_dur = 2.60
    lead_pads = {
        "scene2": (0.18, 0.24),
        "scene3": (0.18, 0.24),
        "scene4": (0.18, 0.24),
        "scene5": (0.18, 0.24),
        "scene6": (0.18, 0.24),
        "scene7": (0.18, 0.24),
        "scene8": (0.20, 0.85),
    }
    fixed_overhead = intro_dur + sum(l + p for l, p in lead_pads.values())
    total_trimmed_speech = sum(trimmed_durs.values())
    target_speech_total = TARGET_TOTAL_SEC - fixed_overhead
    tempo = total_trimmed_speech / target_speech_total
    print(f"\nFixed overhead: {fixed_overhead:.2f}s | Trimmed speech: {total_trimmed_speech:.2f}s | Target speech: {target_speech_total:.2f}s | Uniform atempo: {tempo:.3f}x")

    # 3. Apply pitch-preserving atempo & rebuild timeline + voiceover + subtitles
    cur_sec = 0.0
    segments_to_place = []
    timeline_scenes = {}
    subtitle_chunks = []
    transition_marks = []

    for sc in SCENES:
        start_sec = round(cur_sec, 3)
        if sc["wav_file"] is None:
            dur = intro_dur
            speech_dur = 0.0
            end_sec = round(start_sec + dur, 3)
        else:
            trimmed_tmp = os.path.join(BACKUP_DIR, f"trim_{sc['wav_file']}")
            out_wav = os.path.join(AUDIO_DIR, sc["wav_file"])
            # Keep short ending sentence closer to natural speed (max 1.15x)
            sc_tempo = min(tempo, 1.12) if sc["id"] == "scene8" else tempo
            apply_atempo(trimmed_tmp, out_wav, sc_tempo)
            normalize_wav_rms(out_wav, target_rms=0.082)
            speech_dur = get_audio_duration(out_wav)
            lead_in, tail_pad = lead_pads[sc["id"]]
            speech_start = start_sec + lead_in
            end_sec = round(start_sec + lead_in + speech_dur + tail_pad, 3)
            segments_to_place.append((out_wav, speech_start))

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
        f.write("// Auto-generated by scripts/retime_chess_68s.py\n")
        f.write("export const CHESS_TIMELINE = ")
        f.write(json.dumps(timeline_obj, indent=2))
        f.write(" as const;\n")

    print(f"\nDONE! New total duration: {total_seconds:.2f}s ({total_frames} frames) — UNDER 70 SECONDS!")


if __name__ == "__main__":
    main()
