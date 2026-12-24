"""BriefReel voice catalog: Tamil and English, male and female, two voices each."""

from __future__ import annotations

import asyncio
import json
import os
from typing import Any, Dict, List, Optional

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICES_DIR = os.path.join(ROOT_DIR, "voices")

VOICE_CATALOG: List[Dict[str, Any]] = [
    {
        "id": "en-neerja",
        "name": "Neerja",
        "language": "en",
        "languageLabel": "English",
        "gender": "female",
        "accent": "Indian English",
        "engine": "edge",
        "edgeVoice": "en-IN-NeerjaNeural",
        "rate": "-4%",
        "pitch": "+0Hz",
        "sample": "Here is today's current affairs update, explained clearly for competitive exam aspirants.",
    },
    {
        "id": "en-neerja-expressive",
        "name": "Neerja Expressive",
        "language": "en",
        "languageLabel": "English",
        "gender": "female",
        "accent": "Indian English",
        "engine": "edge",
        "edgeVoice": "en-IN-NeerjaExpressiveNeural",
        "rate": "-2%",
        "pitch": "+0Hz",
        "sample": "Here is today's current affairs update, explained clearly for competitive exam aspirants.",
    },
    {
        "id": "en-prabhat",
        "name": "Prabhat",
        "language": "en",
        "languageLabel": "English",
        "gender": "male",
        "accent": "Indian English",
        "engine": "edge",
        "edgeVoice": "en-IN-PrabhatNeural",
        "rate": "-5%",
        "pitch": "+0Hz",
        "sample": "Here is today's current affairs update, explained clearly for competitive exam aspirants.",
    },
    {
        "id": "en-andrew",
        "name": "Andrew",
        "language": "en",
        "languageLabel": "English",
        "gender": "male",
        "accent": "Clear English",
        "engine": "edge",
        "edgeVoice": "en-US-AndrewNeural",
        "rate": "-4%",
        "pitch": "+0Hz",
        "sample": "Here is today's current affairs update, explained clearly for competitive exam aspirants.",
    },
    {
        "id": "ta-pallavi",
        "name": "Pallavi",
        "language": "ta",
        "languageLabel": "Tamil",
        "gender": "female",
        "accent": "Indian Tamil",
        "engine": "edge",
        "edgeVoice": "ta-IN-PallaviNeural",
        "rate": "-4%",
        "pitch": "+0Hz",
        "sample": "இன்றைய நடப்பு நிகழ்வுகளை போட்டித் தேர்வுகளுக்காக தெளிவாக விளக்குகிறோம்.",
    },
    {
        "id": "ta-saranya",
        "name": "Saranya",
        "language": "ta",
        "languageLabel": "Tamil",
        "gender": "female",
        "accent": "Tamil",
        "engine": "edge",
        "edgeVoice": "ta-LK-SaranyaNeural",
        "rate": "-3%",
        "pitch": "+0Hz",
        "sample": "இன்றைய நடப்பு நிகழ்வுகளை போட்டித் தேர்வுகளுக்காக தெளிவாக விளக்குகிறோம்.",
    },
    {
        "id": "ta-valluvar",
        "name": "Valluvar",
        "language": "ta",
        "languageLabel": "Tamil",
        "gender": "male",
        "accent": "Indian Tamil",
        "engine": "edge",
        "edgeVoice": "ta-IN-ValluvarNeural",
        "rate": "-5%",
        "pitch": "+0Hz",
        "sample": "இன்றைய நடப்பு நிகழ்வுகளை போட்டித் தேர்வுகளுக்காக தெளிவாக விளக்குகிறோம்.",
    },
    {
        "id": "ta-kumar",
        "name": "Kumar",
        "language": "ta",
        "languageLabel": "Tamil",
        "gender": "male",
        "accent": "Tamil",
        "engine": "edge",
        "edgeVoice": "ta-LK-KumarNeural",
        "rate": "-4%",
        "pitch": "+0Hz",
        "sample": "இன்றைய நடப்பு நிகழ்வுகளை போட்டித் தேர்வுகளுக்காக தெளிவாக விளக்குகிறோம்.",
    },
]

DEFAULT_VOICE_ID = "en-neerja"
VOICE_BY_ID = {voice["id"]: voice for voice in VOICE_CATALOG}


def get_voice(voice_id: Optional[str]) -> Dict[str, Any]:
    if voice_id and (voice_id == "clone" or str(voice_id).startswith("clone_")):
        return {
            "id": "clone",
            "name": "Cloned sample",
            "language": "en",
            "languageLabel": "Uploaded",
            "gender": "custom",
            "accent": "Voice clone",
            "engine": "f5",
        }
    if voice_id and voice_id in VOICE_BY_ID:
        return VOICE_BY_ID[voice_id]
    return VOICE_BY_ID[DEFAULT_VOICE_ID]


def public_voices() -> List[Dict[str, Any]]:
    return [
        {
            "id": voice["id"],
            "name": voice["name"],
            "language": voice["language"],
            "languageLabel": voice["languageLabel"],
            "gender": voice["gender"],
            "accent": voice["accent"],
            "sampleUrl": f"/media/voices/{voice['id']}.mp3",
        }
        for voice in VOICE_CATALOG
    ]


def ensure_voice_profiles() -> None:
    for voice in VOICE_CATALOG:
        folder = os.path.join(VOICES_DIR, voice["id"])
        os.makedirs(folder, exist_ok=True)
        path = os.path.join(folder, "voice_config.json")
        payload = {
            "name": voice["name"],
            "language": "ta-IN" if voice["language"] == "ta" else "en-IN",
            "engine": "edge",
            "edge_voice": voice["edgeVoice"],
            "rate": voice["rate"],
            "pitch": voice["pitch"],
            "gender": voice["gender"],
            "sample": voice["sample"],
        }
        with open(path, "w", encoding="utf-8") as f:
            json.dump(payload, f, indent=2, ensure_ascii=False)


def preview_path(voice_id: str) -> str:
    folder = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data", "voice_previews")
    os.makedirs(folder, exist_ok=True)
    return os.path.join(folder, f"{voice_id}.mp3")


def ensure_preview(voice_id: str) -> str:
    voice = get_voice(voice_id)
    path = preview_path(voice["id"])
    if os.path.exists(path) and os.path.getsize(path) > 1000:
        return path
    import edge_tts

    async def _run() -> None:
        communicate = edge_tts.Communicate(
            voice["sample"],
            voice=voice["edgeVoice"],
            rate=voice.get("rate") or "+0%",
            pitch=voice.get("pitch") or "+0Hz",
        )
        await communicate.save(path)

    asyncio.run(_run())
    return path
