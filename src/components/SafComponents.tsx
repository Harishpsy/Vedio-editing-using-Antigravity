import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { SAF_COLORS, SAF_SAFE } from "../theme/safPalette";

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
  startSec: number;
  endSec: number;
  startFrame: number;
  endFrame: number;
  words: SubtitleWord[];
}

export const KenBurnsPhoto: React.FC<{
  src: string;
  durationFrames: number;
  startScale?: number;
  endScale?: number;
  panX?: [number, number];
  panY?: [number, number];
  filter?: string;
  overlayGradient?: string;
  objectPosition?: string;
  opacity?: number;
}> = ({
  src,
  durationFrames,
  startScale = 1.04,
  endScale = 1.15,
  panX = [0, -18],
  panY = [0, -10],
  filter = "contrast(1.06) saturate(1.10) brightness(0.92)",
  overlayGradient = "linear-gradient(180deg, rgba(6,12,22,0.52) 0%, rgba(6,12,22,0.28) 42%, rgba(6,12,22,0.68) 100%)",
  objectPosition = "center center",
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [0, Math.max(1, durationFrames)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const scale = interpolate(progress, [0, 1], [startScale, endScale]);
  const tx = interpolate(progress, [0, 1], panX);
  const ty = interpolate(progress, [0, 1], panY);

  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity }}>
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition,
          transform: `scale(${scale}) translate3d(${tx}px, ${ty}px, 0)`,
          filter,
        }}
      />
      <AbsoluteFill style={{ background: overlayGradient }} />
    </AbsoluteFill>
  );
};

export const BroadcastTag: React.FC<{
  text: string;
  accent?: string;
  delay?: number;
}> = ({ text, accent = SAF_COLORS.gold, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 14, stiffness: 160 } });
  const tx = interpolate(p, [0, 1], [-24, 0]);

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        padding: "9px 20px",
        borderRadius: 999,
        backgroundColor: "rgba(8, 13, 22, 0.78)",
        border: `1.5px solid ${accent}88`,
        backdropFilter: "blur(8px)",
        opacity: Math.min(1, p),
        transform: `translateX(${tx}px)`,
        boxShadow: `0 6px 24px rgba(0,0,0,0.35), 0 0 18px ${accent}25`,
      }}
    >
      <div
        style={{
          width: 9,
          height: 9,
          borderRadius: "50%",
          backgroundColor: accent,
          boxShadow: `0 0 10px ${accent}`,
        }}
      />
      <span
        style={{
          fontSize: 24,
          fontWeight: 800,
          letterSpacing: 1.8,
          color: accent,
          textTransform: "uppercase",
        }}
      >
        {text}
      </span>
    </div>
  );
};

export const AccentRule: React.FC<{
  color?: string;
  width?: number;
  delay?: number;
}> = ({ color = SAF_COLORS.gold, width = 140, delay = 4 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 15, stiffness: 120 } });
  return (
    <div
      style={{
        height: 5,
        width: width * p,
        borderRadius: 4,
        background: `linear-gradient(90deg, ${color}, ${color}55)`,
        boxShadow: `0 0 16px ${color}66`,
      }}
    />
  );
};

export const AviationHudGrid: React.FC<{ color?: string; opacity?: number }> = ({
  color = "#38BDF8",
  opacity = 0.08,
}) => {
  const frame = useCurrentFrame();
  const drift = (frame * 0.6) % 80;
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        opacity,
        backgroundImage: `linear-gradient(to right, ${color} 1px, transparent 1px), linear-gradient(to bottom, ${color} 1px, transparent 1px)`,
        backgroundSize: "80px 80px",
        backgroundPosition: `0px ${drift}px`,
        maskImage: "radial-gradient(ellipse 85% 75% at 50% 45%, black 35%, transparent 100%)",
      }}
    />
  );
};

export const ContrailParticles: React.FC<{ count?: number; color?: string }> = ({
  count = 18,
  color = "#FFFFFF",
}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      {Array.from({ length: count }).map((_, i) => {
        const seed = (i * 9301 + 49297) % 233280;
        const r1 = seed / 233280;
        const r2 = ((seed * 31 + 17) % 233280) / 233280;
        const top = `${Math.round(r1 * 90)}%`;
        const speed = 1.6 + r2 * 2.8;
        const x = ((frame * speed + r2 * 1400) % 1380) - 200;
        const len = 40 + r2 * 110;
        const op = 0.06 + r1 * 0.14;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              top,
              left: x,
              width: len,
              height: 2,
              borderRadius: 2,
              background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
              opacity: op,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

export const ProgressiveSubtitles: React.FC<{
  chunks: SubtitleChunk[];
  topPx?: number;
}> = ({ chunks, topPx = SAF_SAFE.subtitleTop }) => {
  const frame = useCurrentFrame();

  const activeChunk = chunks.find(
    (c) => frame >= c.startFrame - 2 && frame <= c.endFrame + 10
  );
  if (!activeChunk) return null;

  const visibleWords = activeChunk.words.filter((w) => frame >= w.startFrame - 1);
  if (visibleWords.length === 0) return null;

  const fadeOut = interpolate(
    frame,
    [activeChunk.endFrame + 2, activeChunk.endFrame + 10],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <div
      style={{
        position: "absolute",
        top: topPx,
        left: SAF_SAFE.left,
        right: SAF_SAFE.rightMarginControls,
        display: "flex",
        justifyContent: "center",
        zIndex: 95,
        pointerEvents: "none",
        opacity: fadeOut,
      }}
    >
      <div
        style={{
          display: "inline-flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "center",
          gap: "8px 11px",
          maxWidth: 860,
          padding: "16px 28px",
          borderRadius: 22,
          backgroundColor: "rgba(8, 12, 18, 0.87)",
          border: "1.5px solid rgba(252, 211, 77, 0.35)",
          backdropFilter: "blur(10px)",
          boxShadow: "0 14px 40px rgba(0, 0, 0, 0.65)",
        }}
      >
        {visibleWords.map((w, idx) => {
          const localFrame = frame - w.startFrame;
          const wordIn = interpolate(localFrame, [-1, 5], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const ty = interpolate(localFrame, [-1, 5], [10, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const color =
            w.tag === "gold"
              ? SAF_COLORS.gold
              : w.tag === "cyan"
              ? SAF_COLORS.cyan
              : SAF_COLORS.white;
          const weight = w.tag === "normal" ? 700 : 900;

          return (
            <span
              key={`${idx}-${w.word}`}
              style={{
                fontSize: 44,
                fontWeight: weight,
                lineHeight: 1.24,
                color,
                opacity: wordIn,
                transform: `translateY(${ty}px)`,
                textShadow:
                  w.tag === "gold"
                    ? "0 0 18px rgba(252, 211, 77, 0.45)"
                    : w.tag === "cyan"
                    ? "0 0 18px rgba(56, 189, 248, 0.45)"
                    : "0 2px 10px rgba(0,0,0,0.8)",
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

export const AnimatedCounter: React.FC<{
  target: number;
  decimals?: number;
  suffix?: string;
  prefix?: string;
  startFrame?: number;
  durationFrames?: number;
  style?: React.CSSProperties;
}> = ({
  target,
  decimals = 0,
  suffix = "",
  prefix = "",
  startFrame = 0,
  durationFrames = 32,
  style,
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [startFrame, startFrame + durationFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const eased = 1 - Math.pow(1 - p, 3);
  const val = (target * eased).toFixed(decimals);
  return (
    <span style={style}>
      {prefix}
      {val}
      {suffix}
    </span>
  );
};
