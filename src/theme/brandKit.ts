export interface BrandKit {
  name: string;
  logoDark?: string;
  logoLight?: string;
  followTitle?: string;
  ctaText?: string;
  ctaButton?: string;
  accent?: string;
}

export const DEFAULT_BRAND: BrandKit = {
  name: "CareersCloud",
  logoDark: "assets/images/Final Logo Svg white (1).svg",
  logoLight: "assets/images/official_logo.svg",
  followTitle: "FOLLOW CAREERSCLOUD",
  ctaText: "FOR MORE CURRENT AFFAIRS",
  ctaButton: "SUBSCRIBE • LIKE • SHARE",
  accent: "#FCD34D",
};

export const resolveBrand = (brand?: BrandKit | null): BrandKit => {
  const incoming: Partial<BrandKit> = brand ?? {};
  const name = incoming.name?.trim() || DEFAULT_BRAND.name;
  const isDefault = name.toLowerCase() === "careerscloud";
  return {
    ...DEFAULT_BRAND,
    ...incoming,
    name,
    logoDark: incoming.logoDark || (isDefault ? DEFAULT_BRAND.logoDark : undefined),
    logoLight: incoming.logoLight || (isDefault ? DEFAULT_BRAND.logoLight : undefined),
    followTitle: incoming.followTitle || `FOLLOW ${name.toUpperCase()}`,
    ctaText: incoming.ctaText || DEFAULT_BRAND.ctaText,
    ctaButton: incoming.ctaButton || DEFAULT_BRAND.ctaButton,
  };
};
