export const DIPLO_COLORS = {
  // Primary Palette: Deep Navy, Royal Blue, Metallic Gold, White, Burgundy & Indian Tricolour accents
  navyDeep: "#040A1A",
  navyDark: "#07132E",
  navyMid: "#0E224D",
  royalBlue: "#1E40AF",
  royalBright: "#3B82F6",
  gold: "#D4AF37",
  goldBright: "#F5C542",
  goldLight: "#FDE68A",
  burgundy: "#881337",
  burgundyBright: "#BE123C",
  saffron: "#FF9933",
  indiaGreen: "#138808",
  white: "#FFFFFF",
  offWhite: "#F8FAFC",
  textSecondary: "#E2E8F0",
  textMuted: "#94A3B8",
  panelBg: "rgba(5, 14, 36, 0.88)",
  panelGlass: "rgba(10, 24, 58, 0.78)",
  panelBurgundyBg: "rgba(44, 10, 22, 0.86)",
} as const;

export const DIPLO_FONTS = {
  heading: "'Segoe UI', 'Inter', 'Helvetica Neue', Arial, sans-serif",
  body: "'Segoe UI', 'Inter', 'Helvetica Neue', Arial, sans-serif",
  mono: "'Consolas', 'Segoe UI', monospace",
} as const;

// 9:16 vertical safe zones for Instagram Reels / YouTube Shorts / Facebook Reels
export const DIPLO_SAFE = {
  top: 120,
  bottom: 340,
  left: 60,
  right: 84,
} as const;
