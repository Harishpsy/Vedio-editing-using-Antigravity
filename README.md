# Sweden PM Re-election — Current Affairs YouTube Shorts

A broadcast-quality 9:16 vertical educational news explainer built with **React + Remotion**, **Python (gTTS + NumPy + FFmpeg)**, and **TypeScript**.

## Topic Covered
- **Headline:** Ulf Kristersson Re-elected as Sweden's Prime Minister (Second Consecutive Term)
- **Target Audience:** Competitive examination aspirants (UPSC, SSC, Banking, State PSC)
- **Branding:** Apex Academy (`#082B59` Deep Navy, `#1456A0` Royal Blue, `#D6AD43` Muted Gold, `#8E2638` Muted Burgundy)

## Project Structure

```text
├── public/assets/
│   ├── audio/                  # Synthesized narration segments, master voiceover, BG music, SFX
│   └── images/                 # Official Wikimedia Commons photos (Ulf Kristersson, Riksdag, Stockholm)
├── output/
│   ├── ulf-kristersson-sweden-pm-shorts.mp4   # Final 1080x1920 30fps H.264 YouTube Short
│   ├── thumbnail.png                          # 1080x1920 9:16 YouTube Shorts thumbnail
│   ├── voiceover.mp3                          # Standalone mastered narration
│   └── subtitles.srt                          # Synchronized English subtitles
├── scripts/
│   ├── fetch_assets.py         # Downloads verified Wikimedia Commons assets
│   ├── generate_audio.py       # Synthesizes Indian English voiceover, BG music, SFX, SRT & timeline.ts
│   └── mux_audio.py            # Mixes narration + BG music + SFX and muxes into final MP4
├── src/
│   ├── components/
│   │   ├── BrandIdentity.tsx   # Color palette, safe zones, Swedish flag SVG, Three Crowns SVG, Apex Academy logo
│   │   ├── SubtitleLayer.tsx   # Synchronized gold-highlighted captions in YouTube Shorts safe zone
│   │   └── BackgroundMusic.tsx # Audio composition for Remotion Studio preview
│   ├── data/
│   │   └── timeline.ts         # Auto-generated frame timings & subtitle cues
│   ├── scenes/
│   │   ├── IntroScene.tsx              # Scene 1: World map spotlight + waving flag + kinetic headline
│   │   ├── ProfileScene.tsx            # Scene 2: Ulf Kristersson portrait + ID card
│   │   ├── ParliamentaryScene.tsx      # Scene 3: Riksdag 349-seat arc + animated counters + 175-vote rule
│   │   ├── CoalitionScene.tsx          # Scene 4: 4-party coalition diagram + 4 Dec 2026 Royal Palace
│   │   ├── CareerTimelineScene.tsx     # Scene 5: Vertical animated political career timeline
│   │   ├── SwedenStaticGKScene.tsx     # Scene 6: Stockholm waterfront + Monarch, Capital, Currency
│   │   └── OutroScene.tsx              # Scene 7: Exam CTA + Apex Academy logo reveal
│   ├── MainVideo.tsx           # Full video composition
│   ├── Thumbnail.tsx           # Still composition for thumbnail export
│   ├── Root.tsx                # Remotion root registering compositions
│   └── index.ts                # Entry point
├── props.silent.json           # Props used during silent video pass before FFmpeg audio mux
├── package.json
└── tsconfig.json
```

## Prerequisites
- **Node.js** (v18+ / v23+)
- **Python 3.10+** with `gTTS`, `numpy`, `Pillow`, `imageio-ffmpeg`

## Setup & Usage

1. **Install dependencies:**
   ```bash
   npm install
   python -m pip install gTTS numpy Pillow imageio-ffmpeg
   ```

2. **Regenerate voiceover, music, SFX, SRT, and `src/data/timeline.ts`:**
   ```bash
   python scripts/generate_audio.py
   ```

3. **Preview interactively in Remotion Studio:**
   ```bash
   npm run studio
   ```

4. **Render Thumbnail (1080×1920 PNG):**
   ```bash
   npm run render:thumb
   ```

5. **Render Final MP4 (1080×1920, 30 FPS, H.264 + AAC):**
   ```bash
   npm run render
   ```
