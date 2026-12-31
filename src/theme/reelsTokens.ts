/**
 * Locked, topic-agnostic Instagram Reels layout, motion, and audio tokens
 * for all CareersCloud 9:16 (1080×1920, 30 FPS) current affairs documentaries.
 */
export const REELS_CANVAS = {
  width: 1080,
  height: 1920,
  fps: 30,
} as const;

export const REELS_SAFE = {
  /** Equal symmetric left & right margins protect against IG tall-phone (19.5:9 / 20:9) edge crop. */
  left: 116,
  right: 116,
  contentWidth: 848, // 1080 - 116 - 116
  contentTopMin: 108,
  /** Strict bottom limit for cards/rows/bands (>= 100px air above top: 1490px subtitles). */
  contentMaxBottomY: 1390,
  subtitleTop: 1490,
  subtitleMaxWidth: 848,
  subtitleFontSize: 34,
  introLogoHeight: 156,
  outroLogoHeight: 172,
} as const;

export const REELS_FONTS = {
  display: "'Segoe UI', 'Montserrat', 'Inter', Arial, sans-serif",
  body: "'Segoe UI', 'Inter', system-ui, sans-serif",
  mono: "'Consolas', 'Courier New', monospace",
} as const;

export const REELS_COLORS = {
  white: "#FFFFFF",
  ivory: "#F8F4EC",
  muted: "#CBD5E1",
  // Exact 5-color subtitle highlight palette
  gold: "#FCD34D",       // Keywords / institutions / key names
  cyan: "#38BDF8",       // Numbers / scores / percentages / years
  stateGold: "#F5B041",  // States / cities / countries / places
  rankYellow: "#FDE047", // Rankings / positions / titles
  // Functional UI accents
  emerald: "#22C55E",
  teal: "#2DD4BF",
  saffron: "#FF9933",
  coral: "#F87171",
} as const;

/** Content-driven per-scene atmospheric base moods (never one flat repetitive blue!). */
export const REELS_MOODS = {
  intro: "#14100B",
  release: "#17130F",
  institution: "#18130E",
  overview: "#0B181A",
  ranking: "#12100E",
  history: "#141711",
  pillars: "#0B1A14",
  profile: "#0C161D",
  regional: "#111612",
  awards: "#16101B",
  outro: "#150F12",
} as const;

/** Reusable spring presets. Always use `clampedCounter` for numeric displays to avoid 0.89 -> 0.90 overshoot. */
export const REELS_SPRING = {
  smooth: { damping: 16, stiffness: 95 },
  snappy: { damping: 15, stiffness: 120 },
  clampedCounter: { damping: 20, stiffness: 110, overshootClamping: true },
} as const;

export const REELS_AUDIO_LIMITS = {
  padMaxFreqHz: 240,
  introGt300RatioMax: 0.08,
  minSceneGapSec: 0.50,
} as const;
