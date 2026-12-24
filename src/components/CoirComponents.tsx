import React from "react";
import { Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { COIR_COLORS, COIR_FONTS } from "../theme/coirPalette";

export interface SubtitleWord {
  word: string;
  tag: "normal" | "gold" | "cyan";
  startSec: number;
  endSec: number;
  startFrame: number;
  endFrame: number;
}

export interface SubtitleChunk {
  sceneId: string;
  startFrame: number;
  endFrame: number;
  startSec: number;
  endSec: number;
  words: SubtitleWord[];
}

export const KenBurnsPhoto: React.FC<{
  src: string;
  durationFrames: number;
  zoomFrom?: number;
  zoomTo?: number;
  panXFrom?: number;
  panXTo?: number;
  panYFrom?: number;
  panYTo?: number;
  opacity?: number;
  objectPosition?: string;
  filter?: string;
  overlayGradient?: string;
  particles?: boolean;
}> = ({
  src,
  durationFrames,
  zoomFrom = 1.0,
  zoomTo = 1.12,
  panXFrom = 0,
  panXTo = 0,
  panYFrom = 0,
  panYTo = -16,
  opacity = 1,
  objectPosition = "center center",
  filter = "contrast(1.06) saturate(1.08) brightness(0.78)",
  overlayGradient = "linear-gradient(180deg, rgba(12,12,14,0.68) 0%, rgba(12,12,14,0.34) 36%, rgba(12,12,14,0.52) 72%, rgba(12,12,14,0.84) 100%)",
  particles = true,
}) => {
  const frame = useCurrentFrame();
  const progress = Math.min(1, Math.max(0, frame / Math.max(1, durationFrames)));
  const scale = interpolate(progress, [0, 1], [zoomFrom, zoomTo]);
  const tx = interpolate(progress, [0, 1], [panXFrom, panXTo]);
  const ty = interpolate(progress, [0, 1], [panYFrom, panYTo]);

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", opacity }}>
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition,
          transform: `scale(${scale}) translate(${tx}px, ${ty}px)`,
          filter,
        }}
      />
      <div style={{ position: "absolute", inset: 0, background: overlayGradient }} />
      {particles &&
        Array.from({ length: 14 }).map((_, i) => {
          const x = random(`coir-px-${i}`) * 1000 + 40;
          const baseY = random(`coir-py-${i}`) * 1840 + 40;
          const speed = 0.4 + random(`coir-ps-${i}`) * 0.85;
          const size = 3 + random(`coir-psz-${i}`) * 4.5;
          const y = (baseY - frame * speed + 1920) % 1920;
          const drift = Math.sin(frame * 0.035 + i) * 12;
          const alpha = 0.14 + random(`coir-pa-${i}`) * 0.22;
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
                backgroundColor: i % 2 === 0 ? COIR_COLORS.gold : COIR_COLORS.emerald,
                opacity: alpha,
                pointerEvents: "none",
              }}
            />
          );
        })}
    </div>
  );
};

export const BroadcastTag: React.FC<{
  label: string;
  accent?: string;
  delay?: number;
}> = ({ label, accent = COIR_COLORS.gold, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 16, stiffness: 120 } });
  const tx = interpolate(p, [0, 1], [-24, 0]);

  return (
    <div
      style={{
        position: "absolute",
        top: 132,
        left: 84,
        display: "inline-flex",
        alignItems: "center",
        gap: 12,
        padding: "10px 22px",
        borderRadius: 999,
        backgroundColor: "rgba(12, 14, 18, 0.82)",
        border: `1.5px solid ${accent}`,
        boxShadow: "0 8px 24px rgba(0,0,0,0.45)",
        transform: `translateX(${tx}px)`,
        opacity: p,
        zIndex: 50,
      }}
    >
      <div
        style={{
          width: 10,
          height: 10,
          borderRadius: "50%",
          backgroundColor: accent,
          boxShadow: `0 0 10px ${accent}`,
        }}
      />
      <span
        style={{
          fontFamily: COIR_FONTS.display,
          fontSize: 22,
          fontWeight: 800,
          letterSpacing: 1.8,
          color: COIR_COLORS.white,
          textTransform: "uppercase",
        }}
      >
        {label}
      </span>
    </div>
  );
};

export const GoldDivider: React.FC<{ width?: number; delay?: number; color?: string }> = ({
  width = 240,
  delay = 6,
  color = COIR_COLORS.gold,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 18, stiffness: 100 } });
  return (
    <div
      style={{
        width: width * p,
        height: 4,
        borderRadius: 999,
        background: `linear-gradient(90deg, ${color}, ${COIR_COLORS.cyan})`,
        boxShadow: `0 0 14px ${color}66`,
      }}
    />
  );
};

export const AnimatedCounter: React.FC<{
  to: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  delay?: number;
  style?: React.CSSProperties;
}> = ({ to, decimals = 0, prefix = "", suffix = "", delay = 6, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 20, stiffness: 65 } });
  const val = to * p;
  const formatted =
    decimals > 0
      ? val.toLocaleString("en-IN", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
      : Math.round(val).toLocaleString("en-IN");

  return (
    <span style={style}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
};

export const ExportGrowthChart: React.FC<{ delay?: number }> = ({ delay = 10 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p1 = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 15, stiffness: 90 } });
  const p2 = spring({ frame: Math.max(0, frame - (delay + 12)), fps, config: { damping: 15, stiffness: 85 } });
  const arrowP = spring({ frame: Math.max(0, frame - (delay + 20)), fps, config: { damping: 14, stiffness: 110 } });

  const h1 = 132 * p1;
  const h2 = 232 * p2;

  return (
    <div
      style={{
        width: "100%",
        padding: "24px 28px 22px",
        borderRadius: 24,
        backgroundColor: "rgba(12, 16, 20, 0.86)",
        border: "1.5px solid rgba(56, 189, 248, 0.38)",
        boxShadow: "0 18px 48px rgba(0,0,0,0.55)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 26 }}>
        <span style={{ fontSize: 25, fontWeight: 800, color: COIR_COLORS.gold, letterSpacing: 1.2 }}>
          COIR EXPORTS SURGE (+75%)
        </span>
        <span
          style={{
            fontSize: 21,
            fontWeight: 800,
            color: COIR_COLORS.emerald,
            backgroundColor: "rgba(52, 211, 153, 0.16)",
            padding: "5px 16px",
            borderRadius: 999,
            border: "1px solid rgba(52, 211, 153, 0.4)",
            opacity: arrowP,
          }}
        >
          FY21 → FY26
        </span>
      </div>

      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-around", height: 325, paddingTop: 28 }}>
        {/* FY21 Bar */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 280 }}>
          <div
            style={{
              fontSize: 26,
              fontWeight: 900,
              color: COIR_COLORS.white,
              marginBottom: 8,
              opacity: p1,
            }}
          >
            Rs. 3,778.98 Cr
          </div>
          <div
            style={{
              width: 150,
              height: h1,
              borderRadius: "16px 16px 6px 6px",
              background: "linear-gradient(180deg, #94A3B8 0%, #475569 100%)",
              boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
            }}
          />
          <div style={{ fontSize: 24, fontWeight: 800, color: COIR_COLORS.muted, marginTop: 10 }}>FY21</div>
        </div>

        {/* Upward Arrow */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 70,
            opacity: arrowP,
            transform: `scale(${0.7 + 0.3 * arrowP})`,
          }}
        >
          <svg width="78" height="78" viewBox="0 0 64 64" fill="none">
            <path
              d="M12 48L48 12M48 12H24M48 12V36"
              stroke={COIR_COLORS.emerald}
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* FY26 Bar */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 280 }}>
          <div
            style={{
              fontSize: 29,
              fontWeight: 900,
              color: COIR_COLORS.cyan,
              marginBottom: 8,
              opacity: p2,
              textShadow: "0 0 18px rgba(56, 189, 248, 0.55)",
            }}
          >
            Rs. 6,614.40 Cr
          </div>
          <div
            style={{
              width: 150,
              height: h2,
              borderRadius: "16px 16px 6px 6px",
              background: `linear-gradient(180deg, ${COIR_COLORS.cyan} 0%, ${COIR_COLORS.emerald} 100%)`,
              boxShadow: "0 0 32px rgba(56, 189, 248, 0.45)",
            }}
          />
          <div style={{ fontSize: 24, fontWeight: 800, color: COIR_COLORS.gold, marginTop: 10 }}>FY26</div>
        </div>
      </div>
    </div>
  );
};

export const ProgressiveSubtitles: React.FC<{
  chunks: SubtitleChunk[];
  topPx?: number;
}> = ({ chunks, topPx = 1230 }) => {
  const frame = useCurrentFrame();
  const active = chunks.find((c) => frame >= c.startFrame && frame <= c.endFrame + 8);
  if (!active) return null;

  const fadeIn = interpolate(frame, [active.startFrame, active.startFrame + 5], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(frame, [active.endFrame + 2, active.endFrame + 8], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const opacity = Math.min(fadeIn, fadeOut);

  return (
    <div
      style={{
        position: "absolute",
        top: topPx,
        left: 88,
        right: 88,
        display: "flex",
        justifyContent: "center",
        zIndex: 95,
        pointerEvents: "none",
        opacity,
      }}
    >
      <div
        style={{
          maxWidth: 880,
          padding: "20px 30px",
          borderRadius: 22,
          backgroundColor: "rgba(12, 13, 16, 0.90)",
          border: "1.5px solid rgba(255, 255, 255, 0.20)",
          boxShadow: "0 14px 36px rgba(0, 0, 0, 0.70)",
          textAlign: "center",
          lineHeight: 1.38,
        }}
      >
        {active.words.map((w, idx) => {
          const visible = frame >= w.startFrame;
          if (!visible) return null;
          const color =
            w.tag === "gold"
              ? COIR_COLORS.gold
              : w.tag === "cyan"
              ? COIR_COLORS.cyan
              : COIR_COLORS.white;
          return (
            <span
              key={`${active.startFrame}-${idx}`}
              style={{
                fontFamily: COIR_FONTS.body,
                fontSize: 40,
                fontWeight: w.tag === "normal" ? 700 : 900,
                color,
                marginRight: idx < active.words.length - 1 ? 11 : 0,
                display: "inline-block",
              }}
            >
              {w.word}
            </span>
          );
        })}
      </div>
    </div>
  );
};
