export const PLFS_COLORS = {
  // Per-scene base backgrounds (content-driven, no single repetitive blue)
  introBg: "#14100B",
  headlineBg: "#111318",
  highlightsBg: "#0C1A1C",
  unemploymentBg: "#0E1010",
  lfprBg: "#101614",
  wprBg: "#1A1510",
  mospiBg: "#1A1612",
  closingBg: "#150F12",

  // Accents
  gold: "#FCD34D",
  amber: "#D99A1B",
  cyan: "#38BDF8",
  emerald: "#10B981",
  mint: "#34D399",
  teal: "#2DD4BF",
  coral: "#F87171",
  white: "#FFFFFF",
  ivory: "#F8FAFC",
  muted: "#CBD5E1",
  dimText: "#94A3B8",

  // Glass panels
  glassDark: "rgba(12, 14, 18, 0.78)",
  glassBorder: "rgba(255, 255, 255, 0.14)",
  subtitleBg: "rgba(12, 13, 16, 0.88)",
} as const;

export const PLFS_FONTS = {
  display: "'Segoe UI', 'Inter', system-ui, sans-serif",
  body: "'Segoe UI', 'Inter', system-ui, sans-serif",
  mono: "'Cascadia Code', 'Consolas', monospace",
} as const;
