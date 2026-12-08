# Shashmitha Voice Profile (F5-TTS)

Reusable Indian English voice reference extracted from `Shashmitha Voice.mp4` for future videos.

## Files
- `shashmitha_ref_10s.wav` — Clean 10.1-second 24 kHz mono reference clip for F5-TTS voice cloning.
- `shashmitha_raw.wav` — Full 30.02-second extracted 44.1 kHz mono audio.
- `voice_config.json` — Reference transcript and recommended F5-TTS parameters.

## Python Usage Example
```python
import json, os
from f5_tts.api import F5TTS

voice_dir = os.path.join("voices", "shashmitha")
with open(os.path.join(voice_dir, "voice_config.json"), "r", encoding="utf-8") as f:
    cfg = json.load(f)

tts = F5TTS(model=cfg["model"], device="cpu")
tts.infer(
    ref_file=os.path.join(voice_dir, cfg["ref_file"]),
    ref_text=cfg["ref_text"],
    gen_text="Your new video script goes here.",
    **cfg["recommended_params"],
    file_wave="output_voice.wav",
)
```
