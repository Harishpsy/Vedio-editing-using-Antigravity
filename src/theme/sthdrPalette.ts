export const STHDR_COLORS = {
  // 9 distinct, content-driven per-scene atmospheric bases (no repetitive flat blue!)
  introBg: "#14100B",      // Warm Himalayan sunrise espresso
  announceBg: "#17130F",   // Heritage sandstone-charcoal
  overviewBg: "#0B181A",   // Civic slate-teal
  topStatesBg: "#12100E",  // Midnight bronze-slate
  paramsBg: "#0B1A14",     // Deep forest-emerald
  sikkimBg: "#0C161D",     // Alpine glacier-slate
  regionalBg: "#111612",   // Deep valley pine-charcoal
  ihdBg: "#18130E",        // Royal sandstone-umber
  outroBg: "#150F12",      // Himalayan twilight charcoal

  // Core text & neutrals
  white: "#FFFFFF",
  ivory: "#F8F4EC",
  muted: "#CBD5E1",

  // Exact user subtitle color system
  gold: "#FCD34D",         // Important keywords: Golden Yellow
  cyan: "#38BDF8",         // Numerical statistics: Bright Cyan
  stateGold: "#F5B041",    // State names: Warm Gold
  rankYellow: "#FDE047",   // Rankings: Bright Yellow

  // Functional accents
  amber: "#D99A1B",
  emerald: "#22C55E",
  teal: "#2DD4BF",
  saffron: "#FF9933",
  coral: "#F87171",        // Lowest-ranked comparison states
  borderGold: "rgba(252, 211, 77, 0.48)",
  borderCyan: "rgba(56, 189, 248, 0.45)",
  borderSoft: "rgba(255, 255, 255, 0.16)",
} as const;

export const STHDR_FONTS = {
  display: "'Segoe UI', 'Montserrat', 'Inter', Arial, sans-serif",
  body: "'Segoe UI', 'Inter', system-ui, sans-serif",
  mono: "'Consolas', 'Courier New', monospace",
} as const;

// Instagram-Reels edge-crop safe symmetric margins (116px left & 116px right => centered 848px column)
// Prevents any left/right zoom-crop on tall phones (19.5:9 / 20:9) when posted to Instagram!
export const STHDR_SAFE = {
  left: 116,
  right: 116,
  subtitleTop: 1490,      // Lowered another 125px (~1490..1575px), ~345px clear above IG bottom bar
  subtitleLeft: 116,
  subtitleRight: 116,
  subtitleMaxWidth: 848,
} as const;
