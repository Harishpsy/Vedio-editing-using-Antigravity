import React from "react";
import { Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { PESA_COLORS, PESA_FONTS } from "../theme/pesaPalette";

export type SubtitleTag = "normal" | "gold" | "cyan" | "warm";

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
  zoomTo = 1.11,
  panXFrom = 0,
  panXTo = 0,
  panYFrom = 0,
  panYTo = -14,
  opacity = 1,
  objectPosition = "center center",
  filter = "contrast(1.06) saturate(1.10) brightness(0.76)",
  overlayGradient = "linear-gradient(180deg, rgba(12,12,14,0.62) 0%, rgba(12,12,14,0.28) 38%, rgba(12,12,14,0.48) 72%, rgba(12,12,14,0.82) 100%)",
  particles = true,
  particleColorA = PESA_COLORS.gold,
  particleColorB = PESA_COLORS.emerald,
}) => {
  const frame = useCurrentFrame();
  const progress = Math.min(1, Math.max(0, frame / Math.max(1, durationFrames)));
  const scale = interpolate(progress, [0, 1], [zoomFrom, zoomTo]);
  const tx = interpolate(progress, [0, 1], [panXFrom, panXTo]);
  const ty = interpolate(progress, [0, 1], [panYFrom, panYTo]);
  // Subtle handheld documentary micro-drift
  const driftX = Math.sin(frame * 0.022) * 3.5;
  const driftY = Math.cos(frame * 0.018) * 2.5;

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
          const x = random(`pesa-px-${i}`) * 1000 + 40;
          const baseY = random(`pesa-py-${i}`) * 1840 + 40;
          const speed = 0.35 + random(`pesa-ps-${i}`) * 0.8;
          const size = 2.8 + random(`pesa-psz-${i}`) * 4.2;
          const y = (baseY - frame * speed + 1920) % 1920;
          const drift = Math.sin(frame * 0.032 + i) * 11;
          const alpha = 0.14 + random(`pesa-pa-${i}`) * 0.22;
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
}> = ({ label, accent = PESA_COLORS.gold, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 16, stiffness: 120 } });
  const tx = interpolate(p, [0, 1], [-22, 0]);

  return (
    <div
      style={{
        position: "absolute",
        top: 132,
        left: 96,
        display: "inline-flex",
        alignItems: "center",
        gap: 11,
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
          fontFamily: PESA_FONTS.display,
          fontSize: 21,
          fontWeight: 800,
          letterSpacing: 1.6,
          color: PESA_COLORS.white,
          textTransform: "uppercase",
        }}
      >
        {label}
      </span>
    </div>
  );
};

export const AccentDivider: React.FC<{ width?: number; delay?: number; color?: string; align?: "left" | "center" }> = ({
  width = 220,
  delay = 4,
  color = PESA_COLORS.gold,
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
        background: `linear-gradient(90deg, ${color}, ${PESA_COLORS.cyan})`,
        margin: align === "center" ? "14px auto" : "14px 0",
        opacity: p,
      }}
    />
  );
};

export const ProgressiveSubtitles: React.FC<{
  chunks: SubtitleChunk[];
  topPx?: number;
}> = ({ chunks, topPx = 1385 }) => {
  const frame = useCurrentFrame();

  const activeChunk = chunks.find((c) => frame >= c.startFrame - 2 && frame <= c.endFrame + 10);
  if (!activeChunk) return null;

  const fadeOut = interpolate(
    frame,
    [activeChunk.endFrame, activeChunk.endFrame + 10],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const colorForTag = (tag: SubtitleTag) => {
    if (tag === "gold") return PESA_COLORS.gold;
    if (tag === "cyan") return PESA_COLORS.cyan;
    if (tag === "warm") return PESA_COLORS.warmGold;
    return PESA_COLORS.white;
  };

  return (
    <div
      style={{
        position: "absolute",
        top: topPx,
        left: 96,
        right: 96,
        display: "flex",
        justifyContent: "center",
        zIndex: 90,
        pointerEvents: "none",
        opacity: fadeOut,
      }}
    >
      <div
        style={{
          maxWidth: 860,
          padding: "13px 26px",
          borderRadius: 20,
          backgroundColor: "rgba(10, 12, 16, 0.88)",
          border: "1.5px solid rgba(252, 211, 77, 0.30)",
          boxShadow: "0 14px 36px rgba(0, 0, 0, 0.58)",
          backdropFilter: "blur(8px)",
          textAlign: "center",
          lineHeight: 1.32,
        }}
      >
        {activeChunk.words.map((w, idx) => {
          const isRevealed = frame >= w.startFrame;
          if (!isRevealed) return null;
          const wordAlpha = interpolate(frame, [w.startFrame, w.startFrame + 5], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const wordLift = interpolate(frame, [w.startFrame, w.startFrame + 5], [6, 0], {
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
                marginRight: 8,
                fontFamily: PESA_FONTS.display,
                fontSize: 29,
                fontWeight: isHighlight ? 800 : 650,
                color: col,
                opacity: wordAlpha,
                transform: `translateY(${wordLift}px)`,
                textShadow: isHighlight
                  ? "0 2px 12px rgba(0, 0, 0, 0.85)"
                  : "0 2px 8px rgba(0, 0, 0, 0.7)",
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
}> = ({ bg, children }) => {
  return (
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
};

/**
 * Stylized animated diagram of the 10 Fifth Schedule States under Article 244(1).
 * Highlights the 9 states with PESA Rules notified in Emerald and Odisha (pending) in Coral.
 */
export const FifthScheduleStatesGrid: React.FC<{ delay?: number }> = ({ delay = 8 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const states = [
    { name: "Andhra Pradesh", notified: true, code: "AP" },
    { name: "Chhattisgarh", notified: true, code: "CG" },
    { name: "Gujarat", notified: true, code: "GJ" },
    { name: "Himachal Pradesh", notified: true, code: "HP" },
    { name: "Jharkhand", notified: true, code: "JH" },
    { name: "Madhya Pradesh", notified: true, code: "MP" },
    { name: "Maharashtra", notified: true, code: "MH" },
    { name: "Rajasthan", notified: true, code: "RJ" },
    { name: "Telangana", notified: true, code: "TS" },
    { name: "Odisha", notified: false, code: "OD" },
  ];

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: 14,
        width: "100%",
      }}
    >
      {states.map((st, i) => {
        const p = spring({
          frame: Math.max(0, frame - delay - i * 3),
          fps,
          config: { damping: 16, stiffness: 140 },
        });
        const accent = st.notified ? PESA_COLORS.emerald : PESA_COLORS.crimson;
        return (
          <div
            key={st.code}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "18px 18px",
              borderRadius: 16,
              backgroundColor: st.notified ? "rgba(16, 42, 30, 0.88)" : "rgba(66, 22, 22, 0.92)",
              border: `2px solid ${accent}`,
              opacity: p,
              transform: `translateY(${interpolate(p, [0, 1], [14, 0])}px)`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
              <span
                style={{
                  fontFamily: PESA_FONTS.mono,
                  fontSize: 18,
                  fontWeight: 800,
                  color: accent,
                  backgroundColor: "rgba(0,0,0,0.38)",
                  padding: "4px 8px",
                  borderRadius: 7,
                }}
              >
                {st.code}
              </span>
              <span
                style={{
                  fontFamily: PESA_FONTS.display,
                  fontSize: 22,
                  fontWeight: 800,
                  color: PESA_COLORS.white,
                }}
              >
                {st.name}
              </span>
            </div>
            <span
              style={{
                fontSize: 15,
                fontWeight: 900,
                color: accent,
                letterSpacing: 0.5,
                textTransform: "uppercase",
              }}
            >
              {st.notified ? "NOTIFIED" : "PENDING"}
            </span>
          </div>
        );
      })}
    </div>
  );
};
