import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { SOIL_COLORS, SOIL_FONTS, SOIL_SAFE } from "../theme/soilPalette";
import { SOIL_TIMELINE } from "../data/soilTimeline";

export const SoilGoldDivider: React.FC<{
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
        height: 4,
        background: `linear-gradient(90deg, transparent 0%, ${SOIL_COLORS.gold} 20%, ${SOIL_COLORS.goldLight} 50%, ${SOIL_COLORS.gold} 80%, transparent 100%)`,
        transform: `scaleX(${prog})`,
        transformOrigin: "center center",
        borderRadius: 2,
        ...style,
      }}
    />
  );
};

export const SoilBackdrop: React.FC<{
  imageSrc?: string;
  zoomFrom?: number;
  zoomTo?: number;
  panXFrom?: number;
  panXTo?: number;
  overlayTop?: string;
  overlayMid?: string;
  overlayBottom?: string;
  particleCount?: number;
}> = ({
  imageSrc,
  zoomFrom = 1.0,
  zoomTo = 1.12,
  panXFrom = 0,
  panXTo = -18,
  overlayTop = "rgba(24, 15, 8, 0.78)",
  overlayMid = "rgba(15, 56, 32, 0.58)",
  overlayBottom = "rgba(24, 15, 8, 0.88)",
  particleCount = 18,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const scale = interpolate(frame, [0, durationInFrames], [zoomFrom, zoomTo], {
    extrapolateRight: "clamp",
  });
  const panX = interpolate(frame, [0, durationInFrames], [panXFrom, panXTo], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: SOIL_COLORS.earthDark }}>
      {imageSrc && (
        <Img
          src={staticFile(imageSrc)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${scale}) translateX(${panX}px)`,
            filter: "saturate(1.08) contrast(1.04)",
          }}
        />
      )}

      {/* Cinematic multi-stop gradient overlay */}
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, ${overlayTop} 0%, ${overlayMid} 48%, ${overlayBottom} 100%)`,
        }}
      />

      {/* Subtle golden radial sun-glow */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 50% 18%, rgba(240, 206, 117, 0.16) 0%, transparent 58%)",
        }}
      />

      {/* Floating organic dust / soil particles */}
      {Array.from({ length: particleCount }).map((_, i) => {
        const x = random(`px-${i}`) * 1040 + 20;
        const baseY = random(`py-${i}`) * 1860 + 30;
        const speed = 0.5 + random(`ps-${i}`) * 1.1;
        const size = 3 + random(`psz-${i}`) * 6;
        const y = (baseY - frame * speed + 1920) % 1920;
        const drift = Math.sin(frame * 0.04 + i) * 14;
        const alpha = 0.16 + random(`pa-${i}`) * 0.25;
        const isGold = i % 3 === 0;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x + drift,
              top: y,
              width: size,
              height: size,
              borderRadius: "50%",
              backgroundColor: isGold ? SOIL_COLORS.goldLight : SOIL_COLORS.greenSprout,
              opacity: alpha,
              boxShadow: isGold ? `0 0 8px ${SOIL_COLORS.gold}` : undefined,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

export const SoilTopBar: React.FC<{
  category?: string;
  sceneLabel?: string;
}> = ({ category = "WORLD SOIL DAY 2026", sceneLabel }) => {
  return (
    <div
      style={{
        position: "absolute",
        top: 62,
        left: SOIL_SAFE.left,
        right: SOIL_SAFE.right,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        zIndex: 35,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          background: SOIL_COLORS.panelDark,
          border: `1.5px solid ${SOIL_COLORS.gold}`,
          borderRadius: 999,
          padding: "9px 20px",
          boxShadow: "0 6px 20px rgba(0,0,0,0.45)",
        }}
      >
        <div
          style={{
            width: 10,
            height: 10,
            borderRadius: "50%",
            backgroundColor: SOIL_COLORS.greenSprout,
            boxShadow: `0 0 10px ${SOIL_COLORS.greenSprout}`,
          }}
        />
        <span
          style={{
            color: SOIL_COLORS.cream,
            fontFamily: SOIL_FONTS.heading,
            fontSize: 19,
            fontWeight: 800,
            letterSpacing: 1.5,
            textTransform: "uppercase",
          }}
        >
          {category}
        </span>
      </div>

      {sceneLabel && (
        <div
          style={{
            color: SOIL_COLORS.goldLight,
            fontFamily: SOIL_FONTS.heading,
            fontSize: 18,
            fontWeight: 700,
            letterSpacing: 1.2,
            background: "rgba(15, 56, 32, 0.85)",
            border: `1px solid ${SOIL_COLORS.gold}80`,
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

export const CareersCloudWatermark: React.FC = () => {
  return (
    <div
      style={{
        position: "absolute",
        bottom: 138,
        left: SOIL_SAFE.left,
        right: SOIL_SAFE.right,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        zIndex: 32,
        opacity: 0.9,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <Img
          src={staticFile("assets/images/Final Logo Svg white (1).svg")}
          alt="CareersCloud"
          style={{ height: 34, objectFit: "contain" }}
        />
      </div>
      <span
        style={{
          fontFamily: SOIL_FONTS.heading,
          fontSize: 17,
          fontWeight: 700,
          color: SOIL_COLORS.goldLight,
          letterSpacing: 1.2,
        }}
      >
        CURRENT AFFAIRS 2026
      </span>
    </div>
  );
};

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export const SoilSubtitleLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const activeCue = SOIL_TIMELINE.subtitles.find(
    (c) => frame >= c.startFrame && frame <= c.endFrame
  );
  if (!activeCue) return null;

  const fadeIn = interpolate(
    frame,
    [activeCue.startFrame, activeCue.startFrame + 4],
    [0, 1],
    { extrapolateRight: "clamp" }
  );
  const fadeOut = interpolate(
    frame,
    [activeCue.endFrame - 4, activeCue.endFrame],
    [1, 0],
    { extrapolateLeft: "clamp" }
  );
  const opacity = Math.min(fadeIn, fadeOut);
  const translateY = Math.round(
    interpolate(
      frame,
      [activeCue.startFrame, activeCue.startFrame + 5],
      [10, 0],
      { extrapolateRight: "clamp" }
    )
  );

  const renderHighlighted = (text: string, highlights: readonly string[]) => {
    if (!highlights.length) return text;
    const pattern = new RegExp(`(${highlights.map(escapeRegExp).join("|")})`, "gi");
    const parts = text.split(pattern);
    return parts.map((part, idx) => {
      const isMatch = highlights.some((h) => h.toLowerCase() === part.toLowerCase());
      if (isMatch) {
        return (
          <span key={idx} style={{ color: SOIL_COLORS.goldLight, fontWeight: 800 }}>
            {part}
          </span>
        );
      }
      return <React.Fragment key={idx}>{part}</React.Fragment>;
    });
  };

  return (
    <div
      style={{
        position: "absolute",
        bottom: 200,
        left: 48,
        right: 48,
        display: "flex",
        justifyContent: "center",
        zIndex: 45,
        pointerEvents: "none",
        opacity,
        transform: `translateY(${translateY}px)`,
      }}
    >
      <div
        style={{
          background: "rgba(22, 13, 7, 0.90)",
          border: `1.5px solid ${SOIL_COLORS.gold}80`,
          borderRadius: 16,
          padding: "13px 24px",
          maxWidth: 940,
          textAlign: "center",
          boxShadow: "0 10px 28px rgba(0,0,0,0.55)",
        }}
      >
        <p
          style={{
            margin: 0,
            color: SOIL_COLORS.cream,
            fontFamily: SOIL_FONTS.heading,
            fontSize: 31,
            fontWeight: 700,
            lineHeight: 1.32,
            letterSpacing: 0.2,
          }}
        >
          {renderHighlighted(activeCue.text, activeCue.highlights)}
        </p>
      </div>
    </div>
  );
};

export const AnimatedRootsSVG: React.FC<{
  healthy?: boolean;
  startDelay?: number;
  width?: number;
  height?: number;
}> = ({ healthy = true, startDelay = 10, width = 420, height = 340 }) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [startDelay, startDelay + 55], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const sproutScale = spring({
    frame: Math.max(0, frame - startDelay),
    fps: 30,
    config: { damping: 14, stiffness: 110 },
  });

  const healthyPaths = [
    "M210,70 C210,130 205,190 210,305",
    "M210,115 C175,140 135,165 95,215",
    "M210,130 C248,155 290,185 335,235",
    "M208,180 C165,210 120,235 72,285",
    "M210,195 C255,220 295,250 350,295",
    "M148,162 C138,195 125,225 112,265",
    "M278,175 C288,210 300,242 315,280",
  ];

  const compactedPaths = [
    "M210,70 C210,105 195,120 185,135",
    "M210,95 C225,112 242,118 258,125",
    "M205,110 C182,118 165,122 152,130",
  ];

  const paths = healthy ? healthyPaths : compactedPaths;
  const strokeColor = healthy ? "#F3E8D2" : "#B89B82";

  return (
    <svg width={width} height={height} viewBox="0 0 420 340">
      <defs>
        <linearGradient id={`soilGrad-${healthy}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={healthy ? "#4D311E" : "#4A3B31"} />
          <stop offset="45%" stopColor={healthy ? "#3B2415" : "#3E3229"} />
          <stop offset="100%" stopColor="#24150C" />
        </linearGradient>
      </defs>

      {/* Soil cross-section block */}
      <rect x="10" y="70" width="400" height="260" rx="18" fill={`url(#soilGrad-${healthy})`} />
      {/* Topsoil grass strip */}
      <rect
        x="10"
        y="62"
        width="400"
        height="16"
        rx="8"
        fill={healthy ? SOIL_COLORS.greenLeaf : "#7A6A53"}
      />

      {/* Compaction barrier line for compacted soil */}
      {!healthy && (
        <>
          <rect
            x="22"
            y="142"
            width="376"
            height="28"
            rx="6"
            fill="rgba(122, 30, 46, 0.38)"
            stroke="#E06D7E"
            strokeDasharray="8 6"
            strokeWidth="2"
          />
          <text
            x="210"
            y="161"
            textAnchor="middle"
            fill="#FFD1D8"
            fontSize="14"
            fontWeight="700"
            fontFamily={SOIL_FONTS.heading}
          >
            COMPACTED LAYER (RESTRICTED)
          </text>
        </>
      )}

      {/* Young green plant sprout above soil */}
      <g transform={`translate(210, 66) scale(${sproutScale})`}>
        <path
          d="M0,0 C0,-26 -2,-44 0,-56"
          stroke={healthy ? SOIL_COLORS.greenSprout : "#9EA86B"}
          strokeWidth={healthy ? 6 : 4}
          strokeLinecap="round"
          fill="none"
        />
        <path
          d={healthy ? "M0,-32 C-24,-50 -44,-40 -34,-20 C-22,-14 -8,-20 0,-32 Z" : "M0,-26 C-14,-36 -24,-30 -18,-18 Z"}
          fill={healthy ? SOIL_COLORS.greenSprout : "#A4AC6F"}
        />
        <path
          d={healthy ? "M0,-42 C24,-62 46,-50 34,-28 C22,-22 8,-28 0,-42 Z" : "M0,-34 C14,-44 24,-38 18,-26 Z"}
          fill={healthy ? "#4EA844" : "#8E965E"}
        />
      </g>

      {/* Animated roots */}
      {paths.map((d, i) => {
        const len = 320;
        const dashOffset = len * (1 - progress);
        return (
          <path
            key={i}
            d={d}
            fill="none"
            stroke={strokeColor}
            strokeWidth={i === 0 ? 6 : 3.5}
            strokeLinecap="round"
            strokeDasharray={len}
            strokeDashoffset={dashOffset}
            opacity={0.92}
          />
        );
      })}

      {/* Nutrient glow dots on healthy roots */}
      {healthy &&
        progress > 0.5 &&
        [
          [95, 215],
          [335, 235],
          [72, 285],
          [350, 295],
          [210, 305],
        ].map(([cx, cy], idx) => (
          <circle
            key={idx}
            cx={cx}
            cy={cy}
            r={4.5}
            fill={SOIL_COLORS.goldLight}
            opacity={(progress - 0.5) * 2}
          />
        ))}
    </svg>
  );
};
