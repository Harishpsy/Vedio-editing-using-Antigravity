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

export const Scene02_ChampionshipIntro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const headerProg = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 18, stiffness: 110 } });
  const cardLeftProg = spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 16, stiffness: 105 } });
  const cardRightProg = spring({ frame: Math.max(0, frame - 26), fps, config: { damping: 16, stiffness: 105 } });
  const scoreProg = spring({ frame: Math.max(0, frame - 42), fps, config: { damping: 16, stiffness: 110 } });
  const exitFade = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ opacity: exitFade }}>
      <ChessCinematicBackdrop
        src="assets/images/chess2026/scenes/chess_championship_match.jpg"
        overlayOpacity={0.68}
      />
      <ChessAmbientParticles count={22} opacityScale={0.85} />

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
        <ChessSectionBadge label="WORLD CHESS CHAMPIONSHIP 2026" />

        {/* Champion Headline */}
        <div
          style={{
            marginTop: 22,
            opacity: headerProg,
            transform: `translateY(${(1 - headerProg) * 24}px)`,
          }}
        >
          <div
            style={{
              fontFamily: CHESS_FONTS.heading,
              fontSize: 54,
              fontWeight: 900,
              letterSpacing: 1.5,
              color: CHESS_COLORS.white,
              lineHeight: 1.08,
              textShadow: "0 8px 28px rgba(0,0,0,0.8)",
            }}
          >
            JAVOKHIR SINDAROV
          </div>
          <div
            style={{
              marginTop: 8,
              fontFamily: CHESS_FONTS.heading,
              fontSize: 27,
              fontWeight: 900,
              letterSpacing: 2.8,
              color: CHESS_COLORS.goldBright,
              textShadow: "0 4px 18px rgba(245,197,66,0.45)",
            }}
          >
            BECOMES THE 19TH WORLD CHAMPION
          </div>
        </div>

        <GoldRule width={760} delay={16} style={{ marginTop: 22, marginBottom: 28 }} />

        {/* Authentic Player Face-Off */}
        <div
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 20,
          }}
        >
          {/* WINNER: Javokhir Sindarov */}
          <div
            style={{
              flex: 1,
              opacity: cardLeftProg,
              transform: `translateX(${(1 - cardLeftProg) * -36}px)`,
              borderRadius: 22,
              padding: 16,
              background: "linear-gradient(180deg, rgba(46,34,24,0.88), rgba(18,14,11,0.92))",
              border: `2.5px solid ${CHESS_COLORS.goldBright}`,
              boxShadow: "0 18px 46px rgba(0,0,0,0.68), 0 0 28px rgba(245,197,66,0.22)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <div
              style={{
                padding: "5px 14px",
                borderRadius: 999,
                background: CHESS_COLORS.goldBright,
                color: CHESS_COLORS.navyVoid,
                fontFamily: CHESS_FONTS.heading,
                fontSize: 15,
                fontWeight: 900,
                letterSpacing: 1.5,
                marginBottom: 12,
              }}
            >
              ★ WINNER
            </div>
            <div
              style={{
                width: 240,
                height: 290,
                borderRadius: 16,
                overflow: "hidden",
                border: `2px solid ${CHESS_COLORS.gold}88`,
              }}
            >
              <Img
                src={staticFile("assets/images/chess2026/players/javokhir_sindarov.jpg")}
                style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 18%" }}
              />
            </div>
            <div
              style={{
                marginTop: 14,
                fontFamily: CHESS_FONTS.heading,
                fontSize: 25,
                fontWeight: 900,
                color: CHESS_COLORS.white,
              }}
            >
              Javokhir Sindarov
            </div>
            <div style={{ marginTop: 6, display: "flex", alignItems: "center", gap: 8 }}>
              <Img
                src={staticFile("assets/images/chess2026/flags/uzbekistan.png")}
                style={{ width: 32, height: 20, objectFit: "cover", borderRadius: 3 }}
              />
              <span style={{ fontFamily: CHESS_FONTS.heading, fontSize: 18, fontWeight: 700, color: CHESS_COLORS.cyanBright }}>
                Uzbekistan
              </span>
            </div>
          </div>

          {/* Center Trophy */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 136 }}>
            <ChessGoldTrophy size={136} />
            <div
              style={{
                marginTop: 4,
                fontFamily: CHESS_FONTS.heading,
                fontSize: 20,
                fontWeight: 900,
                letterSpacing: 2,
                color: CHESS_COLORS.goldLight,
              }}
            >
              VS
            </div>
          </div>

          {/* RUNNER-UP: D Gukesh */}
          <div
            style={{
              flex: 1,
              opacity: cardRightProg,
              transform: `translateX(${(1 - cardRightProg) * 36}px)`,
              borderRadius: 22,
              padding: 16,
              background: "linear-gradient(180deg, rgba(34,25,18,0.86), rgba(18,14,11,0.92))",
              border: `2px solid ${CHESS_COLORS.cyan}88`,
              boxShadow: "0 18px 46px rgba(0,0,0,0.65)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <div
              style={{
                padding: "5px 14px",
                borderRadius: 999,
                background: "rgba(52,211,153,0.22)",
                border: `1px solid ${CHESS_COLORS.cyan}`,
                color: CHESS_COLORS.cyanBright,
                fontFamily: CHESS_FONTS.heading,
                fontSize: 15,
                fontWeight: 900,
                letterSpacing: 1.5,
                marginBottom: 12,
              }}
            >
              RUNNER-UP
            </div>
            <div
              style={{
                width: 240,
                height: 290,
                borderRadius: 16,
                overflow: "hidden",
                border: `2px solid ${CHESS_COLORS.cyan}66`,
              }}
            >
              <Img
                src={staticFile("assets/images/chess2026/players/d_gukesh.jpg")}
                style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 20%" }}
              />
            </div>
            <div
              style={{
                marginTop: 14,
                fontFamily: CHESS_FONTS.heading,
                fontSize: 25,
                fontWeight: 900,
                color: CHESS_COLORS.white,
              }}
            >
              D Gukesh
            </div>
            <div style={{ marginTop: 6, display: "flex", alignItems: "center", gap: 8 }}>
              <Img
                src={staticFile("assets/images/chess2026/flags/india.png")}
                style={{ width: 32, height: 20, objectFit: "cover", borderRadius: 3 }}
              />
              <span style={{ fontFamily: CHESS_FONTS.heading, fontSize: 18, fontWeight: 700, color: CHESS_COLORS.textSecondary }}>
                India
              </span>
            </div>
          </div>
        </div>

        {/* Final Scoreboard Pill */}
        <div
          style={{
            marginTop: 32,
            opacity: scoreProg,
            transform: `scale(${0.86 + 0.14 * scoreProg})`,
            padding: "18px 54px",
            borderRadius: 20,
            background: "linear-gradient(90deg, rgba(46,34,24,0.92), rgba(18,14,11,0.96), rgba(46,34,24,0.92))",
            border: `2px solid ${CHESS_COLORS.gold}`,
            boxShadow: "0 18px 46px rgba(0,0,0,0.7), 0 0 30px rgba(212,175,55,0.22)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <div
            style={{
              fontFamily: CHESS_FONTS.heading,
              fontSize: 17,
              fontWeight: 800,
              letterSpacing: 3.5,
              color: CHESS_COLORS.goldLight,
            }}
          >
            FINAL SCORE
          </div>
          <div
            style={{
              fontFamily: CHESS_FONTS.heading,
              fontSize: 66,
              fontWeight: 900,
              color: CHESS_COLORS.goldBright,
              letterSpacing: 4,
              lineHeight: 1.05,
              textShadow: "0 6px 22px rgba(245,197,66,0.45)",
            }}
          >
            7.5 – 5.5
          </div>
        </div>
      </div>

      <MetallicSweep delay={20} duration={44} repeatEvery={180} />
    </AbsoluteFill>
  );
};
