import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BrandLogo } from "./BrandLogo";
import { EconomyMeta, QUALIFICATION_TEXT, RECAP_ROWS, SECTION_THEMES, ThemePalette } from "../data/colorEconomiesData";

export const FONT_SANS = "'Segoe UI', 'Inter', 'Roboto', Arial, sans-serif";

export interface WordTiming {
  word: string;
  start: number;
  end: number;
}

export interface AudioSegmentManifest {
  id: string;
  chapter: string;
  label: string;
  accent: string;
  wavFile: string;
  startFrame: number;
  durationFrames: number;
  durationSec: number;
  text: string;
  keywords: string[];
  words: WordTiming[];
}

export const DocumentaryBackdrop: React.FC<{
  imagePaths: string[];
  cameraModes?: Array<"push" | "pull" | "panRight" | "panLeft">;
  theme: ThemePalette;
  durationInFrames: number;
  dimOpacity?: number;
}> = ({ imagePaths, cameraModes = ["push", "panRight", "pull"], theme, durationInFrames, dimOpacity = 0.56 }) => {
  const frame = useCurrentFrame();
  const safePaths = imagePaths.filter(Boolean);
  const count = Math.max(1, safePaths.length);
  const segLen = durationInFrames / count;
  const fadeFrames = Math.min(22, Math.floor(segLen * 0.16));

  return (
    <AbsoluteFill style={{ backgroundColor: theme.bgBase, overflow: "hidden" }}>
      {safePaths.map((p, idx) => {
        const start = idx * segLen;
        const end = (idx + 1) * segLen;
        const localFrame = frame - start;
        if (localFrame < -fadeFrames || localFrame > segLen + fadeFrames) {
          return null;
        }
        const opacity =
          count === 1
            ? 1
            : interpolate(
                frame,
                [start - fadeFrames, start + fadeFrames, end - fadeFrames, end + fadeFrames],
                [idx === 0 ? 1 : 0, 1, 1, idx === count - 1 ? 1 : 0],
                { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
              );
        const progress = interpolate(localFrame, [0, segLen], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const mode = cameraModes[idx % cameraModes.length];
        let scale = 1.06;
        let tx = 0;
        let ty = 0;
        if (mode === "push") {
          scale = interpolate(progress, [0, 1], [1.02, 1.13]);
          ty = interpolate(progress, [0, 1], [0, -10]);
        } else if (mode === "pull") {
          scale = interpolate(progress, [0, 1], [1.14, 1.03]);
          ty = interpolate(progress, [0, 1], [-8, 6]);
        } else if (mode === "panRight") {
          scale = 1.12;
          tx = interpolate(progress, [0, 1], [-28, 28]);
        } else {
          scale = 1.12;
          tx = interpolate(progress, [0, 1], [28, -28]);
        }

        return (
          <AbsoluteFill key={`${p}-${idx}`} style={{ opacity }}>
            <Img
              src={staticFile(p)}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transform: `scale(${scale}) translate3d(${tx}px, ${ty}px, 0)`,
              }}
            />
          </AbsoluteFill>
        );
      })}

      {/* Content-driven color grade & atmospheric vignette */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 78% 20%, ${theme.accent}38 0%, ${theme.bgBase}00 52%), radial-gradient(circle at 12% 88%, ${theme.secondary}26 0%, ${theme.bgBase}00 46%), linear-gradient(180deg, ${theme.bgBase}${Math.round(Math.min(0.95, dimOpacity + 0.20) * 255).toString(16).padStart(2, "0")} 0%, ${theme.bgBase}${Math.round(Math.max(0.18, dimOpacity - 0.16) * 255).toString(16).padStart(2, "0")} 50%, ${theme.bgBase}${Math.round(Math.min(0.96, dimOpacity + 0.28) * 255).toString(16).padStart(2, "0")} 100%)`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `linear-gradient(90deg, ${theme.bgBase}CC 0%, ${theme.bgBase}2E 56%, ${theme.bgBase}78 100%)`,
        }}
      />

      {/* Organic floating ambient light motes for living documentary feel */}
      <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const speed = 0.004 + (i % 4) * 0.0018;
          const x = ((i * 197 + frame * (0.28 + (i % 3) * 0.14)) % 1920);
          const y = 140 + ((i * 131) % 820) + Math.sin(frame * speed * 12 + i * 1.4) * 32;
          const size = 4 + (i % 3) * 4;
          const alpha = 0.12 + 0.10 * Math.sin(frame * 0.04 + i * 1.7);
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
                backgroundColor: i % 2 === 0 ? theme.accent : theme.secondary,
                opacity: alpha,
                boxShadow: `0 0 ${size * 3}px ${theme.accent}`,
                filter: "blur(1px)",
              }}
            />
          );
        })}
      </AbsoluteFill>

      {/* Subtle cinematic film vignette & warm soft edge falloff */}
      <AbsoluteFill
        style={{
          boxShadow: "inset 0 0 180px rgba(0, 0, 0, 0.58)",
          pointerEvents: "none",
        }}
      />
      {/* Gentle breathing fade envelope at scene start/end */}
      <AbsoluteFill
        style={{
          backgroundColor: theme.bgBase,
          opacity: interpolate(
            frame,
            [0, 12, Math.max(13, durationInFrames - 10), durationInFrames],
            [0.85, 0, 0, 0.72],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          ),
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};

export const TopRightBrandBar: React.FC<{
  chapter: string;
  label: string;
  theme: ThemePalette;
  progress: number;
}> = ({ chapter, label, theme, progress }) => {
  return (
    <>
      <div
        style={{
          position: "absolute",
          top: 34,
          left: 56,
          right: 56,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          zIndex: 50,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            backgroundColor: theme.surfaceTint,
            backdropFilter: "blur(10px)",
            border: `1px solid ${theme.accent}99`,
            borderRadius: 999,
            padding: "8px 20px 8px 10px",
          }}
        >
          <span
            style={{
              backgroundColor: theme.accent,
              color: theme.textOnAccent,
              fontFamily: FONT_SANS,
              fontSize: 15,
              fontWeight: 900,
              letterSpacing: 1.2,
              padding: "4px 12px",
              borderRadius: 999,
            }}
          >
            {chapter}
          </span>
          <span
            style={{
              color: "#F8FAFC",
              fontFamily: FONT_SANS,
              fontSize: 18,
              fontWeight: 700,
              letterSpacing: 0.5,
            }}
          >
            {label}
          </span>
        </div>

        <BrandLogo variant="dark" height={54} shadow />
      </div>

      {/* Content-driven top progress bar */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 5,
          backgroundColor: "rgba(255,255,255,0.14)",
          zIndex: 60,
        }}
      >
        <div
          style={{
            width: `${Math.min(100, Math.max(0, progress * 100))}%`,
            height: "100%",
            backgroundColor: theme.accent,
            boxShadow: `0 0 12px ${theme.accent}`,
          }}
        />
      </div>
    </>
  );
};

export const SubtitleSafeZone: React.FC<{
  words: WordTiming[];
  keywords: string[];
  theme: ThemePalette;
  currentSec: number;
}> = ({ words, keywords, theme, currentSec }) => {
  if (!words || words.length === 0) return null;

  const CHUNK_SIZE = 10;
  let activeIdx = words.findIndex((w) => currentSec >= w.start && currentSec <= w.end);
  if (activeIdx === -1) {
    for (let i = words.length - 1; i >= 0; i--) {
      if (currentSec >= words[i].start) {
        activeIdx = i;
        break;
      }
    }
  }
  if (activeIdx === -1) return null;

  const chunkStart = Math.floor(activeIdx / CHUNK_SIZE) * CHUNK_SIZE;
  const visibleWords = words.slice(chunkStart, chunkStart + CHUNK_SIZE);
  const kwLower = keywords.map((k) => k.toLowerCase());

  const getRole = (w: string): "primary" | "secondary" | "normal" => {
    const clean = w.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (!clean || clean.length < 3) return "normal";
    for (let i = 0; i < kwLower.length; i++) {
      if (kwLower[i].includes(clean)) {
        return i < 3 ? "primary" : "secondary";
      }
    }
    return "normal";
  };

  return (
    <div
      style={{
        position: "absolute",
        left: 100,
        right: 100,
        top: "54%",
        transform: "translateY(-50%)",
        display: "flex",
        justifyContent: "center",
        zIndex: 40,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          backgroundColor: theme.surfaceTint,
          backdropFilter: "blur(8px)",
          border: `1px solid ${theme.accent}55`,
          borderRadius: 18,
          padding: "20px 38px",
          maxWidth: 1520,
          textAlign: "center",
          boxShadow: "0 14px 36px rgba(0,0,0,0.48)",
        }}
      >
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 46,
            fontWeight: 800,
            lineHeight: 1.32,
            letterSpacing: 0.2,
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: "8px 14px",
          }}
        >
          {visibleWords.map((item, i) => {
            const absIdx = chunkStart + i;
            const spoken = currentSec >= item.start;
            const active = absIdx === activeIdx;
            const role = getRole(item.word);
            const color = !spoken
              ? "rgba(248,250,252,0.34)"
              : role === "primary"
              ? theme.accent
              : role === "secondary"
              ? theme.secondary
              : "#FFFFFF";
            return (
              <span
                key={`${item.word}-${absIdx}`}
                style={{
                  color,
                  textShadow: active
                    ? `0 0 18px ${role === "primary" ? theme.accent : theme.secondary}AA, 0 2px 8px rgba(0,0,0,0.9)`
                    : "0 2px 8px rgba(0,0,0,0.9)",
                  transform: active ? "scale(1.06)" : "scale(1)",
                  transition: "transform 80ms linear",
                  display: "inline-block",
                }}
              >
                {item.word}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const HOOK_SPECTRUM = [
  { accent: "#F97316", secondary: "#FDBA74", bgBase: "#180C05", surfaceTint: "rgba(32, 16, 6, 0.80)", textOnAccent: "#180C05" },
  { accent: "#22C55E", secondary: "#86EFAC", bgBase: "#06180F", surfaceTint: "rgba(8, 34, 20, 0.80)", textOnAccent: "#052E16" },
  { accent: "#0EA5E9", secondary: "#7DD3FC", bgBase: "#04131E", surfaceTint: "rgba(6, 26, 44, 0.80)", textOnAccent: "#082F49" },
  { accent: "#FACC15", secondary: "#FEF08A", bgBase: "#171104", surfaceTint: "rgba(34, 24, 6, 0.80)", textOnAccent: "#171104" },
  { accent: "#A855F7", secondary: "#E9D5FF", bgBase: "#13081F", surfaceTint: "rgba(28, 12, 46, 0.80)", textOnAccent: "#13081F" },
];

export const OpeningTitleView: React.FC<{
  durationInFrames: number;
  imagePaths: string[];
}> = ({ durationInFrames, imagePaths }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const titleIn = spring({ frame, fps, config: { damping: 16, stiffness: 90 } });
  const qualOpacity = interpolate(
    frame,
    [Math.floor(durationInFrames * 0.55), Math.floor(durationInFrames * 0.65)],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  // Shift the opening theme color across each economic sector shot
  const segIdx = Math.min(
    HOOK_SPECTRUM.length - 1,
    Math.floor((frame / Math.max(1, durationInFrames)) * HOOK_SPECTRUM.length)
  );
  const activeTheme = HOOK_SPECTRUM[segIdx];

  return (
    <AbsoluteFill>
      <DocumentaryBackdrop
        imagePaths={imagePaths}
        theme={activeTheme}
        durationInFrames={durationInFrames}
        dimOpacity={0.58}
      />
      <AbsoluteFill
        style={{
          justifyContent: "flex-start",
          alignItems: "center",
          paddingTop: 155,
          textAlign: "center",
        }}
      >
        <div
          style={{
            opacity: titleIn,
            transform: `translateY(${(1 - titleIn) * 24}px)`,
            fontFamily: FONT_SANS,
            color: activeTheme.accent,
            fontSize: 20,
            fontWeight: 800,
            letterSpacing: 5,
            textTransform: "uppercase",
            marginBottom: 16,
          }}
        >
          AffairsCloud × CareersCloud  •  Static GK Documentary
        </div>
        <div
          style={{
            opacity: titleIn,
            transform: `translateY(${(1 - titleIn) * 28}px)`,
            fontFamily: FONT_SANS,
            color: "#FFFFFF",
            fontSize: 66,
            fontWeight: 900,
            letterSpacing: -0.5,
            lineHeight: 1.08,
            maxWidth: 1480,
            textShadow: "0 10px 34px rgba(0,0,0,0.8)",
          }}
        >
          COLOUR-CODED ECONOMIC FRAMEWORKS
        </div>
        <div
          style={{
            opacity: titleIn,
            fontFamily: FONT_SANS,
            color: activeTheme.secondary,
            fontSize: 30,
            fontWeight: 700,
            marginTop: 14,
            letterSpacing: 0.6,
          }}
        >
          Understanding 12 Different Colour Economies
        </div>
      </AbsoluteFill>

      {/* Qualification strip at bottom safe area */}
      <div
        style={{
          position: "absolute",
          left: 140,
          right: 140,
          bottom: 72,
          opacity: qualOpacity,
          backgroundColor: activeTheme.surfaceTint,
          borderLeft: `6px solid ${activeTheme.accent}`,
          borderRadius: 12,
          padding: "18px 28px",
          fontFamily: FONT_SANS,
          color: "#F8FAFC",
          fontSize: 23,
          fontWeight: 600,
          textAlign: "center",
        }}
      >
        <span style={{ color: activeTheme.accent, fontWeight: 900, marginRight: 10 }}>IMPORTANT NOTE:</span>
        {QUALIFICATION_TEXT}
      </div>
    </AbsoluteFill>
  );
};

export const EconomyChapterView: React.FC<{
  economy: EconomyMeta;
  imagePaths: string[];
  durationInFrames: number;
}> = ({ economy, imagePaths, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 95 } });
  const theme: ThemePalette = {
    bgBase: economy.bgBase,
    surfaceTint: economy.surfaceTint,
    accent: economy.accent,
    secondary: economy.secondary,
    textOnAccent: economy.textOnAccent,
  };

  return (
    <AbsoluteFill>
      <DocumentaryBackdrop
        imagePaths={imagePaths}
        cameraModes={economy.cameraModes}
        theme={theme}
        durationInFrames={durationInFrames}
        dimOpacity={0.56}
      />

      {/* Left-aligned title header (above central subtitle safe zone) */}
      <div
        style={{
          position: "absolute",
          top: 132,
          left: 72,
          right: 180,
          opacity: enter,
          transform: `translateX(${(1 - enter) * -32}px)`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <div
            style={{
              width: 82,
              height: 82,
              borderRadius: 18,
              backgroundColor: theme.accent,
              color: theme.textOnAccent,
              fontFamily: FONT_SANS,
              fontSize: 38,
              fontWeight: 900,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: `0 12px 32px ${theme.accent}66`,
            }}
          >
            {economy.num}
          </div>
          <div>
            <div
              style={{
                fontFamily: FONT_SANS,
                color: theme.secondary,
                fontSize: 18,
                fontWeight: 800,
                letterSpacing: 3,
                textTransform: "uppercase",
              }}
            >
              {economy.alsoKnownAs ? `Also Known As: ${economy.alsoKnownAs}` : "Colour-Coded Economy Framework"}
            </div>
            <div
              style={{
                fontFamily: FONT_SANS,
                color: "#FFFFFF",
                fontSize: 58,
                fontWeight: 900,
                lineHeight: 1.05,
                textShadow: "0 8px 26px rgba(0,0,0,0.8)",
              }}
            >
              {economy.name.toUpperCase()}
            </div>
          </div>
        </div>

        {/* Source definition bar */}
        <div
          style={{
            marginTop: 18,
            maxWidth: 1360,
            borderLeft: `5px solid ${theme.accent}`,
            paddingLeft: 20,
            fontFamily: FONT_SANS,
            color: "#F1F5F9",
            fontSize: 24,
            fontWeight: 600,
            lineHeight: 1.38,
            textShadow: "0 2px 10px rgba(0,0,0,0.85)",
          }}
        >
          {economy.definition}
        </div>
      </div>

      {/* Bottom fact / pillar highlights (clear of central subtitle zone) */}
      <div
        style={{
          position: "absolute",
          left: 72,
          right: 72,
          bottom: 58,
        }}
      >
        {economy.dimensions ? (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 22 }}>
            {economy.dimensions.map((dim, i) => {
              const cardIn = spring({
                frame: Math.max(0, frame - 18 - i * 18),
                fps,
                config: { damping: 16, stiffness: 100 },
              });
              return (
                <div
                  key={dim.num}
                  style={{
                    opacity: cardIn,
                    transform: `translateY(${(1 - cardIn) * 20}px)`,
                    backgroundColor: theme.surfaceTint,
                    backdropFilter: "blur(10px)",
                    border: `1.5px solid ${theme.accent}99`,
                    borderTop: `5px solid ${theme.accent}`,
                    borderRadius: 16,
                    padding: "20px 24px",
                  }}
                >
                  <div
                    style={{
                      fontFamily: FONT_SANS,
                      color: theme.secondary,
                      fontSize: 16,
                      fontWeight: 900,
                      letterSpacing: 1.5,
                      marginBottom: 6,
                    }}
                  >
                    DIMENSION {dim.num}
                  </div>
                  <div
                    style={{
                      fontFamily: FONT_SANS,
                      color: "#FFFFFF",
                      fontSize: 23,
                      fontWeight: 800,
                      lineHeight: 1.25,
                      marginBottom: 6,
                    }}
                  >
                    {dim.title}
                  </div>
                  <div
                    style={{
                      fontFamily: FONT_SANS,
                      color: "#E2E8F0",
                      fontSize: 19,
                      fontWeight: 500,
                      lineHeight: 1.35,
                    }}
                  >
                    {dim.detail}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 14, alignItems: "center" }}>
            {economy.sectors.map((sec, i) => {
              const chipIn = spring({
                frame: Math.max(0, frame - 14 - i * 10),
                fps,
                config: { damping: 16, stiffness: 110 },
              });
              return (
                <div
                  key={sec}
                  style={{
                    opacity: chipIn,
                    transform: `translateY(${(1 - chipIn) * 14}px)`,
                    backgroundColor: theme.surfaceTint,
                    border: `1.5px solid ${theme.accent}BB`,
                    borderRadius: 12,
                    padding: "12px 22px",
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                  }}
                >
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: "50%",
                      backgroundColor: theme.accent,
                    }}
                  />
                  <span
                    style={{
                      fontFamily: FONT_SANS,
                      color: "#F8FAFC",
                      fontSize: 22,
                      fontWeight: 700,
                    }}
                  >
                    {sec}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {economy.note && (
          <div
            style={{
              marginTop: 18,
              backgroundColor: theme.surfaceTint,
              borderLeft: `5px solid ${theme.accent}`,
              borderRadius: 10,
              padding: "12px 20px",
              fontFamily: FONT_SANS,
              color: theme.secondary,
              fontSize: 21,
              fontWeight: 700,
            }}
          >
            EXAM DISTINCTION: {economy.note}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

export const ComparativeRecapView: React.FC<{ durationInFrames: number }> = ({ durationInFrames }) => {
  const frame = useCurrentFrame();
  const secondHalf = frame >= durationInFrames * 0.48;
  const rows = secondHalf ? RECAP_ROWS.slice(6, 12) : RECAP_ROWS.slice(0, 6);

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(135deg, #0A0A0D 0%, #141418 55%, #0A0A0D 100%)",
        padding: "124px 72px 64px",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 24 }}>
        <div>
          <div style={{ fontFamily: FONT_SANS, color: "#CBD5E1", fontSize: 18, fontWeight: 800, letterSpacing: 3 }}>
            COMPARATIVE RECAP  •  {secondHalf ? "7 TO 12 OF 12" : "1 TO 6 OF 12"}
          </div>
          <div style={{ fontFamily: FONT_SANS, color: "#FFFFFF", fontSize: 46, fontWeight: 900 }}>
            All 12 Colour-Coded Economies
          </div>
        </div>
        <div style={{ fontFamily: FONT_SANS, color: "#94A3B8", fontSize: 20, fontWeight: 600 }}>
          Source-Locked Quick Revision Table
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {rows.map((r) => (
          <div
            key={r.name}
            style={{
              display: "grid",
              gridTemplateColumns: "220px 1fr",
              alignItems: "center",
              backgroundColor: "rgba(22, 22, 28, 0.88)",
              border: `1px solid ${r.color}66`,
              borderLeft: `8px solid ${r.color}`,
              borderRadius: 12,
              padding: "18px 26px",
              gap: 24,
            }}
          >
            <div style={{ fontFamily: FONT_SANS, color: r.color, fontSize: 26, fontWeight: 900 }}>
              {r.name.toUpperCase()}
            </div>
            <div style={{ fontFamily: FONT_SANS, color: "#F4F4F5", fontSize: 23, fontWeight: 600, lineHeight: 1.32 }}>
              {r.focus}
            </div>
          </div>
        ))}
      </div>

      <div
        style={{
          marginTop: 22,
          textAlign: "center",
          fontFamily: FONT_SANS,
          color: "#E2E8F0",
          fontSize: 20,
          fontWeight: 700,
        }}
      >
        Note: {QUALIFICATION_TEXT}
      </div>
    </AbsoluteFill>
  );
};

export const PromoOrIntroView: React.FC<{
  mode: "intro" | "promo";
  imagePaths: string[];
  durationInFrames: number;
}> = ({ mode, imagePaths, durationInFrames }) => {
  const isPromo = mode === "promo";
  const theme = isPromo ? SECTION_THEMES.promo : SECTION_THEMES.channel_intro;

  return (
    <AbsoluteFill>
      <DocumentaryBackdrop
        imagePaths={imagePaths}
        theme={theme}
        durationInFrames={durationInFrames}
        dimOpacity={0.60}
      />
      <div
        style={{
          position: "absolute",
          top: 148,
          left: 80,
          right: 80,
          textAlign: "center",
        }}
      >
        <div style={{ fontFamily: FONT_SANS, color: theme.accent, fontSize: 22, fontWeight: 900, letterSpacing: 4 }}>
          {isPromo ? "DEDICATED STATIC GK COURSE" : "AFFAIRSCLOUD YOUTUBE CHANNEL  •  SINCE 2014"}
        </div>
        <div
          style={{
            fontFamily: FONT_SANS,
            color: "#FFFFFF",
            fontSize: 56,
            fontWeight: 900,
            marginTop: 10,
            textShadow: "0 8px 28px rgba(0,0,0,0.8)",
          }}
        >
          {isPromo ? "Strengthen Your Static GK Preparation" : "Current Affairs & Exam Preparation"}
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: 110,
          right: 110,
          bottom: 72,
          display: "flex",
          justifyContent: "center",
          gap: 16,
          flexWrap: "wrap",
        }}
      >
        {(isPromo
          ? [
              "National Parks",
              "Tiger Reserves",
              "Wildlife Sanctuaries",
              "Dams & Rivers",
              "International Organisations",
              "Countries & Capitals",
              "careerscloud.in",
            ]
          : ["Current Affairs", "Banking Awareness", "Detailed PDFs", "Handwritten Notes", "Practice Quizzes", "careerscloud.in"]
        ).map((tag) => (
          <div
            key={tag}
            style={{
              backgroundColor: tag === "careerscloud.in" ? theme.accent : theme.surfaceTint,
              color: tag === "careerscloud.in" ? theme.textOnAccent : "#F8FAFC",
              border: `1.5px solid ${theme.accent}`,
              borderRadius: 999,
              padding: "12px 26px",
              fontFamily: FONT_SANS,
              fontSize: 22,
              fontWeight: 800,
            }}
          >
            {tag}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

export const BrandedClosingView: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 80 } });

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(circle at 50% 42%, #1C1C22 0%, #0A0A0D 66%, #050507 100%)",
        justifyContent: "center",
        alignItems: "center",
        textAlign: "center",
      }}
    >
      <div style={{ opacity: enter, transform: `scale(${0.92 + enter * 0.08})` }}>
        <BrandLogo variant="dark" height={120} shadow />
        {/* Subtle 12-color spectrum bar representing all 12 frameworks */}
        <div
          style={{
            margin: "28px auto 0",
            width: 520,
            height: 5,
            borderRadius: 999,
            display: "flex",
            overflow: "hidden",
          }}
        >
          {RECAP_ROWS.map((r) => (
            <div key={r.name} style={{ flex: 1, backgroundColor: r.color }} />
          ))}
        </div>
        <div
          style={{
            marginTop: 28,
            fontFamily: FONT_SANS,
            color: "#F4F4F5",
            fontSize: 32,
            fontWeight: 900,
            letterSpacing: 5,
          }}
        >
          AFFAIRSCLOUD  |  CAREERSCLOUD
        </div>
        <div
          style={{
            marginTop: 18,
            fontFamily: FONT_SANS,
            color: "#E4E4E7",
            fontSize: 36,
            fontWeight: 800,
          }}
        >
          Stay updated. Stay prepared. Learn with CareersCloud!
        </div>
        <div
          style={{
            marginTop: 16,
            fontFamily: FONT_SANS,
            color: "#A1A1AA",
            fontSize: 24,
            fontWeight: 600,
          }}
        >
          careerscloud.in  •  CareersCloud Android App
        </div>
      </div>
    </AbsoluteFill>
  );
};
