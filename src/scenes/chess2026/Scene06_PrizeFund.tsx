import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CHESS_COLORS, CHESS_FONTS, CHESS_SAFE } from "../../theme/chessPalette";
import {
  ChessAmbientParticles,
  ChessCinematicBackdrop,
  ChessGoldTrophy,
  ChessSectionBadge,
  GoldRule,
  MetallicSweep,
} from "../../components/ChessComponents";

export const Scene06_PrizeFund: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const exitFade = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const totalProg = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 16, stiffness: 105 } });
  const totalCount = interpolate(frame, [10, 48], [0, 2.5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const sinProg = spring({ frame: Math.max(0, frame - 32), fps, config: { damping: 16, stiffness: 110 } });
  const gukProg = spring({ frame: Math.max(0, frame - 46), fps, config: { damping: 16, stiffness: 110 } });
  const perWinProg = spring({ frame: Math.max(0, frame - 64), fps, config: { damping: 16, stiffness: 110 } });

  return (
    <AbsoluteFill style={{ opacity: exitFade }}>
      <ChessCinematicBackdrop
        src="assets/images/chess2026/scenes/geneva_switzerland.jpg"
        overlayOpacity={0.76}
      />
      <ChessAmbientParticles count={30} />

      <div
        style={{
          position: "absolute",
          top: 148,
          left: CHESS_SAFE.left,
          right: CHESS_SAFE.left,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
        }}
      >
        <ChessSectionBadge label="CHAMPIONSHIP PURSE" />

        <div style={{ marginTop: 12 }}>
          <ChessGoldTrophy size={156} />
        </div>

        {/* Hero Total Prize */}
        <div
          style={{
            opacity: totalProg,
            transform: `scale(${0.86 + 0.14 * totalProg})`,
            padding: "20px 54px",
            borderRadius: 24,
            background: "linear-gradient(135deg, rgba(46,34,24,0.92), rgba(18,14,11,0.96))",
            border: `2.5px solid ${CHESS_COLORS.goldBright}`,
            boxShadow: "0 20px 54px rgba(0,0,0,0.72), 0 0 38px rgba(245,197,66,0.28)",
          }}
        >
          <div
            style={{
              fontFamily: CHESS_FONTS.heading,
              fontSize: 20,
              fontWeight: 800,
              letterSpacing: 3.5,
              color: CHESS_COLORS.goldLight,
            }}
          >
            TOTAL PRIZE FUND
          </div>
          <div
            style={{
              marginTop: 4,
              fontFamily: CHESS_FONTS.heading,
              fontSize: 66,
              fontWeight: 900,
              color: CHESS_COLORS.goldBright,
              letterSpacing: 1.5,
              textShadow: "0 6px 26px rgba(245,197,66,0.5)",
            }}
          >
            USD {totalCount.toFixed(1)} MILLION
          </div>
        </div>

        <GoldRule width={720} delay={24} style={{ marginTop: 28, marginBottom: 28 }} />

        {/* Side-by-side player prize comparison */}
        <div style={{ width: "100%", display: "flex", gap: 22 }}>
          {/* Javokhir Sindarov */}
          <div
            style={{
              flex: 1,
              opacity: sinProg,
              transform: `translateY(${(1 - sinProg) * 32}px)`,
              padding: "24px 20px",
              borderRadius: 20,
              background: "rgba(18, 14, 11, 0.90)",
              border: `2px solid ${CHESS_COLORS.goldBright}`,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <div
              style={{
                width: 82,
                height: 82,
                borderRadius: "50%",
                overflow: "hidden",
                border: `2.5px solid ${CHESS_COLORS.goldBright}`,
                marginBottom: 12,
              }}
            >
              <Img
                src={staticFile("assets/images/chess2026/players/javokhir_sindarov.jpg")}
                style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 18%" }}
              />
            </div>
            <div style={{ fontFamily: CHESS_FONTS.heading, fontSize: 22, fontWeight: 800, color: CHESS_COLORS.white }}>
              JAVOKHIR SINDAROV
            </div>
            <div
              style={{
                marginTop: 8,
                fontFamily: CHESS_FONTS.heading,
                fontSize: 38,
                fontWeight: 900,
                color: CHESS_COLORS.goldBright,
              }}
            >
              USD 1.45M
            </div>
            <div style={{ fontFamily: CHESS_FONTS.body, fontSize: 17, fontWeight: 700, color: CHESS_COLORS.goldLight }}>
              USD 1.45 MILLION
            </div>
            {/* Visual share bar (58%) */}
            <div style={{ width: "100%", height: 10, borderRadius: 5, background: "rgba(255,255,255,0.12)", marginTop: 14, overflow: "hidden" }}>
              <div
                style={{
                  width: `${58 * sinProg}%`,
                  height: "100%",
                  background: `linear-gradient(90deg, ${CHESS_COLORS.gold}, ${CHESS_COLORS.goldBright})`,
                }}
              />
            </div>
          </div>

          {/* D Gukesh */}
          <div
            style={{
              flex: 1,
              opacity: gukProg,
              transform: `translateY(${(1 - gukProg) * 32}px)`,
              padding: "24px 20px",
              borderRadius: 20,
              background: "rgba(18, 14, 11, 0.90)",
              border: `2px solid ${CHESS_COLORS.gold}AA`,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <div
              style={{
                width: 82,
                height: 82,
                borderRadius: "50%",
                overflow: "hidden",
                border: `2.5px solid ${CHESS_COLORS.cyanBright}`,
                marginBottom: 12,
              }}
            >
              <Img
                src={staticFile("assets/images/chess2026/players/d_gukesh.jpg")}
                style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 20%" }}
              />
            </div>
            <div style={{ fontFamily: CHESS_FONTS.heading, fontSize: 22, fontWeight: 800, color: CHESS_COLORS.white }}>
              D GUKESH
            </div>
            <div
              style={{
                marginTop: 8,
                fontFamily: CHESS_FONTS.heading,
                fontSize: 38,
                fontWeight: 900,
                color: CHESS_COLORS.goldBright,
              }}
            >
              USD 1.05M
            </div>
            <div style={{ fontFamily: CHESS_FONTS.body, fontSize: 17, fontWeight: 700, color: CHESS_COLORS.goldLight }}>
              USD 1.05 MILLION
            </div>
            {/* Visual share bar (42%) */}
            <div style={{ width: "100%", height: 10, borderRadius: 5, background: "rgba(255,255,255,0.12)", marginTop: 14, overflow: "hidden" }}>
              <div
                style={{
                  width: `${42 * gukProg}%`,
                  height: "100%",
                  background: `linear-gradient(90deg, ${CHESS_COLORS.cyan}, ${CHESS_COLORS.goldBright})`,
                }}
              />
            </div>
          </div>
        </div>

        {/* Prize Per Game Won */}
        <div
          style={{
            marginTop: 26,
            opacity: perWinProg,
            transform: `scale(${0.9 + 0.1 * perWinProg})`,
            width: "100%",
            padding: "18px 28px",
            borderRadius: 18,
            background: "rgba(18, 14, 11, 0.88)",
            border: `1.5px solid ${CHESS_COLORS.goldBright}AA`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span
            style={{
              fontFamily: CHESS_FONTS.heading,
              fontSize: 22,
              fontWeight: 800,
              letterSpacing: 2,
              color: CHESS_COLORS.white,
            }}
          >
            PRIZE PER GAME WON
          </span>
          <span
            style={{
              fontFamily: CHESS_FONTS.heading,
              fontSize: 38,
              fontWeight: 900,
              color: CHESS_COLORS.goldBright,
            }}
          >
            USD 200,000
          </span>
        </div>
      </div>

      <MetallicSweep delay={18} duration={40} repeatEvery={160} />
    </AbsoluteFill>
  );
};
