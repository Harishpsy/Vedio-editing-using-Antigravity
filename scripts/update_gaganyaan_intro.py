import os
import shutil
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "scripts"))

from generate_gaganyaan_audio import AUDIO_DIR, SCENES, synth_scene
import repace_gaganyaan_audio


def main():
    scene1 = SCENES[0]
    wav_path, _ = synth_scene(scene1)
    orig_path = os.path.join(AUDIO_DIR, f"orig_{scene1['wav_file']}")
    shutil.copy2(wav_path, orig_path)
    repace_gaganyaan_audio.main()


if __name__ == "__main__":
    main()
