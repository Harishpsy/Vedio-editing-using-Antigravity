import React from "react";
import { Img, staticFile } from "remotion";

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
}

/**
 * Common CareersCloud official logo component for all videos, thumbnails, and generated images.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = "dark",
  height = 78,
  width = "auto",
  shadow = true,
  style,
}) => {
  return (
    <Img
      src={staticFile(BRAND_LOGO_PATHS[variant])}
      alt="CareersCloud Official Logo"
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
}

/**
 * Standard top/bottom watermark bar with the common CareersCloud logo and optional label.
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
}) => {
  const logoEl = (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <BrandLogo variant={variant} height={logoHeight} shadow={shadow} />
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
