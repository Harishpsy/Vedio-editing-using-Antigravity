export const SAF_COLORS = {
  // Brand & Subtitle highlights
  gold: "#FCD34D",
  amber: "#F59E0B",
  cyan: "#38BDF8",
  white: "#FFFFFF",
  offWhite: "#E2E8F0",
  muted: "#94A3B8",

  // Topic accents
  airIndiaRed: "#E11D48",
  airIndiaDeepRed: "#9F1239",
  ecoGreen: "#22C55E",
  emerald: "#10B981",
  mint: "#34D399",
  ioclOrange: "#F97316",
  ioclBlue: "#0EA5E9",
  euBlue: "#3B82F6",

  // Per-scene atmospheric bases (distinct, content-matched)
  scene1Bg: "#0A1628", // Aviation dawn sky
  scene2Bg: "#07152B", // High-altitude international route
  scene3Bg: "#061A16", // Biofuel & Panipat Refinery emerald-teal
  scene4Bg: "#17120C", // Heritage timeline bronze-slate
  scene5Bg: "#071C18", // Biomass & certification forest-teal
  scene6Bg: "#08172B", // Global aviation targets cobalt
  scene7Bg: "#16110C", // IndianOil corporate saffron-charcoal
  scene8Bg: "#140D14", // Sunset eco-aviation outro
} as const;

export const SAF_SAFE = {
  // Instagram Reels & YouTube Shorts safe margins (1080×1920)
  // Verified against live Instagram phone UI screenshot:
  //   0..115px   = phone status bar (time, 5G+, battery)
  //   115..220px = Instagram top bar (< back arrow, + create icon)
  //   900..1080px below y=900 = right-side action buttons (like, comment, share, save)
  //   1400..1920px = bottom account handle, caption & Reels controls
  topLogo: 224,
  topTag: 234,
  topContent: 318,
  left: 44,
  rightMarginControls: 165,
  subtitleTop: 1195,
  contentMaxWidth: 872, // 1080 - 44 - 164 (always clear of right-side icons)
} as const;
