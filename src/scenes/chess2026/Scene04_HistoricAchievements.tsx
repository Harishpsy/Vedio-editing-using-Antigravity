import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CHESS_COLORS, CHESS_FONTS, CHESS_SAFE } from "../../theme/chessPalette";
import {
  ChessAmbientParticles,
  ChessCinematicBackdrop,
  ChessSectionBadge,
  GoldRule,
} from "../../components/ChessComponents";

// PANEL 02 – HISTORIC ACHIEVEMENTS (NOT the excluded Panel 04!)
const ACHIEVEMENTS = [
  {
    icon: "🇺🇿",
    flag: "assets/images/chess2026/flags/uzbekistan.png",
    title: "FIRST UZBEKISTANI CHAMPION",
    detail: "Through Match-Play Format",
    accent: CHESS_COLORS.goldBright,
  },
  {
    icon: "♔",
    flag: null,
    title: "SECOND-YOUNGEST UNDISPUTED CHAMPION",
    detail: "Sindarov (18), after Magnus Carlsen (18)",
    accent: CHESS_COLORS.cyanBright,
  },
  {
    icon: "♟",
    flag: null,
    title: "YOUNGEST CHAMPIONSHIP MATCH",
    detail: "Both players aged 20 at the start",
    accent: CHESS_COLORS.goldBright,
  },
  {
    icon: "🇨🇭",
    flag: "assets/images/chess2026/flags/switzerland.png",
    title: "SWITZERLAND HOSTED",
    detail: "The first time since 2004 (Biel/Bienne)",
    accent: CHESS_COLORS.cyanBright,
  },
] as const;

export const Scene04_HistoricAchievements: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const exitFade = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ opacity: exitFade }}>
      <ChessCinematicBackdrop
        src="assets/images/chess2026/scenes/uzbekistan_tashkent.jpg"
        overlayOpacity={0.72}
      />
      <ChessAmbientParticles count={24} opacityScale={0.85} />

      <div
        style={{
          position: "absolute",
          top: 152,
          left: CHESS_SAFE.left,
          right: CHESS_SAFE.left,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <ChessSectionBadge label="HISTORIC MILESTONES" />

        <div
          style={{
            marginTop: 18,
            fontFamily: CHESS_FONTS.heading,
            fontSize: 46,
            fontWeight: 900,
            color: CHESS_COLORS.white,
            letterSpacing: 1.5,
            textAlign: "center",
            textShadow: "0 6px 22px rgba(0,0,0,0.8)",
          }}
        >
          HISTORIC ACHIEVEMENTS
        </div>

        <GoldRule width={680} delay={8} style={{ marginTop: 16, marginBottom: 34 }} />

        {/* 4 Monumental Achievement Rows */}
        <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 22 }}>
          {ACHIEVEMENTS.map((item, idx) => {
            const delay = 14 + idx * 18;
            const prog = spring({
              frame: Math.max(0, frame - delay),
              fps,
              config: { damping: 16, stiffness: 110 },
            });

            return (
              <div
                key={item.title}
                style={{
                  opacity: prog,
                  transform: `translateY(${(1 - prog) * 32}px) scale(${0.94 + 0.06 * prog})`,
                  display: "flex",
                  alignItems: "center",
                  gap: 24,
                  padding: "24px 28px",
                  borderRadius: 20,
                  background: "linear-gradient(135deg, rgba(34,25,18,0.90), rgba(14,11,9,0.92))",
                  border: `1.8px solid ${item.accent}88`,
                  boxShadow: "0 16px 38px rgba(0,0,0,0.62)",
                }}
              >
                {/* Flag or Icon badge */}
                <div
                  style={{
                    width: 88,
                    height: 68,
                    borderRadius: 14,
                    background: "rgba(14,11,9,0.88)",
                    border: `1.5px solid ${item.accent}66`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    overflow: "hidden",
                  }}
                >
                  {item.flag ? (
                    <Img
                      src={staticFile(item.flag)}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  ) : (
                    <span style={{ fontSize: 42, color: item.accent }}>{item.icon}</span>
                  )}
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <div
                    style={{
                      fontFamily: CHESS_FONTS.heading,
                      fontSize: 27,
                      fontWeight: 900,
                      color: item.accent,
                      letterSpacing: 0.6,
                      lineHeight: 1.15,
                    }}
                  >
                    {item.title}
                  </div>
                  <div
                    style={{
                      fontFamily: CHESS_FONTS.body,
                      fontSize: 24,
                      fontWeight: 600,
                      color: CHESS_COLORS.white,
                      lineHeight: 1.25,
                    }}
                  >
                    {item.detail}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
