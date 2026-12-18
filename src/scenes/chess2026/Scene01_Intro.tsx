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

export const Scene01_Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const logoProg = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 16, stiffness: 105 },
  });
  const tagProg = spring({
    frame: Math.max(0, frame - 24),
    fps,
    config: { damping: 18, stiffness: 110 },
  });
  const titleProg = spring({
    frame: Math.max(0, frame - 36),
    fps,
    config: { damping: 18, stiffness: 105 },
  });
  const boardFade = interpolate(frame, [0, 18], [0, 0.94], { extrapolateRight: "clamp" });
  const exitFade = interpolate(frame, [durationInFrames - 12, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 34%, ${CHESS_COLORS.navyMid} 0%, ${CHESS_COLORS.navyDeep} 62%, ${CHESS_COLORS.navyVoid} 100%)`,
        opacity: exitFade,
      }}
    >
      {/* Dramatic subtle golden spotlight behind logo */}
      <div
        style={{
          position: "absolute",
          top: 220,
          left: "50%",
          width: 760,
          height: 760,
          transform: "translateX(-50%)",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(212,175,55,0.22) 0%, transparent 66%)",
          pointerEvents: "none",
        }}
      />

      <ChessAmbientParticles count={34} />

      {/* Center cinematic CareersCloud reveal */}
      <div
        style={{
          position: "absolute",
          top: 280,
          left: 60,
          right: 60,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          zIndex: 10,
        }}
      >
        <div
          style={{
            transform: `scale(${0.84 + 0.16 * logoProg}) translateY(${(1 - logoProg) * 28}px)`,
            opacity: logoProg,
            padding: "24px 44px",
            borderRadius: 24,
            background: "rgba(14, 11, 9, 0.72)",
            border: `1.5px solid ${CHESS_COLORS.gold}88`,
            boxShadow: "0 20px 60px rgba(0,0,0,0.75), 0 0 40px rgba(212,175,55,0.20)",
            marginBottom: 42,
          }}
        >
          <BrandLogo variant="dark" height={110} shadow={false} />
        </div>

        <GoldRule width={520} delay={18} style={{ marginBottom: 30 }} />

        <div
          style={{
            opacity: tagProg,
            transform: `translateY(${(1 - tagProg) * 20}px)`,
            fontFamily: CHESS_FONTS.heading,
            fontSize: 34,
            fontWeight: 900,
            letterSpacing: 7.5,
            color: CHESS_COLORS.goldBright,
            textShadow: "0 6px 24px rgba(245,197,66,0.45)",
            marginBottom: 20,
          }}
        >
          CURRENT AFFAIRS EXPLAINED
        </div>

        <div
          style={{
            opacity: titleProg,
            transform: `translateY(${(1 - titleProg) * 22}px)`,
            fontFamily: CHESS_FONTS.heading,
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: 4,
            color: CHESS_COLORS.cyanBright,
          }}
        >
          WORLD CHESS CHAMPIONSHIP 2026
        </div>
      </div>

      {/* Animated 3D Perspective Chessboard with sliding pieces */}
      <div
        style={{
          position: "absolute",
          top: 760,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          opacity: boardFade,
        }}
      >
        <AnimatedChessboard3D width={900} height={540} animateMoves={true} />
      </div>

      <MetallicSweep delay={12} duration={40} repeatEvery={120} />
    </AbsoluteFill>
  );
};
