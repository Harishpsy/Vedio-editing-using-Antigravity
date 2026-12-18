import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CHESS_COLORS, CHESS_FONTS, CHESS_SAFE } from "../../theme/chessPalette";
import {
  ChessAmbientParticles,
  ChessCinematicBackdrop,
  ChessSectionBadge,
  GoldRule,
} from "../../components/ChessComponents";

const HIGHLIGHT_ITEMS = [
  { label: "EVENT", value: "Salesforce FIDE World Championship Match 2026", accent: CHESS_COLORS.goldBright },
  { label: "DURATION", value: "22 November – 12 December 2026", accent: CHESS_COLORS.cyanBright },
  { label: "VENUE", value: "Fondation Martin Bodmer, Geneva, Switzerland", accent: CHESS_COLORS.white },
  { label: "WINNER", value: "Javokhir Sindarov (Uzbekistan) – 19th World Champion", accent: CHESS_COLORS.goldBright },
  { label: "RUNNER-UP", value: "D Gukesh (India) – 18th World Champion (2025)", accent: CHESS_COLORS.cyanBright },
  { label: "FINAL SCORE", value: "7.5 – 5.5  |  FORMAT: 14 Games (7.5 Points to Win)", accent: CHESS_COLORS.goldBright },
  { label: "DECISIVE GAME", value: "Game 13 (Draw after 69 Moves)", accent: CHESS_COLORS.goldLight },
] as const;

export const Scene03_KeyHighlights: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const exitFade = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Animated game progress bar (13 of 14 games played)
  const gameBarProg = interpolate(frame, [45, 130], [0, 13 / 14], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ opacity: exitFade }}>
      <ChessCinematicBackdrop
        src="assets/images/chess2026/scenes/chess_pieces_closeup.jpg"
        overlayOpacity={0.76}
        blurPx={2}
      />
      <ChessAmbientParticles count={20} opacityScale={0.75} />

      <div
        style={{
          position: "absolute",
          top: 148,
          left: CHESS_SAFE.left,
          right: CHESS_SAFE.left,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <ChessSectionBadge label="KEY HIGHLIGHTS • MATCH FACTS" />

        <div
          style={{
            marginTop: 14,
            fontFamily: CHESS_FONTS.heading,
            fontSize: 44,
            fontWeight: 900,
            color: CHESS_COLORS.white,
            letterSpacing: 1.5,
            textShadow: "0 6px 22px rgba(0,0,0,0.75)",
          }}
        >
          CHAMPIONSHIP TIMELINE
        </div>

        <GoldRule width={660} delay={8} style={{ marginTop: 14, marginBottom: 22 }} />

        {/* Vertical Timeline Stack */}
        <div
          style={{
            width: "100%",
            position: "relative",
            paddingLeft: 32,
            display: "flex",
            flexDirection: "column",
            gap: 13,
          }}
        >
          {/* Glowing vertical line */}
          <div
            style={{
              position: "absolute",
              left: 10,
              top: 16,
              bottom: 16,
              width: 3,
              background: `linear-gradient(180deg, ${CHESS_COLORS.goldBright}, ${CHESS_COLORS.cyan}, ${CHESS_COLORS.gold})`,
              opacity: 0.7,
              borderRadius: 2,
            }}
          />

          {HIGHLIGHT_ITEMS.map((item, idx) => {
            const delay = 10 + idx * 11;
            const prog = spring({
              frame: Math.max(0, frame - delay),
              fps,
              config: { damping: 18, stiffness: 120 },
            });

            return (
              <div
                key={item.label}
                style={{
                  position: "relative",
                  display: "flex",
                  flexDirection: "column",
                  padding: "12px 22px",
                  borderRadius: 14,
                  background: "rgba(18, 14, 11, 0.84)",
                  border: `1px solid ${CHESS_COLORS.gold}44`,
                  boxShadow: "0 10px 26px rgba(0,0,0,0.48)",
                  opacity: prog,
                  transform: `translateX(${(1 - prog) * 28}px)`,
                }}
              >
                {/* Marker Dot */}
                <div
                  style={{
                    position: "absolute",
                    left: -29,
                    top: "50%",
                    transform: "translateY(-50%)",
                    width: 14,
                    height: 14,
                    borderRadius: "50%",
                    backgroundColor: item.accent,
                    border: `2.5px solid ${CHESS_COLORS.navyDeep}`,
                    boxShadow: `0 0 12px ${item.accent}`,
                  }}
                />
                <span
                  style={{
                    fontFamily: CHESS_FONTS.heading,
                    fontSize: 14,
                    fontWeight: 800,
                    letterSpacing: 2.0,
                    color: CHESS_COLORS.textMuted,
                  }}
                >
                  {item.label}
                </span>
                <span
                  style={{
                    marginTop: 2,
                    fontFamily: CHESS_FONTS.heading,
                    fontSize: 23,
                    fontWeight: 800,
                    color: item.accent,
                    lineHeight: 1.22,
                  }}
                >
                  {item.value}
                </span>
              </div>
            );
          })}
        </div>

        {/* 14-Game Match Progression Strip */}
        <div
          style={{
            width: "100%",
            marginTop: 22,
            padding: "14px 20px",
            borderRadius: 14,
            background: "rgba(18, 14, 11, 0.86)",
            border: `1px solid ${CHESS_COLORS.cyan}55`,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontFamily: CHESS_FONTS.heading,
              fontSize: 15,
              fontWeight: 800,
              color: CHESS_COLORS.goldLight,
              marginBottom: 8,
            }}
          >
            <span>GAME PROGRESSION (14-GAME CLASSICAL)</span>
            <span style={{ color: CHESS_COLORS.cyanBright }}>DECIDED AT GAME 13</span>
          </div>
          <div style={{ width: "100%", height: 12, borderRadius: 6, background: "rgba(255,255,255,0.12)", overflow: "hidden" }}>
            <div
              style={{
                width: `${gameBarProg * 100}%`,
                height: "100%",
                background: `linear-gradient(90deg, ${CHESS_COLORS.cyan}, ${CHESS_COLORS.gold}, ${CHESS_COLORS.goldBright})`,
                borderRadius: 6,
                boxShadow: `0 0 14px ${CHESS_COLORS.goldBright}88`,
              }}
            />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
