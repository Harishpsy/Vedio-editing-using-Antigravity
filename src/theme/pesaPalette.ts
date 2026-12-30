export const PESA_COLORS = {
  // Distinct, content-driven per-scene base moods (avoiding flat dark-blue everywhere)
  introBg: "#14100B",        // Warm heritage espresso
  announceBg: "#101812",     // Deep forest-charcoal
  overviewBg: "#1A1510",     // Warm sandstone-bronze
  launchesBg: "#111418",     // Obsidian slate
  backgroundBg: "#0C191A",   // Civic teal-charcoal
  featuresBg: "#0B1B13",     // Lush forest green-black
  moprBg: "#18130E",         // Royal sandstone-umber
  outroBg: "#150F12",        // Twilight heritage charcoal

  // Subtitle & highlight palette (exact user spec)
  white: "#FFFFFF",
  ivory: "#F8F4EC",
  gold: "#FCD34D",           // Important keywords: Golden Yellow
  warmGold: "#F5B041",       // Institutional names: Warm Gold
  amber: "#D99A1B",
  saffron: "#FF9933",
  cyan: "#38BDF8",           // Numerical statistics: Bright Cyan
  emerald: "#22C55E",        // Forest / notified states
  teal: "#2DD4BF",
  crimson: "#F87171",        // Pending status (Odisha)
  muted: "#CBD5E1",

  // Surface cards
  cardDark: "rgba(12, 14, 16, 0.78)",
  cardWarm: "rgba(24, 18, 12, 0.80)",
  cardForest: "rgba(10, 22, 16, 0.80)",
  cardTeal: "rgba(10, 24, 26, 0.80)",
  borderGold: "rgba(252, 211, 77, 0.45)",
  borderCyan: "rgba(56, 189, 248, 0.45)",
  borderSoft: "rgba(255, 255, 255, 0.16)",
} as const;

export const PESA_FONTS = {
  display: "'Segoe UI', 'Montserrat', 'Inter', Arial, sans-serif",
  body: "'Segoe UI', 'Inter', system-ui, sans-serif",
  mono: "'Consolas', 'Courier New', monospace",
} as const;
