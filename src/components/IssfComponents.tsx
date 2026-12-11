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
import { ISSF_COLORS, ISSF_FONTS, ISSF_SAFE } from "../theme/issfPalette";
import { ISSF_TIMELINE } from "../data/issfTimeline";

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
        background: `linear-gradient(90deg, transparent 0%, ${ISSF_COLORS.gold} 18%, ${ISSF_COLORS.goldBright} 50%, ${ISSF_COLORS.gold} 82%, transparent 100%)`,
        transform: `scaleX(${prog})`,
        transformOrigin: "center center",
        borderRadius: height,
        boxShadow: `0 0 14px ${ISSF_COLORS.gold}66`,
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

export const GoldenParticleField: React.FC<{
  count?: number;
  mode?: "ambient" | "ascend";
  opacityScale?: number;
}> = ({ count = 32, mode = "ascend", opacityScale = 1 }) => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      {Array.from({ length: count }).map((_, i) => {
        const seedX = random(`issf-px-${mode}-${i}`);
        const seedY = random(`issf-py-${mode}-${i}`);
        const seedS = random(`issf-ps-${mode}-${i}`);
        const seedD = random(`issf-pd-${mode}-${i}`);

        const size = 3 + seedS * 5.5;
        const speed = mode === "ascend" ? 1.1 + seedD * 1.8 : 0.4 + seedD * 0.9;
        const rawY = seedY * 1920 - frame * speed;
        const y = ((rawY % 2040) + 2040) % 2040 - 60;
        const x =
          seedX * 1080 +
          Math.sin(frame * 0.03 + i * 1.4) * (mode === "ascend" ? 18 : 12);
        const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(frame * 0.05 + i));
        const color =
          i % 3 === 0 ? ISSF_COLORS.white : i % 2 === 0 ? ISSF_COLORS.goldBright : ISSF_COLORS.goldLight;

        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: size,
              height: size,
              borderRadius: "50%",
              backgroundColor: color,
              opacity: twinkle * 0.6 * opacityScale,
              boxShadow: `0 0 ${size * 2.5}px ${color}`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

export const GoldenSpotlight: React.FC<{
  x?: number;
  y?: number;
  radius?: number;
  opacity?: number;
}> = ({ x = 540, y = 420, radius = 620, opacity = 0.32 }) => {
  const frame = useCurrentFrame();
  const pulse = 1 + Math.sin(frame * 0.05) * 0.04;

  return (
    <div
      style={{
        position: "absolute",
        left: x - (radius * pulse) / 2,
        top: y - (radius * pulse) / 2,
        width: radius * pulse,
        height: radius * pulse,
        borderRadius: "50%",
        background: `radial-gradient(circle, rgba(245, 197, 66, ${opacity}) 0%, rgba(212, 175, 55, ${opacity * 0.35}) 42%, transparent 72%)`,
        pointerEvents: "none",
      }}
    />
  );
};

export const AnimatedTrophy3D: React.FC<{
  size?: number;
  delay?: number;
}> = ({ size = 140, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entry = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: { damping: 14, stiffness: 110 },
  });
  const floatY = Math.sin(frame * 0.08) * 6;
  const tiltY = Math.sin(frame * 0.06) * 10;

  return (
    <div
      style={{
        width: size,
        height: size,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transform: `perspective(600px) scale(${entry}) translateY(${floatY}px) rotateY(${tiltY}deg)`,
        filter: "drop-shadow(0 12px 24px rgba(245, 197, 66, 0.45))",
      }}
    >
      <svg width={size} height={size} viewBox="0 0 120 120" fill="none">
        <defs>
          <linearGradient id="trophyGold" x1="20" y1="10" x2="100" y2="110" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFF7CC" />
            <stop offset="35%" stopColor="#F5C542" />
            <stop offset="75%" stopColor="#D4AF37" />
            <stop offset="100%" stopColor="#926C15" />
          </linearGradient>
        </defs>
        {/* Handles */}
        <path d="M32 26 C14 26 14 54 34 56" stroke="url(#trophyGold)" strokeWidth="6" strokeLinecap="round" fill="none" />
        <path d="M88 26 C106 26 106 54 86 56" stroke="url(#trophyGold)" strokeWidth="6" strokeLinecap="round" fill="none" />
        {/* Cup */}
        <path d="M32 18 H88 L82 54 C80 70 70 78 60 78 C50 78 40 70 38 54 Z" fill="url(#trophyGold)" />
        {/* Star inside cup */}
        <path d="M60 32 L64 42 L74 42 L66 48 L69 58 L60 52 L51 58 L54 48 L46 42 L56 42 Z" fill="#081736" opacity="0.75" />
        {/* Stem & Base */}
        <rect x="54" y="76" width="12" height="18" rx="3" fill="url(#trophyGold)" />
        <path d="M40 94 H80 L84 104 H36 Z" fill="url(#trophyGold)" />
        <rect x="32" y="104" width="56" height="8" rx="3" fill="#0E2554" stroke="#F5C542" strokeWidth="2" />
      </svg>
    </div>
  );
};

export const ShootingTargetSVG: React.FC<{
  size?: number;
  opacity?: number;
}> = ({ size = 340, opacity = 0.25 }) => {
  const frame = useCurrentFrame();
  const rot = frame * 0.25;
  const pulse = 1 + Math.sin(frame * 0.08) * 0.03;

  return (
    <div
      style={{
        width: size,
        height: size,
        opacity,
        transform: `scale(${pulse}) rotate(${rot}deg)`,
        pointerEvents: "none",
      }}
    >
      <svg width={size} height={size} viewBox="0 0 200 200" fill="none">
        <circle cx="100" cy="100" r="92" stroke={ISSF_COLORS.goldBright} strokeWidth="2" strokeDasharray="8 6" />
        <circle cx="100" cy="100" r="72" stroke={ISSF_COLORS.white} strokeWidth="1.5" opacity="0.7" />
        <circle cx="100" cy="100" r="52" stroke={ISSF_COLORS.goldLight} strokeWidth="1.5" opacity="0.8" />
        <circle cx="100" cy="100" r="32" stroke={ISSF_COLORS.white} strokeWidth="2" />
        <circle cx="100" cy="100" r="12" fill={ISSF_COLORS.goldBright} />
        <line x1="100" y1="0" x2="100" y2="200" stroke={ISSF_COLORS.goldLight} strokeWidth="1" opacity="0.5" />
        <line x1="0" y1="100" x2="200" y2="100" stroke={ISSF_COLORS.goldLight} strokeWidth="1" opacity="0.5" />
      </svg>
    </div>
  );
};

export const IssfBroadcastHeader: React.FC = () => {
  return (
    <div
      style={{
        position: "absolute",
        top: 38,
        left: 44,
        right: 44,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        zIndex: 60,
        pointerEvents: "none",
      }}
    >
      {/* Left: News Category Pill */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: "10px 20px",
          borderRadius: 999,
          backgroundColor: "rgba(4, 12, 30, 0.85)",
          border: `1.5px solid ${ISSF_COLORS.gold}88`,
          boxShadow: "0 8px 24px rgba(0, 0, 0, 0.45)",
        }}
      >
        <div
          style={{
            width: 10,
            height: 10,
            borderRadius: "50%",
            backgroundColor: ISSF_COLORS.goldBright,
            boxShadow: `0 0 10px ${ISSF_COLORS.goldBright}`,
          }}
        />
        <span
          style={{
            fontFamily: ISSF_FONTS.heading,
            fontSize: 20,
            fontWeight: 800,
            letterSpacing: 1.6,
            color: ISSF_COLORS.white,
            textTransform: "uppercase",
          }}
        >
          SPORTS AFFAIRS • 2026
        </span>
      </div>

      {/* Right: Official ISSF Logo */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "6px 12px",
          borderRadius: 16,
          backgroundColor: "rgba(255, 255, 255, 0.96)",
          border: `2px solid ${ISSF_COLORS.gold}`,
          boxShadow: "0 8px 24px rgba(0, 0, 0, 0.45)",
        }}
      >
        <Img
          src={staticFile("assets/images/issf/issf_logo.png")}
          style={{ height: 54, width: "auto", objectFit: "contain" }}
        />
      </div>
    </div>
  );
};

export const IssfSubtitleLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const active = ISSF_TIMELINE.subtitles.find(
    (s) => frame >= s.startFrame && frame <= s.endFrame
  );

  if (!active) return null;

  const enter = spring({
    frame: Math.max(0, frame - active.startFrame),
    fps,
    config: { damping: 20, stiffness: 200 },
  });

  const renderText = () => {
    const text = active.text;
    const highlights = active.highlights as readonly string[];
    if (!highlights || highlights.length === 0) return text;

    const escaped = highlights.map((h) => h.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    const regex = new RegExp(`(${escaped.join("|")})`, "gi");
    const parts = text.split(regex);

    return parts.map((part, idx) => {
      const isMatch = highlights.some((h) => h.toLowerCase() === part.toLowerCase());
      if (isMatch) {
        return (
          <span
            key={idx}
            style={{
              color: ISSF_COLORS.goldBright,
              fontWeight: 800,
            }}
          >
            {part}
          </span>
        );
      }
      return <span key={idx}>{part}</span>;
    });
  };

  return (
    <div
      style={{
        position: "absolute",
        bottom: 210,
        left: ISSF_SAFE.left,
        right: ISSF_SAFE.right,
        display: "flex",
        justifyContent: "center",
        zIndex: 65,
        pointerEvents: "none",
        transform: `translateY(${(1 - enter) * 14}px)`,
        opacity: enter,
      }}
    >
      <div
        style={{
          backgroundColor: "rgba(4, 12, 30, 0.90)",
          border: `1.5px solid ${ISSF_COLORS.gold}88`,
          borderRadius: 20,
          padding: "16px 26px",
          maxWidth: 920,
          textAlign: "center",
          boxShadow: "0 14px 36px rgba(0, 0, 0, 0.65)",
        }}
      >
        <p
          style={{
            margin: 0,
            fontFamily: ISSF_FONTS.body,
            fontSize: 31,
            fontWeight: 700,
            lineHeight: 1.32,
            color: ISSF_COLORS.white,
          }}
        >
          {renderText()}
        </p>
      </div>
    </div>
  );
};
