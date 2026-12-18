import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CHESS_COLORS, CHESS_FONTS } from "../../theme/chessPalette";
import {
  AnimatedChessboard3D,
  ChessAmbientParticles,
  GoldRule,
  MetallicSweep,
} from "../../components/ChessComponents";
import { BrandLogo } from "../../components/BrandLogo";

export const Scene08_Ending: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoProg = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 16, stiffness: 105 } });
  const textProg = spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 16, stiffness: 110 } });
  const pulse = 1 + 0.045 * Math.sin(frame * 0.12);
  const fadeIn = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 34%, ${CHESS_COLORS.navyMid} 0%, ${CHESS_COLORS.navyDeep} 62%, ${CHESS_COLORS.navyVoid} 100%)`,
        opacity: fadeIn,
      }}
    >
      <ChessAmbientParticles count={32} />

      <div
        style={{
          position: "absolute",
          top: 290,
          left: 60,
          right: 60,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          zIndex: 10,
        }}
      >
        {/* Official CareersCloud Logo */}
        <div
          style={{
            opacity: logoProg,
            transform: `scale(${0.86 + 0.14 * logoProg})`,
            padding: "26px 46px",
            borderRadius: 24,
            background: "rgba(14, 11, 9, 0.80)",
            border: `2px solid ${CHESS_COLORS.goldBright}`,
            boxShadow: "0 20px 60px rgba(0,0,0,0.75), 0 0 42px rgba(245,197,66,0.22)",
            marginBottom: 42,
          }}
        >
          <BrandLogo variant="dark" height={116} shadow={false} />
        </div>

        <GoldRule width={560} delay={12} style={{ marginBottom: 34 }} />

        {/* EXACT REQUIRED MESSAGE */}
        <div
          style={{
            opacity: textProg,
            transform: `translateY(${(1 - textProg) * 24}px) scale(${pulse})`,
          }}
        >
          <div
            style={{
              fontFamily: CHESS_FONTS.heading,
              fontSize: 48,
              fontWeight: 900,
              letterSpacing: 3,
              color: CHESS_COLORS.goldBright,
              textShadow: "0 6px 26px rgba(245,197,66,0.48)",
            }}
          >
            FOLLOW CAREERSCLOUD
          </div>
          <div
            style={{
              marginTop: 14,
              fontFamily: CHESS_FONTS.heading,
              fontSize: 32,
              fontWeight: 800,
              letterSpacing: 2.5,
              color: CHESS_COLORS.white,
            }}
          >
            FOR MORE CURRENT AFFAIRS
          </div>
        </div>
      </div>

      {/* Ambient subtle chessboard below */}
      <div
        style={{
          position: "absolute",
          top: 780,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          opacity: 0.42,
        }}
      >
        <AnimatedChessboard3D width={860} height={500} animateMoves={false} />
      </div>

      <MetallicSweep delay={10} duration={44} repeatEvery={120} />
    </AbsoluteFill>
  );
};
