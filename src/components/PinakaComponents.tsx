import React from "react";
import { Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { noise2D } from "@remotion/noise";
import { PINAKA_COLORS, PINAKA_FONTS, PINAKA_SAFE } from "../theme/pinakaPalette";

export type PinakaSubtitleTag = "normal" | "gold" | "cyan" | "org" | "rank";

export interface PinakaSubtitleWord {
  word: string;
  tag: PinakaSubtitleTag;
  startSec: number;
  endSec: number;
  startFrame: number;
  endFrame: number;
}

export interface PinakaSubtitleChunk {
  sceneId: string;
  startFrame: number;
  endFrame: number;
  startSec: number;
  endSec: number;
  words: PinakaSubtitleWord[];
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
  zoomFrom = 1.02,
  zoomTo = 1.13,
  panXFrom = 0,
  panXTo = 0,
  panYFrom = 0,
  panYTo = -14,
  opacity = 1,
  objectPosition = "center center",
  filter = "contrast(1.09) saturate(1.14) brightness(0.74)",
  overlayGradient = "linear-gradient(180deg, rgba(16,14,12,0.62) 0%, rgba(16,14,12,0.28) 42%, rgba(16,14,12,0.60) 76%, rgba(16,14,12,0.88) 100%)",
  particles = true,
  particleColorA = PINAKA_COLORS.gold,
  particleColorB = PINAKA_COLORS.cyan,
}) => {
  const frame = useCurrentFrame();
  const progress = Math.min(1, Math.max(0, frame / Math.max(1, durationFrames)));
  const scale = interpolate(progress, [0, 1], [zoomFrom, zoomTo]);
  const tx = interpolate(progress, [0, 1], [panXFrom, panXTo]);
  const ty = interpolate(progress, [0, 1], [panYFrom, panYTo]);
  const driftX = noise2D("pinaka-cam-x", frame * 0.015, 0.3) * 4.8;
  const driftY = noise2D("pinaka-cam-y", 0.7, frame * 0.013) * 3.5;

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
          const x = random(`pin-px-${i}`) * 1000 + 40;
          const baseY = random(`pin-py-${i}`) * 1840 + 40;
          const speed = 0.45 + random(`pin-ps-${i}`) * 0.9;
          const size = 2.4 + random(`pin-psz-${i}`) * 3.8;
          const y = (baseY - frame * speed + 1920) % 1920;
          const drift = Math.sin(frame * 0.032 + i) * 9;
          const alpha = 0.14 + random(`pin-pa-${i}`) * 0.24;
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

export const GoldDivider: React.FC<{
  width?: number;
  delay?: number;
  colorA?: string;
  colorB?: string;
  align?: "left" | "center";
}> = ({
  width = 240,
  delay = 4,
  colorA = PINAKA_COLORS.gold,
  colorB = PINAKA_COLORS.cyan,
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
        margin: align === "center" ? "10px auto" : "10px 0",
        opacity: p,
      }}
    />
  );
};

export const SceneShell: React.FC<{ bg: string; children: React.ReactNode }> = ({ bg, children }) => (
  <div style={{ position: "absolute", inset: 0, backgroundColor: bg, overflow: "hidden" }}>{children}</div>
);

export const ProgressiveSubtitles: React.FC<{
  chunks: PinakaSubtitleChunk[];
  topPx?: number;
}> = ({ chunks, topPx = PINAKA_SAFE.subtitleTop }) => {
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
      ? interpolate(frame, [activeChunk.endFrame, fadeOutEnd], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;

  const colorForTag = (tag: PinakaSubtitleTag) => {
    switch (tag) {
      case "gold":
        return PINAKA_COLORS.gold;
      case "cyan":
        return PINAKA_COLORS.cyan;
      case "org":
        return PINAKA_COLORS.orgGold;
      case "rank":
        return PINAKA_COLORS.rankYellow;
      default:
        return PINAKA_COLORS.white;
    }
  };

  return (
    <div
      style={{
        position: "absolute",
        top: topPx,
        left: PINAKA_SAFE.subtitleLeft,
        right: PINAKA_SAFE.subtitleRight,
        display: "flex",
        justifyContent: "center",
        zIndex: 92,
        pointerEvents: "none",
        opacity: fadeOut,
      }}
    >
      <div
        style={{
          maxWidth: PINAKA_SAFE.subtitleMaxWidth,
          padding: "16px 28px",
          borderRadius: 22,
          backgroundColor: "rgba(10, 12, 16, 0.92)",
          border: "2px solid rgba(252, 211, 77, 0.48)",
          boxShadow: "0 16px 42px rgba(0, 0, 0, 0.78)",
          backdropFilter: "blur(8px)",
          textAlign: "center",
          lineHeight: 1.28,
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
                marginRight: idx === activeChunk.words.length - 1 ? 0 : 10,
                fontFamily: PINAKA_FONTS.display,
                fontSize: 37,
                fontWeight: isHighlight ? 900 : 700,
                color: col,
                opacity: alpha,
                transform: `translateY(${lift}px)`,
                textShadow: isHighlight ? "0 2px 12px rgba(0,0,0,0.9)" : "0 2px 8px rgba(0,0,0,0.75)",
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

export const FilmGrainOverlay: React.FC<{ opacity?: number }> = ({ opacity = 0.04 }) => {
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
      <filter id="pinaka-film-grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves={2} seed={seed} stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#pinaka-film-grain)" />
    </svg>
  );
};
