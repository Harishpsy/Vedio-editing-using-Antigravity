# Colour-Coded Economic Frameworks — 12 Types Explained (16:9 YouTube)

**Channel:** AffairsCloud × CareersCloud  
**Composition ID:** `ColorEconomiesYouTube` (1920 × 1080, 30 FPS)  
**Output:** `youtube-videos/output/color-economies-2026.mp4`

## Files
- Script & source-locked narration: `youtube-videos/projects/color-economies-2026/script.json`
- Authentic Wikimedia Commons 16:9 photo fetcher: `scripts/fetch_color_economies_assets.py`
- Shashmitha F5-TTS voiceover & ambient music generator: `scripts/generate_color_economies_audio.py`
- Remotion composition: `src/ColorEconomiesVideo.tsx`
- Documentary UI components: `src/components/ColorEconomiesComponents.tsx`
- Source data: `src/data/colorEconomiesData.ts`

## Production Commands
1. **Fetch authentic 16:9 images:**
   ```powershell
   python scripts/fetch_color_economies_assets.py
   ```
2. **Generate preview timing manifest (fast, silent):**
   ```powershell
   python scripts/generate_color_economies_audio.py --preview
   ```
3. **Generate full Shashmitha F5-TTS voiceover + ambient music (resumable, cached per segment):**
   ```powershell
   python scripts/generate_color_economies_audio.py
   ```
4. **Preview in Remotion Studio:**
   ```powershell
   npm run studio
   ```
   Open `YouTube-StaticGK → ColorEconomiesYouTube`.
5. **Render final 1080p MP4 (H.264):**
   ```powershell
   npm run render:color-economies
   ```

## Source-Lock & Duration Note
All 12 colour-coded economies, Purple Economy's 3 dimensions, the Grey vs. Black distinction, the non-standardised classification qualification, the exact Channel Introduction, and the exact Static GK Course Promotion are preserved verbatim from your supplied brief. No facts were invented or padded. To extend the video to the full 15–20 minute target without repetition, supply additional approved source material (e.g., exam-relevant policy examples, institutional adoption, or official statistics).
