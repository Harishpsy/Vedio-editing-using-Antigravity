export const DEFENCE_COLORS = {
  // Deep Obsidian & Aerospace Navy
  obsidian: "#04070D",
  navyDeep: "#08101E",
  navyRich: "#0E1B33",
  navySlate: "#162844",
  steelDark: "#1E3354",

  // Metallic Gold & Amber
  gold: "#D4A843",
  goldLight: "#F3D27A",
  goldBright: "#FFE8A3",
  amber: "#F59E0B",
  bronze: "#9A6B24",

  // Cyan & HUD Accents
  cyan: "#38BDF8",
  cyanBright: "#67E8F9",
  cyanGlow: "rgba(56, 189, 248, 0.35)",
  tealHud: "#14B8A6",
  emeraldHud: "#34D399",

  // Crisp White & Silver Typography
  white: "#FFFFFF",
  silver: "#E2E8F0",
  silverMuted: "#94A3B8",
  iceBlue: "#BAE6FD",

  // Accent Indicators
  saffron: "#FF9933",
  indiaGreen: "#138808",
  crimsonHud: "#F43F5E",

  // Overlays & Panels
  panelDark: "rgba(6, 11, 22, 0.86)",
  panelGlass: "rgba(12, 22, 42, 0.72)",
  panelHud: "rgba(8, 20, 38, 0.82)",
  borderGold: "rgba(212, 168, 67, 0.45)",
  borderCyan: "rgba(56, 189, 248, 0.40)",
} as const;

export const DEFENCE_FONTS = {
  heading: "'Segoe UI', 'Inter', 'Helvetica Neue', Arial, sans-serif",
  body: "'Segoe UI', 'Inter', 'Helvetica Neue', Arial, sans-serif",
  mono: "'Consolas', 'Cascadia Code', 'Segoe UI', monospace",
} as const;

export const DEFENCE_SAFE = {
  top: 176,
  bottom: 350,
  left: 56,
  right: 56,
} as const;
