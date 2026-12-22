import React from "react";
import { Img, staticFile } from "remotion";
import { BrandKit, DEFAULT_BRAND } from "../theme/brandKit";

export const BRAND_LOGO_PATHS = {
  dark: "assets/images/Final Logo Svg white (1).svg",
  light: "assets/images/official_logo.svg",
} as const;

export type BrandLogoVariant = keyof typeof BRAND_LOGO_PATHS;

export interface BrandLogoProps {
  /** Use "dark" (white SVG) on dark backgrounds, "light" (color SVG) on light backgrounds. */
  variant?: BrandLogoVariant;
  height?: number | string;
  width?: number | string;
  shadow?: boolean;
  style?: React.CSSProperties;
  brand?: BrandKit | null;
}

const isDefaultCareersCloud = (brand?: BrandKit | null) =>
  !brand?.name || brand.name.trim().toLowerCase() === "careerscloud";

/**
 * Official logo component. Defaults to CareersCloud, and can render a customer brand kit.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = "dark",
  height = 78,
  width = "auto",
  shadow = true,
  style,
  brand,
}) => {
  const customSrc = variant === "light" ? brand?.logoLight || brand?.logoDark : brand?.logoDark || brand?.logoLight;
  const useDefaultLogo = !customSrc && isDefaultCareersCloud(brand);
  const src = customSrc || (useDefaultLogo ? BRAND_LOGO_PATHS[variant] : undefined);
  const label = brand?.name?.trim() || DEFAULT_BRAND.name;

  if (!src) {
    return (
      <div
        style={{
          height,
          width: width === "auto" ? undefined : width,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#FFFFFF",
          fontFamily: "'Segoe UI', 'Inter', Arial, sans-serif",
          fontWeight: 900,
          fontSize: typeof height === "number" ? Math.max(22, Math.round(height * 0.38)) : 28,
          letterSpacing: 1.4,
          textTransform: "uppercase",
          textShadow: shadow ? "0 6px 18px rgba(0, 0, 0, 0.75)" : undefined,
          ...style,
        }}
      >
        {label}
      </div>
    );
  }

  return (
    <Img
      src={staticFile(src)}
      alt={`${label} Official Logo`}
      style={{
        height,
        width,
        objectFit: "contain",
        filter: shadow ? "drop-shadow(0 6px 18px rgba(0, 0, 0, 0.75))" : undefined,
        ...style,
      }}
    />
  );
};

export interface BrandWatermarkProps {
  variant?: BrandLogoVariant;
  logoHeight?: number;
  position?: "top" | "bottom";
  logoAlign?: "left" | "right";
  offsetY?: number;
  left?: number;
  right?: number;
  badgeText?: string;
  badgeStyle?: React.CSSProperties;
  shadow?: boolean;
  opacity?: number;
  zIndex?: number;
  brand?: BrandKit | null;
}

/**
 * Standard top/bottom watermark bar with the brand logo and optional label.
 */
export const BrandWatermark: React.FC<BrandWatermarkProps> = ({
  variant = "dark",
  logoHeight = 34,
  position = "bottom",
  logoAlign = "left",
  offsetY = 138,
  left = 48,
  right = 48,
  badgeText = "CURRENT AFFAIRS 2026",
  badgeStyle,
  shadow = false,
  opacity = 0.9,
  zIndex = 32,
  brand,
}) => {
  const logoEl = (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <BrandLogo variant={variant} height={logoHeight} shadow={shadow} brand={brand} />
    </div>
  );

  const badgeEl = badgeText ? (
    <span
      style={{
        fontFamily: "'Segoe UI', 'Inter', Arial, sans-serif",
        fontSize: 17,
        fontWeight: 700,
        letterSpacing: 1.2,
        color: "#FCD34D",
        ...badgeStyle,
      }}
    >
      {badgeText}
    </span>
  ) : null;

  return (
    <div
      style={{
        position: "absolute",
        ...(position === "top" ? { top: offsetY } : { bottom: offsetY }),
        left,
        right,
        display: "flex",
        alignItems: "center",
        justifyContent: badgeEl ? "space-between" : logoAlign === "right" ? "flex-end" : "flex-start",
        zIndex,
        opacity,
        pointerEvents: "none",
      }}
    >
      {logoAlign === "right" ? (
        <>
          {badgeEl}
          {logoEl}
        </>
      ) : (
        <>
          {logoEl}
          {badgeEl}
        </>
      )}
    </div>
  );
};
