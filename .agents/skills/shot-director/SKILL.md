---
name: shot-director
description: Plan cinematic storyboards, shot lists, camera movements, lighting moods, transitions, and pacing beats before building Remotion videos. Use whenever designing a new Reel, YouTube Short, documentary sequence, or upgrading a flat video into a cinema-grade edit.
---

# Shot Director Skill (Cinematic Storyboarding & Camera Language)

## Pre-Production Workflow
Before writing scene TSX code, produce a concise **Shot Sheet** covering:
1. **Format & Runtime**: 9:16 (`1080×1920`, 30 fps) or 16:9 (`1920×1080`, 30 fps), total duration & beat count.
2. **Visual Grammar & Color Arc**: Primary/accent palette, contrast ratio, lighting mood per act (Hook → Context → Reveal → Impact → CTA).
3. **Camera Move Per Scene** (no static slides longer than 1.5s):
   - **Slow Push-In / Dolly Zoom**: Scale `1.0 → 1.09` with subtle easing (`Easing.out(Easing.cubic)`) for gravity and authority.
   - **Parallax Orbit / Track**: Background layer moves `0.3×`, mid-ground `0.7×`, foreground/HUD `1.0×`.
   - **Handheld Micro-Drift**: `@remotion/noise` (`noise2D`) at low amplitude (`±3–6px`, slow frequency) for documentary realism.
   - **Whip-Pan / Speed-Ramp Entry**: Fast initial curve (`0.2–0.35s`) settling into slow creep.
   - **3D Tilt / Crane Reveal**: `@remotion/three` camera arc or CSS `perspective(1200px)` tilt-up for hero numbers/maps/artifacts.
4. **Cut & Transition Discipline**:
   - Use **J-cuts / L-cuts** on voiceover transitions (audio leads visual by 4–8 frames).
   - Match transitions via `@remotion/transitions` (`fade()`, `slide()`, `wipe()`) or light-sweep/flash cuts on hard emotional beats.
   - Keep shot duration varied: **Hook: 1.5–2.5s**, **Data/Fact Beats: 3–4.5s**, **Hero Reveal: 4–6s**.
5. **Safe Zones (9:16 Reels/Shorts)**:
   - Top `0–220px`: Reserve for `<BrandLogo />` and platform header UI.
   - Bottom `1520–1920px`: Reserve for captions/subtitles (`SubtitleLayer`) and platform controls.
   - Right edge `940–1080px`: Keep clear of critical text (like/comment/share icons).
6. **Sound Design Sync**:
   - Every major camera cut, text slam, or stat reveal gets a subtle SFX marker (`whoosh`, `riser`, `impact`, `soft-tick`).

## Shot Sheet Template
```markdown
| Shot | Time | Visual / Layer Stack | Camera Move | Transition | SFX / Beat |
|------|------|----------------------|-------------|------------|------------|
| 01   | 0.0–2.4s | Hook headline + 3D/photo hero | Rapid push-in → creep | Flash/Whoosh | Bass hit + whoosh |
```
