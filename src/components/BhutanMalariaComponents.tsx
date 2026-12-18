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
import { DIPLO_COLORS, DIPLO_FONTS, DIPLO_SAFE } from "../theme/diplomacyPalette";
import { BHUTAN_MALARIA_TIMELINE } from "../data/bhutanMalariaTimeline";
import { BrandLogo } from "./BrandLogo";

export const BHUTAN_SCENE_THEMES = {
  scene1: {
    base: "#051923",
    tint: "rgba(6, 36, 50, 0.78)",
    accent: "#2DD4BF",
    cardBg: "rgba(5, 25, 35, 0.88)",
  },
  scene2: {
    base: "#041E15",
    tint: "rgba(5, 44, 30, 0.76)",
    accent: "#34D399",
    cardBg: "rgba(4, 30, 21, 0.88)",
  },
  scene3: {
    base: "#061838",
    tint: "rgba(9, 34, 82, 0.78)",
    accent: "#38BDF8",
    cardBg: "rgba(6, 24, 56, 0.88)",
  },
  scene4: {
    base: "#041D22",
    tint: "rgba(8, 48, 56, 0.78)",
    accent: "#22D3EE",
    cardBg: "rgba(4, 29, 34, 0.88)",
  },
  scene5: {
    base: "#24080E",
    tint: "rgba(58, 12, 22, 0.80)",
    accent: "#FB923C",
    cardBg: "rgba(36, 8, 14, 0.88)",
  },
  scene6: {
    base: "#0C1033",
    tint: "rgba(18, 24, 78, 0.80)",
    accent: "#818CF8",
    cardBg: "rgba(12, 16, 51, 0.88)",
  },
  scene7: {
    base: "#1F071D",
    tint: "rgba(50, 10, 46, 0.80)",
    accent: "#F472B6",
    cardBg: "rgba(31, 7, 29, 0.88)",
  },
  scene8: {
    base: "#071A2F",
    tint: "rgba(12, 42, 76, 0.78)",
    accent: "#60A5FA",
    cardBg: "rgba(7, 26, 47, 0.88)",
  },
  scene9: {
    base: "#081E17",
    tint: "rgba(12, 42, 30, 0.76)",
    accent: "#F5C542",
    cardBg: "rgba(8, 30, 23, 0.88)",
  },
} as const;

export type BhutanSceneKey = keyof typeof BHUTAN_SCENE_THEMES;

/**
 * Photo backdrop with title-matched colour-tone grading (no repeated navy).
 */
export const BhutanTintedBackdrop: React.FC<{
  src: string;
  themeKey: BhutanSceneKey;
  startScale?: number;
  endScale?: number;
}> = ({ src, themeKey, startScale = 1.02, endScale = 1.13 }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const scale = interpolate(frame, [0, Math.max(1, durationInFrames)], [startScale, endScale], {
    extrapolateRight: "clamp",
  });
  const theme = BHUTAN_SCENE_THEMES[themeKey];

  return (
    <AbsoluteFill style={{ backgroundColor: theme.base, overflow: "hidden" }}>
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${scale})`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, ${theme.tint} 0%, ${theme.base}CC 52%, ${theme.base}EE 100%)`,
        }}
      />
    </AbsoluteFill>
  );
};

/**
 * Top-Right BIG CareersCloud Official Logo + Left Briefing Pill.
 */
export const BhutanBroadcastHeader: React.FC = () => {
  const frame = useCurrentFrame();
  const pulse = 0.55 + 0.45 * Math.sin(frame * 0.12);

  return (
    <div
      style={{
        position: "absolute",
        top: 42,
        left: 48,
        right: 44,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        zIndex: 80,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "10px 20px",
          borderRadius: 999,
          background: "rgba(4, 14, 20, 0.78)",
          border: `1.5px solid ${DIPLO_COLORS.gold}66`,
          backdropFilter: "blur(8px)",
        }}
      >
        <div
          style={{
            width: 10,
            height: 10,
            borderRadius: "50%",
            backgroundColor: "#34D399",
            opacity: pulse,
            boxShadow: "0 0 10px #34D399",
          }}
        />
        <span
          style={{
            fontFamily: DIPLO_FONTS.heading,
            fontSize: 17,
            fontWeight: 800,
            letterSpacing: 1.4,
            color: DIPLO_COLORS.goldLight,
          }}
        >
          BHUTAN • MALARIA-FREE
        </span>
      </div>

      {/* BIG Official CareersCloud Logo in TOP-RIGHT CORNER */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          padding: "12px 20px",
          borderRadius: 18,
          background: "rgba(4, 12, 22, 0.80)",
          border: `2px solid ${DIPLO_COLORS.gold}77`,
          backdropFilter: "blur(8px)",
          boxShadow: "0 10px 28px rgba(0,0,0,0.5)",
        }}
      >
        <BrandLogo variant="dark" height={68} shadow={false} />
      </div>
    </div>
  );
};

/**
 * Progressive word-by-word subtitles in Instagram-safe central area.
 */
export const BhutanSubtitleLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const active = BHUTAN_MALARIA_TIMELINE.subtitles.find(
    (s) => frame >= s.startFrame && frame <= s.endFrame
  );
  if (!active) return null;

  const localF = frame - active.startFrame;
  const containerOpacity = interpolate(localF, [0, 4], [0, 1], { extrapolateRight: "clamp" });

  const isHighlighted = (word: string, list: readonly string[]): boolean => {
    const clean = word.replace(/[^a-zA-Z0-9-]/g, "").toLowerCase();
    if (!clean) return false;
    return list.some((phrase) =>
      phrase
        .toLowerCase()
        .split(/\s+/)
        .some((pw) => pw.replace(/[^a-zA-Z0-9-]/g, "") === clean)
    );
  };

  return (
    <div
      style={{
        position: "absolute",
        bottom: 510,
        left: 52,
        right: 112,
        display: "flex",
        justifyContent: "center",
        zIndex: 75,
        opacity: containerOpacity,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          padding: "14px 24px",
          borderRadius: 16,
          background: "rgba(4, 10, 22, 0.90)",
          border: `1.5px solid ${DIPLO_COLORS.gold}77`,
          boxShadow: "0 14px 36px rgba(0,0,0,0.7)",
          textAlign: "center",
          maxWidth: 910,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "6px 9px",
        }}
      >
        {active.words.map((w, idx) => {
          if (frame < w.startFrame) return null;
          const wf = frame - w.startFrame;
          const wOpacity = interpolate(wf, [0, 4], [0.15, 1], { extrapolateRight: "clamp" });
          const wY = interpolate(wf, [0, 4], [6, 0], { extrapolateRight: "clamp" });
          const isGold = isHighlighted(w.word, active.goldHighlights);
          const isCyan = !isGold && isHighlighted(w.word, active.cyanHighlights);

          return (
            <span
              key={idx}
              style={{
                fontFamily: DIPLO_FONTS.body,
                fontSize: 30,
                fontWeight: isGold || isCyan ? 900 : 700,
                lineHeight: 1.3,
                color: isGold ? DIPLO_COLORS.goldBright : isCyan ? "#38BDF8" : DIPLO_COLORS.white,
                opacity: wOpacity,
                transform: `translateY(${wY}px)`,
                display: "inline-block",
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

/**
 * Realistic NASA Blue Marble Satellite Map for Bhutan & WHO SEAR.
 */
export const BhutanSatelliteMap: React.FC<{
  mode: "sear" | "bhutan";
  width?: number;
  height?: number;
  delay?: number;
}> = ({ mode, width = 940, height = 380, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const reveal = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 18, stiffness: 95 } });
  const pulse = 0.6 + 0.4 * Math.sin(frame * 0.14);

  const bounds =
    mode === "sear"
      ? { lonMin: 65, lonMax: 112, latMin: -8, latMax: 35 }
      : { lonMin: 84, lonMax: 96, latMin: 24, latMax: 31 };

  const project = (lon: number, lat: number): [number, number] => [
    ((lon - bounds.lonMin) / (bounds.lonMax - bounds.lonMin)) * width,
    ((bounds.latMax - lat) / (bounds.latMax - bounds.latMin)) * height,
  ];

  // Thimphu, Bhutan (89.64°E, 27.47°N)
  const thimphu = project(89.64, 27.47);
  const newDelhi = project(77.21, 28.61);

  return (
    <div
      style={{
        width,
        height,
        borderRadius: 22,
        overflow: "hidden",
        position: "relative",
        border: `2px solid ${DIPLO_COLORS.gold}77`,
        boxShadow: "0 20px 50px rgba(0,0,0,0.65)",
        transform: `scale(${0.95 + 0.05 * reveal})`,
        opacity: reveal,
      }}
    >
      <Img
        src={staticFile(
          mode === "sear"
            ? "assets/images/bhutan_malaria/map_sear_bhutan.jpg"
            : "assets/images/bhutan_malaria/map_bhutan.jpg"
        )}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "fill",
          filter: "brightness(0.88) contrast(1.12)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(circle at 50% 50%, rgba(0,0,0,0.05) 45%, rgba(4,12,24,0.55) 100%)",
        }}
      />
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: "relative", zIndex: 2 }}>
        {mode === "sear" && (
          <g transform={`translate(${newDelhi[0]}, ${newDelhi[1]})`}>
            <circle r={5.5} fill="#38BDF8" stroke="#FFF" strokeWidth={1.5} />
            <text x={-10} y={-10} textAnchor="end" fill="#E2E8F0" fontSize={14} fontWeight={800} fontFamily={DIPLO_FONTS.heading}>
              WHO SEAR
            </text>
          </g>
        )}

        <g transform={`translate(${thimphu[0]}, ${thimphu[1]})`}>
          <circle r={24 * pulse} fill="#34D399" opacity={0.35} />
          <circle r={9} fill="#10B981" stroke="#FFFFFF" strokeWidth={2.5} />
          <rect
            x={14}
            y={-16}
            width={mode === "sear" ? 195 : 225}
            height={30}
            rx={8}
            fill="rgba(4, 24, 18, 0.88)"
            stroke="#34D399"
            strokeWidth={1.5}
          />
          <text x={24} y={5} fill="#FFFFFF" fontSize={18} fontWeight={900} fontFamily={DIPLO_FONTS.heading}>
            {mode === "sear" ? "BHUTAN (4TH SEAR)" : "BHUTAN • THIMPHU"}
          </text>
        </g>
      </svg>
    </div>
  );
};
