import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { DHOLAVIRA_COLORS, DHOLAVIRA_FONTS } from "../theme/dholaviraPalette";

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
  zoomFrom = 1.02,
  zoomTo = 1.14,
  panXFrom = 0,
  panXTo = 0,
  panYFrom = 0,
  panYTo = -18,
  opacity = 1,
  objectPosition = "center center",
  filter = "contrast(1.06) saturate(1.04) brightness(0.78)",
  overlayGradient = "linear-gradient(180deg, rgba(16,13,10,0.68) 0%, rgba(16,13,10,0.28) 38%, rgba(16,13,10,0.55) 72%, rgba(16,13,10,0.86) 100%)",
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
    </div>
  );
};

export const HeritageGridBackdrop: React.FC<{ accent?: string }> = ({
  accent = "rgba(252, 211, 77, 0.14)",
}) => {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        backgroundImage: `
          radial-gradient(ellipse 85% 46% at 50% 24%, ${accent}, transparent 72%),
          linear-gradient(rgba(255,255,255,0.022) 1px, transparent 1px),
          linear-gradient(90deg, rgba(255,255,255,0.022) 1px, transparent 1px)
        `,
        backgroundSize: "100% 100%, 72px 72px, 72px 72px",
      }}
    />
  );
};

export const BroadcastTag: React.FC<{
  label: string;
  accentColor?: string;
}> = ({ label, accentColor = DHOLAVIRA_COLORS.gold }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 18, stiffness: 180 } });

  return (
    <div
      style={{
        position: "absolute",
        top: 208,
        left: 54,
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
          fontFamily: DHOLAVIRA_FONTS.heading,
          fontSize: 20,
          fontWeight: 800,
          letterSpacing: 2.0,
          color: DHOLAVIRA_COLORS.white,
          textTransform: "uppercase",
        }}
      >
        {label}
      </span>
    </div>
  );
};

export const GoldDivider: React.FC<{ width?: number; delay?: number; color?: string }> = ({
  width = 160,
  delay = 8,
  color = DHOLAVIRA_COLORS.gold,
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

export const AnimatedCounter: React.FC<{
  target: number;
  delay?: number;
  duration?: number;
  suffix?: string;
  formatComma?: boolean;
  style?: React.CSSProperties;
}> = ({ target, delay = 10, duration = 36, suffix = "", formatComma = false, style }) => {
  const frame = useCurrentFrame();
  const raw = interpolate(frame, [delay, delay + duration], [0, target], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const val = Math.round(raw);
  const text = formatComma ? val.toLocaleString("en-IN") : String(val);
  return (
    <span style={style}>
      {text}
      {suffix}
    </span>
  );
};

/**
 * Official, high-precision India map SVG with exact pulsing geographic markers
 * for Dholavira (Khadir Bet Island, Kutch, Gujarat) and Shibot (Andhra Pradesh).
 */
export const IndiaMapHighlightSVG: React.FC<{
  width?: number;
  highlightGujarat?: boolean;
  highlightAndhra?: boolean;
  gujaratLabel?: string;
  andhraLabel?: string;
  delay?: number;
}> = ({
  width = 260,
  highlightGujarat = true,
  highlightAndhra = false,
  gujaratLabel = "DHOLAVIRA",
  andhraLabel = "SHIBOT (AP)",
  delay = 8,
}) => {
  const frame = useCurrentFrame();
  const pulse = 1 + 0.18 * Math.sin(frame * 0.18);
  const reveal = interpolate(frame, [delay, delay + 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Exact SVG viewBox is 1486 x 1734 (from official india_real_map.svg)
  const height = width * (1734 / 1486);

  // Geographic coordinates mapped precisely to the 1486 x 1734 viewBox
  // Dholavira (23.88°N, 70.21°E) -> Khadir Bet Island, Kutch, Gujarat
  const gjX = 112;
  const gjY = 724;
  // Andhra Pradesh (~16.5°N, 80.6°E)
  const apX = 638;
  const apY = 1112;

  return (
    <div
      style={{
        position: "relative",
        width,
        height,
        opacity: reveal,
        flexShrink: 0,
      }}
    >
      {/* Official India outline map */}
      <Img
        src={staticFile("assets/images/dholavira/india_real_map.svg")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "contain",
          filter: "drop-shadow(0 0 10px rgba(252, 211, 77, 0.35))",
        }}
      />

      {/* Precision overlay markers & callout badges */}
      <svg
        width={width}
        height={height}
        viewBox="0 0 1486 1734"
        style={{ position: "absolute", inset: 0, overflow: "visible" }}
      >
        <defs>
          <filter id="pinGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="14" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {highlightGujarat && (
          <g>
            {/* Outer radar pulse */}
            <circle
              cx={gjX}
              cy={gjY}
              r={72 * pulse}
              fill="rgba(252, 211, 77, 0.24)"
              stroke={DHOLAVIRA_COLORS.gold}
              strokeWidth="6"
              opacity={0.85}
            />
            <circle
              cx={gjX}
              cy={gjY}
              r={28}
              fill={DHOLAVIRA_COLORS.gold}
              stroke="#14100B"
              strokeWidth="10"
              filter="url(#pinGlow)"
            />
            <line
              x1={gjX}
              y1={gjY}
              x2={-40}
              y2={420}
              stroke={DHOLAVIRA_COLORS.gold}
              strokeWidth="10"
              strokeDasharray="24 16"
            />
            <rect
              x={-280}
              y={290}
              width={560}
              height={138}
              rx={28}
              fill="rgba(12,13,18,0.94)"
              stroke={DHOLAVIRA_COLORS.gold}
              strokeWidth="9"
            />
            <text
              x={0}
              y={380}
              textAnchor="middle"
              fill={DHOLAVIRA_COLORS.gold}
              fontFamily={DHOLAVIRA_FONTS.heading}
              fontSize="66"
              fontWeight="900"
              letterSpacing="3"
            >
              {gujaratLabel}
            </text>
          </g>
        )}

        {highlightAndhra && (
          <g>
            <circle
              cx={apX}
              cy={apY}
              r={68 * pulse}
              fill="rgba(56, 189, 248, 0.24)"
              stroke={DHOLAVIRA_COLORS.cyan}
              strokeWidth="6"
              opacity={0.85}
            />
            <circle
              cx={apX}
              cy={apY}
              r={26}
              fill={DHOLAVIRA_COLORS.cyan}
              stroke="#0D1B1E"
              strokeWidth="10"
              filter="url(#pinGlow)"
            />
            <line
              x1={apX}
              y1={apY}
              x2={980}
              y2={1320}
              stroke={DHOLAVIRA_COLORS.cyan}
              strokeWidth="10"
              strokeDasharray="24 16"
            />
            <rect
              x={740}
              y={1315}
              width={660}
              height={138}
              rx={28}
              fill="rgba(12,13,18,0.94)"
              stroke={DHOLAVIRA_COLORS.cyan}
              strokeWidth="9"
            />
            <text
              x={1070}
              y={1405}
              textAnchor="middle"
              fill={DHOLAVIRA_COLORS.cyan}
              fontFamily={DHOLAVIRA_FONTS.heading}
              fontSize="62"
              fontWeight="900"
              letterSpacing="2"
            >
              {andhraLabel}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
};

/**
 * Animated central tourism globe with rotating meridians for Scene 7 (Three Pillars).
 */
export const GlobalTourismGlobeSVG: React.FC<{ size?: number }> = ({ size = 210 }) => {
  const frame = useCurrentFrame();
  const rot = (frame * 0.65) % 360;
  const rx1 = Math.max(8, Math.abs(Math.cos((rot * Math.PI) / 180)) * 78);
  const rx2 = Math.max(8, Math.abs(Math.cos(((rot + 60) * Math.PI) / 180)) * 78);
  const rx3 = Math.max(8, Math.abs(Math.cos(((rot + 120) * Math.PI) / 180)) * 78);

  return (
    <svg width={size} height={size} viewBox="0 0 220 220" style={{ overflow: "visible" }}>
      <defs>
        <radialGradient id="globeGrad" cx="35%" cy="32%" r="70%">
          <stop offset="0%" stopColor="rgba(56, 189, 248, 0.52)" />
          <stop offset="65%" stopColor="rgba(2, 132, 199, 0.25)" />
          <stop offset="100%" stopColor="rgba(16, 18, 34, 0.9)" />
        </radialGradient>
      </defs>
      <circle cx={110} cy={110} r={88} fill="url(#globeGrad)" stroke={DHOLAVIRA_COLORS.cyan} strokeWidth="2.5" />
      <ellipse cx={110} cy={110} rx={rx1} ry={88} fill="none" stroke="rgba(252, 211, 77, 0.45)" strokeWidth="1.5" />
      <ellipse cx={110} cy={110} rx={rx2} ry={88} fill="none" stroke="rgba(56, 189, 248, 0.42)" strokeWidth="1.5" />
      <ellipse cx={110} cy={110} rx={rx3} ry={88} fill="none" stroke="rgba(52, 211, 153, 0.35)" strokeWidth="1.5" />
      <line x1={22} y1={110} x2={198} y2={110} stroke="rgba(255,255,255,0.28)" strokeWidth="1.4" />
      <ellipse cx={110} cy={72} rx={78} ry={16} fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" />
      <ellipse cx={110} cy={148} rx={78} ry={16} fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" />
      {/* Orbit ring */}
      <circle
        cx={110}
        cy={110}
        r={102}
        fill="none"
        stroke={DHOLAVIRA_COLORS.gold}
        strokeWidth="1.6"
        strokeDasharray="10 10"
        transform={`rotate(${frame * 0.4} 110 110)`}
        opacity={0.7}
      />
    </svg>
  );
};

export const PillarIconSVG: React.FC<{
  type: "trophy" | "upgrade" | "network";
  color: string;
  size?: number;
}> = ({ type, color, size = 44 }) => {
  if (type === "trophy") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
        <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
        <path d="M4 22h16" />
        <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
        <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
        <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
      </svg>
    );
  }
  if (type === "upgrade") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
        <polyline points="17 6 23 6 23 12" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
      <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
    </svg>
  );
};

/**
 * STRICT INSTAGRAM REELS SAFE PROGRESSIVE WORD-BY-WORD SUBTITLES
 * - Positioned in the central safe zone (top ~1205px, never bottom 25%).
 * - Avoids right-side Like/Comment/Share buttons & top-right CareersCloud logo.
 * - Words appear progressively strictly as spoken.
 * - Normal = White | Primary Keywords = Golden Yellow | Secondary Figures = Bright Cyan.
 */
export const ProgressiveSubtitles: React.FC<{
  chunks: SubtitleChunk[];
  topPx?: number;
}> = ({ chunks, topPx = 1205 }) => {
  const frame = useCurrentFrame();

  const activeChunk = chunks.find((c, idx) => {
    const nextStart = chunks[idx + 1]?.startFrame ?? c.endFrame + 24;
    const holdEnd = Math.min(c.endFrame + 16, nextStart - 1);
    return frame >= c.startFrame && frame <= holdEnd;
  });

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
    if (tag === "gold") return DHOLAVIRA_COLORS.gold;
    if (tag === "cyan") return DHOLAVIRA_COLORS.cyan;
    return DHOLAVIRA_COLORS.white;
  };

  return (
    <div
      style={{
        position: "absolute",
        top: topPx,
        left: 72,
        right: 128,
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
          maxWidth: 780,
          textAlign: "center",
          boxShadow: "0 12px 34px rgba(0, 0, 0, 0.65)",
          backdropFilter: "blur(6px)",
        }}
      >
        <p
          style={{
            margin: 0,
            fontFamily: DHOLAVIRA_FONTS.heading,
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
