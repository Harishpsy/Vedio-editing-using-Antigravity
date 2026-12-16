export interface ThemePalette {
  bgBase: string;
  surfaceTint: string;
  accent: string;
  secondary: string;
  textOnAccent: string;
}

export interface EconomyMeta {
  id: string;
  num: string;
  name: string;
  shortName: string;
  accent: string;
  secondary: string;
  bgBase: string;
  surfaceTint: string;
  textOnAccent: string;
  accentSoft: string;
  definition: string;
  sectors: string[];
  alsoKnownAs?: string;
  note?: string;
  imageSlots: string[];
  cameraModes: Array<"push" | "pull" | "panRight" | "panLeft">;
  dimensions?: Array<{
    num: string;
    title: string;
    detail: string;
  }>;
}

export const SECTION_THEMES: Record<string, ThemePalette> = {
  hook: {
    bgBase: "#0C0A09",
    surfaceTint: "rgba(20, 16, 12, 0.78)",
    accent: "#F59E0B",
    secondary: "#FB923C",
    textOnAccent: "#0C0A09",
  },
  channel_intro: {
    bgBase: "#0B131A",
    surfaceTint: "rgba(12, 22, 32, 0.80)",
    accent: "#14B8A6",
    secondary: "#99F6E4",
    textOnAccent: "#042F2E",
  },
  recap: {
    bgBase: "#0A0A0D",
    surfaceTint: "rgba(18, 18, 22, 0.88)",
    accent: "#E2E8F0",
    secondary: "#94A3B8",
    textOnAccent: "#0A0A0D",
  },
  promo: {
    bgBase: "#07140E",
    surfaceTint: "rgba(10, 28, 20, 0.82)",
    accent: "#10B981",
    secondary: "#FCD34D",
    textOnAccent: "#052E16",
  },
  closing: {
    bgBase: "#09090B",
    surfaceTint: "rgba(18, 18, 22, 0.85)",
    accent: "#F4F4F5",
    secondary: "#D4D4D8",
    textOnAccent: "#09090B",
  },
};

export const COLOR_ECONOMIES: EconomyMeta[] = [
  {
    id: "econ_01_orange",
    num: "01",
    name: "Orange Economy",
    shortName: "Orange",
    accent: "#F97316",
    secondary: "#FDBA74",
    bgBase: "#1A0D05",
    surfaceTint: "rgba(38, 18, 6, 0.82)",
    textOnAccent: "#1A0D05",
    accentSoft: "rgba(249, 115, 22, 0.24)",
    definition: "Creativity, arts, culture, media, design, video games, and intellectual property.",
    sectors: ["Creativity", "Arts", "Culture", "Media", "Design", "Video Games", "Intellectual Property"],
    imageSlots: ["orange_1", "orange_2", "orange_3"],
    cameraModes: ["push", "panRight", "pull"],
  },
  {
    id: "econ_02_purple",
    num: "02",
    name: "Purple Economy",
    shortName: "Purple",
    accent: "#A855F7",
    secondary: "#E9D5FF",
    bgBase: "#13081F",
    surfaceTint: "rgba(30, 12, 48, 0.84)",
    textOnAccent: "#13081F",
    accentSoft: "rgba(168, 85, 247, 0.24)",
    definition: "Three distinct dimensions covering disability inclusion, care work, and cultural sustainability.",
    sectors: [
      "Disability Inclusion & Accessibility",
      "Universal Design & Purple Pound/Dollar",
      "Paid/Unpaid Childcare & Eldercare",
      "Social Infrastructure & Gender Equality",
      "Culture & Diversity",
      "Cultural Sustainability Across All Sectors",
    ],
    dimensions: [
      {
        num: "1",
        title: "Disability Inclusion & Accessibility",
        detail: "Universal design & the \"Purple Pound/Dollar\"",
      },
      {
        num: "2",
        title: "Care Work & Gender Equality",
        detail: "Paid/unpaid childcare, eldercare & social infrastructure",
      },
      {
        num: "3",
        title: "Culture & Diversity",
        detail: "Embedding cultural sustainability across all economic sectors",
      },
    ],
    imageSlots: ["purple_1", "purple_2", "purple_3"],
    cameraModes: ["panLeft", "push", "panRight"],
  },
  {
    id: "econ_03_green",
    num: "03",
    name: "Green Economy",
    shortName: "Green",
    accent: "#22C55E",
    secondary: "#86EFAC",
    bgBase: "#06180F",
    surfaceTint: "rgba(8, 36, 22, 0.82)",
    textOnAccent: "#052E16",
    accentSoft: "rgba(34, 197, 94, 0.24)",
    definition: "Renewable energy, low-carbon growth, resource efficiency, and environmental sustainability.",
    sectors: ["Renewable Energy", "Low-Carbon Growth", "Resource Efficiency", "Environmental Sustainability"],
    imageSlots: ["green_1", "green_2", "green_3"],
    cameraModes: ["pull", "push", "panRight"],
  },
  {
    id: "econ_04_blue",
    num: "04",
    name: "Blue Economy",
    shortName: "Blue",
    accent: "#0EA5E9",
    secondary: "#7DD3FC",
    bgBase: "#04131E",
    surfaceTint: "rgba(6, 28, 46, 0.82)",
    textOnAccent: "#082F49",
    accentSoft: "rgba(14, 165, 233, 0.24)",
    definition: "Sustainable use of ocean, marine, and coastal resources for growth and livelihoods.",
    sectors: ["Ocean Resources", "Marine Resources", "Coastal Resources", "Sustainable Use", "Growth & Livelihoods"],
    imageSlots: ["blue_1", "blue_2", "blue_3"],
    cameraModes: ["panRight", "pull", "push"],
  },
  {
    id: "econ_05_white",
    num: "05",
    name: "White Economy",
    shortName: "White",
    accent: "#F1F5F9",
    secondary: "#BAE6FD",
    bgBase: "#0E151F",
    surfaceTint: "rgba(22, 30, 42, 0.82)",
    textOnAccent: "#0F172A",
    accentSoft: "rgba(241, 245, 249, 0.20)",
    definition: "Healthcare, pharmaceuticals, medical technology, wellness, and social care.",
    sectors: ["Healthcare", "Pharmaceuticals", "Medical Technology", "Wellness", "Social Care"],
    imageSlots: ["white_1", "white_2", "white_3"],
    cameraModes: ["push", "panLeft", "pull"],
  },
  {
    id: "econ_06_silver",
    num: "06",
    name: "Silver Economy",
    shortName: "Silver",
    accent: "#CBD5E1",
    secondary: "#94A3B8",
    bgBase: "#12151A",
    surfaceTint: "rgba(28, 32, 38, 0.84)",
    textOnAccent: "#0F172A",
    accentSoft: "rgba(203, 213, 225, 0.22)",
    definition: "Goods, services, housing, and healthcare tailored for the aging/senior population.",
    sectors: ["Goods", "Services", "Housing", "Healthcare", "Target: Ageing / Senior Population"],
    imageSlots: ["silver_1", "silver_2", "silver_3"],
    cameraModes: ["panLeft", "push", "panRight"],
  },
  {
    id: "econ_07_yellow",
    num: "07",
    name: "Yellow Economy",
    shortName: "Yellow",
    accent: "#EAB308",
    secondary: "#FDE68A",
    bgBase: "#1A1304",
    surfaceTint: "rgba(38, 28, 6, 0.82)",
    textOnAccent: "#1A1304",
    accentSoft: "rgba(234, 179, 8, 0.24)",
    definition:
      "New development models and opportunities in the desert, such as desert tourism, use of renewable energies, sustainable agriculture and enterprise development.",
    sectors: ["Desert Tourism", "Renewable Energies", "Sustainable Agriculture", "Enterprise Development"],
    imageSlots: ["yellow_1", "yellow_2", "yellow_3"],
    cameraModes: ["pull", "panRight", "push"],
  },
  {
    id: "econ_08_red",
    num: "08",
    name: "Red Economy",
    shortName: "Red",
    accent: "#EF4444",
    secondary: "#FCA5A5",
    bgBase: "#1C0808",
    surfaceTint: "rgba(42, 12, 12, 0.84)",
    textOnAccent: "#1C0808",
    accentSoft: "rgba(239, 68, 68, 0.24)",
    definition: "Traditional mass production, heavy industry, and resource-intensive consumerism.",
    sectors: ["Traditional Mass Production", "Heavy Industry", "Resource-Intensive Consumerism"],
    imageSlots: ["red_1", "red_2", "red_3"],
    cameraModes: ["push", "panLeft", "pull"],
  },
  {
    id: "econ_09_grey",
    num: "09",
    name: "Grey Economy",
    shortName: "Grey",
    accent: "#94A3B8",
    secondary: "#E2E8F0",
    bgBase: "#121417",
    surfaceTint: "rgba(28, 30, 34, 0.86)",
    textOnAccent: "#090B0E",
    accentSoft: "rgba(148, 163, 184, 0.24)",
    alsoKnownAs: "Informal or Shadow Economy",
    definition: "Informal labor, cash-based transactions, and unrecorded legal business activity.",
    sectors: ["Informal Labour", "Cash-Based Transactions", "Unrecorded Legal Business Activity"],
    note: "Covers legal business activity that is unrecorded — distinct from criminal markets.",
    imageSlots: ["grey_1", "grey_2", "grey_3"],
    cameraModes: ["panRight", "push", "panLeft"],
  },
  {
    id: "econ_10_black",
    num: "10",
    name: "Black Economy",
    shortName: "Black",
    accent: "#DC2626",
    secondary: "#D4D4D8",
    bgBase: "#070709",
    surfaceTint: "rgba(14, 14, 16, 0.90)",
    textOnAccent: "#FFFFFF",
    accentSoft: "rgba(220, 38, 38, 0.24)",
    definition: "Illegal trade, tax evasion, smuggling, and underground criminal markets.",
    sectors: ["Illegal Trade", "Tax Evasion", "Smuggling", "Underground Criminal Markets"],
    note: "Grey = Unrecorded legal activity  |  Black = Illegal & criminal market activity",
    imageSlots: ["black_1", "black_2", "black_1"],
    cameraModes: ["push", "pull", "panRight"],
  },
  {
    id: "econ_11_gold",
    num: "11",
    name: "Gold Economy",
    shortName: "Gold",
    accent: "#FACC15",
    secondary: "#FEF08A",
    bgBase: "#171104",
    surfaceTint: "rgba(34, 24, 6, 0.84)",
    textOnAccent: "#171104",
    accentSoft: "rgba(250, 204, 21, 0.24)",
    definition: "Wealth management, high-value financial services, bullion, and luxury markets.",
    sectors: ["Wealth Management", "High-Value Financial Services", "Bullion", "Luxury Markets"],
    imageSlots: ["gold_1", "gold_2", "gold_3"],
    cameraModes: ["pull", "push", "panLeft"],
  },
  {
    id: "econ_12_brown",
    num: "12",
    name: "Brown Economy",
    shortName: "Brown",
    accent: "#D97706",
    secondary: "#FCD34D",
    bgBase: "#180E06",
    surfaceTint: "rgba(36, 20, 8, 0.86)",
    textOnAccent: "#180E06",
    accentSoft: "rgba(217, 119, 6, 0.26)",
    definition:
      "Relies heavily on fossil fuels (like coal, oil, and gas) and carbon- or resource-intensive industries that carry higher environmental costs.",
    sectors: ["Fossil Fuels: Coal, Oil & Gas", "Carbon-Intensive Industries", "Resource-Intensive Industries", "Higher Environmental Costs"],
    imageSlots: ["brown_1", "brown_2", "brown_3"],
    cameraModes: ["panLeft", "pull", "push"],
  },
];

export const ECONOMY_MAP = Object.fromEntries(COLOR_ECONOMIES.map((e) => [e.id, e]));

export const QUALIFICATION_TEXT =
  "These classifications are not universally standardised. Their meanings may vary across institutions and policy contexts.";

export const RECAP_ROWS = [
  { name: "Orange", color: "#F97316", focus: "Creativity, arts, culture, media, design, video games and intellectual property" },
  { name: "Purple", color: "#A855F7", focus: "Disability inclusion and accessibility; care work and gender equality; culture and diversity" },
  { name: "Green", color: "#22C55E", focus: "Renewable energy, low-carbon growth, resource efficiency and environmental sustainability" },
  { name: "Blue", color: "#0EA5E9", focus: "Sustainable use of ocean, marine and coastal resources for growth and livelihoods" },
  { name: "White", color: "#F1F5F9", focus: "Healthcare, pharmaceuticals, medical technology, wellness and social care" },
  { name: "Silver", color: "#CBD5E1", focus: "Goods, services, housing and healthcare for the ageing/senior population" },
  { name: "Yellow", color: "#EAB308", focus: "Desert tourism, renewable energies, sustainable agriculture and enterprise development" },
  { name: "Red", color: "#EF4444", focus: "Traditional mass production, heavy industry and resource-intensive consumerism" },
  { name: "Grey", color: "#94A3B8", focus: "Informal labour, cash-based transactions and unrecorded legal business activity" },
  { name: "Black", color: "#DC2626", focus: "Illegal trade, tax evasion, smuggling and underground criminal markets" },
  { name: "Gold", color: "#FACC15", focus: "Wealth management, high-value financial services, bullion and luxury markets" },
  { name: "Brown", color: "#D97706", focus: "Fossil fuels and carbon- or resource-intensive industries with higher environmental costs" },
];

export const getThemeForSegment = (id: string): ThemePalette => {
  const econ = ECONOMY_MAP[id];
  if (econ) {
    return {
      bgBase: econ.bgBase,
      surfaceTint: econ.surfaceTint,
      accent: econ.accent,
      secondary: econ.secondary,
      textOnAccent: econ.textOnAccent,
    };
  }
  return SECTION_THEMES[id] ?? SECTION_THEMES.hook;
};
