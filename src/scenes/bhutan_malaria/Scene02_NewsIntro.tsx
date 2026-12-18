import React from "react";
import { AbsoluteFill, Img, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { DIPLO_COLORS, DIPLO_FONTS } from "../../theme/diplomacyPalette";
import { DiplomaticParticles, GoldDivider, MetallicSweep } from "../../components/DiplomacyComponents";
import { BHUTAN_SCENE_THEMES, BhutanSatelliteMap, BhutanTintedBackdrop } from "../../components/BhutanMalariaComponents";

export const Scene02_NewsIntro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = BHUTAN_SCENE_THEMES.scene2;

  const cardPop = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 16, stiffness: 100 } });
  const stampPop = spring({ frame: Math.max(0, frame - 26), fps, config: { damping: 12, stiffness: 130 } });

  return (
    <AbsoluteFill>
      <BhutanTintedBackdrop src="assets/images/bhutan_malaria/scene02/tiger_nest_bhutan.jpg" themeKey="scene2" />
      <DiplomaticParticles count={22} />

      {/* Top/Upper-Mid Content */}
      <div
        style={{
          position: "absolute",
          top: 158,
          left: 48,
          right: 48,
          display: "flex",
          flexDirection: "column",
          gap: 20,
        }}
      >
        <div
          style={{
            padding: "28px 30px",
            borderRadius: 24,
            background: theme.cardBg,
            border: `2px solid ${theme.accent}99`,
            boxShadow: "0 24px 60px rgba(0,0,0,0.72)",
            transform: `translateY(${(1 - cardPop) * 26}px)`,
            opacity: cardPop,
            position: "relative",
            overflow: "hidden",
            textAlign: "center",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 18, marginBottom: 14 }}>
            <Img
              src={staticFile("assets/images/bhutan_malaria/flags/bhutan.png")}
              style={{ width: 76, height: 50, borderRadius: 8, border: `2px solid ${DIPLO_COLORS.gold}`, objectFit: "cover" }}
            />
            <div style={{ padding: "8px 20px", borderRadius: 999, background: "#065F46", border: `1.5px solid ${theme.accent}` }}>
              <span style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 19, fontWeight: 900, letterSpacing: 2, color: "#A7F3D0" }}>
                HISTORIC HEALTH MILESTONE
              </span>
            </div>
          </div>

          <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 28, fontWeight: 800, color: DIPLO_COLORS.textSecondary, letterSpacing: 1.2 }}>
            WORLD HEALTH ORGANIZATION
          </div>
          <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 34, fontWeight: 800, color: DIPLO_COLORS.white, marginTop: 4 }}>
            CERTIFIES BHUTAN AS
          </div>
          <div
            style={{
              fontFamily: DIPLO_FONTS.heading,
              fontSize: 64,
              fontWeight: 900,
              color: theme.accent,
              letterSpacing: 2,
              lineHeight: 1.08,
              marginTop: 6,
              textShadow: "0 0 28px rgba(52, 211, 153, 0.45)",
            }}
          >
            MALARIA-FREE
          </div>
          <div style={{ margin: "14px auto" }}>
            <GoldDivider width={460} delay={14} />
          </div>
          <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 24, fontWeight: 900, color: DIPLO_COLORS.goldBright, letterSpacing: 1.4 }}>
            AFTER SIX DECADES OF EFFORTS
          </div>
          <MetallicSweep delay={16} duration={42} />
        </div>

        {/* Realistic Bhutan Satellite Map */}
        <BhutanSatelliteMap mode="bhutan" width={984} height={360} delay={18} />
      </div>

      {/* Bottom Area Strip (Fills canvas cleanly below subtitles) */}
      <div
        style={{
          position: "absolute",
          bottom: 130,
          left: 48,
          right: 48,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "20px 28px",
          borderRadius: 20,
          background: theme.cardBg,
          border: `2px solid ${theme.accent}77`,
          opacity: stampPop,
          transform: `scale(${0.92 + 0.08 * stampPop})`,
        }}
      >
        <div>
          <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 20, fontWeight: 900, color: DIPLO_COLORS.goldBright, letterSpacing: 1.8 }}>
            CERTIFICATION DATE
          </div>
          <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 32, fontWeight: 900, color: DIPLO_COLORS.white, marginTop: 4 }}>
            16 December 2026
          </div>
        </div>
        <div
          style={{
            padding: "12px 24px",
            borderRadius: 14,
            border: `2.5px solid ${theme.accent}`,
            background: "rgba(16, 185, 129, 0.22)",
            fontFamily: DIPLO_FONTS.heading,
            fontSize: 22,
            fontWeight: 900,
            color: "#A7F3D0",
            letterSpacing: 1.6,
          }}
        >
          ✓ CERTIFIED
        </div>
      </div>
    </AbsoluteFill>
  );
};
