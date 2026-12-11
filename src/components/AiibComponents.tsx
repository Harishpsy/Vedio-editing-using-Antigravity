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
import { AIIB_COLORS, AIIB_FONTS, AIIB_SAFE } from "../theme/aiibPalette";
import { AIIB_TIMELINE } from "../data/aiibTimeline";

export const GoldDivider: React.FC<{
  width?: number | string;
  delay?: number;
  height?: number;
  style?: React.CSSProperties;
}> = ({ width = "100%", delay = 0, height = 3, style }) => {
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
        height,
        background: `linear-gradient(90deg, transparent 0%, ${AIIB_COLORS.gold} 18%, ${AIIB_COLORS.goldBright} 50%, ${AIIB_COLORS.gold} 82%, transparent 100%)`,
        transform: `scaleX(${prog})`,
        transformOrigin: "center center",
        borderRadius: height,
        boxShadow: `0 0 14px ${AIIB_COLORS.gold}55`,
        ...style,
      }}
    />
  );
};

export const MetallicSweep: React.FC<{
  delay?: number;
  duration?: number;
  repeatEvery?: number;
  width?: number;
  color?: string;
  opacity?: number;
  skewDeg?: number;
  style?: React.CSSProperties;
}> = ({
  delay = 0,
  duration = 36,
  repeatEvery = 0,
  width = 190,
  color = "rgba(253, 230, 138, 0.25)",
  opacity = 1,
  skewDeg = -22,
  style,
}) => {
  const frame = useCurrentFrame();
  const localFrame = Math.max(0, frame - delay);
  const cycleFrame = repeatEvery > 0 ? localFrame % repeatEvery : localFrame;
  const x = interpolate(cycleFrame, [0, duration], [-width - 200, 1360], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
        opacity,
        ...style,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: "-15%",
          left: x,
          width,
          height: "130%",
          background: `linear-gradient(90deg, transparent 0%, ${color} 50%, transparent 100%)`,
          transform: `skewX(${skewDeg}deg)`,
        }}
      />
    </div>
  );
};

export const EnergyParticleField: React.FC<{
  count?: number;
  mode?: "ambient" | "ascend" | "stream";
  primaryColor?: string;
  secondaryColor?: string;
  opacityScale?: number;
}> = ({
  count = 30,
  mode = "ascend",
  primaryColor = AIIB_COLORS.emeraldGlow,
  secondaryColor = AIIB_COLORS.goldBright,
  opacityScale = 1,
}) => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      {Array.from({ length: count }).map((_, i) => {
        const seedX = random(`aiib-px-${mode}-${i}`);
        const seedY = random(`aiib-py-${mode}-${i}`);
        const seedS = random(`aiib-ps-${mode}-${i}`);
        const seedD = random(`aiib-pd-${mode}-${i}`);

        const size = 2.5 + seedS * 5.5;
        let x = seedX * 1080;
        let y = seedY * 1920;

        if (mode === "ascend") {
          const speed = 1.6 + seedD * 3.0;
          y = ((seedY * 1920 - frame * speed) % 1920 + 1920) % 1920;
          x += Math.sin(frame * 0.04 + i) * 18;
        } else if (mode === "stream") {
          const speed = 6 + seedD * 10;
          x = ((seedX * 1080 + frame * speed) % 1080 + 1080) % 1080;
          y += Math.cos(frame * 0.05 + i) * 10;
        } else {
          x += Math.sin(frame * 0.025 + i) * 14;
          y += Math.cos(frame * 0.02 + i * 1.3) * 14;
        }

        const pulse = 0.3 + 0.65 * Math.sin(frame * 0.08 + i * 1.7);
        const color =
          i % 3 === 0
            ? secondaryColor
            : i % 3 === 1
            ? primaryColor
            : AIIB_COLORS.skyBright;

        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: mode === "stream" ? size * 3.2 : size,
              height: size,
              borderRadius: 999,
              backgroundColor: color,
              opacity: Math.max(0.08, pulse) * 0.55 * opacityScale,
              boxShadow: `0 0 ${size * 2.5}px ${color}`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

export const TechGridOverlay: React.FC<{
  gridSize?: number;
  opacity?: number;
}> = ({ gridSize = 80, opacity = 0.25 }) => {
  const frame = useCurrentFrame();
  const shift = (frame * 0.4) % gridSize;
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        opacity,
        backgroundImage: `
          linear-gradient(to right, rgba(52, 211, 153, 0.10) 1px, transparent 1px),
          linear-gradient(to bottom, rgba(56, 189, 248, 0.09) 1px, transparent 1px)
        `,
        backgroundSize: `${gridSize}px ${gridSize}px`,
        backgroundPosition: `0px ${shift}px`,
      }}
    />
  );
};

export const LensFlareOverlay: React.FC<{
  xPct?: number;
  yPct?: number;
  color?: string;
  opacity?: number;
}> = ({
  xPct = 78,
  yPct = 20,
  color = "rgba(253, 230, 138, 0.26)",
  opacity = 0.8,
}) => {
  const frame = useCurrentFrame();
  const pulse = 0.85 + 0.15 * Math.sin(frame * 0.07);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity }}>
      <div
        style={{
          position: "absolute",
          left: `${xPct}%`,
          top: `${yPct}%`,
          width: 520 * pulse,
          height: 520 * pulse,
          transform: "translate(-50%, -50%)",
          background: `radial-gradient(circle, ${color} 0%, rgba(52,211,153,0.12) 38%, transparent 72%)`,
          filter: "blur(10px)",
        }}
      />
    </AbsoluteFill>
  );
};

export const AiibBackdrop: React.FC<{
  imageSrc: string;
  zoomFrom?: number;
  zoomTo?: number;
  panXFrom?: number;
  panXTo?: number;
  panYFrom?: number;
  panYTo?: number;
  imageOpacity?: number;
  imageFilter?: string;
  overlayTop?: string;
  overlayMid?: string;
  overlayBottom?: string;
  glowColor?: string;
  particleCount?: number;
}> = ({
  imageSrc,
  zoomFrom = 1.04,
  zoomTo = 1.2,
  panXFrom = 0,
  panXTo = -18,
  panYFrom = 0,
  panYTo = -10,
  imageOpacity = 0.56,
  imageFilter = "saturate(1.08) contrast(1.1) brightness(0.82)",
  overlayTop = "rgba(3, 21, 14, 0.85)",
  overlayMid = "rgba(6, 35, 24, 0.45)",
  overlayBottom = "rgba(3, 21, 14, 0.94)",
  glowColor = "rgba(16, 185, 129, 0.24)",
  particleCount = 24,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const scale = interpolate(frame, [0, durationInFrames], [zoomFrom, zoomTo], {
    extrapolateRight: "clamp",
  });
  const panX = interpolate(frame, [0, durationInFrames], [panXFrom, panXTo], {
    extrapolateRight: "clamp",
  });
  const panY = interpolate(frame, [0, durationInFrames], [panYFrom, panYTo], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: AIIB_COLORS.forestDeep, overflow: "hidden" }}>
      <Img
        src={staticFile(imageSrc)}
        style={{
          position: "absolute",
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: imageOpacity,
          filter: imageFilter,
          transform: `scale(${scale}) translate(${panX}px, ${panY}px)`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, ${overlayTop} 0%, ${overlayMid} 46%, ${overlayBottom} 100%)`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 35%, ${glowColor} 0%, transparent 66%)`,
        }}
      />
      {particleCount > 0 && <EnergyParticleField count={particleCount} mode="ascend" />}
    </AbsoluteFill>
  );
};

export const AiibLogo3D: React.FC<{
  scale?: number;
  delay?: number;
  compact?: boolean;
}> = ({ scale = 1, delay = 0, compact = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const prog = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: { damping: 14, stiffness: 120 },
  });
  const rotY = interpolate(prog, [0, 1], [-35, 0]);

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: compact ? 14 : 20,
        padding: compact ? "10px 22px" : "16px 30px",
        borderRadius: 20,
        background: "linear-gradient(135deg, rgba(6, 35, 24, 0.92), rgba(2, 132, 199, 0.25))",
        border: `2px solid ${AIIB_COLORS.goldBright}99`,
        boxShadow: `0 16px 40px rgba(0,0,0,0.55), 0 0 28px ${AIIB_COLORS.emeraldBright}33`,
        transform: `perspective(800px) rotateY(${rotY}deg) scale(${prog * scale})`,
        opacity: prog,
        position: "relative",
        overflow: "hidden",
      }}
    >
      <MetallicSweep delay={delay + 8} duration={28} repeatEvery={90} />
      {/* Architectural Hexagonal Globe Emblem */}
      <svg width={compact ? 48 : 64} height={compact ? 48 : 64} viewBox="0 0 64 64">
        <defs>
          <linearGradient id="aiibGoldGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={AIIB_COLORS.goldLight} />
            <stop offset="50%" stopColor={AIIB_COLORS.goldBright} />
            <stop offset="100%" stopColor={AIIB_COLORS.gold} />
          </linearGradient>
          <linearGradient id="aiibSkyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={AIIB_COLORS.skyBright} />
            <stop offset="100%" stopColor={AIIB_COLORS.emeraldBright} />
          </linearGradient>
        </defs>
        <polygon
          points="32,4 56,18 56,46 32,60 8,46 8,18"
          fill="rgba(3, 21, 14, 0.9)"
          stroke="url(#aiibGoldGrad)"
          strokeWidth="3"
        />
        <circle cx="32" cy="32" r="16" fill="none" stroke="url(#aiibSkyGrad)" strokeWidth="2.4" />
        <ellipse cx="32" cy="32" rx="8" ry="16" fill="none" stroke="url(#aiibSkyGrad)" strokeWidth="1.8" />
        <line x1="16" y1="32" x2="48" y2="32" stroke="url(#aiibGoldGrad)" strokeWidth="2" />
        <path d="M22 39 L32 19 L42 39" fill="none" stroke={AIIB_COLORS.white} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="25" y1="34" x2="39" y2="34" stroke={AIIB_COLORS.goldBright} strokeWidth="2.6" strokeLinecap="round" />
      </svg>

      <div style={{ display: "flex", flexDirection: "column" }}>
        <div
          style={{
            fontFamily: AIIB_FONTS.heading,
            fontSize: compact ? 32 : 44,
            fontWeight: 900,
            letterSpacing: 4,
            lineHeight: 1,
            background: `linear-gradient(180deg, #FFFFFF 0%, ${AIIB_COLORS.goldLight} 55%, ${AIIB_COLORS.gold} 100%)`,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          AIIB
        </div>
        {!compact && (
          <div
            style={{
              fontFamily: AIIB_FONTS.body,
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: 1.5,
              color: AIIB_COLORS.skyLight,
              marginTop: 4,
              textTransform: "uppercase",
            }}
          >
            Asian Infrastructure Investment Bank
          </div>
        )}
      </div>
    </div>
  );
};

const INDIA_HUBS = [
  { id: "delhi", label: "New Delhi", x: 202, y: 145, institution: "IIFCL" },
  { id: "jaipur", label: "Jaipur", x: 178, y: 174, institution: "AU Small Finance" },
  { id: "ahmedabad", label: "GIFT / West", x: 138, y: 228, institution: "Green Corridor" },
  { id: "mumbai", label: "Mumbai", x: 137, y: 290, institution: "NABARD • NaBFID • UBI • RBL • IDFC" },
  { id: "hyderabad", label: "Hyderabad", x: 218, y: 326, institution: "RE & BESS Hub" },
  { id: "bengaluru", label: "Bengaluru", x: 204, y: 392, institution: "EV & Clean Tech" },
  { id: "chennai", label: "Chennai", x: 244, y: 390, institution: "Wind & Grid Hub" },
];

export const India3DMap: React.FC<{
  tiltDeg?: number;
  scale?: number;
  showHubs?: boolean;
  showArcs?: boolean;
  highlightAll?: boolean;
}> = ({
  tiltDeg = 22,
  scale = 1,
  showHubs = true,
  showArcs = true,
}) => {
  const frame = useCurrentFrame();
  const pulse = 0.5 + 0.5 * Math.sin(frame * 0.1);
  const floatY = Math.sin(frame * 0.05) * 6;

  return (
    <div
      style={{
        perspective: 1100,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transform: `translateY(${floatY}px) scale(${scale})`,
      }}
    >
      <div
        style={{
          position: "relative",
          width: 540,
          height: 520,
          borderRadius: 36,
          overflow: "hidden",
          border: `2.5px solid ${AIIB_COLORS.emeraldGlow}aa`,
          boxShadow: `0 28px 54px rgba(0,0,0,0.72), 0 0 38px ${AIIB_COLORS.emeraldBright}44`,
          transform: `rotateX(${tiltDeg}deg) rotateZ(-1.5deg)`,
          transformStyle: "preserve-3d",
          backgroundColor: AIIB_COLORS.forestDeep,
        }}
      >
        <Img
          src={staticFile("assets/images/aiib/india_map_realistic.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: "saturate(1.12) contrast(1.08) brightness(0.84)",
          }}
        />
        {/* Emerald-Forest Atmospheric Vignette */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(circle at 42% 48%, rgba(16,185,129,0.08) 0%, rgba(3,21,14,0.58) 85%, rgba(3,21,14,0.86) 100%)",
            pointerEvents: "none",
          }}
        />
        <svg
          width="540"
          height="520"
          viewBox="0 0 540 520"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          {/* Golden Connection Arcs radiating from Mumbai Financial Hub */}
          {showArcs &&
            INDIA_HUBS.map((hub, idx) => {
              const target = INDIA_HUBS[3]; // Mumbai financial hub
              if (idx === 3) return null;
              const midX = (hub.x + target.x) / 2 + (idx % 2 === 0 ? 28 : -24);
              const midY = (hub.y + target.y) / 2 - 22;
              const dashOffset = -(frame * 3 + idx * 18) % 120;
              return (
                <path
                  key={`arc-${hub.id}`}
                  d={`M ${target.x} ${target.y} Q ${midX} ${midY} ${hub.x} ${hub.y}`}
                  fill="none"
                  stroke={idx % 2 === 0 ? AIIB_COLORS.goldBright : AIIB_COLORS.emeraldGlow}
                  strokeWidth="2.8"
                  strokeDasharray="10 8"
                  strokeDashoffset={dashOffset}
                  opacity={0.92}
                />
              );
            })}

          {/* 7 Financial & Climate Hubs */}
          {showHubs &&
            INDIA_HUBS.map((hub, idx) => {
              const rPulse = 10 + ((frame * 0.6 + idx * 6) % 18);
              const rAlpha = interpolate((frame * 0.6 + idx * 6) % 18, [0, 18], [0.9, 0]);
              return (
                <g key={hub.id}>
                  <circle
                    cx={hub.x}
                    cy={hub.y}
                    r={rPulse}
                    fill="none"
                    stroke={AIIB_COLORS.goldBright}
                    strokeWidth="2.4"
                    opacity={rAlpha}
                  />
                  <circle
                    cx={hub.x}
                    cy={hub.y}
                    r={6.5 + pulse * 2}
                    fill={AIIB_COLORS.goldBright}
                    stroke={AIIB_COLORS.white}
                    strokeWidth="2.2"
                  />
                </g>
              );
            })}
        </svg>
      </div>
    </div>
  );
};

export const AiibBroadcastHeader: React.FC<{
  badgeText?: string;
  rightText?: string;
}> = ({ badgeText = "CLIMATE FINANCE SPECIAL", rightText = "AIIB • INDIA" }) => {
  return (
    <div
      style={{
        position: "absolute",
        top: 56,
        left: AIIB_SAFE.left,
        right: AIIB_SAFE.left,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        zIndex: 40,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          background: "rgba(3, 21, 14, 0.85)",
          border: `1.5px solid ${AIIB_COLORS.emeraldBright}99`,
          borderRadius: 999,
          padding: "10px 22px",
          boxShadow: "0 8px 24px rgba(0,0,0,0.45)",
        }}
      >
        <div
          style={{
            width: 10,
            height: 10,
            borderRadius: "50%",
            backgroundColor: AIIB_COLORS.goldBright,
            boxShadow: `0 0 12px ${AIIB_COLORS.goldBright}`,
          }}
        />
        <span
          style={{
            fontFamily: AIIB_FONTS.heading,
            fontSize: 19,
            fontWeight: 800,
            letterSpacing: 1.8,
            color: AIIB_COLORS.white,
            textTransform: "uppercase",
          }}
        >
          {badgeText}
        </span>
      </div>

      <div
        style={{
          fontFamily: AIIB_FONTS.heading,
          fontSize: 19,
          fontWeight: 800,
          letterSpacing: 1.6,
          color: AIIB_COLORS.goldLight,
          background: "rgba(3, 21, 14, 0.78)",
          border: `1px solid ${AIIB_COLORS.gold}66`,
          borderRadius: 999,
          padding: "9px 18px",
        }}
      >
        {rightText}
      </div>
    </div>
  );
};

export const AiibSubtitleLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const activeCue = AIIB_TIMELINE.subtitles.find(
    (c) => frame >= c.startFrame && frame <= c.endFrame
  );

  if (!activeCue) return null;

  const fadeIn = interpolate(frame, [activeCue.startFrame, activeCue.startFrame + 4], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(frame, [activeCue.endFrame - 4, activeCue.endFrame], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const opacity = Math.min(fadeIn, fadeOut);

  const renderHighlighted = (text: string, highlights: readonly string[]) => {
    if (!highlights || highlights.length === 0) return text;
    const escaped = highlights.map((h) => h.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    const regex = new RegExp(`(${escaped.join("|")})`, "gi");
    const parts = text.split(regex);
    return parts.map((part, idx) => {
      const isMatch = highlights.some((h) => h.toLowerCase() === part.toLowerCase());
      return isMatch ? (
        <span
          key={idx}
          style={{
            color: AIIB_COLORS.goldBright,
            fontWeight: 800,
            textShadow: "0 0 12px rgba(245,197,66,0.4)",
          }}
        >
          {part}
        </span>
      ) : (
        <span key={idx}>{part}</span>
      );
    });
  };

  return (
    <div
      style={{
        position: "absolute",
        bottom: 132,
        left: 52,
        right: 52,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 60,
        opacity,
      }}
    >
      <div
        style={{
          background: "rgba(3, 18, 12, 0.88)",
          border: `1.5px solid ${AIIB_COLORS.emeraldBright}66`,
          borderRadius: 18,
          padding: "16px 26px",
          maxWidth: 960,
          boxShadow: "0 12px 32px rgba(0,0,0,0.6)",
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: AIIB_FONTS.body,
            fontSize: 31,
            fontWeight: 700,
            lineHeight: 1.32,
            color: AIIB_COLORS.white,
            letterSpacing: 0.3,
          }}
        >
          {renderHighlighted(activeCue.text, activeCue.highlights)}
        </div>
      </div>
    </div>
  );
};
