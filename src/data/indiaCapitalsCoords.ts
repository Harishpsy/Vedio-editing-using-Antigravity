export const INDIA_CAPITAL_COORDS: Record<string, [number, number]> = {
  "Andhra Pradesh": [80.516, 16.513],
  "Arunachal Pradesh": [93.605, 27.084],
  "Assam": [91.790, 26.143],
  "Bihar": [85.137, 25.594],
  "Chhattisgarh": [81.629, 21.251],
  "Goa": [73.827, 15.490],
  "Gujarat": [72.636, 23.215],
  "Haryana": [76.779, 30.733],
  "Himachal Pradesh": [77.173, 31.104],
  "Jharkhand": [85.309, 23.344],
  "Karnataka": [77.594, 12.971],
  "Keralam": [76.936, 8.524],
  "Madhya Pradesh": [77.412, 23.259],
  "Maharashtra": [72.877, 19.076],
  "Manipur": [93.936, 24.817],
  "Meghalaya": [91.893, 25.578],
  "Mizoram": [92.717, 23.727],
  "Nagaland": [94.108, 25.675],
  "Odisha": [85.824, 20.296],
  "Punjab": [76.779, 30.733],
  "Rajasthan": [75.787, 26.912],
  "Sikkim": [88.613, 27.331],
  "Tamil Nadu": [80.270, 13.082],
  "Telangana": [78.486, 17.385],
  "Tripura": [91.286, 23.831],
  "Uttar Pradesh": [80.946, 26.846],
  "Uttarakhand": [78.032, 30.316],
  "West Bengal": [88.363, 22.572],
  // 8 Union Territories
  "Delhi": [77.209, 28.613],
  "Jammu & Kashmir": [74.797, 34.083],
  "Puducherry": [79.808, 11.941],
  "Andaman & Nicobar Islands": [92.726, 11.623],
  "Chandigarh": [76.779, 30.733],
  "Dadra and Nagar Haveli and Daman and Diu": [72.832, 20.397],
  "Lakshadweep": [72.641, 10.566],
  "Ladakh": [77.577, 34.152],
};

export function normalizeGeoName(name: string): string {
  return name.replace(/&/g, "and").replace(/\s+/g, " ").trim().toLowerCase();
}

export interface ThemePalette {
  bg: string;
  accent: string;
  accentSecondary: string;
  mapFill: string;
  mapHighlight: string;
  mapRegionGlow: string;
  photoBg: string;
  tagBg: string;
}

export const REGION_THEMES: Record<string, ThemePalette> = {
  intro: {
    bg: "#14100B",
    accent: "#FCD34D",
    accentSecondary: "#38BDF8",
    mapFill: "rgba(38, 32, 24, 0.85)",
    mapHighlight: "#FCD34D",
    mapRegionGlow: "rgba(252, 211, 77, 0.35)",
    photoBg: "assets/images/cm_governors/india_parliament.jpg",
    tagBg: "rgba(20, 16, 11, 0.85)",
  },
  northern_central: {
    bg: "#1A1612",
    accent: "#F59E0B",
    accentSecondary: "#38BDF8",
    mapFill: "rgba(38, 33, 28, 0.88)",
    mapHighlight: "#F59E0B",
    mapRegionGlow: "rgba(245, 158, 11, 0.35)",
    photoBg: "assets/images/cm_governors/north_india.jpg",
    tagBg: "rgba(26, 22, 18, 0.86)",
  },
  central_india: {
    bg: "#1A1612",
    accent: "#FCD34D",
    accentSecondary: "#FB923C",
    mapFill: "rgba(38, 33, 28, 0.88)",
    mapHighlight: "#FCD34D",
    mapRegionGlow: "rgba(252, 211, 77, 0.35)",
    photoBg: "assets/images/cm_governors/central_india.jpg",
    tagBg: "rgba(26, 22, 18, 0.86)",
  },
  western_southern: {
    bg: "#0C1A1C",
    accent: "#2DD4BF",
    accentSecondary: "#FCD34D",
    mapFill: "rgba(18, 38, 42, 0.88)",
    mapHighlight: "#2DD4BF",
    mapRegionGlow: "rgba(45, 212, 191, 0.35)",
    photoBg: "assets/images/cm_governors/west_india.jpg",
    tagBg: "rgba(12, 26, 28, 0.86)",
  },
  southern_india: {
    bg: "#0C1A1C",
    accent: "#FCD34D",
    accentSecondary: "#2DD4BF",
    mapFill: "rgba(18, 38, 42, 0.88)",
    mapHighlight: "#FCD34D",
    mapRegionGlow: "rgba(252, 211, 77, 0.35)",
    photoBg: "assets/images/cm_governors/south_india.jpg",
    tagBg: "rgba(12, 26, 28, 0.86)",
  },
  eastern_northeast: {
    bg: "#0B1A14",
    accent: "#22C55E",
    accentSecondary: "#FCD34D",
    mapFill: "rgba(16, 38, 28, 0.88)",
    mapHighlight: "#22C55E",
    mapRegionGlow: "rgba(34, 197, 94, 0.35)",
    photoBg: "assets/images/cm_governors/east_india.jpg",
    tagBg: "rgba(11, 26, 20, 0.86)",
  },
  northeast_india: {
    bg: "#0B1A14",
    accent: "#FCD34D",
    accentSecondary: "#34D399",
    mapFill: "rgba(16, 38, 28, 0.88)",
    mapHighlight: "#FCD34D",
    mapRegionGlow: "rgba(252, 211, 77, 0.35)",
    photoBg: "assets/images/cm_governors/northeast_india.jpg",
    tagBg: "rgba(11, 26, 20, 0.86)",
  },
  union_territories: {
    bg: "#0D1021",
    accent: "#38BDF8",
    accentSecondary: "#FCD34D",
    mapFill: "rgba(20, 26, 48, 0.88)",
    mapHighlight: "#38BDF8",
    mapRegionGlow: "rgba(56, 189, 248, 0.38)",
    photoBg: "assets/images/cm_governors/union_territories.jpg",
    tagBg: "rgba(13, 16, 33, 0.86)",
  },
  closing: {
    bg: "#150F12",
    accent: "#FCD34D",
    accentSecondary: "#38BDF8",
    mapFill: "rgba(32, 24, 28, 0.88)",
    mapHighlight: "#FCD34D",
    mapRegionGlow: "rgba(252, 211, 77, 0.4)",
    photoBg: "assets/images/cm_governors/union_territories.jpg",
    tagBg: "rgba(21, 15, 18, 0.86)",
  },
};
