import React from "react";
import { Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { PLFS_COLORS, PLFS_FONTS } from "../theme/plfsPalette";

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
}> = ({
  src,
  durationFrames,
  zoomFrom = 1.0,
  zoomTo = 1.12,
  panXFrom = 0,
  panXTo = 0,
  panYFrom = 0,
  panYTo = -18,
  opacity = 1,
  objectPosition = "center center",
  filter = "contrast(1.06) saturate(1.04) brightness(0.76)",
  overlayGradient = "linear-gradient(180deg, rgba(10,12,16,0.72) 0%, rgba(10,12,16,0.36) 35%, rgba(10,12,16,0.58) 72%, rgba(10,12,16,0.88) 100%)",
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
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: overlayGradient,
        }}
      />
      {/* Subtle floating ambient particles for depth */}
      {Array.from({ length: 16 }).map((_, i) => {
        const x = random(`plfs-px-${i}`) * 1020 + 30;
        const baseY = random(`plfs-py-${i}`) * 1860 + 30;
        const speed = 0.45 + random(`plfs-ps-${i}`) * 0.9;
        const size = 3 + random(`plfs-psz-${i}`) * 5;
        const y = (baseY - frame * speed + 1920) % 1920;
        const drift = Math.sin(frame * 0.035 + i) * 12;
        const alpha = 0.14 + random(`plfs-pa-${i}`) * 0.22;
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
              backgroundColor: i % 2 === 0 ? PLFS_COLORS.gold : PLFS_COLORS.cyan,
              opacity: alpha,
              pointerEvents: "none",
            }}
          />
        );
      })}
    </div>
  );
};

export const AnimatedRing: React.FC<{
  value: number;
  label: string;
  sublabel?: string;
  color: string;
  size?: number;
  delay?: number;
}> = ({ value, label, sublabel, color, size = 210, delay = 6 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 16, stiffness: 85 } });
  const r = (size - 24) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - (value / 100) * p);
  const shown = (value * p).toFixed(1);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
      <div style={{ position: "relative", width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="rgba(255,255,255,0.14)"
            strokeWidth={16}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth={16}
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={offset}
          />
        </svg>
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <span style={{ fontSize: 48, fontWeight: 900, color: PLFS_COLORS.white, fontFamily: PLFS_FONTS.display }}>
            {shown}%
          </span>
        </div>
      </div>
      <div style={{ fontSize: 28, fontWeight: 900, color, textAlign: "center" }}>{label}</div>
      {sublabel && (
        <div style={{ fontSize: 22, fontWeight: 700, color: PLFS_COLORS.muted, textAlign: "center" }}>{sublabel}</div>
      )}
    </div>
  );
};

export const SplitKenBurnsPhotos: React.FC<{
  topSrc: string;
  bottomSrc: string;
  durationFrames: number;
  overlayGradient?: string;
}> = ({
  topSrc,
  bottomSrc,
  durationFrames,
  overlayGradient = "linear-gradient(180deg, rgba(10,12,16,0.74) 0%, rgba(10,12,16,0.42) 50%, rgba(10,12,16,0.86) 100%)",
}) => {
  const frame = useCurrentFrame();
  const progress = Math.min(1, Math.max(0, frame / Math.max(1, durationFrames)));
  const scaleTop = interpolate(progress, [0, 1], [1.0, 1.1]);
  const scaleBottom = interpolate(progress, [0, 1], [1.08, 1.0]);

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "50%", overflow: "hidden" }}>
        <Img
          src={staticFile(topSrc)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${scaleTop})`,
            filter: "contrast(1.06) saturate(1.05) brightness(0.75)",
          }}
        />
      </div>
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "50%", overflow: "hidden" }}>
        <Img
          src={staticFile(bottomSrc)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${scaleBottom})`,
            filter: "contrast(1.06) saturate(1.05) brightness(0.75)",
          }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: 0,
          right: 0,
          height: 3,
          background: "linear-gradient(90deg, transparent, rgba(252,211,77,0.7), transparent)",
        }}
      />
      <div style={{ position: "absolute", inset: 0, background: overlayGradient }} />
    </div>
  );
};

export const NewsGridBackdrop: React.FC<{ accent?: string }> = ({
  accent = "rgba(252, 211, 77, 0.14)",
}) => {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        backgroundImage: `
          radial-gradient(ellipse 85% 48% at 45% 30%, ${accent}, transparent 72%),
          linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px),
          linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)
        `,
        backgroundSize: "100% 100%, 64px 64px, 64px 64px",
      }}
    />
  );
};

export const BroadcastTag: React.FC<{
  label: string;
  accentColor?: string;
  top?: number;
  left?: number;
}> = ({ label, accentColor = PLFS_COLORS.gold, top = 215, left = 56 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const appear = spring({ frame, fps, config: { damping: 18, stiffness: 120 } });

  return (
    <div
      style={{
        position: "absolute",
        top,
        left,
        display: "inline-flex",
        alignItems: "center",
        gap: 12,
        padding: "10px 22px",
        borderRadius: 999,
        backgroundColor: "rgba(12, 14, 18, 0.84)",
        border: `1.5px solid ${accentColor}`,
        boxShadow: "0 8px 24px rgba(0,0,0,0.45)",
        transform: `translateY(${interpolate(appear, [0, 1], [-14, 0])}px)`,
        opacity: appear,
        zIndex: 20,
      }}
    >
      <div
        style={{
          width: 10,
          height: 10,
          borderRadius: "50%",
          backgroundColor: accentColor,
          boxShadow: `0 0 12px ${accentColor}`,
        }}
      />
      <span
        style={{
          fontFamily: PLFS_FONTS.display,
          fontSize: 28,
          fontWeight: 800,
          letterSpacing: 1.8,
          color: PLFS_COLORS.white,
          textTransform: "uppercase",
        }}
      >
        {label}
      </span>
    </div>
  );
};

export const GoldDivider: React.FC<{
  width?: number;
  color?: string;
  delay?: number;
}> = ({ width = 180, color = PLFS_COLORS.gold, delay = 6 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const grow = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 16, stiffness: 110 } });

  return (
    <div
      style={{
        width: width * grow,
        height: 5,
        borderRadius: 3,
        background: `linear-gradient(90deg, ${color}, rgba(255,255,255,0.4))`,
      }}
    />
  );
};

export const AnimatedProgressBar: React.FC<{
  label: string;
  value: number;
  maxValue?: number;
  suffix?: string;
  color?: string;
  badge?: string;
  delay?: number;
}> = ({
  label,
  value,
  maxValue = 100,
  suffix = "%",
  color = PLFS_COLORS.cyan,
  badge,
  delay = 8,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 18, stiffness: 90 } });
  const barPct = Math.min(100, (value / maxValue) * 100) * p;
  const shownVal = (value * p).toFixed(1);

  return (
    <div
      style={{
        width: "100%",
        padding: "16px 22px",
        borderRadius: 18,
        backgroundColor: "rgba(12, 15, 20, 0.82)",
        border: "1px solid rgba(255,255,255,0.14)",
        opacity: p,
        transform: `translateY(${interpolate(p, [0, 1], [16, 0])}px)`,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 36, fontWeight: 800, color: PLFS_COLORS.white }}>{label}</span>
          {badge && (
            <span
              style={{
                fontSize: 22,
                fontWeight: 800,
                color: "#111318",
                backgroundColor: PLFS_COLORS.gold,
                padding: "4px 14px",
                borderRadius: 999,
                letterSpacing: 0.6,
              }}
            >
              {badge}
            </span>
          )}
        </div>
        <span style={{ fontSize: 46, fontWeight: 900, color, fontFamily: PLFS_FONTS.display }}>
          {shownVal}
          {suffix}
        </span>
      </div>
      <div
        style={{
          width: "100%",
          height: 14,
          borderRadius: 999,
          backgroundColor: "rgba(255,255,255,0.12)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${barPct}%`,
            height: "100%",
            borderRadius: 999,
            background: `linear-gradient(90deg, ${color}, ${PLFS_COLORS.white})`,
            boxShadow: `0 0 14px ${color}`,
          }}
        />
      </div>
    </div>
  );
};

/**
 * Progressive word-by-word subtitle pill strictly inside Instagram Reels central safe zone.
 * Positioned left-center (left: 56, maxWidth: 820) so it NEVER touches the rightmost 15% controls
 * and NEVER enters the bottom 22% (y >= 1497px).
 */
export const ProgressiveSubtitles: React.FC<{
  chunks: SubtitleChunk[];
  topPx?: number;
}> = ({ chunks, topPx = 1215 }) => {
  const frame = useCurrentFrame();

  const active = chunks.find((c) => frame >= c.startFrame && frame <= c.endFrame + 8);
  if (!active) return null;

  const visibleWords = active.words.filter((w) => frame >= w.startFrame);
  if (visibleWords.length === 0) return null;

  return (
    <div
      style={{
        position: "absolute",
        top: topPx,
        left: 80,
        width: 920,
        zIndex: 90,
        pointerEvents: "none",
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          backgroundColor: PLFS_COLORS.subtitleBg,
          border: "1.5px solid rgba(255, 255, 255, 0.16)",
          borderRadius: 22,
          padding: "18px 28px",
          boxShadow: "0 14px 36px rgba(0, 0, 0, 0.65)",
          textAlign: "center",
          lineHeight: 1.38,
        }}
      >
        {visibleWords.map((w, idx) => {
          const color =
            w.tag === "gold"
              ? PLFS_COLORS.gold
              : w.tag === "cyan"
              ? PLFS_COLORS.cyan
              : PLFS_COLORS.white;
          const isCurrent = frame >= w.startFrame && frame <= w.endFrame + 2;
          return (
            <span
              key={`${active.startFrame}-${idx}`}
              style={{
                display: "inline-block",
                marginRight: 10,
                fontFamily: PLFS_FONTS.body,
                fontSize: 42,
                fontWeight: w.tag === "normal" ? 700 : 800,
                color,
                textShadow: isCurrent ? `0 0 12px ${color}` : "0 2px 6px rgba(0,0,0,0.8)",
                transform: isCurrent ? "scale(1.04)" : "scale(1)",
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
