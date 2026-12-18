import json
import math
import os
import shutil
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "scripts"))

import numpy as np
import wave
import imageio_ffmpeg
from generate_gaganyaan_audio import (
    AUDIO_DIR,
    DATA_DIR,
    FPS,
    OUTPUT_DIR,
    SCENES,
    SR,
    chunk_words,
    compute_word_timings,
    format_srt_time,
    generate_space_music,
    get_audio_duration,
    normalize_wav_rms,
    save_wav,
)

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
TEMPO = 0.82  # Calm, natural documentary speaking pace


def main():
    synthesized = []
    cursor_frame = 0
    scenes_dict = {}
    subtitle_chunks = []

    for idx, scene in enumerate(SCENES):
        wav_path = os.path.join(AUDIO_DIR, scene["wav_file"])
        orig_path = os.path.join(AUDIO_DIR, f"orig_{scene['wav_file']}")
        if not os.path.exists(orig_path):
            shutil.copy2(wav_path, orig_path)

        tmp_path = os.path.join(AUDIO_DIR, f"tmp_{scene['wav_file']}")
        subprocess.run(
            [
                FFMPEG,
                "-y",
                "-i",
                orig_path,
                "-filter:a",
                f"atempo={TEMPO}",
                "-ar",
                str(SR),
                "-ac",
                "1",
                "-c:a",
                "pcm_s16le",
                tmp_path,
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        os.replace(tmp_path, wav_path)
        normalize_wav_rms(wav_path, target_rms=0.068)
        speech_dur = get_audio_duration(wav_path)

        lead_in = max(scene["lead_in"], 0.40) if idx > 0 else scene["lead_in"]
        tail_pad = max(scene["tail_pad"], 0.65) if idx < len(SCENES) - 1 else scene["tail_pad"]

        s_frame = cursor_frame
        start_sec = round(s_frame / FPS, 3)
        speech_start_sec = start_sec + lead_in
        raw_end_sec = speech_start_sec + speech_dur + tail_pad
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

    print(f"Repaced Gaganyaan audio (tempo={TEMPO}): {total_seconds:.2f}s ({total_frames} frames @ {FPS}fps)")
    for k, s in scenes_dict.items():
        print(f"  {k:8s}: {s['startFrame']:4d} -> {s['endFrame']:4d} ({s['startSec']:.2f}s - {s['endSec']:.2f}s), speech={s['speechDur']:.2f}s")


if __name__ == "__main__":
    main()
