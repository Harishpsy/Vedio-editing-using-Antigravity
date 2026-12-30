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
AUDIO_DIR = os.path.join(ROOT, "public", "assets", "audio", "sthdr")
OUTPUT_DIR = os.path.join(ROOT, "output", "sthdr-2025")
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
# shashmitha_ref_10s.wav is the clean 10.1s reference slice extracted from shashmitha_raw.wav matching ref_text
REF_VOICE = REF_10S if os.path.exists(REF_10S) else REF_RAW
REF_TEXT = VOICE_CFG["ref_text"]

F5_SPEED = 1.0  # Normal, natural speaking speed (never accelerated)
F5_NFE = 12     # Balanced quality/speed on CPU
_F5_MODEL = None
_WHISPER_MODEL = None

FPS = 30
SR = 44100
INTRO_SEC = 3.0

SCENES = [
    {
        "id": "scene2",
        "wav_file": "seg_02_announcement.wav",
        "lead_in": 0.20,
        "tail_pad": 0.40,
        "text": "The Ministry of Tribal Affairs has released the Scheduled Tribe Human Development Index 2025, with Sikkim securing the top position with an impressive score of 0.89.",
        "tts_text": "The Ministry of Tribal Affairs has released the Scheduled Tribe Human Development Index 2025, with Sikkim securing the top position with an impressive score of zero point eight nine.",
    },
    {
        "id": "scene3",
        "wav_file": "seg_03_overview.wav",
        "lead_in": 0.20,
        "tail_pad": 0.40,
        "text": "This inaugural report was prepared by the Ministry of Tribal Affairs and the Institute for Human Development. It assesses the human development status of Scheduled Tribe communities across 22 states using data from 2019 to 2021.",
        "tts_text": "This inaugural report was prepared by the Ministry of Tribal Affairs and the Institute for Human Development. It assesses the human development status of Scheduled Tribe communities across 22 states using data from 2019 to 2021.",
    },
    {
        "id": "scene4",
        "wav_file": "seg_04_top_states.wav",
        "lead_in": 0.20,
        "tail_pad": 0.40,
        "text": "Sikkim leads the rankings with 0.89, followed by Mizoram at 0.88 and Manipur at 0.87. Himachal Pradesh ranks fourth with 0.85, while Assam secures fifth position with 0.84.",
        "tts_text": "Sikkim leads the rankings with zero point eight nine, followed by Mizoram at zero point eight eight and Manipur at zero point eight seven. Himachal Pradesh ranks fourth with zero point eight five, while Assam secures fifth position with zero point eight four.",
    },
    {
        "id": "scene5",
        "wav_file": "seg_05_parameters.wav",
        "lead_in": 0.20,
        "tail_pad": 0.40,
        "text": "The index evaluates three major development parameters: health, education and livelihood, covering healthcare conditions, educational attainment, schooling access and economic living standards.",
        "tts_text": "The index evaluates three major development parameters: health, education and livelihood, covering healthcare conditions, educational attainment, schooling access and economic living standards.",
    },
    {
        "id": "scene6",
        "wav_file": "seg_06_sikkim.wav",
        "lead_in": 0.20,
        "tail_pad": 0.40,
        "text": "Sikkim records a health score of 79.2 and a livelihood score of 79.8. Its education ranking stands ninth among 31 states and Union Territories.",
        "tts_text": "Sikkim records a health score of seventy nine point two and a livelihood score of seventy nine point eight. Its education ranking stands ninth among 31 states and Union Territories.",
    },
    {
        "id": "scene7",
        "wav_file": "seg_07_regional.wav",
        "lead_in": 0.20,
        "tail_pad": 0.40,
        "text": "Seven Northeastern states feature among the top ten. Multidimensional poverty declined by 66.4%, while the poverty ratio fell by 52.5% between 2005–06 and 2019–21.",
        "tts_text": "Seven Northeastern states feature among the top ten. Multidimensional poverty declined by sixty six point four percent, while the poverty ratio fell by fifty two point five percent between 2005 to 06 and 2019 to 21.",
    },
    {
        "id": "scene8",
        "wav_file": "seg_08_ihd.wav",
        "lead_in": 0.20,
        "tail_pad": 0.35,
        "text": "The Institute for Human Development was established in 1996 and is headquartered in New Delhi, with Deepak Nayyar as its chairman.",
        "tts_text": "The Institute for Human Development was established in 1996 and is headquartered in New Delhi, with Deepak Nayyar as its chairman.",
    },
    {
        "id": "scene9",
        "wav_file": "seg_09_outro.wav",
        "lead_in": 0.20,
        "tail_pad": 1.60,
        "text": "Follow CareersCloud for more current affairs.",
        "tts_text": "Follow CareersCloud for more current affairs.",
    },
]

# Exact user subtitle color system:
# normal -> White (#FFFFFF)
# gold   -> Golden Yellow (#FCD34D) — Important keywords
# cyan   -> Bright Cyan (#38BDF8)   — Numerical statistics
# state  -> Warm Gold (#F5B041)     — State names
# rank   -> Bright Yellow (#FDE047) — Rankings

RANK_YELLOW_PHRASES = [
    "top position",
    "top ten",
    "fourth",
    "fifth position",
    "fifth",
    "ninth",
    "9th",
]

STATE_WARM_PHRASES = [
    "sikkim",
    "mizoram",
    "manipur",
    "himachal pradesh",
    "assam",
    "northeastern states",
    "new delhi",
]

CYAN_NUMBER_PHRASES = [
    "2025",
    "0.89",
    "0.88",
    "0.87",
    "0.85",
    "0.84",
    "22 states",
    "2019 to 2021",
    "2019–21",
    "2005–06",
    "79.2",
    "79.8",
    "31 states",
    "66.4%",
    "52.5%",
    "1996",
    "seven",
]

GOLD_KEYWORD_PHRASES = [
    "scheduled tribe human development index",
    "st-hdr 2025",
    "health",
    "education",
    "livelihood",
    "deepak nayyar",
    "multidimensional poverty",
    "poverty ratio",
    "inaugural report",
    "careerscloud",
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
            vocoder = load_vocoder(vocoder_name="vocos", is_local=True, local_path=vocos_dirs[0], device=device)
        else:
            vocoder = load_vocoder(vocoder_name="vocos", is_local=False, device=device)
        ckpt_path = str(cached_path("hf://SWivid/F5-TTS/F5TTS_v1_Base/model_1250000.safetensors"))
        model_cfg = dict(dim=1024, depth=22, heads=16, ff_mult=2, text_dim=512, conv_layers=4)
        ema_model = load_model(DiT, model_cfg, ckpt_path, mel_spec_type="vocos", device=device)
        _F5_MODEL = (ema_model, vocoder, device)
    return _F5_MODEL


def read_wav_mono(path: str) -> tuple[np.ndarray, int]:
    with wave.open(path, "rb") as wf:
        sr = wf.getframerate()
        nch = wf.getnchannels()
        sampwidth = wf.getsampwidth()
        raw = wf.readframes(wf.getnframes())
    if sampwidth == 2:
        data = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    elif sampwidth == 4:
        data = np.frombuffer(raw, dtype=np.int32).astype(np.float32) / 2147483648.0
    else:
        raise ValueError(f"Unsupported sampwidth: {sampwidth}")
    if nch > 1:
        data = data.reshape(-1, nch).mean(axis=1)
    return data, sr


def write_wav_mono(path: str, arr: np.ndarray, sr: int = SR):
    arr = np.clip(arr, -1.0, 1.0)
    pcm = (arr * 32767.0).astype(np.int16)
    with wave.open(path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def write_wav_stereo(path: str, left: np.ndarray, right: np.ndarray, sr: int = SR):
    inter = np.empty(len(left) * 2, dtype=np.float32)
    inter[0::2] = np.clip(left, -1.0, 1.0)
    inter[1::2] = np.clip(right, -1.0, 1.0)
    pcm = (inter * 32767.0).astype(np.int16)
    with wave.open(path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def trim_silence(arr: np.ndarray, sr: int, thresh: float = 0.008, pad_sec: float = 0.06) -> np.ndarray:
    idx = np.where(np.abs(arr) > thresh)[0]
    if len(idx) == 0:
        return arr
    pad = int(pad_sec * sr)
    s = max(0, idx[0] - pad)
    e = min(len(arr), idx[-1] + pad)
    return arr[s:e]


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
    ref_file, ref_text = preprocess_ref_audio_text(REF_VOICE, REF_TEXT)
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
    clean_words = [re.sub(r"[^a-z0-9\.\-–+%]", "", w.lower()) for w in words]

    def mark_phrases(phrases, tag_name):
        for ph in sorted(phrases, key=len, reverse=True):
            ptoks = [re.sub(r"[^a-z0-9\.\-–+%]", "", t.lower()) for t in ph.split()]
            plen = len(ptoks)
            if plen == 0:
                continue
            for i in range(n - plen + 1):
                if clean_words[i : i + plen] == ptoks:
                    for j in range(i, i + plen):
                        if tags[j] == "normal":
                            tags[j] = tag_name

    # Specific tags first
    mark_phrases(CYAN_NUMBER_PHRASES, "cyan")
    mark_phrases(RANK_YELLOW_PHRASES, "rank")
    mark_phrases(STATE_WARM_PHRASES, "state")
    mark_phrases(GOLD_KEYWORD_PHRASES, "gold")
    return list(zip(words, tags))


def load_whisper():
    global _WHISPER_MODEL
    if _WHISPER_MODEL is None:
        from faster_whisper import WhisperModel
        print("Loading cached faster-whisper (base, cpu, int8) for exact word-level sync...", flush=True)
        _WHISPER_MODEL = WhisperModel("base", device="cpu", compute_type="int8")
    return _WHISPER_MODEL


def align_words_whisper(wav_path: str, text: str, speech_start: float, speech_dur: float):
    """
    Uses faster-whisper word_timestamps=True to align exact display tokens to actual spoken audio.
    Falls back cleanly to length-weighted proportional timing if alignment fails or diverges.
    Also prints the transcript so pronunciation of names/numbers can be QA'd immediately.
    """
    tagged = tag_words(text)
    if not tagged:
        return [], ""

    try:
        model = load_whisper()
        segments, _ = model.transcribe(wav_path, language="en", word_timestamps=True, vad_filter=False)
        wh_words = []
        for seg in segments:
            for w in (seg.words or []):
                tok = (w.word or "").strip()
                if tok:
                    wh_words.append((re.sub(r"[^a-z0-9]", "", tok.lower()), float(w.start), float(w.end), tok))
        transcript = " ".join(x[3] for x in wh_words)
        print(f"    [Whisper QA] {transcript}", flush=True)

        if len(wh_words) >= max(2, int(len(tagged) * 0.55)):
            # Monotonic pointer alignment of display tokens -> whisper spoken words
            aligned = []
            wi = 0
            n_wh = len(wh_words)
            n_disp = len(tagged)
            for di, (disp_w, tag) in enumerate(tagged):
                d_norm = re.sub(r"[^a-z0-9]", "", disp_w.lower())
                # Search ahead a small window for an exact or prefix match
                match_idx = None
                for k in range(wi, min(n_wh, wi + 5)):
                    w_norm = wh_words[k][0]
                    if w_norm and d_norm and (w_norm == d_norm or w_norm.startswith(d_norm[:3]) or d_norm.startswith(w_norm[:3])):
                        match_idx = k
                        break
                if match_idx is not None:
                    ws_rel = wh_words[match_idx][1]
                    we_rel = wh_words[match_idx][2]
                    wi = match_idx + 1
                else:
                    # Smooth proportional fallback between surrounding whisper anchors
                    frac_s = di / n_disp
                    frac_e = (di + 1) / n_disp
                    ws_rel = frac_s * speech_dur
                    we_rel = frac_e * speech_dur
                # Clamp & enforce strictly non-decreasing bounds inside [0, speech_dur]
                ws_rel = max(0.0, min(speech_dur - 0.04, ws_rel))
                we_rel = max(ws_rel + 0.06, min(speech_dur, we_rel))
                aligned.append((disp_w, tag, speech_start + ws_rel, speech_start + we_rel))

            # Guarantee monotonic start times
            for i in range(1, len(aligned)):
                if aligned[i][2] < aligned[i - 1][2]:
                    ns = min(aligned[i - 1][2] + 0.05, speech_start + speech_dur - 0.05)
                    ne = max(ns + 0.06, aligned[i][3])
                    aligned[i] = (aligned[i][0], aligned[i][1], ns, min(speech_start + speech_dur, ne))

            return [
                {
                    "word": w,
                    "tag": tag,
                    "startSec": round(ws, 3),
                    "endSec": round(we, 3),
                    "startFrame": int(round(ws * FPS)),
                    "endFrame": int(round(we * FPS)),
                }
                for w, tag, ws, we in aligned
            ], transcript
    except Exception as e:
        print(f"    [Whisper fallback] {e}", flush=True)

    # Fallback: proportional length + punctuation weights
    weights = []
    for w, _ in tagged:
        base = max(2, len(re.sub(r"[^a-zA-Z0-9]", "", w)))
        pause = 4.2 if w.endswith((".", "!", "?")) else (2.4 if w.endswith((",", ";", ":")) else 0.0)
        weights.append(base + pause)
    total_w = sum(weights)
    cursor = speech_start
    out = []
    for (w, tag), wt in zip(tagged, weights):
        dur = speech_dur * (wt / total_w)
        out.append({
            "word": w,
            "tag": tag,
            "startSec": round(cursor, 3),
            "endSec": round(cursor + dur, 3),
            "startFrame": int(round(cursor * FPS)),
            "endFrame": int(round((cursor + dur) * FPS)),
        })
        cursor += dur
    return out, ""


def build_subtitle_chunks(scene_id: str, text: str, speech_start: float, speech_dur: float, max_words: int = 6, wav_path: str | None = None):
    if wav_path and os.path.exists(wav_path):
        word_objs, _ = align_words_whisper(wav_path, text, speech_start, speech_dur)
    else:
        tagged = tag_words(text)
        if not tagged:
            return []
        weights = []
        for w, _ in tagged:
            base = max(2, len(re.sub(r"[^a-zA-Z0-9]", "", w)))
            pause = 4.2 if w.endswith((".", "!", "?")) else (2.4 if w.endswith((",", ";", ":")) else 0.0)
            weights.append(base + pause)
        total_w = sum(weights)
        word_objs = []
        cursor = speech_start
        for (w, tag), wt in zip(tagged, weights):
            dur = speech_dur * (wt / total_w)
            word_objs.append({
                "word": w,
                "tag": tag,
                "startSec": round(cursor, 3),
                "endSec": round(cursor + dur, 3),
                "startFrame": int(round(cursor * FPS)),
                "endFrame": int(round((cursor + dur) * FPS)),
            })
            cursor += dur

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


def generate_himalayan_doc_bgm(total_sec: float, scene_starts: list[float]) -> tuple[np.ndarray, np.ndarray]:
    """
    Premium documentary-style instrumental with subtle Northeastern / Himalayan Indian elements:
    - Warm ambient drone (D2 + A2 + D3) like mountain singing bowls & tanpura
    - Delicate pentatonic bamboo-flute (bansuri) phrases (D4, E4, F#4, A4, B4, D5)
    - Soft organic frame-drum pulse evoking Sikkim & NE folk heartbeat
    - Gentle shimmer chime & airy whoosh transitions on scene cuts
    """
    n = int(total_sec * SR)
    t = np.arange(n, dtype=np.float32) / SR

    # 1. Warm Himalayan singing-bowl / drone bed
    lfo_l = 0.72 + 0.28 * np.sin(2 * np.pi * 0.11 * t)
    lfo_r = 0.72 + 0.28 * np.sin(2 * np.pi * 0.13 * t + 0.9)
    drone_base = (
        0.042 * np.sin(2 * np.pi * 73.42 * t)
        + 0.025 * np.sin(2 * np.pi * 110.0 * t + 0.4)
        + 0.016 * np.sin(2 * np.pi * 146.83 * t + 1.0)
        + 0.008 * np.sin(2 * np.pi * 220.0 * t + 0.2)
    )
    left = drone_base * lfo_l
    right = drone_base * lfo_r

    # 2. Gentle pentatonic bansuri-inspired melodic swells
    notes_hz = [293.66, 329.63, 369.99, 440.00, 493.88, 587.33]  # D major pentatonic
    rng = np.random.default_rng(2025)
    flute_l = np.zeros(n, dtype=np.float32)
    flute_r = np.zeros(n, dtype=np.float32)
    cur = 0.5
    idx_pattern = [0, 2, 3, 4, 3, 2, 5, 3, 1, 2, 0, 3]
    pi = 0
    while cur < total_sec - 2.0:
        dur = 2.6 + float(rng.uniform(0.0, 1.4))
        freq = notes_hz[idx_pattern[pi % len(idx_pattern)]]
        pi += 1
        s_i = int(cur * SR)
        e_i = min(n, int((cur + dur) * SR))
        if e_i > s_i:
            lt = np.arange(e_i - s_i, dtype=np.float32) / SR
            env = np.sin(np.pi * lt / dur) ** 1.6
            vib = 1.0 + 0.0045 * np.sin(2 * np.pi * 4.8 * lt)
            tone = (
                0.022 * np.sin(2 * np.pi * freq * vib * lt)
                + 0.006 * np.sin(2 * np.pi * freq * 2 * vib * lt)
            ) * env
            pan = 0.35 + 0.30 * (pi % 3) / 2.0
            flute_l[s_i:e_i] += tone * (1.0 - pan * 0.4)
            flute_r[s_i:e_i] += tone * (0.6 + pan * 0.4)
        cur += dur + float(rng.uniform(0.6, 1.8))
    left += flute_l
    right += flute_r

    # 3. Soft organic pulse (~84 BPM)
    beat = 60.0 / 84.0
    drum = np.zeros(n, dtype=np.float32)
    bt = 0.0
    step = 0
    while bt < total_sec:
        s_i = int(bt * SR)
        accent = 1.0 if step % 4 == 0 else (0.55 if step % 4 == 2 else 0.28)
        dur_s = int(0.26 * SR)
        e_i = min(n, s_i + dur_s)
        if e_i > s_i:
            dt = np.arange(e_i - s_i, dtype=np.float32) / SR
            f_env = (90.0 if accent >= 0.5 else 140.0) * np.exp(-dt * 11.0) + 46.0
            amp = 0.042 * accent * np.exp(-dt * 13.0)
            drum[s_i:e_i] += amp * np.sin(2 * np.pi * np.cumsum(f_env) / SR)
        step += 1
        bt += beat
    left += drum * 0.95
    right += drum * 0.95

    # 4. Subtle Himalayan bell / shimmer on each scene transition
    for st in scene_starts:
        s_i = int(st * SR)
        dur_s = int(1.1 * SR)
        e_i = min(n, s_i + dur_s)
        if e_i > s_i:
            dt = np.arange(e_i - s_i, dtype=np.float32) / SR
            chime = (
                0.032 * np.sin(2 * np.pi * 587.33 * dt) * np.exp(-dt * 3.8)
                + 0.018 * np.sin(2 * np.pi * 880.00 * dt) * np.exp(-dt * 5.2)
            )
            # Soft airy whoosh
            noise = rng.normal(0, 1, size=e_i - s_i).astype(np.float32)
            win = np.sin(np.pi * np.minimum(1.0, dt / 0.35)) ** 2 * (dt < 0.35)
            whoosh = np.convolve(noise, np.ones(18, dtype=np.float32) / 18.0, mode="same") * 0.025 * win
            left[s_i:e_i] += chime + whoosh * 0.9
            right[s_i:e_i] += chime * 0.92 + whoosh

    # Fade in & out cleanly
    fi = min(n, int(1.2 * SR))
    fo = min(n, int(2.0 * SR))
    left[:fi] *= np.linspace(0, 1, fi, dtype=np.float32)
    right[:fi] *= np.linspace(0, 1, fi, dtype=np.float32)
    left[-fo:] *= np.linspace(1, 0, fo, dtype=np.float32)
    right[-fo:] *= np.linspace(1, 0, fo, dtype=np.float32)
    return left, right


def format_srt_time(sec: float) -> str:
    ms = int(round(sec * 1000))
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def main():
    print(f"Using voice reference: {REF_VOICE}", flush=True)
    # 1. Generate narration segments
    seg_info = []
    for idx, sc in enumerate(SCENES, start=2):
        wav_path = os.path.join(AUDIO_DIR, sc["wav_file"])
        if os.path.exists(wav_path) and os.path.getsize(wav_path) > 15000:
            arr, sr = read_wav_mono(wav_path)
            dur = len(arr) / sr
            print(f"[SKIP] {sc['id']} ({dur:.2f}s) exists", flush=True)
        else:
            print(f"[TTS {idx-1}/{len(SCENES)}] Synthesizing {sc['id']}...", flush=True)
            dur = synthesize_segment(sc["tts_text"], wav_path)
            print(f"  -> {sc['id']} done ({dur:.2f}s)", flush=True)
        seg_info.append((sc, wav_path, dur))

    # 2. Build dynamic timeline
    scenes_manifest = {}
    all_chunks = []
    cursor = 0.0
    intro_frames = int(round(INTRO_SEC * FPS))
    scenes_manifest["scene1"] = {
        "startSec": 0.0,
        "endSec": round(INTRO_SEC, 3),
        "durationSec": round(INTRO_SEC, 3),
        "startFrame": 0,
        "endFrame": intro_frames,
        "durationFrames": intro_frames,
    }
    cursor = INTRO_SEC
    scene_starts = [0.0, INTRO_SEC]

    placements = []
    for sc, wav_path, speech_dur in seg_info:
        win_start = cursor
        speech_start = win_start + sc["lead_in"]
        win_end = speech_start + speech_dur + sc["tail_pad"]
        win_dur = win_end - win_start
        sf = int(round(win_start * FPS))
        ef = int(round(win_end * FPS))
        scenes_manifest[sc["id"]] = {
            "startSec": round(win_start, 3),
            "endSec": round(win_end, 3),
            "durationSec": round(win_dur, 3),
            "startFrame": sf,
            "endFrame": ef,
            "durationFrames": max(1, ef - sf),
        }
        all_chunks.extend(build_subtitle_chunks(sc["id"], sc["text"], speech_start, speech_dur, wav_path=wav_path))
        placements.append((wav_path, speech_start, speech_dur))
        cursor = win_end
        scene_starts.append(round(win_end, 3))

    total_sec = cursor
    total_frames = scenes_manifest["scene9"]["endFrame"]
    print(f"\nTotal natural video duration: {total_sec:.2f}s ({total_frames} frames @ {FPS} FPS)", flush=True)

    # 3. Mix narration + ducked Himalayan BGM
    n_total = int(np.ceil((total_frames / FPS) * SR))
    vo = np.zeros(n_total, dtype=np.float32)
    vo_env = np.zeros(n_total, dtype=np.float32)
    for wav_path, s_start, _ in placements:
        arr, sr = read_wav_mono(wav_path)
        s_i = int(round(s_start * SR))
        e_i = min(n_total, s_i + len(arr))
        seg_len = e_i - s_i
        if seg_len > 0:
            vo[s_i:e_i] += arr[:seg_len]
            vo_env[s_i:e_i] = 1.0

    # Smooth ducking envelope (bgm quieter under speech, richer on intro/outro)
    kernel = np.ones(int(0.28 * SR), dtype=np.float32) / int(0.28 * SR)
    smooth_speech = np.convolve(vo_env, kernel, mode="same")
    bgm_gain = 0.85 - 0.56 * np.clip(smooth_speech, 0.0, 1.0)

    bgm_l, bgm_r = generate_himalayan_doc_bgm(total_frames / FPS + 0.5, scene_starts[:-1])
    bgm_l = bgm_l[:n_total] * bgm_gain
    bgm_r = bgm_r[:n_total] * bgm_gain

    # Add subtle micro-SFX ticks inside Scene 4 (5 ranking pins) and Scene 1 (0.89 hero reveal)
    sfx_ticks = [0.65]  # Intro golden 0.89 reveal ping
    if "scene4" in scenes_manifest:
        s4_sf = scenes_manifest["scene4"]["startSec"]
        s4_d = scenes_manifest["scene4"]["durationSec"]
        for k in range(5):
            sfx_ticks.append(s4_sf + 0.35 + k * (s4_d * 0.16))
    for tk in sfx_ticks:
        ti = int(tk * SR)
        td = int(0.18 * SR)
        te = min(n_total, ti + td)
        if te > ti:
            dt = np.arange(te - ti, dtype=np.float32) / SR
            ping = 0.045 * np.sin(2 * np.pi * (1046.5 if tk < 2.0 else 784.0) * dt) * np.exp(-dt * 24.0)
            bgm_l[ti:te] += ping
            bgm_r[ti:te] += ping * 0.92

    mix_l = np.clip(vo * 0.96 + bgm_l, -0.98, 0.98)
    mix_r = np.clip(vo * 0.96 + bgm_r, -0.98, 0.98)

    raw_mix_path = os.path.join(OUTPUT_DIR, "final_mix_raw.wav")
    mix_path = os.path.join(OUTPUT_DIR, "final_mix.wav")
    write_wav_stereo(raw_mix_path, mix_l, mix_r, SR)
    # Instagram Reels loudness mastering (-14 LUFS, True Peak -1.0 dBTP)
    subprocess.run(
        [
            FFMPEG, "-y", "-i", raw_mix_path,
            "-af", "loudnorm=I=-14:TP=-1.0:LRA=9",
            "-ar", str(SR), "-ac", "2",
            mix_path,
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    if os.path.exists(raw_mix_path):
        os.remove(raw_mix_path)
    print(f"Saved -14 LUFS mastered audio -> {mix_path}", flush=True)

    # 4. Write manifest JSON
    manifest = {
        "fps": FPS,
        "totalSeconds": round(total_frames / FPS, 3),
        "totalFrames": total_frames,
        "voiceSpeed": F5_SPEED,
        "scenes": scenes_manifest,
        "subtitleChunks": all_chunks,
    }
    manifest_path = os.path.join(DATA_DIR, "sthdrAudioManifest.json")
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
    print(f"Saved manifest -> {manifest_path}", flush=True)

    # 5. Write SRT
    srt_path = os.path.join(OUTPUT_DIR, "subtitles.srt")
    with open(srt_path, "w", encoding="utf-8") as f:
        for i, ch in enumerate(all_chunks, start=1):
            text = " ".join(w["word"] for w in ch["words"])
            f.write(f"{i}\n{format_srt_time(ch['startSec'])} --> {format_srt_time(ch['endSec'])}\n{text}\n\n")
    print(f"Saved SRT -> {srt_path}", flush=True)


if __name__ == "__main__":
    main()
