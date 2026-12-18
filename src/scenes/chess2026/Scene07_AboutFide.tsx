import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CHESS_COLORS, CHESS_FONTS, CHESS_SAFE } from "../../theme/chessPalette";
import {
  ChessAmbientParticles,
  ChessCinematicBackdrop,
  ChessSectionBadge,
  GoldRule,
} from "../../components/ChessComponents";

// PANEL 05 – ABOUT FIDE (MUST BE INCLUDED!)
export const Scene07_AboutFide: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const exitFade = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const logoProg = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 16, stiffness: 110 } });
  const card1 = spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 18, stiffness: 115 } });
  const card2 = spring({ frame: Math.max(0, frame - 30), fps, config: { damping: 18, stiffness: 115 } });
  const card3 = spring({ frame: Math.max(0, frame - 42), fps, config: { damping: 18, stiffness: 115 } });
  const card4 = spring({ frame: Math.max(0, frame - 54), fps, config: { damping: 18, stiffness: 115 } });

  return (
    <AbsoluteFill style={{ opacity: exitFade }}>
      <ChessCinematicBackdrop
        src="assets/images/chess2026/scenes/lausanne_switzerland.jpg"
        overlayOpacity={0.75}
      />
      <ChessAmbientParticles count={22} opacityScale={0.8} />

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
        <ChessSectionBadge label="GOVERNING BODY" />

        {/* FIDE Official Emblem + Title */}
        <div
          style={{
            marginTop: 18,
            display: "flex",
            alignItems: "center",
            gap: 24,
            opacity: logoProg,
            transform: `scale(${0.9 + 0.1 * logoProg})`,
          }}
        >
          <div
            style={{
              width: 112,
              height: 112,
              borderRadius: 20,
              background: "rgba(248,250,252,0.94)",
              border: `2.5px solid ${CHESS_COLORS.goldBright}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 12,
              boxShadow: "0 14px 36px rgba(0,0,0,0.6)",
            }}
          >
            <Img
              src={staticFile("assets/images/chess2026/logos/fide_logo.png")}
              style={{ width: "100%", height: "100%", objectFit: "contain" }}
            />
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                fontFamily: CHESS_FONTS.heading,
                fontSize: 52,
                fontWeight: 900,
                color: CHESS_COLORS.white,
                letterSpacing: 2,
                lineHeight: 1.0,
              }}
            >
              ABOUT FIDE
            </div>
            <div
              style={{
                marginTop: 6,
                fontFamily: CHESS_FONTS.body,
                fontSize: 20,
                fontWeight: 700,
                color: CHESS_COLORS.cyanBright,
                maxWidth: 620,
              }}
            >
              Fédération Internationale des Échecs
              <br />
              (International Chess Federation)
            </div>
          </div>
        </div>

        <GoldRule width={760} delay={14} style={{ marginTop: 24, marginBottom: 26 }} />

        {/* Structured Info Cards */}
        <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 18 }}>
          {/* President with authentic portrait */}
          <div
            style={{
              opacity: card1,
              transform: `translateY(${(1 - card1) * 24}px)`,
              display: "flex",
              alignItems: "center",
              gap: 20,
              padding: "18px 24px",
              borderRadius: 18,
              background: "rgba(18, 14, 11, 0.88)",
              border: `1.5px solid ${CHESS_COLORS.gold}66`,
            }}
          >
            <div
              style={{
                width: 80,
                height: 80,
                borderRadius: "50%",
                overflow: "hidden",
                border: `2px solid ${CHESS_COLORS.goldBright}`,
                flexShrink: 0,
              }}
            >
              <Img
                src={staticFile("assets/images/chess2026/players/arkady_dvorkovich.jpg")}
                style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 18%" }}
              />
            </div>
            <div>
              <div style={{ fontFamily: CHESS_FONTS.heading, fontSize: 15, fontWeight: 800, letterSpacing: 2, color: CHESS_COLORS.textMuted }}>
                PRESIDENT
              </div>
              <div style={{ marginTop: 4, fontFamily: CHESS_FONTS.heading, fontSize: 30, fontWeight: 900, color: CHESS_COLORS.goldBright }}>
                Arkady Dvorkovich
              </div>
            </div>
          </div>

          {/* Headquarters + Established side by side */}
          <div style={{ display: "flex", gap: 18 }}>
            <div
              style={{
                flex: 1.35,
                opacity: card2,
                transform: `translateY(${(1 - card2) * 24}px)`,
                padding: "20px 24px",
                borderRadius: 18,
                background: "rgba(18, 14, 11, 0.88)",
                border: `1.5px solid ${CHESS_COLORS.cyan}66`,
                display: "flex",
                alignItems: "center",
                gap: 16,
              }}
            >
              <Img
                src={staticFile("assets/images/chess2026/flags/switzerland.png")}
                style={{ width: 46, height: 46, borderRadius: 8, objectFit: "cover" }}
              />
              <div>
                <div style={{ fontFamily: CHESS_FONTS.heading, fontSize: 15, fontWeight: 800, letterSpacing: 2, color: CHESS_COLORS.textMuted }}>
                  HEADQUARTERS
                </div>
                <div style={{ marginTop: 4, fontFamily: CHESS_FONTS.heading, fontSize: 27, fontWeight: 900, color: CHESS_COLORS.white }}>
                  Lausanne, Switzerland
                </div>
              </div>
            </div>

            <div
              style={{
                flex: 0.75,
                opacity: card3,
                transform: `translateY(${(1 - card3) * 24}px)`,
                padding: "20px 24px",
                borderRadius: 18,
                background: "rgba(18, 14, 11, 0.88)",
                border: `1.5px solid ${CHESS_COLORS.goldBright}88`,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div style={{ fontFamily: CHESS_FONTS.heading, fontSize: 15, fontWeight: 800, letterSpacing: 2, color: CHESS_COLORS.textMuted }}>
                ESTABLISHED
              </div>
              <div style={{ marginTop: 4, fontFamily: CHESS_FONTS.heading, fontSize: 38, fontWeight: 900, color: CHESS_COLORS.goldBright }}>
                1924
              </div>
            </div>
          </div>

          {/* Motto */}
          <div
            style={{
              opacity: card4,
              transform: `translateY(${(1 - card4) * 24}px)`,
              padding: "22px 28px",
              borderRadius: 18,
              background: "linear-gradient(135deg, rgba(46,34,24,0.90), rgba(18,14,11,0.94))",
              border: `1.8px solid ${CHESS_COLORS.gold}`,
              textAlign: "center",
            }}
          >
            <div style={{ fontFamily: CHESS_FONTS.heading, fontSize: 15, fontWeight: 800, letterSpacing: 2.5, color: CHESS_COLORS.goldLight }}>
              MOTTO
            </div>
            <div style={{ marginTop: 6, fontFamily: CHESS_FONTS.display, fontSize: 34, fontStyle: "italic", fontWeight: 700, color: CHESS_COLORS.white }}>
              &ldquo;Gens una sumus&rdquo;
            </div>
            <div style={{ marginTop: 4, fontFamily: CHESS_FONTS.heading, fontSize: 22, fontWeight: 700, color: CHESS_COLORS.cyanBright }}>
              (We Are One Family)
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
