import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export const BRAND = {
  colors: {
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
  },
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
  platformName: "APEX ACADEMY",
};

export const GoldDivider: React.FC<{
  width?: number | string;
  delay?: number;
  style?: React.CSSProperties;
}> = ({ width = "100%", delay = 0, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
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
        background: `linear-gradient(90deg, transparent 0%, ${BRAND.colors.gold} 20%, ${BRAND.colors.goldLight} 50%, ${BRAND.colors.gold} 80%, transparent 100%)`,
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
          background: "rgba(8, 43, 89, 0.86)",
          border: `1.5px solid ${BRAND.colors.gold}`,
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
            backgroundColor: BRAND.colors.gold,
            boxShadow: `0 0 10px ${BRAND.colors.gold}`,
          }}
        />
        <span
          style={{
            color: BRAND.colors.white,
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
            color: BRAND.colors.goldLight,
            fontFamily: BRAND.fonts.heading,
            fontSize: 19,
            fontWeight: 600,
            letterSpacing: 1.4,
            background: "rgba(4, 24, 54, 0.78)",
            border: "1px solid rgba(214, 173, 67, 0.45)",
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

export const ApexAcademyLogo: React.FC<{ size?: number }> = ({ size = 120 }) => {
  const frame = useCurrentFrame();
  const pulse = interpolate(Math.sin(frame * 0.08), [-1, 1], [0.96, 1.04]);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 16,
      }}
    >
      <div
        style={{
          width: size,
          height: size,
          borderRadius: 28,
          background: `linear-gradient(135deg, ${BRAND.colors.royalBlue} 0%, ${BRAND.colors.navy} 100%)`,
          border: `3px solid ${BRAND.colors.gold}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: `0 16px 40px rgba(0,0,0,0.45), 0 0 30px rgba(214, 173, 67, 0.25)`,
          transform: `scale(${pulse})`,
        }}
      >
        <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 64 64">
          <path
            d="M32 6 L56 54 H44 L32 28 L20 54 H8 Z"
            fill={BRAND.colors.white}
          />
          <path
            d="M24 42 H40 L36 50 H28 Z"
            fill={BRAND.colors.gold}
          />
          <circle cx="32" cy="14" r="3.5" fill={BRAND.colors.goldLight} />
        </svg>
      </div>
      <div
        style={{
          fontFamily: BRAND.fonts.heading,
          fontSize: 44,
          fontWeight: 800,
          letterSpacing: 4,
          color: BRAND.colors.white,
          textShadow: "0 4px 16px rgba(0,0,0,0.45)",
        }}
      >
        APEX <span style={{ color: BRAND.colors.gold }}>ACADEMY</span>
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
  const scale = interpolate(frame, [0, durationInFrames], [zoomFrom, zoomTo], {
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: `radial-gradient(circle at 50% 25%, ${BRAND.colors.royalBlue} 0%, ${BRAND.colors.navy} 55%, ${BRAND.colors.navyDeep} 100%)`,
        overflow: "hidden",
      }}
    >
      {imageSrc && (
        <img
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
          background:
            "linear-gradient(180deg, rgba(4,24,54,0.82) 0%, rgba(8,43,89,0.58) 45%, rgba(4,24,54,0.92) 100%)",
        }}
      />
      {/* Subtle corporate grid overlay */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(214,173,67,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(214,173,67,0.04) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
          pointerEvents: "none",
        }}
      />
    </div>
  );
};
