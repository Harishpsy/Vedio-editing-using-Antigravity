import json
import os
os.environ["HF_HUB_OFFLINE"] = "1"
os.environ["TRANSFORMERS_OFFLINE"] = "1"
import re
import subprocess
import wave
import numpy as np
import imageio_ffmpeg

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(ROOT, "public", "assets", "audio", "pesa")
OUTPUT_DIR = os.path.join(ROOT, "output", "pesa-day-2026")
DATA_DIR = os.path.join(ROOT, "src", "data")
os.makedirs(AUDIO_DIR, exist_ok=True)
os.makedirs(OUTPUT_DIR, exist_ok=True)
os.makedirs(DATA_DIR, exist_ok=True)

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
os.environ["PATH"] = os.path.dirname(FFMPEG) + os.pathsep + os.environ.get("PATH", "")

VOICE_DIR = os.path.join(ROOT, "voices", "shashmitha")
CFG_PATH = os.path.join(VOICE_DIR, "voice_config.json")
with open(CFG_PATH, "r", encoding="utf-8") as f:
    VOICE_CFG = json.load(f)

REF_10S = os.path.join(VOICE_DIR, VOICE_CFG["ref_file"])
REF_RAW = os.path.join(VOICE_DIR, VOICE_CFG["raw_file"])
REF_VOICE = REF_10S if os.path.exists(REF_10S) else REF_RAW
REF_TEXT = VOICE_CFG["ref_text"]

F5_SPEED = 0.96
F5_NFE = 12
_F5_MODEL = None

FPS = 30
SR = 44100
INTRO_SEC = 3.0

SCENES = [
    {
        "id": "scene2",
        "wav_file": "seg_02_announcement.wav",
        "lead_in": 0.25,
        "tail_pad": 0.45,
        "text": "National PESA Day is observed on 24th December 2026, marking 30 years of the Panchayats Extension to Scheduled Areas Act, 1996, which strengthens tribal self-governance.",
        "tts_text": "National Pay-sah Day is observed on 24th December 2026, marking 30 years of the Panchayats Extension to Scheduled Areas Act, 1996, which strengthens tribal self-governance.",
    },
    {
        "id": "scene3",
        "wav_file": "seg_03_overview.wav",
        "lead_in": 0.25,
        "tail_pad": 0.45,
        "text": "The Ministry of Panchayati Raj organised the celebration, commemorating three decades of PESA provisions. The event was attended by Union Minister Rajiv Ranjan Singh and Minister of State S. P. Singh Baghel.",
        "tts_text": "The Ministry of Panchayati Raj organised the celebration, commemorating three decades of Pay-sah provisions. The event was attended by Union Minister Rajiv Ranjan Singh and Minister of State S P Singh Baghel.",
    },
    {
        "id": "scene4",
        "wav_file": "seg_04_launches.wav",
        "lead_in": 0.25,
        "tail_pad": 0.45,
        "text": "Four major initiatives were launched: a commemorative stamp, the PESA App for monitoring implementation, a compendium documenting success stories of own-source revenue, and a video celebrating 30 years of PESA.",
        "tts_text": "Four major initiatives were launched: a commemorative stamp, the Pay-sah App for monitoring implementation, a compendium documenting success stories of own-source revenue, and a video celebrating 30 years of Pay-sah.",
    },
    {
        "id": "scene5",
        "wav_file": "seg_05_background.wav",
        "lead_in": 0.25,
        "tail_pad": 0.45,
        "text": "Enacted on 24th December 1996, PESA extends Part Nine of the Constitution to Fifth Schedule Areas with certain exceptions. It covers Scheduled Areas across ten states, with PESA rules notified by nine states and Odisha pending.",
        "tts_text": "Enacted on 24th December 1996, Pay-sah extends Part Nine of the Constitution to Fifth Schedule Areas with certain exceptions. It covers Scheduled Areas across ten states, with Pay-sah rules notified by nine states and Odisha pending.",
    },
    {
        "id": "scene6",
        "wav_file": "seg_06_features.wav",
        "lead_in": 0.25,
        "tail_pad": 0.45,
        "text": "PESA empowers Gram Sabhas to protect tribal rights and approve development plans. It provides powers relating to forests, water, minerals and markets, alongside enhanced political representation for Scheduled Tribes.",
        "tts_text": "Pay-sah empowers Gram Sabhas to protect tribal rights and approve development plans. It provides powers relating to forests, water, minerals and markets, alongside enhanced political representation for Scheduled Tribes.",
    },
    {
        "id": "scene7",
        "wav_file": "seg_07_mopr.wav",
        "lead_in": 0.25,
        "tail_pad": 0.45,
        "text": "The Ministry of Panchayati Raj is led by Union Minister Rajiv Ranjan Singh, also known as Lalan Singh, with S. P. Singh Baghel serving as Minister of State.",
        "tts_text": "The Ministry of Panchayati Raj is led by Union Minister Rajiv Ranjan Singh, also known as Lalan Singh, with S P Singh Baghel serving as Minister of State.",
    },
    {
        "id": "scene8",
        "wav_file": "seg_08_outro.wav",
        "lead_in": 0.25,
        "tail_pad": 1.65,
        "text": "Follow CareersCloud for more current affairs.",
        "tts_text": "Follow CareersCloud for more current affairs.",
    },
]

# Highlight categories:
# gold -> Important keywords (#FCD34D)
# cyan -> Numerical statistics (#38BDF8)
# warm -> Institutional names (#F5B041)
INSTITUTIONAL_WARM_PHRASES = [
    "ministry of panchayati raj",
    "gram sabhas",
    "gram sabha",
    "scheduled tribes",
    "union minister",
    "minister of state",
    "constitution",
    "careerscloud",
]

PRIMARY_GOLD_PHRASES = [
    "national pesa day",
    "pesa act",
    "panchayats extension to scheduled areas act",
    "pesa app",
    "commemorative stamp",
    "own-source revenue",
    "own source revenue",
    "fifth schedule areas",
    "odisha pending",
    "odisha",
    "rajiv ranjan singh",
    "lalan singh",
    "s. p. singh baghel",
    "tribal self-governance",
    "tribal rights",
    "part nine",
    "scheduled areas",
    "pesa rules",
    "pesa",
]

SECONDARY_CYAN_PHRASES = [
    "24th december 2026",
    "24 december 2026",
    "24th december 1996",
    "24 december 1996",
    "30 years",
    "three decades",
    "1996",
    "2026",
    "four major",
    "ten states",
    "nine states",
    "10 states",
    "9 states",
    "50%+",
]


def load_f5_model():
    global _F5_MODEL
    if _F5_MODEL is None:
        import torch
        import torchaudio
        import soundfile as sf
        from cached_path import cached_path
        from f5_tts.model import DiT
        from f5_tts.infer.utils_infer import load_vocoder, load_model, load_checkpoint

        def _sf_load(uri, *args, **kwargs):
            data, sr = sf.read(uri, dtype="float32", always_2d=True)
            return torch.from_numpy(data.T.copy()), sr

        torchaudio.load = _sf_load
        device = "cuda" if torch.cuda.is_available() else "cpu"
        if device == "cpu":
            n_threads = max(4, (os.cpu_count() or 4))
            torch.set_num_threads(n_threads)
            print(f"Configured PyTorch CPU threads={n_threads}", flush=True)
        print(f"Loading F5-TTS Shashmitha voice on {device} (speed={F5_SPEED}, nfe={F5_NFE}, offline cache)...", flush=True)
        vocos_snap = os.path.join(
            os.path.expanduser("~"),
            ".cache", "huggingface", "hub", "models--charactr--vocos-mel-24khz", "snapshots"
        )
        vocos_dirs = [os.path.join(vocos_snap, d) for d in os.listdir(vocos_snap)] if os.path.isdir(vocos_snap) else []
        if vocos_dirs:
            print(f"  Loading Vocos from {vocos_dirs[0]}...", flush=True)
            vocoder = load_vocoder(vocoder_name="vocos", is_local=True, local_path=vocos_dirs[0], device=device)
        else:
            vocoder = load_vocoder(vocoder_name="vocos", is_local=False, device=device)
        print("  Vocos loaded OK.", flush=True)
        f5_snap = os.path.join(
            os.path.expanduser("~"),
            ".cache", "huggingface", "hub", "models--SWivid--F5-TTS", "snapshots"
        )
        f5_dirs = [os.path.join(f5_snap, d) for d in os.listdir(f5_snap)] if os.path.isdir(f5_snap) else []
        if f5_dirs:
            ckpt_file = os.path.join(f5_dirs[0], "F5TTS_Base", "model_1200000.safetensors")
            vocab_file = os.path.join(f5_dirs[0], "F5TTS_Base", "vocab.txt")
        else:
            ckpt_file = str(cached_path("hf://SWivid/F5-TTS/F5TTS_Base/model_1200000.safetensors"))
            vocab_file = str(cached_path("hf://SWivid/F5-TTS/F5TTS_Base/vocab.txt"))
        model_cfg = dict(dim=1024, depth=22, heads=16, ff_mult=2, text_dim=512, conv_layers=4)
        print(f"  Loading DiT model from {ckpt_file}...", flush=True)
        ema_model = load_model(DiT, model_cfg, mel_spec_type="vocos", vocab_file=vocab_file, device=device)
        ema_model = load_checkpoint(ema_model, ckpt_file, device=device, use_ema=True)
        print("  F5-TTS model loaded OK!", flush=True)
        _F5_MODEL = (ema_model, vocoder, device)
    return _F5_MODEL


def trim_silence(samples: np.ndarray, sr: int, threshold_db: float = -40.0) -> np.ndarray:
    thresh = 10 ** (threshold_db / 20.0)
    abs_s = np.abs(samples)
    idx = np.where(abs_s > thresh)[0]
    if len(idx) == 0:
        return samples
    pad = int(0.05 * sr)
    start = max(0, idx[0] - pad)
    end = min(len(samples), idx[-1] + pad)
    return samples[start:end]


def read_wav_mono(path: str):
    with wave.open(path, "rb") as wf:
        sr = wf.getframerate()
        nch = wf.getnchannels()
        sampwidth = wf.getsampwidth()
        raw = wf.readframes(wf.getnframes())
    if sampwidth == 2:
        arr = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    else:
        raise ValueError(f"Unsupported sample width: {sampwidth}")
    if nch > 1:
        arr = arr.reshape(-1, nch).mean(axis=1)
    return arr, sr


def write_wav_mono(path: str, samples: np.ndarray, sr: int = SR):
    clipped = np.clip(samples, -1.0, 1.0)
    pcm = (clipped * 32767.0).astype(np.int16)
    with wave.open(path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def write_wav_stereo(path: str, left: np.ndarray, right: np.ndarray, sr: int = SR):
    stereo = np.stack([np.clip(left, -1.0, 1.0), np.clip(right, -1.0, 1.0)], axis=1)
    pcm = (stereo * 32767.0).astype(np.int16)
    with wave.open(path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def resample_to_sr(in_wav: str, out_wav: str, target_sr: int = SR):
    subprocess.run(
        [
            FFMPEG, "-y", "-i", in_wav,
            "-ar", str(target_sr), "-ac", "1",
            "-af", "highpass=f=75,loudnorm=I=-16:TP=-1.5:LRA=9",
            out_wav,
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )


def synthesize_segment(tts_text: str, out_wav: str):
    import soundfile as sf
    from f5_tts.infer.utils_infer import preprocess_ref_audio_text, infer_process
    from f5_tts.model.utils import seed_everything

    ema_model, vocoder, device = load_f5_model()
    seed_everything(42)
    ref_file, ref_text = preprocess_ref_audio_text(REF_VOICE, REF_TEXT, device=device)
    raw_tmp = out_wav.replace(".wav", "_raw_f5.wav")
    print(f"  Running infer_process (len={len(tts_text)} chars)...", flush=True)
    wav, sr, _ = infer_process(
        ref_file,
        ref_text,
        tts_text,
        ema_model,
        vocoder,
        mel_spec_type="vocos",
        nfe_step=F5_NFE,
        speed=F5_SPEED,
        device=device,
    )
    sf.write(raw_tmp, wav, sr)
    resample_to_sr(raw_tmp, out_wav, SR)
    if os.path.exists(raw_tmp):
        os.remove(raw_tmp)
    arr, sr = read_wav_mono(out_wav)
    arr = trim_silence(arr, sr)
    write_wav_mono(out_wav, arr, sr)
    return len(arr) / sr


def tag_words(text: str):
    words = text.split()
    n = len(words)
    tags = ["normal"] * n

    clean_words = [re.sub(r"[^a-z0-9\-+%]", "", w.lower()) for w in words]

    def mark_phrases(phrases, tag_name):
        for ph in sorted(phrases, key=len, reverse=True):
            ptoks = [re.sub(r"[^a-z0-9\-+%]", "", t.lower()) for t in ph.split()]
            plen = len(ptoks)
            if plen == 0:
                continue
            for i in range(n - plen + 1):
                if clean_words[i : i + plen] == ptoks:
                    for j in range(i, i + plen):
                        if tags[j] == "normal":
                            tags[j] = tag_name

    mark_phrases(SECONDARY_CYAN_PHRASES, "cyan")
    mark_phrases(INSTITUTIONAL_WARM_PHRASES, "warm")
    mark_phrases(PRIMARY_GOLD_PHRASES, "gold")
    return list(zip(words, tags))


def build_subtitle_chunks(scene_id: str, text: str, speech_start: float, speech_dur: float, max_words: int = 6):
    tagged = tag_words(text)
    if not tagged:
        return []

    # Weight word duration slightly by character length + punctuation pause
    weights = []
    for w, _ in tagged:
        base = max(2, len(re.sub(r"[^a-zA-Z0-9]", "", w)))
        pause = 0.0
        if w.endswith((".", "!", "?")):
            pause = 4.2
        elif w.endswith((",", ";", ":")):
            pause = 2.4
        weights.append(base + pause)
    total_w = sum(weights)

    word_objs = []
    cursor = speech_start
    for (w, tag), wt in zip(tagged, weights):
        dur = speech_dur * (wt / total_w)
        ws = cursor
        we = cursor + dur
        word_objs.append({
            "word": w,
            "tag": tag,
            "startSec": round(ws, 3),
            "endSec": round(we, 3),
            "startFrame": int(round(ws * FPS)),
            "endFrame": int(round(we * FPS)),
        })
        cursor = we

    # Group into natural short chunks (break on punctuation or max_words)
    chunks = []
    buf = []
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


def generate_indian_doc_bgm(total_sec: float, scene_starts: list[float]) -> tuple[np.ndarray, np.ndarray]:
    """
    Subtle, warm cinematic Indian documentary instrumental bed:
    - Soft tanpura-like fifth drone (D2 + A2 + D3)
    - Gentle tribal hand-drum (dholak/mandar inspired) low pulse
    - Warm bansuri-inspired soft harmonic swell
    - Delicate transition shimmer at each scene start
    """
    n = int(total_sec * SR)
    t = np.arange(n, dtype=np.float32) / SR

    # 1. Warm tanpura drone (D2=73.42, A2=110.0, D3=146.83)
    lfo = 0.72 + 0.28 * np.sin(2 * np.pi * 0.14 * t)
    drone = (
        0.045 * np.sin(2 * np.pi * 73.42 * t)
        + 0.028 * np.sin(2 * np.pi * 110.0 * t + 0.5)
        + 0.018 * np.sin(2 * np.pi * 146.83 * t + 1.1)
        + 0.010 * np.sin(2 * np.pi * 220.0 * t + 0.3)
    ) * lfo

    # 2. Gentle tribal rhythmic pulse (~92 BPM -> beat = 0.652s)
    beat = 60.0 / 92.0
    drum = np.zeros(n, dtype=np.float32)
    step = 0
    bt = 0.0
    while bt < total_sec:
        idx = int(bt * SR)
        # Soft deep thump on beat 0 & 2, lighter tap on 1 & 3
        accent = 1.0 if step % 4 == 0 else (0.65 if step % 4 == 2 else 0.35)
        dur = int(0.24 * SR)
        end = min(n, idx + dur)
        if end > idx:
            dt = np.arange(end - idx, dtype=np.float32) / SR
            f_env = (95.0 if accent >= 0.6 else 148.0) * np.exp(-dt * 12.0) + 48.0
            amp = 0.048 * accent * np.exp(-dt * 14.0)
            drum[idx:end] += amp * np.sin(2 * np.pi * np.cumsum(f_env) / SR)
        step += 1
        bt += beat

    # 3. Soft bansuri-style melodic pad (Raag Yaman-inspired gentle intervals: D, E, F#, A, B)
    notes = [293.66, 329.63, 369.99, 440.0, 369.99, 329.63, 293.66, 246.94]
    pad_l = np.zeros(n, dtype=np.float32)
    pad_r = np.zeros(n, dtype=np.float32)
    note_dur = 4.2
    for i, st in enumerate(np.arange(0.0, total_sec, note_dur)):
        freq = notes[i % len(notes)]
        idx = int(st * SR)
        end = min(n, int((st + note_dur + 0.8) * SR))
        if end <= idx:
            continue
        dt = np.arange(end - idx, dtype=np.float32) / SR
        env = np.sin(np.pi * np.clip(dt / (note_dur + 0.8), 0.0, 1.0)) ** 1.4
        vib = 1.0 + 0.0025 * np.sin(2 * np.pi * 4.8 * dt)
        sig = 0.022 * env * (
            np.sin(2 * np.pi * freq * vib * dt)
            + 0.25 * np.sin(2 * np.pi * (freq * 2) * dt)
        )
        pan = 0.35 + 0.3 * np.sin(i * 1.1)
        pad_l[idx:end] += sig * (1.0 - pan)
        pad_r[idx:end] += sig * pan

    # 4. Subtle transition shimmer/whoosh on scene changes
    sfx_l = np.zeros(n, dtype=np.float32)
    sfx_r = np.zeros(n, dtype=np.float32)
    for st in scene_starts:
        idx = int(max(0.0, st - 0.12) * SR)
        dur = int(0.55 * SR)
        end = min(n, idx + dur)
        if end <= idx:
            continue
        dt = np.arange(end - idx, dtype=np.float32) / SR
        chime = 0.045 * np.exp(-dt * 6.5) * np.sin(2 * np.pi * 587.33 * dt)
        chime2 = 0.028 * np.exp(-dt * 7.5) * np.sin(2 * np.pi * 880.0 * dt)
        sfx_l[idx:end] += chime + 0.6 * chime2
        sfx_r[idx:end] += 0.7 * chime + chime2

    # Master envelope: gentle fade in/out
    fade_in = np.minimum(1.0, t / 1.2)
    fade_out = np.minimum(1.0, np.maximum(0.0, (total_sec - t) / 1.8))
    env = fade_in * fade_out

    left = (drone + drum * 0.92 + pad_l + sfx_l) * env
    right = (drone + drum * 0.92 + pad_r + sfx_r) * env
    return left, right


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
    print(f"Using Shashmitha reference voice: {REF_VOICE}", flush=True)
    scenes_manifest = {}
    all_chunks = []
    vo_placements = []

    cursor = 0.0
    scenes_manifest["scene1"] = {
        "startSec": 0.0,
        "endSec": round(INTRO_SEC, 3),
        "durationSec": round(INTRO_SEC, 3),
        "startFrame": 0,
        "endFrame": int(round(INTRO_SEC * FPS)),
        "durationFrames": int(round(INTRO_SEC * FPS)),
    }
    cursor = INTRO_SEC
    scene_starts = [0.0]

    for sc in SCENES:
        wav_path = os.path.join(AUDIO_DIR, sc["wav_file"])
        if os.path.exists(wav_path) and os.path.getsize(wav_path) > 10000:
            arr, sr = read_wav_mono(wav_path)
            speech_dur = len(arr) / sr
            print(f"[CACHE] {sc['id']} -> {speech_dur:.2f}s", flush=True)
        else:
            print(f"[TTS]   Generating {sc['id']}...", flush=True)
            speech_dur = synthesize_segment(sc["tts_text"], wav_path)
            print(f"[OK]    {sc['id']} -> {speech_dur:.2f}s", flush=True)

        start_sec = cursor
        speech_start = start_sec + sc["lead_in"]
        end_sec = speech_start + speech_dur + sc["tail_pad"]
        dur_sec = end_sec - start_sec

        sf = int(round(start_sec * FPS))
        ef = int(round(end_sec * FPS))
        scenes_manifest[sc["id"]] = {
            "startSec": round(start_sec, 3),
            "endSec": round(end_sec, 3),
            "durationSec": round(dur_sec, 3),
            "startFrame": sf,
            "endFrame": ef,
            "durationFrames": ef - sf,
        }
        scene_starts.append(start_sec)
        vo_placements.append((wav_path, speech_start))
        all_chunks.extend(build_subtitle_chunks(sc["id"], sc["text"], speech_start, speech_dur))
        cursor = end_sec

    total_sec = cursor
    total_frames = int(round(total_sec * FPS))
    # Align last scene endFrame to total_frames
    last_id = SCENES[-1]["id"]
    scenes_manifest[last_id]["endFrame"] = total_frames
    scenes_manifest[last_id]["durationFrames"] = total_frames - scenes_manifest[last_id]["startFrame"]

    print(f"\nTotal video duration: {total_sec:.2f}s ({total_frames} frames @ {FPS} FPS)", flush=True)

    # Assemble voiceover track
    n_total = int(np.ceil(total_sec * SR))
    vo = np.zeros(n_total, dtype=np.float32)
    vo_env = np.zeros(n_total, dtype=np.float32)
    for wav_path, st in vo_placements:
        arr, sr = read_wav_mono(wav_path)
        idx = int(round(st * SR))
        end = min(n_total, idx + len(arr))
        vo[idx:end] += arr[: end - idx] * 0.96
        vo_env[idx:end] = 1.0

    # Smooth ducking envelope so BGM dips cleanly under speech
    kernel = int(0.32 * SR)
    duck_smooth = np.convolve(vo_env, np.ones(kernel, dtype=np.float32) / kernel, mode="same")
    bgm_gain = 1.0 - 0.56 * np.clip(duck_smooth * 1.4, 0.0, 1.0)

    bgm_l, bgm_r = generate_indian_doc_bgm(total_sec, scene_starts)
    bgm_l = bgm_l[:n_total] if len(bgm_l) >= n_total else np.pad(bgm_l, (0, n_total - len(bgm_l)))
    bgm_r = bgm_r[:n_total] if len(bgm_r) >= n_total else np.pad(bgm_r, (0, n_total - len(bgm_r)))

    mix_l = vo + bgm_l * bgm_gain
    mix_r = vo + bgm_r * bgm_gain
    peak = max(float(np.max(np.abs(mix_l))), float(np.max(np.abs(mix_r))), 1e-6)
    if peak > 0.95:
        scale = 0.95 / peak
        mix_l *= scale
        mix_r *= scale

    mix_path = os.path.join(OUTPUT_DIR, "final_mix.wav")
    write_wav_stereo(mix_path, mix_l, mix_r, SR)
    print(f"Saved stereo mix: {mix_path}", flush=True)

    # Save manifest JSON
    manifest = {
        "topic": "National PESA Day 2026 - 30 Years of PESA Act",
        "fps": FPS,
        "totalSeconds": round(total_sec, 3),
        "totalFrames": total_frames,
        "voiceSpeed": F5_SPEED,
        "voiceRef": os.path.basename(REF_VOICE),
        "scenes": scenes_manifest,
        "subtitleChunks": all_chunks,
    }
    manifest_path = os.path.join(DATA_DIR, "pesaAudioManifest.json")
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
    print(f"Saved manifest: {manifest_path}", flush=True)

    # Save SRT
    srt_path = os.path.join(OUTPUT_DIR, "subtitles.srt")
    with open(srt_path, "w", encoding="utf-8") as f:
        for i, ch in enumerate(all_chunks, start=1):
            line = " ".join(w["word"] for w in ch["words"])
            f.write(f"{i}\n{format_srt_time(ch['startSec'])} --> {format_srt_time(ch['endSec'])}\n{line}\n\n")
    print(f"Saved SRT: {srt_path}", flush=True)


if __name__ == "__main__":
    main()
