import chroma from "chroma-js";
import palettes from "nice-color-palettes";
import { random } from "remotion";

export type ThemeMode = "brand" | "dynamic";

export interface ThemeColors {
  navy: string;
  navyDeep: string;
  royalBlue: string;
  gold: string;
  goldLight: string;
  white: string;
  charcoal: string;
  burgundy: string;
  panelBg: string;
  cardWhite: string;
  mutedText: string;
  overlayTop: string;
  overlayMid: string;
  overlayBottom: string;
  gridColor: string;
  paletteIndex?: number;
}

export const BRAND_COLORS: ThemeColors = {
  navy: "#082B59",
  navyDeep: "#041836",
  royalBlue: "#1456A0",
  gold: "#D6AD43",
  goldLight: "#F0CE75",
  white: "#FFFFFF",
  charcoal: "#20242B",
  burgundy: "#8E2638",
  panelBg: "rgba(8, 30, 66, 0.88)",
  cardWhite: "rgba(255, 255, 255, 0.96)",
  mutedText: "#CBD5E1",
  overlayTop: "rgba(4, 24, 54, 0.72)",
  overlayMid: "rgba(8, 43, 89, 0.52)",
  overlayBottom: "rgba(8, 43, 89, 0.72)",
  gridColor: "rgba(214, 173, 67, 0.04)",
};

function ensureContrast(fgHex: string, bgHex: string, minRatio: number): string {
  let col = chroma(fgHex);
  let guard = 0;
  while (chroma.contrast(col, bgHex) < minRatio && guard < 12) {
    col = col.brighten(0.35);
    guard += 1;
  }
  return col.hex();
}

export function generateDynamicPalette(seed: string): ThemeColors {
  const idx = Math.floor(random(seed) * palettes.length);
  const raw = palettes[idx] ?? palettes[0];

  // Sort palette colors by saturation * luminance to pick base & accent
  const sortedByDarkness = [...raw].sort(
    (a, b) => chroma(a).luminance() - chroma(b).luminance()
  );
  const sortedByVibrance = [...raw].sort(
    (a, b) => chroma(b).get("hsl.s") - chroma(a).get("hsl.s")
  );

  const baseHue = sortedByDarkness[1] ?? sortedByDarkness[0];
  const accentRaw = sortedByVibrance[0] ?? raw[2];
  const highlightRaw = sortedByVibrance[1] ?? raw[4];

  // Build broadcast-safe dark background triad (ensuring white logo/text contrast)
  const navyDeep = chroma(baseHue).set("hsl.s", Math.max(0.45, chroma(baseHue).get("hsl.s"))).luminance(0.016).hex();
  const navy = chroma(baseHue).set("hsl.s", Math.max(0.5, chroma(baseHue).get("hsl.s"))).luminance(0.036).hex();
  const royalBlue = chroma(baseHue).set("hsl.s", Math.max(0.55, chroma(baseHue).get("hsl.s"))).luminance(0.085).hex();

  const gold = ensureContrast(accentRaw, navy, 5.2);
  const goldLight = chroma(gold).brighten(0.55).hex();
  const burgundy = chroma(highlightRaw).luminance(0.075).hex();

  const [nr, ng, nb] = chroma(navy).rgb();
  const [dr, dg, db] = chroma(navyDeep).rgb();
  const [ar, ag, ab] = chroma(gold).rgb();

  return {
    navy,
    navyDeep,
    royalBlue,
    gold,
    goldLight,
    white: "#FFFFFF",
    charcoal: "#20242B",
    burgundy,
    panelBg: `rgba(${nr}, ${ng}, ${nb}, 0.88)`,
    cardWhite: "rgba(255, 255, 255, 0.96)",
    mutedText: "#CBD5E1",
    overlayTop: `rgba(${dr}, ${dg}, ${db}, 0.84)`,
    overlayMid: `rgba(${nr}, ${ng}, ${nb}, 0.58)`,
    overlayBottom: `rgba(${dr}, ${dg}, ${db}, 0.92)`,
    gridColor: `rgba(${ar}, ${ag}, ${ab}, 0.045)`,
    paletteIndex: idx,
  };
}

export function resolveThemeColors(
  mode: ThemeMode = "brand",
  seed: string = "sweden-2026"
): ThemeColors {
  if (mode === "dynamic") {
    return generateDynamicPalette(seed);
  }
  return BRAND_COLORS;
}
