import React from "react";
import { Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { noise2D } from "@remotion/noise";
import { STHDR_COLORS, STHDR_FONTS, STHDR_SAFE } from "../theme/sthdrPalette";

export type SthdrSubtitleTag = "normal" | "gold" | "cyan" | "state" | "rank";

export interface SthdrSubtitleWord {
  word: string;
  tag: SthdrSubtitleTag;
  startSec: number;
  endSec: number;
  startFrame: number;
  endFrame: number;
}

export interface SthdrSubtitleChunk {
  sceneId: string;
  startFrame: number;
  endFrame: number;
  startSec: number;
  endSec: number;
  words: SthdrSubtitleWord[];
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
  particleColorA?: string;
  particleColorB?: string;
}> = ({
  src,
  durationFrames,
  zoomFrom = 1.0,
  zoomTo = 1.12,
  panXFrom = 0,
  panXTo = 0,
  panYFrom = 0,
  panYTo = -14,
  opacity = 1,
  objectPosition = "center center",
  filter = "contrast(1.07) saturate(1.12) brightness(0.76)",
  overlayGradient = "linear-gradient(180deg, rgba(16,14,12,0.58) 0%, rgba(16,14,12,0.28) 40%, rgba(16,14,12,0.55) 75%, rgba(16,14,12,0.84) 100%)",
  particles = true,
  particleColorA = STHDR_COLORS.gold,
  particleColorB = STHDR_COLORS.cyan,
}) => {
  const frame = useCurrentFrame();
  const progress = Math.min(1, Math.max(0, frame / Math.max(1, durationFrames)));
  const scale = interpolate(progress, [0, 1], [zoomFrom, zoomTo]);
  const tx = interpolate(progress, [0, 1], [panXFrom, panXTo]);
  const ty = interpolate(progress, [0, 1], [panYFrom, panYTo]);
  // Organic documentary handheld micro-drift via @remotion/noise (non-repeating!)
  const driftX = noise2D("sthdr-cam-x", frame * 0.014, 0.3) * 5.2;
  const driftY = noise2D("sthdr-cam-y", 0.7, frame * 0.012) * 3.8;

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", opacity }}>
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition,
          transform: `scale(${scale}) translate(${tx + driftX}px, ${ty + driftY}px)`,
          filter,
        }}
      />
      <div style={{ position: "absolute", inset: 0, background: overlayGradient }} />
      {particles &&
        Array.from({ length: 14 }).map((_, i) => {
          const x = random(`sthdr-px-${i}`) * 1000 + 40;
          const baseY = random(`sthdr-py-${i}`) * 1840 + 40;
          const speed = 0.35 + random(`sthdr-ps-${i}`) * 0.78;
          const size = 2.6 + random(`sthdr-psz-${i}`) * 4.0;
          const y = (baseY - frame * speed + 1920) % 1920;
          const drift = Math.sin(frame * 0.03 + i) * 10;
          const alpha = 0.14 + random(`sthdr-pa-${i}`) * 0.22;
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
                backgroundColor: i % 2 === 0 ? particleColorA : particleColorB,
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
}> = ({ label, accent = STHDR_COLORS.gold, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 16, stiffness: 120 } });
  const tx = interpolate(p, [0, 1], [-22, 0]);

  return (
    <div
      style={{
        position: "absolute",
        top: 122,
        left: STHDR_SAFE.left,
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        padding: "10px 22px",
        borderRadius: 999,
        backgroundColor: "rgba(12, 13, 16, 0.84)",
        border: `1.5px solid ${accent}`,
        boxShadow: "0 8px 24px rgba(0,0,0,0.48)",
        transform: `translateX(${tx}px)`,
        opacity: p,
        zIndex: 55,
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
          fontFamily: STHDR_FONTS.display,
          fontSize: 20,
          fontWeight: 800,
          letterSpacing: 1.6,
          color: STHDR_COLORS.white,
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
  delay?: number;
  colorA?: string;
  colorB?: string;
  align?: "left" | "center";
}> = ({
  width = 240,
  delay = 4,
  colorA = STHDR_COLORS.gold,
  colorB = STHDR_COLORS.cyan,
  align = "center",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 18, stiffness: 110 } });
  return (
    <div
      style={{
        width: width * p,
        height: 4,
        borderRadius: 2,
        background: `linear-gradient(90deg, ${colorA}, ${colorB})`,
        margin: align === "center" ? "12px auto" : "12px 0",
        opacity: p,
      }}
    />
  );
};

export const RadialGauge: React.FC<{
  value: number;
  max?: number;
  label: string;
  sublabel?: string;
  color: string;
  size?: number;
  delay?: number;
}> = ({ value, max = 100, label, sublabel, color, size = 250, delay = 8 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 16, stiffness: 75 } });
  const pct = Math.min(1, (value / max) * p);
  const stroke = 18;
  const r = (size - stroke - 8) / 2;
  const circ = 2 * Math.PI * r;
  const dash = circ * pct;
  const displayVal = (value * p).toFixed(1);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
      <div style={{ position: "relative", width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`-16 -16 ${size + 32} ${size + 32}`}
          style={{ transform: "rotate(-90deg)", overflow: "visible", display: "block" }}
        >
          <circle cx={size / 2} cy={size / 2} r={r} fill="rgba(10,16,22,0.72)" stroke="rgba(255,255,255,0.14)" strokeWidth={stroke} />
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
          <span
            style={{
              fontFamily: STHDR_FONTS.display,
              fontSize: size >= 280 ? 74 : 64,
              fontWeight: 900,
              color,
              lineHeight: 1,
              textShadow: "0 4px 16px rgba(0,0,0,0.8)",
            }}
          >
            {displayVal}
          </span>
          <span
            style={{
              fontFamily: STHDR_FONTS.mono,
              fontSize: size >= 280 ? 22 : 18,
              fontWeight: 700,
              color: STHDR_COLORS.muted,
              marginTop: 6,
            }}
          >
            / {max}
          </span>
        </div>
      </div>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontFamily: STHDR_FONTS.display, fontSize: size >= 280 ? 32 : 28, fontWeight: 900, color: STHDR_COLORS.white, letterSpacing: 1.2 }}>
          {label}
        </div>
        {sublabel && (
          <div style={{ fontSize: size >= 280 ? 22 : 19, fontWeight: 600, color: STHDR_COLORS.muted, marginTop: 4 }}>
            {sublabel}
          </div>
        )}
      </div>
    </div>
  );
};

export const ProgressiveSubtitles: React.FC<{
  chunks: SthdrSubtitleChunk[];
  topPx?: number;
}> = ({ chunks, topPx = STHDR_SAFE.subtitleTop }) => {
  const frame = useCurrentFrame();
  // Pick the latest active chunk strictly so previous phrases never linger/overlap the next spoken phrase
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
      ? interpolate(frame, [activeChunk.endFrame, fadeOutEnd], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;

  const colorForTag = (tag: SthdrSubtitleTag) => {
    switch (tag) {
      case "gold":
        return STHDR_COLORS.gold;       // Golden Yellow — Important keywords
      case "cyan":
        return STHDR_COLORS.cyan;       // Bright Cyan — Numerical statistics
      case "state":
        return STHDR_COLORS.stateGold;  // Warm Gold — State names
      case "rank":
        return STHDR_COLORS.rankYellow; // Bright Yellow — Rankings
      default:
        return STHDR_COLORS.white;      // White — Normal spoken words
    }
  };

  return (
    <div
      style={{
        position: "absolute",
        top: topPx,
        left: STHDR_SAFE.subtitleLeft,
        right: STHDR_SAFE.subtitleRight,
        display: "flex",
        justifyContent: "center",
        zIndex: 92,
        pointerEvents: "none",
        opacity: fadeOut,
      }}
    >
      <div
        style={{
          maxWidth: STHDR_SAFE.subtitleMaxWidth,
          padding: "16px 24px",
          borderRadius: 22,
          backgroundColor: "rgba(10, 12, 16, 0.90)",
          border: "2px solid rgba(252, 211, 77, 0.38)",
          boxShadow: "0 16px 40px rgba(0, 0, 0, 0.68)",
          backdropFilter: "blur(8px)",
          textAlign: "center",
          lineHeight: 1.32,
        }}
      >
        {activeChunk.words.map((w, idx) => {
          if (frame < w.startFrame) return null;
          const alpha = interpolate(frame, [w.startFrame, w.startFrame + 5], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const lift = interpolate(frame, [w.startFrame, w.startFrame + 5], [6, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const col = colorForTag(w.tag);
          const isHighlight = w.tag !== "normal";
          return (
            <span
              key={`${activeChunk.startFrame}-${idx}`}
              style={{
                display: "inline-block",
                marginRight: 9,
                fontFamily: STHDR_FONTS.display,
                fontSize: 34,
                fontWeight: isHighlight ? 900 : 700,
                color: col,
                opacity: alpha,
                transform: `translateY(${lift}px)`,
                textShadow: isHighlight
                  ? "0 2px 12px rgba(0,0,0,0.88)"
                  : "0 2px 8px rgba(0,0,0,0.72)",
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

export const SceneShell: React.FC<{
  bg: string;
  children: React.ReactNode;
}> = ({ bg, children }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      backgroundColor: bg,
      overflow: "hidden",
    }}
  >
    {children}
  </div>
);

/**
 * Subtle animated cinema film grain overlay (Vox / NatGeo documentary texture).
 * Always rendered beneath subtitles so text remains razor-sharp.
 */
export const FilmGrainOverlay: React.FC<{ opacity?: number }> = ({ opacity = 0.038 }) => {
  const frame = useCurrentFrame();
  // Shift seed every 3 frames for organic 10fps film grain without flicker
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
      <filter id="sthdr-film-grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves={2} seed={seed} stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#sthdr-film-grain)" />
    </svg>
  );
};
