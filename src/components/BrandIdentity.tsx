import React, { createContext, useContext } from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND_COLORS, ThemeColors } from "../theme/dynamicPalette";

const ThemeContext = createContext<ThemeColors>(BRAND_COLORS);

export const ThemeProvider: React.FC<{
  colors: ThemeColors;
  children: React.ReactNode;
}> = ({ colors, children }) => (
  <ThemeContext.Provider value={colors}>{children}</ThemeContext.Provider>
);

export const useThemeColors = (): ThemeColors => useContext(ThemeContext);

export const BRAND = {
  colors: BRAND_COLORS,
  fonts: {
    heading: "'Segoe UI', 'Inter', 'Helvetica Neue', Arial, sans-serif",
    body: "'Segoe UI', 'Inter', 'Helvetica Neue', Arial, sans-serif",
    mono: "'Consolas', 'Segoe UI', monospace",
  },
  safeZone: {
    top: 140,
    bottom: 370,
    left: 64,
    right: 90,
  },
  platformName: "CareersCloud",
};

export const GoldDivider: React.FC<{
  width?: number | string;
  delay?: number;
  style?: React.CSSProperties;
}> = ({ width = "100%", delay = 0, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const colors = useThemeColors();
  const prog = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: { damping: 18, stiffness: 120 },
  });

  return (
    <div
      style={{
        width,
        height: 3,
        background: `linear-gradient(90deg, transparent 0%, ${colors.gold} 20%, ${colors.goldLight} 50%, ${colors.gold} 80%, transparent 100%)`,
        transform: `scaleX(${prog})`,
        transformOrigin: "left center",
        borderRadius: 2,
        ...style,
      }}
    />
  );
};

export const TopBroadcastBar: React.FC<{
  category: string;
  sceneLabel?: string;
}> = ({ category, sceneLabel }) => {
  const colors = useThemeColors();
  return (
    <div
      style={{
        position: "absolute",
        top: 68,
        left: BRAND.safeZone.left,
        right: BRAND.safeZone.left,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        zIndex: 30,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          background: colors.panelBg,
          border: `1.5px solid ${colors.gold}`,
          borderRadius: 999,
          padding: "10px 22px",
          boxShadow: "0 6px 20px rgba(0,0,0,0.35)",
        }}
      >
        <div
          style={{
            width: 10,
            height: 10,
            borderRadius: "50%",
            backgroundColor: colors.gold,
            boxShadow: `0 0 10px ${colors.gold}`,
          }}
        />
        <span
          style={{
            color: colors.white,
            fontFamily: BRAND.fonts.heading,
            fontSize: 20,
            fontWeight: 700,
            letterSpacing: 1.8,
            textTransform: "uppercase",
          }}
        >
          {category}
        </span>
      </div>

      {sceneLabel && (
        <div
          style={{
            color: colors.goldLight,
            fontFamily: BRAND.fonts.heading,
            fontSize: 19,
            fontWeight: 600,
            letterSpacing: 1.4,
            background: colors.overlayTop,
            border: `1px solid ${colors.gold}73`,
            borderRadius: 999,
            padding: "9px 18px",
          }}
        >
          {sceneLabel}
        </div>
      )}
    </div>
  );
};

export const SwedishFlagSVG: React.FC<{
  width?: number;
  height?: number;
  waving?: boolean;
}> = ({ width = 220, height = 138, waving = true }) => {
  const frame = useCurrentFrame();
  const waveOffset = waving ? Math.sin(frame * 0.14) * 3.5 : 0;
  const skew = waving ? Math.sin(frame * 0.11) * 1.6 : 0;

  return (
    <div
      style={{
        width,
        height,
        borderRadius: 10,
        overflow: "hidden",
        boxShadow: "0 12px 32px rgba(0,0,0,0.45)",
        border: `2px solid rgba(214, 173, 67, 0.55)`,
        transform: `perspective(600px) rotateY(${waveOffset}deg) skewY(${skew}deg)`,
      }}
    >
      <svg viewBox="0 0 16 10" width="100%" height="100%" preserveAspectRatio="none">
        <rect width="16" height="10" fill="#006AA7" />
        <rect x="5" y="0" width="2" height="10" fill="#FECC02" />
        <rect x="0" y="4" width="16" height="2" fill="#FECC02" />
        {waving && (
          <rect
            x="0"
            y="0"
            width="16"
            height="10"
            fill="url(#flagSheen)"
            opacity={0.28}
          />
        )}
        <defs>
          <linearGradient id="flagSheen" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.25" />
            <stop offset="35%" stopColor="#FFFFFF" stopOpacity="0.3" />
            <stop offset="70%" stopColor="#000000" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.15" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
};

export const SwedenEmblemSVG: React.FC<{ size?: number }> = ({ size = 76 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path
      d="M18 16 H82 V52 C82 74 50 90 50 90 C50 90 18 74 18 52 Z"
      fill="#082B59"
      stroke="#D6AD43"
      strokeWidth="4"
    />
    {/* Three Crowns (Tre Kronor) stylized */}
    {[
      { cx: 36, cy: 40 },
      { cx: 64, cy: 40 },
      { cx: 50, cy: 62 },
    ].map((c, idx) => (
      <g key={idx} transform={`translate(${c.cx}, ${c.cy})`}>
        <path
          d="M-10 6 L-12 -4 L-5 1 L0 -7 L5 1 L12 -4 L10 6 Z"
          fill="#D6AD43"
        />
        <rect x="-10" y="7" width="20" height="3" rx="1" fill="#F0CE75" />
      </g>
    ))}
  </svg>
);

export const ApexAcademyLogo: React.FC<{
  size?: number;
  variant?: "dark" | "light";
}> = ({ size = 140, variant = "dark" }) => {
  const logoSrc =
    variant === "dark"
      ? staticFile("assets/images/Final Logo Svg white (1).svg")
      : staticFile("assets/images/official_logo.svg");

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <div
        style={{
          width: size * 4.4,
          height: size * 1.9,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Img
          src={logoSrc}
          alt="CareersCloud Official Logo"
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
            filter: "drop-shadow(0 8px 22px rgba(0, 0, 0, 0.55))",
          }}
        />
      </div>
    </div>
  );
};

export const AnimatedBackdrop: React.FC<{
  imageSrc?: string;
  opacity?: number;
  zoomFrom?: number;
  zoomTo?: number;
}> = ({ imageSrc, opacity = 0.24, zoomFrom = 1.0, zoomTo = 1.08 }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const colors = useThemeColors();
  const scale = interpolate(frame, [0, durationInFrames], [zoomFrom, zoomTo], {
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: `radial-gradient(circle at 50% 25%, ${colors.royalBlue} 0%, ${colors.navy} 55%, ${colors.navyDeep} 100%)`,
        overflow: "hidden",
      }}
    >
      {imageSrc && (
        <Img
          src={imageSrc}
          alt=""
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity,
            transform: `scale(${scale})`,
            filter: "saturate(0.85) contrast(1.06)",
          }}
        />
      )}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `linear-gradient(180deg, ${colors.overlayTop} 0%, ${colors.overlayMid} 45%, ${colors.overlayBottom} 100%)`,
        }}
      />
      {/* Subtle corporate grid overlay */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `linear-gradient(${colors.gridColor} 1px, transparent 1px), linear-gradient(90deg, ${colors.gridColor} 1px, transparent 1px)`,
          backgroundSize: "60px 60px",
          pointerEvents: "none",
        }}
      />
    </div>
  );
};
