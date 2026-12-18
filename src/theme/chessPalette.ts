export const CHESS_COLORS = {
  // Grandmaster Tournament Palette: Obsidian Charcoal, Espresso Walnut, Mahogany & Burnished Gold
  navyVoid: "#090706",
  navyDeep: "#0E0B09",
  navyDark: "#1A1410",
  navyMid: "#2B2017",
  royalBlue: "#5C3D24",
  royalGlow: "#A67C46",

  // Luxury Championship Gold
  goldDark: "#A67418",
  gold: "#D4AF37",
  goldBright: "#F5C542",
  goldLight: "#FDE68A",

  // Secondary Highlight: Warm Tournament Felt Emerald / Teal (distinct from blue!)
  cyan: "#34D399",
  cyanBright: "#6EE7B7",
  cyanDark: "#059669",

  // Neutrals & Typography
  ivory: "#FBF7F0",
  white: "#FFFFFF",
  textSecondary: "#E7DDD0",
  textMuted: "#B8A99A",

  // Board squares (classic wooden chess tournament tones)
  boardLight: "#E8D5B5",
  boardDark: "#3B281B",

  // Glass panels (warm smoked obsidian)
  panelBg: "rgba(14, 11, 9, 0.86)",
  panelGlass: "rgba(26, 20, 16, 0.76)",
  panelBorder: "rgba(212, 175, 55, 0.42)",

  // Status accents
  emerald: "#34D399",
  amber: "#FBBF24",
  crimson: "#E11D48",
} as const;

export const CHESS_FONTS = {
  display: "'Georgia', 'Times New Roman', serif",
  heading: "'Segoe UI', 'Inter', 'Helvetica Neue', Arial, sans-serif",
  body: "'Segoe UI', 'Inter', 'Helvetica Neue', Arial, sans-serif",
  mono: "'Consolas', 'Segoe UI', monospace",
} as const;

/**
 * 9:16 vertical safe zones tailored for Instagram Reels / YouTube Shorts / Facebook Reels.
 * Subtitles stay strictly in the central / upper-middle area (y = 1150..1300),
 * keeping the bottom 25%+ (480px+) and right-side action buttons completely clear.
 */
export const CHESS_SAFE = {
  topBarY: 48,
  left: 56,
  right: 92, // clears Instagram right-side icon rail
  subtitleTop: 1150,
  subtitleRight: 110,
  bottomClear: 560, // > 25% of 1920 (480px)
} as const;
