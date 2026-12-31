import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { noise2D } from "@remotion/noise";
import { COMMON_COLORS, COMMON_FONTS, SceneTheme } from "../../theme/sceneThemes";
import { REELS_COLORS, REELS_FONTS, REELS_SAFE, REELS_SPRING } from "../../theme/reelsTokens";

export type SubtitleTag = "normal" | "gold" | "cyan" | "state" | "rank";

export interface SubtitleWord {
  word: string;
  tag: SubtitleTag;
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
  enableDrift?: boolean;
}> = ({
  src,
  durationFrames,
  theme,
  zoomFrom = 1.02,
  zoomTo = 1.12,
  panYTo = -16,
  opacity = 1,
  objectPosition = "center center",
  enableDrift = true,
}) => {
  const frame = useCurrentFrame();
  const progress = Math.min(1, Math.max(0, frame / Math.max(1, durationFrames)));
  const scale = interpolate(progress, [0, 1], [zoomFrom, zoomTo]);
  const ty = interpolate(progress, [0, 1], [0, panYTo]);
  const driftX = enableDrift ? noise2D("reels-cam-x", frame * 0.014, 0.3) * 4.8 : 0;
  const driftY = enableDrift ? noise2D("reels-cam-y", 0.7, frame * 0.012) * 3.4 : 0;

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", opacity }}>
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition,
          transform: `scale(${scale}) translate(${driftX}px, ${ty + driftY}px)`,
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
        linear-gradient(rgba(255,255,255,0.022) 1px, transparent 1px),
        linear-gradient(90deg, rgba(255,255,255,0.022) 1px, transparent 1px)
      `,
      backgroundSize: "100% 100%, 72px 72px, 72px 72px",
    }}
  />
);

/** Exported for legacy compositions (e.g., GaganyaanVideo). Do NOT render on Reels v2 content frames. */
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

export const GoldDivider: React.FC<{
  width?: number;
  delay?: number;
  colorA?: string;
  colorB?: string;
  align?: "left" | "center";
}> = ({
  width = 240,
  delay = 4,
  colorA = REELS_COLORS.gold,
  colorB = REELS_COLORS.cyan,
  align = "center",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: Math.max(0, frame - delay), fps, config: REELS_SPRING.smooth });
  return (
    <div
      style={{
        width: width * p,
        height: 4,
        borderRadius: 2,
        background: `linear-gradient(90deg, ${colorA}, ${colorB})`,
        margin: align === "center" ? "10px auto" : "10px 0",
        opacity: p,
      }}
    />
  );
};

/** Unclipped glowing SVG radial gauge with padded viewBox and overshoot-clamped counter. */
export const RadialGauge: React.FC<{
  value: number;
  max?: number;
  label: string;
  sublabel?: string;
  color: string;
  size?: number;
  delay?: number;
  decimals?: number;
}> = ({ value, max = 100, label, sublabel, color, size = 276, delay = 8, decimals = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: REELS_SPRING.clampedCounter,
  });
  const pct = Math.min(1, Math.max(0, (value / Math.max(0.001, max)) * p));
  const stroke = 18;
  const r = (size - stroke - 8) / 2;
  const circ = 2 * Math.PI * r;
  const dash = circ * pct;
  const displayVal = (value * p).toFixed(decimals);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
      <div style={{ position: "relative", width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`-16 -16 ${size + 32} ${size + 32}`}
          style={{ transform: "rotate(-90deg)", overflow: "visible", display: "block" }}
        >
          <circle cx={size / 2} cy={size / 2} r={r} fill="rgba(10,16,22,0.70)" stroke="rgba(255,255,255,0.14)" strokeWidth={stroke} />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={`${dash} ${circ}`}
            style={{ filter: `drop-shadow(0 0 10px ${color})` }}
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
          <span style={{ fontFamily: REELS_FONTS.display, fontSize: size >= 270 ? 68 : 58, fontWeight: 900, color, lineHeight: 1 }}>
            {displayVal}
          </span>
          <span style={{ fontFamily: REELS_FONTS.mono, fontSize: 19, fontWeight: 700, color: REELS_COLORS.muted, marginTop: 6 }}>
            / {max}
          </span>
        </div>
      </div>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontFamily: REELS_FONTS.display, fontSize: 28, fontWeight: 900, color: REELS_COLORS.white, letterSpacing: 1.2 }}>
          {label}
        </div>
        {sublabel && <div style={{ fontSize: 20, fontWeight: 600, color: REELS_COLORS.muted, marginTop: 4 }}>{sublabel}</div>}
      </div>
    </div>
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
      <path d={`M ${cx - 252} ${cy} A 252 252 0 0 1 ${cx + 252} ${cy}`} fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="1.5" strokeDasharray="6 6" />
      {seats.map((seat, idx) => {
        const active = idx < lit;
        let fill: string = COMMON_COLORS.cyan;
        if (isSplit) {
          fill = idx < leftCount! ? leftColor : idx < leftCount! + rightCount! ? rightColor : "rgba(148,163,184,0.42)";
        } else {
          fill = idx < seats.length * 0.5 ? COMMON_COLORS.cyan : idx < seats.length * 0.8 ? "#2563EB" : COMMON_COLORS.gold;
        }
        return <circle key={idx} cx={seat.x} cy={seat.y} r={active ? 7.2 : 4.2} fill={active ? fill : "rgba(255,255,255,0.12)"} opacity={active ? 1 : 0.35} />;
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

/** Zero-drift smooth fade + subtle micro-scale transition wrapper (never shifts audio sync). */
export const SceneTransitionShell: React.FC<{
  durationFrames: number;
  fadeFrames?: number;
  children: React.ReactNode;
}> = ({ durationFrames, fadeFrames = 9, children }) => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, fadeFrames], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fadeOut = interpolate(frame, [Math.max(0, durationFrames - fadeFrames), durationFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const op = Math.min(fadeIn, fadeOut);
  const scale = interpolate(fadeIn, [0, 1], [1.015, 1]);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: op, transform: `scale(${scale})`, transformOrigin: "center center" }}>
      {children}
    </div>
  );
};

/** Subtle animated documentary film grain rendered beneath subtitles so text stays razor-sharp. */
export const FilmGrainOverlay: React.FC<{ opacity?: number }> = ({ opacity = 0.036 }) => {
  const frame = useCurrentFrame();
  const seed = Math.floor(frame / 3) % 100;
  return (
    <svg
      width="100%"
      height="100%"
      style={{
        position: "absolute",
        inset: 0,
        opacity,
        pointerEvents: "none",
        mixBlendMode: "overlay",
        zIndex: 75,
      }}
    >
      <filter id="reels-film-grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves={2} seed={seed} stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#reels-film-grain)" />
    </svg>
  );
};

/** Thin bottom timeline progress bar with chapter tick markers. */
export const BottomChapterBar: React.FC<{
  totalFrames: number;
  sceneBoundaries: number[];
}> = ({ totalFrames, sceneBoundaries }) => {
  const frame = useCurrentFrame();
  const pct = Math.min(100, Math.max(0, (frame / Math.max(1, totalFrames)) * 100));
  return (
    <div
      style={{
        position: "absolute",
        bottom: 24,
        left: REELS_SAFE.left,
        right: REELS_SAFE.right,
        height: 6,
        borderRadius: 99,
        backgroundColor: "rgba(255,255,255,0.16)",
        overflow: "hidden",
        zIndex: 88,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          width: `${pct}%`,
          height: "100%",
          background: `linear-gradient(90deg, ${REELS_COLORS.gold}, ${REELS_COLORS.cyan})`,
        }}
      />
      {sceneBoundaries.map((f, idx) => {
        const leftPct = (f / Math.max(1, totalFrames)) * 100;
        if (leftPct <= 1 || leftPct >= 99) return null;
        return (
          <div
            key={idx}
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              left: `${leftPct}%`,
              width: 2,
              backgroundColor: "rgba(10,12,16,0.85)",
            }}
          />
        );
      })}
    </div>
  );
};

/** Lowered 5-color progressive word-by-word subtitles with strict zero-overlap chunk handoff. */
export const ProgressiveSubtitles: React.FC<{ chunks: SubtitleChunk[]; topPx?: number }> = ({
  chunks,
  topPx = REELS_SAFE.subtitleTop,
}) => {
  const frame = useCurrentFrame();
  let activeIdx = -1;
  for (let i = 0; i < chunks.length; i++) {
    const c = chunks[i];
    const nextStart = i + 1 < chunks.length ? chunks[i + 1].startFrame - 1 : c.endFrame + 12;
    const endCap = Math.min(c.endFrame + 10, nextStart);
    if (frame >= c.startFrame - 2 && frame <= endCap) {
      activeIdx = i;
    }
  }
  if (activeIdx === -1) return null;

  const activeChunk = chunks[activeIdx];
  const nextStartFrame = activeIdx + 1 < chunks.length ? chunks[activeIdx + 1].startFrame - 1 : activeChunk.endFrame + 12;
  const fadeOutEnd = Math.min(activeChunk.endFrame + 10, nextStartFrame);
  const fadeOut =
    fadeOutEnd > activeChunk.endFrame
      ? interpolate(frame, [activeChunk.endFrame, fadeOutEnd], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : 1;

  const visibleWords = activeChunk.words.filter((w) => frame >= w.startFrame);
  if (visibleWords.length === 0) return null;

  const colorOf = (tag: SubtitleTag) => {
    switch (tag) {
      case "gold":
        return REELS_COLORS.gold;
      case "cyan":
        return REELS_COLORS.cyan;
      case "state":
        return REELS_COLORS.stateGold;
      case "rank":
        return REELS_COLORS.rankYellow;
      default:
        return REELS_COLORS.white;
    }
  };

  return (
    <div
      style={{
        position: "absolute",
        top: topPx,
        left: REELS_SAFE.left,
        right: REELS_SAFE.right,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 92,
        opacity: fadeOut,
      }}
    >
      <div
        style={{
          background: "rgba(10, 12, 16, 0.90)",
          border: "2px solid rgba(252, 211, 77, 0.38)",
          borderRadius: 22,
          padding: "16px 24px",
          maxWidth: REELS_SAFE.subtitleMaxWidth,
          textAlign: "center",
          boxShadow: "0 16px 40px rgba(0, 0, 0, 0.68)",
          backdropFilter: "blur(8px)",
        }}
      >
        <p style={{ margin: 0, fontFamily: REELS_FONTS.display, fontSize: REELS_SAFE.subtitleFontSize, fontWeight: 800, lineHeight: 1.32 }}>
          {visibleWords.map((w, i) => {
            const age = frame - w.startFrame;
            const isHi = w.tag !== "normal";
            return (
              <span
                key={`${activeChunk.startFrame}-${i}`}
                style={{
                  display: "inline-block",
                  marginRight: i === visibleWords.length - 1 ? 0 : 9,
                  color: colorOf(w.tag),
                  fontWeight: isHi ? 900 : 700,
                  opacity: interpolate(age, [0, 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
                  transform: `translateY(${interpolate(age, [0, 4], [6, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)`,
                  textShadow: isHi ? "0 2px 12px rgba(0,0,0,0.88)" : "0 2px 8px rgba(0,0,0,0.72)",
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
