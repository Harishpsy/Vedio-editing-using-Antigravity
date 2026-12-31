---
name: careerscloud-current-affairs-video
description: Creates premium 9:16 (1080×1920, 30 FPS) cinematic current affairs documentary videos for CareersCloud using Remotion, Shashmitha F5-TTS voiceover, authentic Wikimedia Commons photography, content-driven per-scene color grading, clean headerless Insta-safe symmetric layouts, topic-first enlarged intro, crisp topographic maps, unclipped glowing SVG gauges, and lowered progressive word-by-word subtitles. Use whenever the user asks to turn any current affairs topic, news infographic, or static GK brief into a CareersCloud Reel, YouTube Short, or documentary video.
---

# CareersCloud Cinematic Current Affairs Video

A universal, topic-agnostic workflow for producing broadcast-quality 9:16 (`1080×1920`, `30 FPS`) current affairs documentaries for CareersCloud across any domain (Politics, Appointments, Banking & Economy, Defence, Sports, Science & Tech, Environment, Awards, Summits, Indices & Reports, Culture, and Static GK).

---

## 1. Non-Negotiable Layout, Branding & Instagram Safe-Zone Standards

- **Instagram Edge-Crop Safe Symmetric Margins (Mandatory on Every Frame):**
  - Use **strictly equal left and right margins: `left: 116px`, `right: 116px`** (centered **`848px` content column** inside `1080×1920`).
  - Prevents content from expanding or getting cropped on tall smartphones (`19.5:9` / `20:9`) when posted to Instagram Reels.
  - Background photographs, atmospheric vignettes, and full-bleed horizontal photo bands still extend **100% edge-to-edge** (`0 → 1080px`).
- **Clean Headerless Content Frames (Scenes 02 to N−1):**
  - **Do NOT** place a persistent top-right `BrandLogo` overlay across content frames.
  - **Do NOT** place a top-left pill badge (`BroadcastTag`) on content frames.
  - Always import `BrandLogo` from `src/components/BrandLogo.tsx` (never hardcode logo paths or substitute plain text) and display it **prominently centered** only on:
    - **Intro (Scene 01):** `height={156}` (`variant="dark"` on dark backgrounds, `"light"` on light backgrounds).
    - **Outro (Final Scene):** `height={172}` above the closing CTA card.
- **Topic-First Enlarged Intro (Scene 01):**
  - **Do NOT** use generic `"CURRENT AFFAIRS EXPLAINED"` text.
  - Display the **exact video topic headline**:
    - Concise Cyan eyebrow label (source, ministry, agency, organizer, or date; `~32px`, `900`, tracked).
    - Bold 2-line topic title (White `~66px` + Golden Yellow `~44px`, sized to fit cleanly inside `848px` with zero orphan wrap).
  - Follow with an enlarged hero visual card (primary metric/score/date/portrait + optional contextual map) and a tall dual authentic subject photo strip (`~350px` tall).
- **Full-Canvas Vertical Expansion (`top: 108–130px` → `~1420px`):**
  - Reclaim the freed top header area and space above the lowered subtitles to **scale up cards, maps, circular gauges (`~294px`), leaderboard/comparison rows, full-width photo bands (`~395px` each), photo strips (`350–365px`), and mobile-first bold typography (`30–68px`)**.
  - Maintain balanced vertical rhythm with zero cramped containers, zero overlapping elements, and comfortable breathing room above subtitles.
- **Branded Outro (Final Scene):**
  - Cinematic topic backdrop + centered `BrandLogo` (`height={172}`) + concise topic summary pill + bold CTA card:
    - `FOLLOW CAREERSCLOUD` (`54px` Gold)
    - `FOR MORE CURRENT AFFAIRS` (`40px` White)
  - Include a subtle compact bookmark cue directly below the CTA card (`Bookmark` icon + `SAVE FOR EXAM REVISION`) to boost Instagram Saves & Shares.
- **Dedicated Instagram Cover Thumbnail (`<Still>`):**
  - Always register a companion `<Still>` composition (`1080×1920`) and export `output/<topic>/thumbnail.png`.
  - Frame the primary headline, hero metric/visual, and official `BrandLogo` inside the **center `1080×1080` (`1:1`) and `1080×1350` (`4:5`) profile-grid safe zone** so the feed crop stays crisp and centered.
- **Lowered Progressive Word-by-Word Subtitles (`top: 1490px`):**
  - Position `ProgressiveSubtitles` at **`top: 1490px`** (`left: 116px`, `right: 116px`, `maxWidth: 848px`), centered horizontally in a dark smoked-glass pill (`rgba(10, 12, 16, 0.90)`, `borderRadius: 22`, `padding: 16px 24px`, `fontSize: 34px`, bold).
  - Keeps subtitles cleanly below all expanded scene cards and leaves `~345px` clear at the bottom above Instagram's caption bar.
  - Never display the full narration sentence at once; reveal words progressively strictly as spoken (`frame >= word.startFrame`), tuning chunk length/padding so short closing CTAs fit cleanly on **one centered line**.
  - **5-Color Keyword Highlighting** (highlight exam-relevant terms only, never every word):
    - Normal spoken words: **White** (`#FFFFFF`)
    - Important keywords / institutions / concepts / names: **Golden Yellow** (`#FCD34D`)
    - Numerical statistics / scores / years / amounts / percentages: **Bright Cyan** (`#38BDF8`)
    - States / countries / cities / locations: **Warm Gold** (`#F5B041`)
    - Rankings / positions / titles: **Bright Yellow** (`#FDE047`)

---

## 2. Maps & Data Visualization Quality Standards

- **Crisp Geographic Maps (`d3-geo` + vector GeoJSON):**
  - Use a full national/world map for broad overviews, sequential rankings, and HQ/venue pins.
  - Use a zoomed regional map for multi-state or regional clusters, offsetting label badges cleanly so no borders collide.
  - **Never** spotlight a small state/territory solely as a tiny speck inside a large national map, **nor** as a flat solid glowing yellow polygon. Render single-region spotlights as a **zoomed-in dark-teal topographic contour map** (`#1B5E6B → #0A2832` fill, thin cyan border `#38BDF8`, clipped subtle elevation contour rings, muted neighboring border context labels, and a pulsing golden capital/city pin with a compact pill label).
- **Unclipped Glowing SVG Gauges (`RadialGauge` / Progress Rings):**
  - Always give circular gauge SVGs a **padded `viewBox={`-16 -16 ${size + 32} ${size + 32}`}`**, `overflow: "visible"`, `display: "block"`, and an inset radius `r = (size - stroke - 8) / 2`.
  - Never allow SVG drop-shadow glows or arc edges to clip flat against a square SVG bounding box.
  - Import layout constants and spring presets from `src/theme/reelsTokens.ts`; always use `REELS_SPRING.clampedCounter` (`overshootClamping: true`) for numeric displays so counters never briefly flash past their target value (e.g., `0.89` → `0.90`).
- **Motion, Smooth Transitions, Cinema Texture & Active-Speaker Spotlighting:**
  - Wrap scenes with **zero-drift smooth transitions** (10-frame fade-in/out + gentle micro-scale settle + subtle light-sweep glow at exact manifest boundaries) so cuts feel seamless without shifting audio sync.
  - Use **lighter translucent frosted-glass layering** (`opacity: 0.66–0.82`, `backdropFilter: "blur(6px)"`, thin `1.5px` accent borders) and a subtle **animated documentary `FilmGrainOverlay`** (`opacity ~0.04`, `mixBlendMode: "overlay"`, rendered beneath subtitles) so rich authentic photography stays vibrant rather than feeling like heavy boxed UI.
  - Use **`@remotion/noise` (`noise2D`)** for organic handheld camera micro-drift inside `KenBurnsPhoto`, and subtle **`perspective(1200px) rotateX(...)`** 3D tilt-in entrances on hero cards/maps.
  - Inside multi-item scenes (e.g., 3-pillar bands, ranked leaderboards, multi-stat scorecards), **spotlight the exact item currently being spoken using actual Whisper word timestamps** (never equal-split guesses!) and keep all items clearly lit once the narration finishes.
  - Keep every card/leaderboard/band strictly ending at **`y <= 1390px`** (`>= 100px` vertical clearance above `1490px` subtitles) so no caption pill ever overlaps content even during `scale` spotlighting.
  - Never allow subtitle chunks to linger past `nextChunk.startFrame - 1` so spoken captions swap frame-accurately with zero overlap.
  - Include a thin bottom timeline progress bar with subtle chapter ticks marking scene boundaries.
- **Factual Integrity:**
  - Preserve every supplied fact, ranking, score, date, figure, and institution name verbatim. Never invent unstated details or guess unnamed items in aggregate claims (highlight explicitly named items distinctly and label aggregate totals honestly).

---

## 3. Content-Driven Visual Direction (No Single Repetitive Background)

Select a **distinct, content-matched color palette per scene** and use **lighter translucent vignettes** (`0.30–0.70` mid opacity) so authentic background photographs remain clearly visible:

| Domain / Scene Mood | Base Background | Accent Colors | Photo Grading |
|---|---|---|---|
| Brand Intro / Sunrise / Heritage | Warm espresso `#14100B` | Gold `#FCD34D` | Warm golden vignette |
| Breaking News / Headlines / Releases | Warm sandstone-charcoal `#17130F` | Gold + Cyan `#38BDF8` | Balanced neutral contrast |
| Govt / Law / Architecture / Institutions | Royal sandstone-umber `#18130E` | Warm Gold `#F5B041` + Cyan | Subtle warm stone tone |
| Overview / Civic / Policy Process | Civic slate-teal `#0B181A` | Teal `#2DD4BF` + Gold | Clean translucent slate-teal |
| Rankings / Votes / Leaderboards | Midnight bronze-slate `#12100E` | Gold / Cyan / Emerald | High-contrast clean backdrop |
| Defence / History / Biography | Olive-bronze `#141711` | Khaki gold `#D4B46A` | Subtle documentary warmth |
| Environment / Health / Core Pillars | Deep forest-emerald `#0B1A14` | Emerald `#22C55E` + Gold | Natural vibrant greens |
| Profiles / Science / Tech / Space | Alpine glacier-slate `#0C161D` | Cyan `#38BDF8` + Gold | Crisp radiant contrast |
| Regional / Economy / Trends | Pine-charcoal `#111612` | Emerald + Coral `#F87171` | Clean readable backdrop |
| Sports / Awards / Achievements | Midnight plum-charcoal `#16101B` | Gold `#FCD34D` + Cyan | Dramatic spotlight |
| Closing / CTA Finale | Twilight charcoal `#150F12` | Sunset gold `#FCD34D` | Natural warm glow |

---

## 4. Universal End-to-End Production Workflow

### Step 1: Analyze Brief & Plan Scenes
- Extract **every single fact, date, name, figure, ranking, and Static GK point** from the user's prompt or infographic. Do not omit, alter, or invent facts.
- Structure into modular scenes (Intro → Lead Announcement → Overview/Facts → Core Data/Comparisons/Maps → Context/Breakdown/Profile → Institution/Background/Static GK → Outro CTA).
- Produce a concise Shot Sheet (using `shot-director`) covering camera moves, color mood per scene, and transitions.

### Step 2: Fetch & Visually Verify Authentic Photos
1. Fetch high-resolution authentic photographs from Wikimedia Commons (fall back to `Category:` listings when search returns sparse results) into `public/assets/images/<topic>/`.
   - Reject logos, icons, SVG diagrams, low-resolution thumbnails, unrelated portraits/events, and watermarked sources.
2. **Mandatory Visual QA**: Open and inspect **every** downloaded image with `read_file` before writing scene code. Replace any photo with watermarks/signatures, cluttered foregrounds, wrong subjects, or duplicated scenes. Never fabricate official logos, seals, or report covers.

### Step 3: Build Modular Remotion Components & Composition
- Build reusable topic-agnostic primitives (`KenBurnsPhoto`, `GoldDivider`, unclipped `RadialGauge`, `ProgressiveSubtitles` at `top: 1490px` / `left: 116px` / `right: 116px`, and `d3-geo` map component with national / zoomed regional / zoomed dark-teal topographic spotlight modes).
- Wire all scenes cleanly inside `src/<Topic>Video.tsx` (no top-right logo overlay, no top-left pill badges on content frames) using dynamic frame windows from `src/data/<topic>AudioManifest.json`.
- Register the `<Composition>` (`1080×1920`, `fps` and `durationInFrames` from manifest) in `src/Root.tsx`.

### Step 4: Preview All Scene Frames & Contact Sheet QA (Mandatory Before Audio/Render)
1. **Fast Scoped Bundling:** Run `python scripts/make_scoped_public.py --topic <topic>` and pass `--public-dir=.scoped_public/<topic>` to `npx remotion bundle` / `still` / `render` so Remotion only copies shared brand logos and the current topic's assets (5–10× faster than bundling the entire `public/` archive).
2. Render **1 preview PNG (`1080×1920`) for every single scene** into `output/<topic>/previews/s1..sN.png` from that single pre-built bundle.
2. Stitch all preview frames into a labeled **overview grid contact sheet** (e.g., 3-column grid covering all scenes) saved as `output/<topic>/previews/all_<N>_scenes_grid.png`.
3. Visually inspect **every preview frame and the overview grid** with `read_file`:
   - Strictly equal **`116px / 116px`** symmetric left/right margins on every frame.
   - No top-right logo overlay and no top-left pill badge on content frames.
   - Scene 01 shows the enlarged **exact video topic headline** (never `"CURRENT AFFAIRS EXPLAINED"`).
   - Subtitles sit cleanly at **`top: 1490px`**, `34px` bold, 5-color tags, zero overlap with scene cards, single clean line on closing CTA.
   - Any zoomed single-region map uses the crisp dark-teal topographic contour style (no flat solid yellow blob).
   - All circular SVG gauges render smoothly 360° with zero box/edge clipping.
   - Zero watermarks, zero clipped headings, zero awkward single-word orphan wraps.
4. Present the **overview grid, stacked gallery artifact, and all individual clickable frame links** to the user and **wait for explicit approval** before generating full audio or rendering the MP4.

### Step 5: Generate Natural-Speed Voiceover, Whisper Word-Sync & Dynamic Timeline
1. Run `scripts/generate_<topic>_audio.py` using `voices/shashmitha/voice_config.json` (`shashmitha_ref_10s.wav` sliced from `shashmitha_raw.wav`).
2. **Never rush narration to fit a fixed duration.** Use natural speed (`0.96–1.0×`) and compute every scene's `startSec`, `endSec`, `startFrame`, and `durationFrames` directly from the generated WAV duration plus natural breathing pads (`lead_in: 0.20–0.25s`, `tail_pad: 0.35–0.40s`, closing hold `~1.60s`).
3. **Exact Word-Level Subtitle Alignment (`faster-whisper`):** Run local `faster-whisper` (`word_timestamps=True`, e.g., `base` int8 CPU model) on each generated narration WAV to snap every spoken subtitle word and 5-color highlight to the exact millisecond (falling back gracefully to weighted timing only if a token is missed), and print each Whisper transcript to verify pronunciation of names, numbers, and acronyms.
4. Mix narration over a subtle, ducked, **topic-matched documentary instrumental bed** (use a user-supplied/licensed royalty-free stem when provided; otherwise use an ultra-gentle, warm, low-passed `< 260 Hz` ambient harmonic pad at `-28 to -32 dB` under speech). **NEVER** synthesize high-pitched pure-sine chimes/pings/ticks (`> 500 Hz`) that sound like digital alarms, and **NEVER** add filtered white-noise `"whoosh/woof"` sweeps on transitions. Master cleanly (`highpass=f=60,alimiter=limit=0.95`) so voiceover remains crisp and free of background artifacts, and export `src/data/<topic>AudioManifest.json` + `output/<topic>/subtitles.srt`.
5. Note upfront if Hugging Face F5-TTS / Vocos weights need to download on first run.

### Step 6: Full Render, Cover Thumbnail, FFmpeg Mux & Post-Render QA
1. Add a `render:<topic>` script to `package.json`.
2. Export the dedicated cover thumbnail (`output/<topic>/thumbnail.png`) and inspect with `read_file`.
3. Render silent H.264 video (`1080×1920`, `30 FPS`, `yuv420p`, `crf=16`).
4. Mux with `final_mix.wav` (`-c:v copy -c:a aac -b:a 192k -movflags +faststart -shortest`).
5. **Mandatory Blind-Spot-Free Post-Render QA (`scripts/qa_verify_video.py`):** Run:
   ```powershell
   python scripts/qa_verify_video.py --video "output/<topic>/<final>.mp4" --manifest "src/data/<topic>AudioManifest.json" --audio "output/<topic>/final_mix.wav" --out "output/<topic>/qa_verify"
   ```
   This enforces all 3 automated gates on the **actual final deliverables**:
   - **Audio Mix Gate:** checks `final_mix.wav` (not just raw TTS clips) for peak safety and silent-intro `>300 Hz` tone/noise ratio `<= 0.08` (catches alarm chimes/pings and whoosh/woof sweeps).
   - **Timing Gate:** asserts zero inter-scene or subtitle-chunk overlap.
   - **Mid-Speech Visual Gate:** extracts exact **mid-speech frames** (never transition fade-outs!) with active subtitle pills visible, runs OCR clearance check above `top: 1490px`, and stitches `qa_midspeech_grid.png` for mandatory visual inspection via `read_file` before delivery.
   - Re-verify affected mid-speech stills any time card heights, font sizes, or `scale` spotlighting change *after* initial preview approval.

---

## 5. Fast Reusable Master Pipeline (8–12 Min End-to-End)

For all new videos, avoid writing one-off duplicated scripts. Copy `projects/_template/spec.json` to `projects/<topic>/spec.json` and run:

1. **Fetch Assets (`Category:` first + single contact sheet):**
   ```powershell
   python scripts/reels_fetch_assets.py --spec projects/<topic>/spec.json
   ```
   Inspect `public/assets/images/<topic>/assets_contact_sheet.png` once with `read_file` before coding scenes.
2. **Generate Voiceover (2 Options):**
   - **Fastest (~30–60s on free GPU):** Upload `shashmitha_ref_10s.wav`, `voice_config.json`, and `spec.json` to `notebooks/shashmitha_f5tts_colab_t4.ipynb` on Google Colab T4, unzip WAVs into `public/assets/audio/<topic>/`, then run:
     ```powershell
     python scripts/reels_generate_audio.py --spec projects/<topic>/spec.json --skip-tts
     ```
   - **Local CPU (offline cached):** Omit `--skip-tts`. Pass `--bgm path/to/licensed_track.mp3` optionally to swap in a royalty-free stem; otherwise a clean `< 240 Hz` ambient pad is used automatically.
   - Includes built-in **16 kHz NumPy `faster-whisper` forced alignment** (no PyAV bug, no separate resync script).
3. **Iterate & Render via One Orchestrator (`scripts/reels_pipeline.py`):**
   - Live hot-reload preview (zero `60s` re-bundles): `python scripts/reels_pipeline.py --spec projects/<topic>/spec.json --mode studio`
   - All-scenes grid preview: `--mode previews`
   - Fast final render (`JPEG-92` intermediates + `AAC 192 kbps` + `+faststart` + `qa_verify_video.py`): `--mode render`
   - Audio-only tweak (`2.8s` re-mux, no re-render): `--mode remux`
   - Standalone QA gate: `--mode qa`

---

## 6. Viral Reels Hook-First Preset (`60–72s` High-Retention Cut — Minimum 1 Minute)

When optimizing specifically for **Instagram Reels non-follower reach**, use this **1-minute+ hook-first preset** (no slow `90s+` readout):
- **Zero Dead Intro:** Start spoken narration at **`0.15s`** (NO silent `3s` logo intro!).
- **Scroll-Stop Hook (`0–3s`):** Use a **Myth-Bust** (`"Not X. Not Y."`), **Exam-Trap** (`"90% get this wrong..."`), or **Shock Stat** (`"66.4% gone..."`) hook that creates curiosity *before* revealing the answer.
- **Target `60–72s` Total Runtime (Minimum 1 Minute, ~`155–185` spoken words at natural `1.0×` speed):** Keep retention high with visual beat changes every `2–4s` (zoom punches, active spotlights, card reveals, map pulses).
- **Save / Comment / Share CTA + Seamless Loop:** Replace bare `"Follow"` endings with `SAVE FOR EXAM REVISION` + `COMMENT [specific question] BELOW` + `SEND TO 1 EXAM FRIEND`, plus a **pinned MCQ first comment** and **4–5 targeted niche hashtags**.
- **Energy:** Optionally layer a subtle licensed upbeat/documentary track via `--bgm <track.mp3>` (or IG's in-app library at `5–10%` volume).

---

## Final Quality Checklist
- [ ] Every fact, date, name, score, ranking, and Static GK item preserved accurately
- [ ] Strictly equal **`116px / 116px`** symmetric Instagram edge-crop safe margins on every frame
- [ ] Clean headerless content frames (no persistent top-right logo overlay, no top-left pill badges)
- [ ] Enlarged Topic Intro (exact video topic headline, not `"CURRENT AFFAIRS EXPLAINED"`) with centered `BrandLogo` (`~156px`)
- [ ] Branded Outro with centered `BrandLogo` (`~172px`), `FOLLOW CAREERSCLOUD / FOR MORE CURRENT AFFAIRS`, and `SAVE FOR EXAM REVISION` bookmark cue
- [ ] Dedicated `1080×1920` cover thumbnail (`thumbnail.png`) framed inside the center `1:1` / `4:5` Instagram grid safe zone
- [ ] Smooth zero-drift scene transitions and Whisper-synced active-speaker spotlighting in multi-item scenes
- [ ] Pure clean Shashmitha narration + subtle low-passed ambient pad (zero synthetic alarm chimes/pings, zero whoosh/woof sweeps)
- [ ] Whisper-verified word-level subtitle sync (non-overlapping chunk handoff) + card clearance `>= 100px` above `1490px` subtitles
- [ ] Subtle `FilmGrainOverlay` + lighter frosted-glass cards + `@remotion/noise` drift + 3D `perspective` tilt-in entrances
- [ ] Fast scoped bundler (`make_scoped_public.py`) used & **`scripts/qa_verify_video.py`** passed (`overall_ok: true` + `qa_midspeech_grid.png` inspected visually)
- [ ] All photos authentic, high-res, watermark-free, non-duplicated, and visually verified via `read_file`
- [ ] Zoomed single-region maps rendered as crisp dark-teal topographic contour maps (no flat solid yellow blob)
- [ ] All circular SVG gauges use padded `viewBox` + `overflow: "visible"` (zero clipped glow edges)
- [ ] Lowered `ProgressiveSubtitles` at **`top: 1490px`**, `34px` bold, 5-color tags, one clean line on closing CTA
- [ ] Overview grid + all individual scene frames shown & approved before audio synthesis / MP4 render
- [ ] Shashmitha natural-speed voiceover + ducked topic-matched BGM muxed at H.264 + AAC `192 kbps` (`+faststart`)
