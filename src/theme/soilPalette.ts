export const SOIL_COLORS = {
  // Earth Browns
  earthDark: "#24150C",
  earthDeep: "#362013",
  earthBrown: "#5C3A21",
  earthWarm: "#8B5A3C",

  // Natural Greens
  greenDeep: "#0F3820",
  greenRich: "#1E5E38",
  greenLeaf: "#2E8B57",
  greenSprout: "#6BCB5F",

  // Golden Yellows
  gold: "#D6AD43",
  goldLight: "#F0CE75",
  sunlight: "#FBE6A2",

  // Cream & Neutrals
  cream: "#FDF8EE",
  creamSoft: "#F3E8D2",
  charcoal: "#1E1B18",
  mutedLight: "#E2D9C8",

  // Deep Burgundy
  burgundy: "#7A1E2E",
  burgundyDark: "#4F111C",

  // Purple (for Glinka World Soil Prize)
  purpleDeep: "#250E44",
  purpleRich: "#4C1D95",
  purpleLight: "#A78BFA",

  // Overlays & Panels
  panelDark: "rgba(28, 17, 10, 0.86)",
  panelGreen: "rgba(15, 56, 32, 0.88)",
  cardCream: "rgba(253, 248, 238, 0.96)",
} as const;

export const SOIL_FONTS = {
  heading: "'Segoe UI', 'Inter', 'Helvetica Neue', Arial, sans-serif",
  body: "'Segoe UI', 'Inter', 'Helvetica Neue', Arial, sans-serif",
  mono: "'Consolas', 'Segoe UI', monospace",
} as const;

export const SOIL_SAFE = {
  top: 148,
  bottom: 350,
  left: 56,
  right: 56,
} as const;
