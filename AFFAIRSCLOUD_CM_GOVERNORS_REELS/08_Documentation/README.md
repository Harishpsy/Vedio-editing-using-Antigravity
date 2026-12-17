# AffairsCloud CMs & Governors 3D Educational Reels Pipeline

## Overview
Automated, modular 9:16 (`1080x1920`, `30 FPS`, H.264 + AAC) educational documentary series covering all **28 Indian States** and **8 Union Territories** from `CM & Governors 2026 (1).docx`.

## Series Breakdown (4 Connected Reels)
1. **Final_Reel_Part_01.mp4** — Cinematic 3D Earth-to-India Intro, India at a Glance (`28 States` & `8 UTs`), Northern & Central India (`7 States`).
2. **Final_Reel_Part_02.mp4** — Western & Southern India (`9 States`).
3. **Final_Reel_Part_03.mp4** — Eastern & North-Eastern India (`12 States`).
4. **Final_Reel_Part_04.mp4** — Union Territories (`8 UTs`), Quick Revision Check, and AffairsCloud 3D Brand Conclusion.

## Reusing the Pipeline for Any DOCX Topic
1. `python AFFAIRSCLOUD_CM_GOVERNORS_REELS/07_Automation/Python_Scripts/extract_docx_data.py <input.docx>`
2. `python AFFAIRSCLOUD_CM_GOVERNORS_REELS/07_Automation/Python_Scripts/generate_script_and_storyboard.py`
3. `python AFFAIRSCLOUD_CM_GOVERNORS_REELS/07_Automation/Python_Scripts/generate_silent_manifest.py`
4. `python AFFAIRSCLOUD_CM_GOVERNORS_REELS/07_Automation/Rendering_Scripts/render_and_mux_all.py`
5. `python AFFAIRSCLOUD_CM_GOVERNORS_REELS/07_Automation/Validation_Scripts/validate_production.py`
