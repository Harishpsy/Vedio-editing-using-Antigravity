import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { COMMON_COLORS, COMMON_FONTS, SceneTheme } from "../../theme/sceneThemes";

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
  theme: SceneTheme;
  zoomFrom?: number;
  zoomTo?: number;
  panYTo?: number;
  opacity?: number;
  objectPosition?: string;
}> = ({
  src,
  durationFrames,
  theme,
  zoomFrom = 1.02,
  zoomTo = 1.12,
  panYTo = -16,
  opacity = 1,
  objectPosition = "center center",
}) => {
  const frame = useCurrentFrame();
  const progress = Math.min(1, Math.max(0, frame / Math.max(1, durationFrames)));
  const scale = interpolate(progress, [0, 1], [zoomFrom, zoomTo]);
  const ty = interpolate(progress, [0, 1], [0, panYTo]);

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", opacity }}>
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition,
          transform: `scale(${scale}) translateY(${ty}px)`,
          filter: theme.photoFilter,
        }}
      />
      <div style={{ position: "absolute", inset: 0, background: theme.overlayGradient }} />
    </div>
  );
};

export const NewsGridBackdrop: React.FC<{ theme: SceneTheme }> = ({ theme }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      pointerEvents: "none",
      backgroundImage: `
        radial-gradient(ellipse 85% 48% at 50% 24%, ${theme.gridGlow}, transparent 72%),
        linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px),
        linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)
      `,
      backgroundSize: "100% 100%, 72px 72px, 72px 72px",
    }}
  />
);

export const BroadcastTag: React.FC<{ label: string; accentColor: string }> = ({ label, accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 18, stiffness: 180 } });

  return (
    <div
      style={{
        position: "absolute",
        top: 56,
        left: 52,
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "10px 20px",
        borderRadius: 999,
        background: "rgba(12, 13, 16, 0.84)",
        border: `1.5px solid ${accentColor}`,
        boxShadow: "0 6px 20px rgba(0,0,0,0.45)",
        opacity: s,
        transform: `translateX(${interpolate(s, [0, 1], [-22, 0])}px)`,
        zIndex: 50,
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
          fontFamily: COMMON_FONTS.heading,
          fontSize: 21,
          fontWeight: 800,
          letterSpacing: 2.2,
          color: COMMON_COLORS.white,
          textTransform: "uppercase",
        }}
      >
        {label}
      </span>
    </div>
  );
};

export const AccentDivider: React.FC<{ width?: number; delay?: number; color?: string }> = ({
  width = 220,
  delay = 8,
  color = COMMON_COLORS.gold,
}) => {
  const frame = useCurrentFrame();
  const w = interpolate(frame, [delay, delay + 18], [0, width], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        width: w,
        height: 4,
        borderRadius: 2,
        background: `linear-gradient(90deg, ${color}, rgba(255,255,255,0.2))`,
        boxShadow: `0 0 14px ${color}80`,
      }}
    />
  );
};

export const HemicycleChart: React.FC<{
  totalSeats?: number;
  leftCount?: number;
  rightCount?: number;
  leftColor?: string;
  rightColor?: string;
  centerLabel?: string;
  width?: number;
  delay?: number;
}> = ({
  totalSeats = 120,
  leftCount,
  rightCount,
  leftColor = COMMON_COLORS.emerald,
  rightColor = COMMON_COLORS.crimson,
  centerLabel = "TOTAL SEATS",
  width = 680,
  delay = 10,
}) => {
  const frame = useCurrentFrame();
  const reveal = interpolate(frame, [delay, delay + 45], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Distribute totalSeats across 5 concentric arcs
  const weights = [0.13, 0.17, 0.21, 0.24, 0.25];
  const radii = [105, 138, 171, 204, 237];
  const counts = weights.map((w) => Math.max(1, Math.round(totalSeats * w)));
  const diff = totalSeats - counts.reduce((a, b) => a + b, 0);
  counts[counts.length - 1] += diff;

  const cx = 290;
  const cy = 268;
  const seats: { x: number; y: number }[] = [];
  counts.forEach((cnt, rIdx) => {
    for (let i = 0; i < cnt; i++) {
      const frac = cnt === 1 ? 0.5 : i / (cnt - 1);
      const angle = Math.PI * (1 - frac);
      seats.push({ x: cx + radii[rIdx] * Math.cos(angle), y: cy - radii[rIdx] * Math.sin(angle) });
    }
  });
  seats.sort((a, b) => a.x - b.x);
  const lit = Math.floor(reveal * seats.length);
  const isSplit = typeof leftCount === "number" && typeof rightCount === "number";

  return (
    <svg width={width} height={width * 0.52} viewBox="0 0 580 300" style={{ overflow: "visible" }}>
      <path
        d={`M ${cx - 252} ${cy} A 252 252 0 0 1 ${cx + 252} ${cy}`}
        fill="none"
        stroke="rgba(255,255,255,0.14)"
        strokeWidth="1.5"
        strokeDasharray="6 6"
      />
      {seats.map((seat, idx) => {
        const active = idx < lit;
        let fill: string = COMMON_COLORS.cyan;
        if (isSplit) {
          fill = idx < leftCount! ? leftColor : idx < leftCount! + rightCount! ? rightColor : "rgba(148,163,184,0.42)";
        } else {
          fill = idx < seats.length * 0.5 ? COMMON_COLORS.cyan : idx < seats.length * 0.8 ? "#2563EB" : COMMON_COLORS.gold;
        }
        return (
          <circle
            key={idx}
            cx={seat.x}
            cy={seat.y}
            r={active ? 7.2 : 4.2}
            fill={active ? fill : "rgba(255,255,255,0.12)"}
            opacity={active ? 1 : 0.35}
          />
        );
      })}
      <text x={cx} y={cy - 18} textAnchor="middle" fill={COMMON_COLORS.gold} fontFamily={COMMON_FONTS.heading} fontSize="44" fontWeight="900">
        {isSplit ? `${leftCount}–${rightCount}` : `${totalSeats}`}
      </text>
      <text x={cx} y={cy + 8} textAnchor="middle" fill={COMMON_COLORS.slateLight} fontFamily={COMMON_FONTS.heading} fontSize="16" fontWeight="700" letterSpacing="2.4">
        {centerLabel}
      </text>
    </svg>
  );
};

export const ProgressiveSubtitles: React.FC<{ chunks: SubtitleChunk[]; topPx?: number }> = ({
  chunks,
  topPx = 1215,
}) => {
  const frame = useCurrentFrame();
  const activeChunk = chunks.find((c, idx) => {
    const nextStart = chunks[idx + 1]?.startFrame ?? c.endFrame + 24;
    const holdEnd = Math.min(c.endFrame + 16, nextStart - 1);
    return frame >= c.startFrame && frame <= holdEnd;
  });

  if (!activeChunk) return null;
  const visibleWords = activeChunk.words.filter((w) => frame >= w.startFrame);
  if (visibleWords.length === 0) return null;

  const chunkOpacity = interpolate(frame, [activeChunk.startFrame, activeChunk.startFrame + 4], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const colorOf = (tag: SubtitleWord["tag"]) =>
    tag === "gold" ? COMMON_COLORS.gold : tag === "cyan" ? COMMON_COLORS.cyan : COMMON_COLORS.white;

  return (
    <div
      style={{
        position: "absolute",
        top: topPx,
        left: 60,
        right: 60,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 80,
        opacity: chunkOpacity,
      }}
    >
      <div
        style={{
          background: "rgba(12, 13, 16, 0.88)",
          border: "1.5px solid rgba(252, 211, 77, 0.58)",
          borderRadius: 18,
          padding: "16px 30px",
          maxWidth: 820,
          textAlign: "center",
          boxShadow: "0 12px 34px rgba(0, 0, 0, 0.65)",
          backdropFilter: "blur(6px)",
        }}
      >
        <p style={{ margin: 0, fontFamily: COMMON_FONTS.heading, fontSize: 34, fontWeight: 800, lineHeight: 1.32 }}>
          {visibleWords.map((w, i) => {
            const age = frame - w.startFrame;
            return (
              <span
                key={`${activeChunk.startFrame}-${i}`}
                style={{
                  display: "inline-block",
                  marginRight: i === visibleWords.length - 1 ? 0 : 10,
                  color: colorOf(w.tag),
                  opacity: interpolate(age, [0, 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
                  transform: `translateY(${interpolate(age, [0, 4], [8, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)`,
                  textShadow:
                    w.tag === "normal"
                      ? "0 2px 6px rgba(0,0,0,0.85)"
                      : `0 0 14px ${w.tag === "gold" ? "rgba(252,211,77,0.45)" : "rgba(56,189,248,0.45)"}`,
                }}
              >
                {w.word}
              </span>
            );
          })}
        </p>
      </div>
    </div>
  );
};
