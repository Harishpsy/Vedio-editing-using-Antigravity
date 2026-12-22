export type SceneThemeKey =
  | "sunrise_heritage"
  | "breaking_news"
  | "govt_architecture"
  | "parliament_vote"
  | "civic_process"
  | "defence_history"
  | "economy_banking"
  | "environment_nature"
  | "sports_awards"
  | "science_tech"
  | "static_gk"
  | "closing_finale";

export interface SceneTheme {
  key: SceneThemeKey;
  baseBg: string;
  accentPrimary: string;
  accentSecondary: string;
  gridGlow: string;
  cardBg: string;
  cardBorder: string;
  photoFilter: string;
  overlayGradient: string;
}

export const SCENE_THEMES: Record<SceneThemeKey, SceneTheme> = {
  sunrise_heritage: {
    key: "sunrise_heritage",
    baseBg: "#14100B",
    accentPrimary: "#FCD34D",
    accentSecondary: "#F59E0B",
    gridGlow: "rgba(245, 185, 66, 0.16)",
    cardBg: "rgba(24, 18, 10, 0.80)",
    cardBorder: "rgba(252, 211, 77, 0.62)",
    photoFilter: "contrast(1.08) saturate(1.12) brightness(0.80)",
    overlayGradient:
      "radial-gradient(circle at 50% 42%, rgba(217,154,27,0.16) 0%, rgba(18,14,10,0.74) 78%)",
  },
  breaking_news: {
    key: "breaking_news",
    baseBg: "#111318",
    accentPrimary: "#FCD34D",
    accentSecondary: "#EF4444",
    gridGlow: "rgba(220, 38, 38, 0.16)",
    cardBg: "rgba(18, 20, 26, 0.86)",
    cardBorder: "rgba(239, 68, 68, 0.65)",
    photoFilter: "contrast(1.06) saturate(0.95) brightness(0.74)",
    overlayGradient:
      "linear-gradient(180deg, rgba(14,15,18,0.72) 0%, rgba(14,15,18,0.38) 44%, rgba(14,15,18,0.84) 100%)",
  },
  govt_architecture: {
    key: "govt_architecture",
    baseBg: "#1A1612",
    accentPrimary: "#FCD34D",
    accentSecondary: "#38BDF8",
    gridGlow: "rgba(217, 154, 27, 0.18)",
    cardBg: "rgba(28, 22, 16, 0.85)",
    cardBorder: "rgba(217, 154, 27, 0.62)",
    photoFilter: "contrast(1.06) saturate(1.05) brightness(0.76)",
    overlayGradient:
      "linear-gradient(180deg, rgba(24,19,14,0.80) 0%, rgba(24,19,14,0.56) 54%, rgba(20,16,12,0.88) 100%)",
  },
  parliament_vote: {
    key: "parliament_vote",
    baseBg: "#0E1010",
    accentPrimary: "#10B981",
    accentSecondary: "#EF4444",
    gridGlow: "rgba(16, 185, 129, 0.12)",
    cardBg: "rgba(16, 18, 17, 0.88)",
    cardBorder: "rgba(252, 211, 77, 0.65)",
    photoFilter: "contrast(1.08) saturate(1.05) brightness(0.74)",
    overlayGradient:
      "linear-gradient(180deg, rgba(14,15,14,0.78) 0%, rgba(14,15,14,0.52) 52%, rgba(14,15,14,0.88) 100%)",
  },
  civic_process: {
    key: "civic_process",
    baseBg: "#0C1A1C",
    accentPrimary: "#2DD4BF",
    accentSecondary: "#FCD34D",
    gridGlow: "rgba(20, 184, 166, 0.20)",
    cardBg: "rgba(10, 28, 30, 0.86)",
    cardBorder: "rgba(45, 212, 191, 0.58)",
    photoFilter: "contrast(1.06) saturate(0.90) brightness(0.72)",
    overlayGradient:
      "linear-gradient(180deg, rgba(10,24,26,0.82) 0%, rgba(10,24,26,0.58) 54%, rgba(10,24,26,0.90) 100%)",
  },
  defence_history: {
    key: "defence_history",
    baseBg: "#141711",
    accentPrimary: "#D4B46A",
    accentSecondary: "#FCD34D",
    gridGlow: "rgba(180, 155, 85, 0.18)",
    cardBg: "rgba(22, 26, 18, 0.86)",
    cardBorder: "rgba(212, 180, 106, 0.62)",
    photoFilter: "sepia(0.18) contrast(1.06) saturate(0.90) brightness(0.70)",
    overlayGradient:
      "linear-gradient(180deg, rgba(18,22,15,0.80) 0%, rgba(18,22,15,0.58) 54%, rgba(18,22,15,0.90) 100%)",
  },
  economy_banking: {
    key: "economy_banking",
    baseBg: "#101614",
    accentPrimary: "#34D399",
    accentSecondary: "#FCD34D",
    gridGlow: "rgba(52, 211, 153, 0.16)",
    cardBg: "rgba(14, 24, 20, 0.86)",
    cardBorder: "rgba(52, 211, 153, 0.55)",
    photoFilter: "contrast(1.06) saturate(1.02) brightness(0.74)",
    overlayGradient:
      "linear-gradient(180deg, rgba(12,20,17,0.80) 0%, rgba(12,20,17,0.54) 54%, rgba(12,20,17,0.88) 100%)",
  },
  environment_nature: {
    key: "environment_nature",
    baseBg: "#0B1A14",
    accentPrimary: "#22C55E",
    accentSecondary: "#FCD34D",
    gridGlow: "rgba(34, 197, 94, 0.18)",
    cardBg: "rgba(10, 26, 20, 0.84)",
    cardBorder: "rgba(34, 197, 94, 0.58)",
    photoFilter: "contrast(1.06) saturate(1.16) brightness(0.78)",
    overlayGradient:
      "linear-gradient(180deg, rgba(8,22,16,0.74) 0%, rgba(8,22,16,0.44) 52%, rgba(8,22,16,0.86) 100%)",
  },
  sports_awards: {
    key: "sports_awards",
    baseBg: "#16101B",
    accentPrimary: "#FCD34D",
    accentSecondary: "#38BDF8",
    gridGlow: "rgba(252, 211, 77, 0.18)",
    cardBg: "rgba(24, 16, 30, 0.86)",
    cardBorder: "rgba(252, 211, 77, 0.65)",
    photoFilter: "contrast(1.08) saturate(1.10) brightness(0.76)",
    overlayGradient:
      "radial-gradient(circle at 50% 35%, rgba(252,211,77,0.14) 0%, rgba(18,12,24,0.84) 76%)",
  },
  science_tech: {
    key: "science_tech",
    baseBg: "#0D1021",
    accentPrimary: "#38BDF8",
    accentSecondary: "#A78BFA",
    gridGlow: "rgba(56, 189, 248, 0.18)",
    cardBg: "rgba(14, 18, 36, 0.86)",
    cardBorder: "rgba(56, 189, 248, 0.58)",
    photoFilter: "contrast(1.08) saturate(1.06) brightness(0.74)",
    overlayGradient:
      "linear-gradient(180deg, rgba(10,13,28,0.82) 0%, rgba(10,13,28,0.54) 52%, rgba(10,13,28,0.90) 100%)",
  },
  static_gk: {
    key: "static_gk",
    baseBg: "#1A1510",
    accentPrimary: "#FCD34D",
    accentSecondary: "#38BDF8",
    gridGlow: "rgba(252, 211, 77, 0.20)",
    cardBg: "rgba(26, 20, 14, 0.86)",
    cardBorder: "rgba(252, 211, 77, 0.72)",
    photoFilter: "contrast(1.08) saturate(1.18) brightness(0.84)",
    overlayGradient:
      "linear-gradient(180deg, rgba(24,18,12,0.72) 0%, rgba(24,18,12,0.44) 50%, rgba(22,16,10,0.84) 100%)",
  },
  closing_finale: {
    key: "closing_finale",
    baseBg: "#150F12",
    accentPrimary: "#FCD34D",
    accentSecondary: "#38BDF8",
    gridGlow: "rgba(252, 211, 77, 0.20)",
    cardBg: "rgba(20, 14, 16, 0.84)",
    cardBorder: "rgba(252, 211, 77, 0.65)",
    photoFilter: "contrast(1.10) saturate(1.14) brightness(0.68)",
    overlayGradient:
      "radial-gradient(circle at 50% 42%, rgba(217,154,27,0.22) 0%, rgba(20,14,16,0.84) 78%)",
  },
};

export const COMMON_FONTS = {
  heading: "'Nirmala UI', 'Latha', 'Noto Sans Tamil', 'Segoe UI', 'Inter', system-ui, -apple-system, sans-serif",
  body: "'Nirmala UI', 'Latha', 'Noto Sans Tamil', 'Segoe UI', 'Inter', system-ui, -apple-system, sans-serif",
} as const;

export const COMMON_COLORS = {
  white: "#FFFFFF",
  slateLight: "#E2E8F0",
  slateMuted: "#CBD5E1",
  gold: "#FCD34D",
  goldDeep: "#D99A1B",
  cyan: "#38BDF8",
  emerald: "#10B981",
  crimson: "#EF4444",
} as const;
