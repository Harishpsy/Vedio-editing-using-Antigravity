---
name: careerscloud-current-affairs-video
description: Creates premium 9:16 (1080×1920, 30 FPS) cinematic current affairs documentary videos for CareersCloud using Remotion, Shashmitha F5-TTS voiceover, authentic Wikimedia Commons photography, content-driven per-scene color grading, official top-right BrandLogo, and Instagram Reels safe progressive word-by-word subtitles. Use whenever the user asks to turn a current affairs topic, news infographic, or static GK brief into a CareersCloud Reel, YouTube Short, or documentary video.
---

# CareersCloud Cinematic Current Affairs Video

A common, topic-agnostic workflow for producing broadcast-quality 9:16 (`1080×1920`, `30 FPS`) current affairs documentaries for CareersCloud across any domain (Politics, Appointments, Banking & Economy, Defence, Sports, Science & Tech, Environment, Awards, Summits, and Static GK).

---

## 1. Non-Negotiable Branding & Platform Safety Standards

- **Official Logo (`BrandLogo`)**:
  - Always import `BrandLogo` (or `BrandWatermark`) from `src/components/BrandLogo.tsx`.
  - Never hardcode logo image paths or substitute plain text for the logo.
  - Keep `BrandLogo` continuously visible in the **top-right corner** (`top: 44, right: 44, zIndex: 100`, `width={205}`).
  - Use `variant="dark"` (white SVG) on dark backgrounds and `variant="light"` (color SVG) on light backgrounds.
- **Branded Intro & Closing**:
  - **Intro (3.5–4.0s)**: Cinematic CareersCloud logo reveal + `CURRENT AFFAIRS EXPLAINED` transitioning into the topic's lead visuals.
  - **Closing (4.0–5.0s)**: Cinematic topic backdrop + CareersCloud logo + `FOLLOW CAREERSCLOUD / FOR MORE CURRENT AFFAIRS` + subtle animated follow CTA.
- **Instagram Reels / YouTube Shorts Safe Area**:
  - **NEVER** place voiceover subtitles in the bottom 25% of the screen (`y >= 1440px`).
  - Position subtitles in the **central safe zone** (`top: 1195–1220px`, `left: 60, right: 60`, `maxWidth: 820px`) using a neutral dark smoked-glass pill (`rgba(12, 13, 16, 0.88)`).
  - Keep primary headlines, portraits, charts, and fact cards cleanly inside `y: 150–1150px` with generous margins on all sides.
- **Progressive Word-by-Word Subtitles**:
  - Never display the full narration sentence at once. Reveal words progressively strictly as spoken (`frame >= word.startFrame`).
  - Keyword highlighting (highlight only exam-relevant facts, never every word):
    - Normal spoken words: **White** (`#FFFFFF`)
    - Primary exam-relevant terms (names, dates, titles, institutions, capitals, currencies, awards): **Golden Yellow** (`#FCD34D`)
    - Secondary figures (votes, amounts, percentages, counts, rankings, years): **Bright Cyan** (`#38BDF8`)

---

## 2. Content-Driven Visual Direction (No Single Repetitive Background)

Do **not** default to the same flat dark-blue background with heavy 85–95% opaque washes across every scene or every video. Select a **distinct, content-matched color palette per scene** and use **lighter translucent vignettes** (`0.35–0.75` mid opacity) so authentic background photographs remain clearly visible.

| Domain / Scene Mood | Base Background | Accent Colors | Photo Grading |
|---|---|---|---|
| Brand Intro / Sunrise / Heritage | Warm espresso `#14100B` | Gold `#FCD34D` | Warm golden vignette |
| Breaking News / Headlines | Neutral charcoal `#111318` | Red `#EF4444` + Gold | Balanced neutral contrast |
| Govt / Law / Architecture / Courts | Warm sandstone `#1A1612` | Amber `#D99A1B` + Ivory | Subtle warm stone tone |
| Parliament / Votes / Comparisons | Obsidian `#0E1010` | Split Emerald `#10B981` / Crimson `#EF4444` | Vivid chamber/venue kept visible |
| Elections / Civic / Policy Process | Civic teal-charcoal `#0C1A1C` | Teal `#2DD4BF` + Gold | Clean translucent slate-teal |
| Military / Defence / History / Bio | Olive-bronze `#141711` | Khaki gold `#D4B46A` | Subtle `sepia(0.18)` documentary look |
| Economy / Banking / Markets | Deep graphite `#101614` | Mint `#34D399` + Gold | Clean crisp contrast |
| Environment / Climate / Wildlife | Deep forest `#0B1A14` | Leaf green `#22C55E` + Amber | Natural vibrant greens |
| Sports / Awards / Achievements | Midnight plum-charcoal `#16101B` | Gold `#FCD34D` + Cyan `#38BDF8` | High-energy dramatic spotlight |
| Science / Space / Technology | Deep obsidian-indigo `#0D1021` | Cyan `#38BDF8` + Violet `#A78BFA` | Crisp futuristic sheen |
| Static GK / Geography / Facts | Warm amber-slate `#1A1510` | Gold + Cyan | Keep daylight scenes radiant |
| Closing / CTA Finale | Twilight charcoal `#150F12` | Sunset gold `#FCD34D` | Natural warm glow (avoid forced `hue-rotate` blue) |

---

## 3. Universal End-to-End Production Workflow

### Step 1: Analyze Brief & Plan Scenes
- Extract **every single fact, date, name, figure, and Static GK point** from the user's prompt or infographic. Do not omit, alter, or invent facts.
- Flag any unverified sensitive claim before presenting it as confirmed.
- Structure into modular scenes:
  1. Branded Intro (`3.5–4.0s`)
  2. Main News Headline & Lead Visual
  3. Overview / Key Facts (`WHAT / WHO / WHEN / WHERE`)
  4. Core Data / Process / Comparison (animated counters, charts, seat maps, timelines, or geographical maps)
  5. Background / Profile / Context
  6. Static GK Essentials (all requested points readable at once)
  7. Branded Closing CTA

### Step 2: Fetch & Visually Verify Authentic Photos
1. Create `scripts/fetch_<topic>_assets.py` to download high-resolution authentic photographs from Wikimedia Commons into `public/assets/images/<topic>/`.
   - Reject logos, icons, SVG diagrams, low-resolution thumbnails, and watermarked sources.
2. **Mandatory Visual QA**: Open and inspect downloaded images with `read_file` before writing scene code.
   - Replace any image with watermarks/signatures, wrong individuals, cluttered foregrounds, or mismatched style (e.g., B&W archival when modern color is expected).

### Step 3: Generate Natural-Speed Voiceover & Dynamic Timeline
1. Create `scripts/generate_<topic>_audio.py` using `voices/shashmitha/voice_config.json` (`shashmitha_ref_10s.wav` / `shashmitha_raw.wav`).
2. **Never rush narration to fit a fixed duration.** Dynamically calculate every scene's `startSec`, `endSec`, `startFrame`, and `durationFrames` directly from the generated WAV duration plus natural breathing pads (`lead_in: 0.30–0.35s`, `tail_pad: 0.55s`, closing hold `~1.65s`).
3. Recommended F5-TTS settings:
   - Auto-select `cuda` if available, else `cpu` (`nfe_step=12` on CPU for balanced speed & natural quality; `24` on GPU).
   - `speed=0.96`, `seed=42`, and `flush=True` progress logging.
4. Mix narration over a subtle, ducked cinematic news bed (`final_mix.wav`) and export:
   - `src/data/<topic>AudioManifest.json` (dynamic scene windows + progressive word-level subtitle chunks with `normal` / `gold` / `cyan` tags)
   - `output/<topic>/subtitles.srt`

### Step 4: Build Modular Remotion Components & Composition
- Create reusable topic-neutral primitives:
  - `KenBurnsPhoto` (smooth zoom/pan, configurable grading filter & lighter vignette)
  - `NewsGridBackdrop` (content-driven ambient radial glow + subtle grid)
  - `BroadcastTag` (top-left pill badge — never overlaps the top-right logo)
  - `GoldDivider` (animated accent rule)
  - `ProgressiveSubtitles` (central Instagram-safe word-by-word reveal pill)
  - Topic-specific data visuals as needed (animated counters, progress bars, timelines, maps, or SVG charts)
- Wire scenes inside `src/<Topic>Video.tsx` using exact durations from `src/data/<topic>AudioManifest.json`.
- Register the `<Composition>` (`1080×1920`, `fps` and `durationInFrames` from manifest) in `src/Root.tsx`.

### Step 5: Preview Stills QA (Mandatory Before Full Render)
1. Render 3–4 representative stills covering key scenes:
   ```powershell
   npx remotion still src/index.ts <CompositionId> output/<topic>/previews/sX.png --frame=<midFrame>
   ```
2. Visually inspect every still with `read_file`:
   - `BrandLogo` is sharp and unobstructed in the top-right corner.
   - Real photos are clearly visible and each scene has a distinct, content-appropriate color mood.
   - Subtitles sit centered in the central Instagram-safe area (`top ~1215px`) with accurate white / gold / cyan highlighting.
   - Zero overlapping text, clipped headings, or covered faces.
3. Fix any visual defects before proceeding to the full render.

### Step 6: Full Render & FFmpeg Mux
1. Add a `render:<topic>` script to `package.json`.
2. Render silent H.264 video:
   ```powershell
   npx remotion render src/index.ts <CompositionId> output/<topic>/video_silent.mp4 --codec=h264 --image-format=png --pixel-format=yuv420p --crf=16 --concurrency=6
   ```
3. Mux with `final_mix.wav` via `scripts/mux_<topic>_audio.py`:
   - Flags: `-c:v copy -c:a aac -b:a 192k -movflags +faststart -shortest`
4. Verify the final MP4 output (resolution, FPS, duration, file size, audio stream) and share clickable links to all deliverables.

---

## Final Quality Checklist
- [ ] Every fact, date, name, number, and Static GK item from the brief is included accurately
- [ ] Official CareersCloud `BrandLogo` is continuously visible in the top-right corner
- [ ] Branded intro (`CURRENT AFFAIRS EXPLAINED`) and closing (`FOLLOW CAREERSCLOUD FOR MORE CURRENT AFFAIRS`) included
- [ ] All photos are authentic, high-res, watermark-free, and visually verified
- [ ] Each scene uses a distinct, content-driven background color with readable photo contrast
- [ ] Voiceover uses Shashmitha's natural voice speed with zero artificial rush
- [ ] Dynamic subtitles appear progressively word-by-word with white / gold / cyan highlights
- [ ] Subtitles sit inside the central Instagram-safe area (never bottom 25%, never overlapping right buttons or top-right logo)
- [ ] Final MP4 exported at `1080×1920`, `30 FPS`, H.264 + AAC 192 kbps with `+faststart`
