import json
import math
import os
import subprocess
import wave
import numpy as np
import imageio_ffmpeg

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(ROOT, "public", "assets", "audio", "northeast")
OUTPUT_DIR = os.path.join(ROOT, "output", "northeast-dev-2026")
DATA_DIR = os.path.join(ROOT, "src", "data")
os.makedirs(AUDIO_DIR, exist_ok=True)
os.makedirs(OUTPUT_DIR, exist_ok=True)
os.makedirs(DATA_DIR, exist_ok=True)

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
os.environ["PATH"] = os.path.dirname(FFMPEG) + os.pathsep + os.environ.get("PATH", "")
os.environ.setdefault("HF_HOME", r"E:\.hf_cache")

REF_10S = os.path.join(ROOT, "voices", "shashmitha", "shashmitha_ref_10s.wav")
REF_RAW = os.path.join(ROOT, "voices", "shashmitha", "shashmitha_raw.wav")
REF_VOICE = REF_10S if os.path.exists(REF_10S) else REF_RAW
REF_TEXT = (
    "Hello aspirants, we are having a banking awareness course which is a one-stop "
    "solution for the banking awareness as it covers both current and static banking."
)
_F5_MODEL = None

FPS = 30
SR = 44100
TOTAL_SECONDS = 60.0
TOTAL_FRAMES = int(TOTAL_SECONDS * FPS)  # 1800 frames
F5_SPEED = 0.92  # Relaxed, natural news-presenter speed

SCENES = [
    {
        "id": "scene1",
        "wav_file": "seg_01_intro.wav",
        "startSec": 3.5,
        "endSec": 10.5,
        "lead_in": 0.20,
        "text": "The Union Cabinet approves 30,000 crore rupees for North East development schemes during the FY27 to FY31 period.",
        "phrases": [
            ("The Union Cabinet approves Rs. 30,000 crore", ["Rs. 30,000 crore", "Union Cabinet"]),
            ("for North East development schemes (FY27–FY31).", ["North East", "FY27–FY31"]),
        ],
    },
    {
        "id": "scene2",
        "wav_file": "seg_02_funding.wav",
        "startSec": 10.5,
        "endSec": 20.5,
        "lead_in": 0.25,
        "text": "Of the total outlay, 20,000 crore rupees is initially allocated, while another 10,000 crore rupees may be sanctioned in the third year, subject to utilisation.",
        "phrases": [
            ("Of the total outlay, Rs. 20,000 crore is initially allocated,", ["Rs. 20,000 crore"]),
            ("while another Rs. 10,000 crore may be sanctioned in the 3rd year,", ["Rs. 10,000 crore"]),
            ("subject to expenditure and fund utilisation.", ["utilisation"]),
        ],
    },
    {
        "id": "scene3",
        "wav_file": "seg_03_schemes.wav",
        "startSec": 20.5,
        "endSec": 30.0,
        "lead_in": 0.25,
        "text": "The schemes cover PM-DevINE 2.0, NESIDS, the Schemes of North Eastern Council, and Special Development Packages.",
        "phrases": [
            ("The schemes cover PM-DevINE 2.0, NESIDS,", ["PM-DevINE 2.0", "NESIDS"]),
            ("Schemes of North Eastern Council (SoNEC),", ["SoNEC"]),
            ("and Special Development Packages (SDPs).", ["Special Development Packages"]),
        ],
    },
    {
        "id": "scene4",
        "wav_file": "seg_04_existing.wav",
        "startSec": 30.0,
        "endSec": 39.5,
        "lead_in": 0.25,
        "text": "Existing initiatives include PM-DevINE, NESIDS, SoNEC, and Special Development Packages, supporting regional infrastructure development.",
        "phrases": [
            ("Existing initiatives: PM-DevINE, NESIDS, SoNEC & SDPs", ["PM-DevINE", "NESIDS", "SoNEC", "SDPs"]),
            ("supporting regional infrastructure development.", ["infrastructure development"]),
        ],
    },
    {
        "id": "scene5",
        "wav_file": "seg_05_states.wav",
        "startSec": 39.5,
        "endSec": 49.5,
        "lead_in": 0.25,
        "text": "Covering eight North Eastern states, the schemes focus on agriculture, education, roads, healthcare, tourism, water supply, digital connectivity, and power.",
        "phrases": [
            ("Covering 8 North Eastern states, focusing on:", ["8 North Eastern states"]),
            ("Agriculture, Education, Roads, Healthcare,", ["Agriculture", "Education", "Roads", "Healthcare"]),
            ("Tourism, Water Supply, Digital Connectivity & Power.", ["Tourism", "Digital Connectivity", "Power"]),
        ],
    },
    {
        "id": "scene6",
        "wav_file": "seg_06_leadership.wav",
        "startSec": 49.5,
        "endSec": 60.0,
        "lead_in": 0.25,
        "text": "The Ministry is led by Union Minister Jyotiraditya Scindia, with Dr. Sukanta Majumdar serving as Minister of State. Follow CareersCloud for more current affairs.",
        "phrases": [
            ("Led by Union Minister Jyotiraditya Scindia,", ["Jyotiraditya Scindia"]),
            ("with Dr. Sukanta Majumdar as Minister of State.", ["Dr. Sukanta Majumdar"]),
            ("Follow CareersCloud For More Current Affairs!", ["CareersCloud"]),
        ],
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


def convert_to_wav(src_audio: str, dst_wav: str, tempo: float = 1.0):
    filters = [
        "silenceremove=start_periods=1:start_threshold=-42dB",
        "areverse",
        "silenceremove=start_periods=1:start_threshold=-42dB",
        "areverse",
        "highpass=f=85",
        "acompressor=threshold=-18dB:ratio=3:attack=5:release=80",
    ]
    if abs(tempo - 1.0) > 0.01:
        filters.append(f"atempo={tempo:.4f}")
    af = ",".join(filters)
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


def normalize_wav_rms(wav_path: str, target_rms: float = 0.075):
    with wave.open(wav_path, "rb") as w:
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
        w.setframerate(SR)
        w.writeframes(out_pcm.tobytes())


def get_f5_model():
    global _F5_MODEL
    if _F5_MODEL is None:
        import soundfile as sf
        import torch
        import torchaudio

        def _sf_load(uri, *args, **kwargs):
            data, sr = sf.read(uri, dtype="float32", always_2d=True)
            return torch.from_numpy(data.T), sr

        torchaudio.load = _sf_load
        from f5_tts.api import F5TTS
        print(f"Loading F5-TTS model with voice: {REF_VOICE}")
        _F5_MODEL = F5TTS(model="F5TTS_v1_Base")
    return _F5_MODEL


def synthesize_voice(text: str, out_wav: str):
    raw_wav = out_wav.replace(".wav", ".raw.wav")
    model = get_f5_model()
    model.infer(
        ref_file=REF_VOICE,
        ref_text=REF_TEXT,
        gen_text=text,
        file_wave=raw_wav,
        speed=F5_SPEED,
        nfe_step=24,
        cfg_strength=2.0,
    )
    convert_to_wav(raw_wav, out_wav, tempo=1.0)
    if os.path.exists(raw_wav):
        os.remove(raw_wav)


def generate_orchestral_bed(duration_sec: float) -> np.ndarray:
    n = int(duration_sec * SR)
    t = np.linspace(0.0, duration_sec, n, endpoint=False)
    # Warm documentary orchestral pad in D minor / F major
    freqs = [146.83, 220.0, 293.66, 349.23, 440.0]
    bed = np.zeros(n, dtype=np.float64)
    for i, f in enumerate(freqs):
        lfo = 0.7 + 0.3 * np.sin(2 * np.pi * (0.08 + i * 0.02) * t)
        bed += (0.18 / (i + 1)) * np.sin(2 * np.pi * f * t) * lfo
    # Subtle cinematic pulse
    pulse = 0.04 * np.sin(2 * np.pi * 73.42 * t) * (0.5 + 0.5 * np.sin(2 * np.pi * 1.5 * t))
    bed += pulse
    # Fade in & out
    fade_in = int(1.0 * SR)
    fade_out = int(2.0 * SR)
    bed[:fade_in] *= np.linspace(0.0, 1.0, fade_in)
    bed[-fade_out:] *= np.linspace(1.0, 0.0, fade_out)
    return bed * 0.14


def main():
    total_samples = int(TOTAL_SECONDS * SR)
    voice_mix = np.zeros(total_samples, dtype=np.float64)
    captions = []

    for sc in SCENES:
        wav_path = os.path.join(AUDIO_DIR, sc["wav_file"])
        print(f"Synthesizing {sc['id']}: {sc['text'][:55]}...")
        synthesize_voice(sc["text"], wav_path)
        normalize_wav_rms(wav_path, target_rms=0.08)
        dur = get_audio_duration(wav_path)
        max_dur = (sc["endSec"] - sc["startSec"]) - sc["lead_in"] - 0.10
        if dur > max_dur and max_dur > 1.0:
            tempo = min(1.25, dur / max_dur)
            print(f"  Adjusting tempo {tempo:.2f}x to fit {max_dur:.2f}s (was {dur:.2f}s)")
            tmp = wav_path.replace(".wav", ".tmp.wav")
            convert_to_wav(wav_path, tmp, tempo=tempo)
            os.replace(tmp, wav_path)
            normalize_wav_rms(wav_path, target_rms=0.08)
            dur = get_audio_duration(wav_path)

        with wave.open(wav_path, "rb") as w:
            pcm = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768.0

        start_idx = int((sc["startSec"] + sc["lead_in"]) * SR)
        end_idx = min(total_samples, start_idx + len(pcm))
        voice_mix[start_idx:end_idx] += pcm[: end_idx - start_idx]

        # Build phrase-level captions
        phrases = sc["phrases"]
        total_chars = sum(len(p[0]) for p in phrases) or 1
        cur_sec = sc["startSec"] + sc["lead_in"]
        for p_text, highlights in phrases:
            p_dur = dur * (len(p_text) / total_chars)
            captions.append({
                "sceneId": sc["id"],
                "text": p_text,
                "highlights": highlights,
                "startFrame": int(round(cur_sec * FPS)),
                "endFrame": int(round((cur_sec + p_dur) * FPS)),
            })
            cur_sec += p_dur

    voice_out = os.path.join(AUDIO_DIR, "voice_track.wav")
    save_wav(voice_out, voice_mix)

    bed = generate_orchestral_bed(TOTAL_SECONDS)
    final_mix = np.clip(voice_mix + bed, -0.95, 0.95)
    final_out = os.path.join(AUDIO_DIR, "final_mix.wav")
    save_wav(final_out, final_mix)

    captions_path = os.path.join(DATA_DIR, "northeastCaptions.json")
    with open(captions_path, "w", encoding="utf-8") as f:
        json.dump(captions, f, indent=2)

    print("Audio & captions generated successfully!")
    print("  Final mix:", final_out)
    print("  Captions:", captions_path)


if __name__ == "__main__":
    main()
