export const PINAKA_COLORS = {
  // 8 distinct content-driven military/documentary per-scene bases
  introBg: "#14100B",      // Dawn launchpad espresso
  announceBg: "#17130F",   // Smoke & tactical charcoal
  overviewBg: "#0A171B",   // Bay of Bengal coastal slate-teal
  labsBg: "#0C161D",       // Aerospace research glacier-slate
  specsBg: "#0B0F15",      // Stealth radar carbon-slate
  trialsBg: "#141711",     // Army olive-bronze
  drdoBg: "#18130E",       // Royal sandstone-umber
  outroBg: "#150F12",      // Twilight charcoal

  // Core text & neutrals
  white: "#FFFFFF",
  ivory: "#F8F4EC",
  muted: "#CBD5E1",

  // Highlight palette matching user spec
  gold: "#FCD34D",         // Important keywords: Golden Yellow
  cyan: "#38BDF8",         // Numbers & stats: Bright Cyan
  orgGold: "#F5B041",      // Organisations & names: Warm Gold
  rankYellow: "#FDE047",   // Milestones & titles: Bright Yellow

  // Defence accents
  saffron: "#FF9933",
  indiaGreen: "#138808",
  olive: "#5C6B47",
  khaki: "#D4B46A",
  amber: "#F59E0B",
  teal: "#2DD4BF",
  coral: "#F87171",

  borderGold: "rgba(252, 211, 77, 0.52)",
  borderCyan: "rgba(56, 189, 248, 0.48)",
  borderSoft: "rgba(255, 255, 255, 0.16)",
  borderKhaki: "rgba(212, 180, 106, 0.46)",
} as const;

export const PINAKA_FONTS = {
  display: "'Segoe UI', 'Montserrat', 'Inter', Arial, sans-serif",
  body: "'Segoe UI', 'Inter', system-ui, sans-serif",
  mono: "'Consolas', 'Courier New', monospace",
} as const;

// Strictly equal Instagram-safe symmetric margins (116px left & right -> 848px column)
// Lowered subtitles at top=1490px (per CareersCloud skill) free ~122px extra vertical canvas for larger content & typography!
export const PINAKA_SAFE = {
  left: 116,
  right: 116,
  colWidth: 848,
  topLogoY: 50,
  contentTop: 112,
  contentMaxY: 1390,       // >= 100px clean clearance above lowered subtitles at top=1490px
  subtitleTop: 1490,       // Lowered progressive word-by-word subtitles
  subtitleLeft: 116,
  subtitleRight: 116,
  subtitleMaxWidth: 848,
} as const;
