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
import { CHESS_COLORS, CHESS_FONTS, CHESS_SAFE } from "../theme/chessPalette";
import { CHESS_TIMELINE } from "../data/chessTimeline";
import { WORLD_LAND_POLYGONS } from "../data/worldLandPolygons";
import { BrandLogo } from "./BrandLogo";

export const GoldRule: React.FC<{
  width?: number | string;
  height?: number;
  delay?: number;
  style?: React.CSSProperties;
}> = ({ width = "100%", height = 3, delay = 0, style }) => {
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
        background: `linear-gradient(90deg, transparent 0%, ${CHESS_COLORS.gold} 18%, ${CHESS_COLORS.goldBright} 50%, ${CHESS_COLORS.gold} 82%, transparent 100%)`,
        transform: `scaleX(${prog})`,
        transformOrigin: "center center",
        borderRadius: height,
        boxShadow: `0 0 14px ${CHESS_COLORS.gold}66`,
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
}> = ({
  delay = 0,
  duration = 42,
  repeatEvery = 140,
  width = 200,
  color = "rgba(253, 230, 138, 0.20)",
  opacity = 1,
}) => {
    const frame = useCurrentFrame();
    const localFrame = Math.max(0, frame - delay);
    const cycleFrame = repeatEvery > 0 ? localFrame % repeatEvery : localFrame;
    const x = interpolate(cycleFrame, [0, duration], [-width - 200, 1320], {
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
            transform: "skewX(-22deg)",
          }}
        />
      </div>
    );
  };

export const ChessAmbientParticles: React.FC<{
  count?: number;
  opacityScale?: number;
}> = ({ count = 26, opacityScale = 1 }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      {Array.from({ length: count }).map((_, i) => {
        const seedX = random(`chess-px-${i}`);
        const seedY = random(`chess-py-${i}`);
        const seedS = random(`chess-ps-${i}`);
        const seedD = random(`chess-pd-${i}`);
        const size = 2.5 + seedS * 4.2;
        const speed = 0.4 + seedD * 0.9;
        const rawY = seedY * 1920 - frame * speed;
        const y = (((rawY % 2040) + 2040) % 2040) - 60;
        const x = seedX * 1080 + Math.sin(frame * 0.024 + i * 1.3) * 14;
        const twinkle = 0.3 + 0.7 * Math.abs(Math.sin(frame * 0.042 + i));
        const isGold = i % 3 !== 0;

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
              backgroundColor: isGold ? CHESS_COLORS.goldLight : CHESS_COLORS.cyan,
              opacity: twinkle * 0.42 * opacityScale,
              boxShadow: `0 0 ${size * 2.5}px ${isGold ? CHESS_COLORS.goldBright : CHESS_COLORS.cyan}`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

export const ChessCinematicBackdrop: React.FC<{
  src: string;
  startScale?: number;
  endScale?: number;
  panX?: [number, number];
  panY?: [number, number];
  overlayOpacity?: number;
  blurPx?: number;
  objectPosition?: string;
}> = ({
  src,
  startScale = 1.06,
  endScale = 1.15,
  panX = [0, -16],
  panY = [0, -10],
  overlayOpacity = 0.62,
  blurPx = 0,
  objectPosition = "center center",
}) => {
    const frame = useCurrentFrame();
    const { durationInFrames } = useVideoConfig();

    const scale = interpolate(frame, [0, durationInFrames], [startScale, endScale], {
      extrapolateRight: "clamp",
    });
    const tx = interpolate(frame, [0, durationInFrames], panX, {
      extrapolateRight: "clamp",
    });
    const ty = interpolate(frame, [0, durationInFrames], panY, {
      extrapolateRight: "clamp",
    });

    return (
      <AbsoluteFill style={{ overflow: "hidden", backgroundColor: CHESS_COLORS.navyDeep }}>
        <Img
          src={staticFile(src)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition,
            transform: `scale(${scale}) translate(${tx}px, ${ty}px)`,
            filter: `contrast(1.08) saturate(0.88) brightness(0.78)${blurPx > 0 ? ` blur(${blurPx}px)` : ""}`,
          }}
        />
        <AbsoluteFill
          style={{
            background: `linear-gradient(180deg, rgba(14,11,9,${overlayOpacity + 0.22}) 0%, rgba(26,20,16,${overlayOpacity * 0.72}) 38%, rgba(20,15,11,${overlayOpacity + 0.22}) 72%, rgba(9,7,6,0.96) 100%)`,
          }}
        />
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(circle at 50% 34%, transparent 28%, rgba(9,7,6,0.80) 100%)",
          }}
        />
      </AbsoluteFill>
    );
  };

export const ChessSectionBadge: React.FC<{
  label: string;
  accent?: string;
  delay?: number;
}> = ({ label, accent = CHESS_COLORS.goldBright, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const prog = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: { damping: 18, stiffness: 130 },
  });

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        padding: "8px 18px",
        borderRadius: 999,
        background: "rgba(14, 11, 9, 0.84)",
        border: `1.5px solid ${accent}88`,
        boxShadow: `0 6px 20px rgba(0,0,0,0.45)`,
        transform: `translateY(${(1 - prog) * 14}px)`,
        opacity: prog,
      }}
    >
      <div
        style={{
          width: 8,
          height: 8,
          borderRadius: "50%",
          backgroundColor: accent,
          boxShadow: `0 0 10px ${accent}`,
        }}
      />
      <span
        style={{
          fontFamily: CHESS_FONTS.heading,
          fontSize: 17,
          fontWeight: 800,
          letterSpacing: 2.0,
          color: accent,
          textTransform: "uppercase",
        }}
      >
        {label}
      </span>
    </div>
  );
};

/**
 * Clean 3D perspective chessboard with animated chess pieces sliding smoothly.
 */
export const AnimatedChessboard3D: React.FC<{
  width?: number;
  height?: number;
  opacity?: number;
  animateMoves?: boolean;
}> = ({ width = 820, height = 520, opacity = 0.92, animateMoves = true }) => {
  const frame = useCurrentFrame();
  const boardSize = 8;
  const cell = 64;
  const boardPx = boardSize * cell;

  // Smooth piece positions over time
  const move1 = animateMoves
    ? interpolate(frame, [16, 42], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : 0;
  const move2 = animateMoves
    ? interpolate(frame, [46, 72], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : 0;
  const move3 = animateMoves
    ? interpolate(frame, [74, 98], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : 0;

  const ease = (t: number) => t * t * (3 - 2 * t);

  const pieces = [
    // White King (gold)
    { sym: "♔", col: 4, row: 7, fill: "#FDE68A", glow: "#F5C542" },
    // White Queen moving forward
    { sym: "♕", col: 3 + ease(move2) * 3, row: 7 - ease(move2) * 3, fill: "#F8FAFC", glow: "#FDE68A" },
    // White Knight jumping e4-style
    { sym: "♘", col: 6 - ease(move1) * 1, row: 7 - ease(move1) * 2, fill: "#FDE68A", glow: "#F5C542" },
    // White Pawn
    { sym: "♙", col: 4, row: 6 - ease(move1) * 2, fill: "#F8FAFC", glow: "#38BDF8" },
    // Black King
    { sym: "♚", col: 4, row: 0, fill: "#D6C5B3", glow: "#D4AF37" },
    // Black Knight responding
    { sym: "♞", col: 1 + ease(move3) * 1, row: 0 + ease(move3) * 2, fill: "#BFA892", glow: "#D4AF37" },
    // Black Rook
    { sym: "♜", col: 0, row: 0, fill: "#A8927E", glow: "#34D399" },
    // White Bishop
    { sym: "♗", col: 2 + ease(move3) * 2, row: 7 - ease(move3) * 2, fill: "#FDE68A", glow: "#F5C542" },
  ];

  const tiltX = 56 + Math.sin(frame * 0.02) * 2.2;
  const rotZ = -12 + interpolate(frame, [0, 120], [0, 8], { extrapolateRight: "clamp" });

  return (
    <div
      style={{
        width,
        height,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        perspective: 980,
        opacity,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          position: "relative",
          width: boardPx,
          height: boardPx,
          transform: `rotateX(${tiltX}deg) rotateZ(${rotZ}deg) scale(1.06)`,
          transformStyle: "preserve-3d",
          borderRadius: 12,
          border: `5px solid ${CHESS_COLORS.gold}`,
          boxShadow: `0 40px 90px rgba(0,0,0,0.85), 0 0 40px rgba(212,175,55,0.28)`,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${boardSize}, ${cell}px)`,
            gridTemplateRows: `repeat(${boardSize}, ${cell}px)`,
          }}
        >
          {Array.from({ length: boardSize * boardSize }).map((_, idx) => {
            const r = Math.floor(idx / boardSize);
            const c = idx % boardSize;
            const isLight = (r + c) % 2 === 0;
            const isHighlight =
              (r === 5 && c === 4) ||
              (r === 4 && c === 4) ||
              (r === 5 && c === 5) ||
              (r === 4 && c === 6);
            return (
              <div
                key={idx}
                style={{
                  width: cell,
                  height: cell,
                  backgroundColor: isHighlight
                    ? "rgba(245, 197, 66, 0.36)"
                    : isLight
                      ? "rgba(232, 213, 181, 0.90)"
                      : "rgba(59, 40, 27, 0.95)",
                  boxShadow: isHighlight ? "inset 0 0 12px rgba(245,197,66,0.6)" : "none",
                }}
              />
            );
          })}
        </div>

        {/* Animated chess pieces */}
        {pieces.map((p, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: p.col * cell,
              top: p.row * cell - 10,
              width: cell,
              height: cell,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 52,
              color: p.fill,
              textShadow: `0 6px 14px rgba(0,0,0,0.9), 0 0 16px ${p.glow}AA`,
              transform: `rotateX(-35deg) translateZ(18px)`,
            }}
          >
            {p.sym}
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * Stylized golden championship trophy SVG with shimmering glow.
 */
export const ChessGoldTrophy: React.FC<{ size?: number }> = ({ size = 190 }) => {
  const frame = useCurrentFrame();
  const pulse = 0.8 + 0.2 * Math.sin(frame * 0.08);
  return (
    <div style={{ position: "relative", width: size, height: size, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div
        style={{
          position: "absolute",
          width: size * 0.9,
          height: size * 0.9,
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(245,197,66,${0.32 * pulse}) 0%, transparent 70%)`,
        }}
      />
      <svg width={size} height={size} viewBox="0 0 160 160">
        <defs>
          <linearGradient id="trophyGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="35%" stopColor="#F5C542" />
            <stop offset="72%" stopColor="#B4831E" />
            <stop offset="100%" stopColor="#FDE68A" />
          </linearGradient>
        </defs>
        {/* Handles */}
        <path
          d="M44 38 C20 38, 18 76, 46 80"
          fill="none"
          stroke="url(#trophyGold)"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <path
          d="M116 38 C140 38, 142 76, 114 80"
          fill="none"
          stroke="url(#trophyGold)"
          strokeWidth="8"
          strokeLinecap="round"
        />
        {/* Cup body */}
        <path
          d="M42 26 H118 L112 72 C108 98, 94 106, 80 106 C66 106, 52 98, 48 72 Z"
          fill="url(#trophyGold)"
          stroke="#FEF9C3"
          strokeWidth="2"
        />
        {/* Crown emblem on cup */}
        <path d="M68 58 L72 48 L80 55 L88 48 L92 58 Z" fill="#0A1430" opacity="0.65" />
        {/* Stem */}
        <rect x="72" y="104" width="16" height="22" rx="3" fill="url(#trophyGold)" />
        {/* Pedestal */}
        <path d="M54 126 H106 L112 136 H48 Z" fill="url(#trophyGold)" />
        <rect x="40" y="136" width="80" height="12" rx="4" fill="#1E293B" stroke="url(#trophyGold)" strokeWidth="2.5" />
      </svg>
    </div>
  );
};

/**
 * Stylized flat equirectangular World Map using repo's real WORLD_LAND_POLYGONS
 * with animated pulsing pins for top-ranked chess nations.
 */
export interface ChessMapPin {
  label: string;
  sublabel?: string;
  lat: number;
  lon: number;
  color: string;
  anchor?: "left" | "right" | "top" | "bottom";
}

export const ChessWorldMap: React.FC<{
  width?: number;
  height?: number;
  pins: ChessMapPin[];
}> = ({ width = 920, height = 340, pins }) => {
  const frame = useCurrentFrame();
  const project = (lat: number, lon: number) => {
    const x = ((lon + 180) / 360) * width;
    const y = ((90 - lat) / 180) * height;
    return { x, y };
  };

  return (
    <div
      style={{
        position: "relative",
        width,
        height,
        borderRadius: 20,
        background: "linear-gradient(180deg, rgba(32,24,18,0.92), rgba(14,11,9,0.94))",
        border: `1.5px solid ${CHESS_COLORS.panelBorder}`,
        overflow: "hidden",
        boxShadow: "0 18px 40px rgba(0,0,0,0.55)",
      }}
    >
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        {/* Subtle lat/lon grid */}
        {[-30, 0, 30, 60].map((lat) => {
          const y = project(lat, 0).y;
          return (
            <line
              key={lat}
              x1={0}
              y1={y}
              x2={width}
              y2={y}
              stroke="rgba(148,163,184,0.12)"
              strokeDasharray="4 6"
            />
          );
        })}
        {/* Continents */}
        {WORLD_LAND_POLYGONS.map((ring, idx) => {
          const d = ring
            .map(([lon, lat], pIdx) => {
              const pt = project(lat, lon);
              return `${pIdx === 0 ? "M" : "L"}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
            })
            .join(" ");
          return (
            <path
              key={idx}
              d={`${d} Z`}
              fill="rgba(138, 102, 58, 0.44)"
              stroke="rgba(245, 197, 66, 0.30)"
              strokeWidth="0.9"
            />
          );
        })}

        {/* Animated pins */}
        {pins.map((pin, idx) => {
          const pt = project(pin.lat, pin.lon);
          const pulse = 8 + 7 * ((Math.sin(frame * 0.1 + idx * 1.3) + 1) * 0.5);
          return (
            <g key={pin.label}>
              <circle cx={pt.x} cy={pt.y} r={pulse} fill={pin.color} opacity={0.26} />
              <circle cx={pt.x} cy={pt.y} r={5.5} fill={pin.color} stroke="#FFFFFF" strokeWidth="1.5" />
            </g>
          );
        })}
      </svg>

      {/* Labels overlay */}
      {pins.map((pin) => {
        const pt = project(pin.lat, pin.lon);
        const dx = pin.anchor === "left" ? -110 : pin.anchor === "right" ? 12 : -40;
        const dy = pin.anchor === "top" ? -34 : pin.anchor === "bottom" ? 12 : -14;
        return (
          <div
            key={`${pin.label}-lbl`}
            style={{
              position: "absolute",
              left: Math.max(8, Math.min(width - 140, pt.x + dx)),
              top: Math.max(6, Math.min(height - 32, pt.y + dy)),
              padding: "2px 8px",
              borderRadius: 6,
              background: "rgba(14, 11, 9, 0.88)",
              border: `1px solid ${pin.color}99`,
              fontFamily: CHESS_FONTS.heading,
              fontSize: 13,
              fontWeight: 800,
              color: CHESS_COLORS.white,
              whiteSpace: "nowrap",
            }}
          >
            <span style={{ color: pin.color }}>{pin.label}</span>
            {pin.sublabel ? ` ${pin.sublabel}` : ""}
          </div>
        );
      })}
    </div>
  );
};

/**
 * Continuous top broadcast header with OFFICIAL CAREERSCLOUD LOGO in the TOP-RIGHT CORNER
 * as strictly required by user instructions & brand-logo.md rule.
 */
export const ChessBroadcastHeader: React.FC = () => {
  const frame = useCurrentFrame();
  const pulse = 0.55 + 0.45 * Math.sin(frame * 0.11);

  return (
    <div
      style={{
        position: "absolute",
        top: CHESS_SAFE.topBarY,
        left: CHESS_SAFE.left,
        right: CHESS_SAFE.left,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        zIndex: 80,
        pointerEvents: "none",
      }}
    >
      {/* Left badge */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "9px 18px",
          borderRadius: 999,
          background: "rgba(14, 11, 9, 0.80)",
          border: `1px solid ${CHESS_COLORS.gold}66`,
          backdropFilter: "blur(8px)",
        }}
      >
        <div
          style={{
            width: 8,
            height: 8,
            borderRadius: "50%",
            backgroundColor: CHESS_COLORS.goldBright,
            opacity: pulse,
            boxShadow: `0 0 10px ${CHESS_COLORS.goldBright}`,
          }}
        />
        <span
          style={{
            fontFamily: CHESS_FONTS.heading,
            fontSize: 15,
            fontWeight: 800,
            letterSpacing: 1.4,
            color: CHESS_COLORS.goldLight,
          }}
        >
          CURRENT AFFAIRS EXPLAINED
        </span>
      </div>

      {/* RIGHT: Official CareersCloud Logo (continuous, top-right corner) */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          padding: "10px 18px",
          borderRadius: 14,
          background: "rgba(14, 11, 9, 0.80)",
          border: `1px solid ${CHESS_COLORS.gold}55`,
          backdropFilter: "blur(8px)",
          boxShadow: "0 8px 24px rgba(0,0,0,0.45)",
        }}
      >
        <BrandLogo variant="dark" height={46} shadow={false} />
      </div>
    </div>
  );
};

/**
 * Progressive word-by-word subtitle layer positioned strictly in the Instagram Reels
 * CENTRAL / UPPER-MIDDLE SAFE AREA (NEVER at the bottom 25%, clearing right-side buttons).
 *
 * - Normal words: White
 * - Primary keywords: Golden Yellow (#F5C542)
 * - Secondary highlights: Bright Cyan (#38BDF8)
 * - Upcoming words are NEVER displayed until spoken.
 */
export const ChessSubtitleLayer: React.FC = () => {
  const frame = useCurrentFrame();

  const activeChunk = CHESS_TIMELINE.subtitles.find(
    (c) => frame >= c.startFrame && frame <= c.endFrame + 8
  );
  if (!activeChunk) return null;

  const visibleWords = activeChunk.words.filter((w) => frame >= w.startFrame);
  if (visibleWords.length === 0) return null;

  const chunkFadeOut = interpolate(
    frame,
    [activeChunk.endFrame + 2, activeChunk.endFrame + 8],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <div
      style={{
        position: "absolute",
        top: CHESS_SAFE.subtitleTop,
        left: CHESS_SAFE.left,
        right: CHESS_SAFE.subtitleRight,
        display: "flex",
        justifyContent: "center",
        zIndex: 75,
        opacity: chunkFadeOut,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          padding: "16px 28px",
          borderRadius: 18,
          background: "rgba(14, 11, 9, 0.88)",
          border: `1.5px solid ${CHESS_COLORS.gold}66`,
          boxShadow: "0 16px 40px rgba(0,0,0,0.72)",
          backdropFilter: "blur(8px)",
          textAlign: "center",
          maxWidth: 880,
          minHeight: 74,
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "center",
          columnGap: 10,
          rowGap: 4,
        }}
      >
        {visibleWords.map((w, idx) => {
          const wAge = frame - w.startFrame;
          const wAlpha = interpolate(wAge, [0, 4], [0, 1], { extrapolateRight: "clamp" });
          const wY = interpolate(wAge, [0, 5], [10, 0], { extrapolateRight: "clamp" });
          const color =
            w.color === "gold"
              ? CHESS_COLORS.goldBright
              : w.color === "cyan"
                ? CHESS_COLORS.cyanBright
                : CHESS_COLORS.white;
          const weight = w.color === "normal" ? 700 : 900;

          return (
            <span
              key={`${w.startFrame}-${idx}`}
              style={{
                display: "inline-block",
                fontFamily: CHESS_FONTS.body,
                fontSize: 33,
                fontWeight: weight,
                lineHeight: 1.32,
                color,
                opacity: wAlpha,
                transform: `translateY(${wY}px)`,
                textShadow:
                  w.color !== "normal"
                    ? `0 0 18px ${w.color === "gold" ? "rgba(245,197,66,0.45)" : "rgba(52,211,153,0.45)"}`
                    : "0 2px 6px rgba(0,0,0,0.8)",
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
