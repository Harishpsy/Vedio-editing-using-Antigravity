import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ISRAEL_COLORS, ISRAEL_FONTS } from "../theme/israelPalette";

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

/**
 * Full-bleed background photograph with smooth Ken Burns camera movement
 * and international political documentary color grading.
 */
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
  filter = "contrast(1.06) saturate(0.95) brightness(0.72)",
  overlayGradient = "linear-gradient(180deg, rgba(3,11,26,0.78) 0%, rgba(3,11,26,0.34) 38%, rgba(3,11,26,0.62) 72%, rgba(3,11,26,0.92) 100%)",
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
    </div>
  );
};

/**
 * Subtle broadcast documentary neutral grid & content-driven ambient glow backdrop.
 */
export const NewsGridBackdrop: React.FC<{ accent?: string }> = ({
  accent = "rgba(252, 211, 77, 0.12)",
}) => {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        backgroundImage: `
          radial-gradient(ellipse 85% 48% at 50% 24%, ${accent}, transparent 72%),
          linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px),
          linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)
        `,
        backgroundSize: "100% 100%, 72px 72px, 72px 72px",
      }}
    />
  );
};

/**
 * Top-left international news section badge (leaves top-right clear for CareersCloud logo).
 */
export const BroadcastTag: React.FC<{
  label: string;
  accentColor?: string;
}> = ({ label, accentColor = ISRAEL_COLORS.gold }) => {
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
        boxShadow: `0 6px 20px rgba(0,0,0,0.45)`,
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
          fontFamily: ISRAEL_FONTS.heading,
          fontSize: 21,
          fontWeight: 800,
          letterSpacing: 2.2,
          color: ISRAEL_COLORS.white,
          textTransform: "uppercase",
        }}
      >
        {label}
      </span>
    </div>
  );
};

/**
 * Animated golden horizontal accent line.
 */
export const GoldDivider: React.FC<{ width?: number; delay?: number; color?: string }> = ({
  width = 160,
  delay = 8,
  color = ISRAEL_COLORS.gold,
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

/**
 * Animated 120-seat Israeli Knesset semicircular hemicycle chart.
 * Supports optional color split for coalition/vote visualization.
 */
export const KnessetHemicycleSVG: React.FC<{
  mode?: "full" | "vote";
  favour?: number;
  against?: number;
  abstain?: number;
  width?: number;
  delay?: number;
}> = ({
  mode = "full",
  favour = 58,
  against = 50,
  width = 760,
  delay = 6,
}) => {
  const frame = useCurrentFrame();
  const reveal = interpolate(frame, [delay, delay + 45], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const rows = [
    { count: 16, r: 105 },
    { count: 21, r: 138 },
    { count: 26, r: 171 },
    { count: 28, r: 204 },
    { count: 29, r: 237 },
  ]; // total = 120 seats

  const cx = 290;
  const cy = 268;
  const seats: { x: number; y: number; angle: number }[] = [];

  for (const row of rows) {
    for (let i = 0; i < row.count; i++) {
      const frac = row.count === 1 ? 0.5 : i / (row.count - 1);
      const angle = Math.PI * (1 - frac); // Left (PI) to Right (0)
      seats.push({
        x: cx + row.r * Math.cos(angle),
        y: cy - row.r * Math.sin(angle),
        angle,
      });
    }
  }
  // Sort left to right for crisp vote split sweep
  seats.sort((a, b) => a.x - b.x);

  const visibleCount = Math.floor(reveal * seats.length);

  return (
    <svg
      width={width}
      height={width * 0.52}
      viewBox="0 0 580 300"
      style={{ overflow: "visible" }}
    >
      {/* Subtle hemicycle arc guides */}
      <path
        d={`M ${cx - 252} ${cy} A 252 252 0 0 1 ${cx + 252} ${cy}`}
        fill="none"
        stroke="rgba(255,255,255,0.12)"
        strokeWidth="1.5"
        strokeDasharray="6 6"
      />
      <path
        d={`M ${cx - 82} ${cy} A 82 82 0 0 1 ${cx + 82} ${cy}`}
        fill="none"
        stroke="rgba(252,211,77,0.3)"
        strokeWidth="1.5"
      />
      {seats.map((seat, idx) => {
        const isLit = idx < visibleCount;
        let fill = ISRAEL_COLORS.cyan;
        if (mode === "vote") {
          if (idx < favour) {
            fill = ISRAEL_COLORS.emerald;
          } else if (idx < favour + against) {
            fill = ISRAEL_COLORS.crimson;
          } else {
            fill = "rgba(148, 163, 184, 0.42)";
          }
        } else {
          // Gradient highlight across blue / cyan / gold seats
          if (idx < 60) fill = ISRAEL_COLORS.cyan;
          else if (idx < 96) fill = ISRAEL_COLORS.israelBlueLight;
          else fill = ISRAEL_COLORS.gold;
        }
        return (
          <circle
            key={idx}
            cx={seat.x}
            cy={seat.y}
            r={isLit ? 7.4 : 4.2}
            fill={isLit ? fill : "rgba(255,255,255,0.12)"}
            opacity={isLit ? 1 : 0.35}
          />
        );
      })}
      {/* Center numeric badge */}
      <text
        x={cx}
        y={cy - 18}
        textAnchor="middle"
        fill={ISRAEL_COLORS.gold}
        fontFamily={ISRAEL_FONTS.heading}
        fontSize="44"
        fontWeight="900"
      >
        {mode === "vote" ? `${favour}–${against}` : "120"}
      </text>
      <text
        x={cx}
        y={cy + 8}
        textAnchor="middle"
        fill={ISRAEL_COLORS.slateLight}
        fontFamily={ISRAEL_FONTS.heading}
        fontSize="16"
        fontWeight="700"
        letterSpacing="2.4"
      >
        {mode === "vote" ? "CONFIDENCE VOTE" : "KNESSET SEATS"}
      </text>
    </svg>
  );
};

/**
 * STRICT INSTAGRAM REELS SAFE PROGRESSIVE SUBTITLES
 * - Never at the bottom of the video! Positioned inside the central-upper safe zone.
 * - Avoids bottom 25% (bottom 480px => max Y ~1440px).
 * - Avoids right-side Instagram Reels buttons (right margin 104px).
 * - Words appear progressively as spoken — upcoming words are NEVER shown prematurely!
 * - Color coding: Normal = White, Important Keywords = Golden Yellow, Secondary Figures = Bright Cyan.
 */
export const ProgressiveSubtitles: React.FC<{
  chunks: SubtitleChunk[];
  topPx?: number;
}> = ({ chunks, topPx = 1190 }) => {
  const frame = useCurrentFrame();

  // Keep chunk visible briefly through small pauses between phrases
  const activeChunk = chunks.find(
    (c, idx) => {
      const nextStart = chunks[idx + 1]?.startFrame ?? c.endFrame + 24;
      const holdEnd = Math.min(c.endFrame + 16, nextStart - 1);
      return frame >= c.startFrame && frame <= holdEnd;
    }
  );

  if (!activeChunk) return null;

  const visibleWords = activeChunk.words.filter((w) => frame >= w.startFrame);
  if (visibleWords.length === 0) return null;

  const chunkOpacity = interpolate(
    frame,
    [activeChunk.startFrame, activeChunk.startFrame + 4],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const getWordColor = (tag: SubtitleWord["tag"]) => {
    if (tag === "gold") return ISRAEL_COLORS.gold;
    if (tag === "cyan") return ISRAEL_COLORS.cyan;
    return ISRAEL_COLORS.white;
  };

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
          border: `1.5px solid rgba(252, 211, 77, 0.58)`,
          borderRadius: 18,
          padding: "16px 30px",
          maxWidth: 820,
          textAlign: "center",
          boxShadow: "0 12px 34px rgba(0, 0, 0, 0.65)",
          backdropFilter: "blur(6px)",
        }}
      >
        <p
          style={{
            margin: 0,
            fontFamily: ISRAEL_FONTS.heading,
            fontSize: 34,
            fontWeight: 800,
            lineHeight: 1.32,
            letterSpacing: 0.2,
          }}
        >
          {visibleWords.map((w, i) => {
            const wordAge = frame - w.startFrame;
            const wOpacity = interpolate(wordAge, [0, 4], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            const wY = interpolate(wordAge, [0, 4], [8, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return (
              <span
                key={`${activeChunk.startFrame}-${i}`}
                style={{
                  display: "inline-block",
                  marginRight: i === visibleWords.length - 1 ? 0 : 10,
                  color: getWordColor(w.tag),
                  opacity: wOpacity,
                  transform: `translateY(${wY}px)`,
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
