import React from "react";
import { AbsoluteFill, Img, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { DIPLO_COLORS, DIPLO_FONTS } from "../../theme/diplomacyPalette";
import { DiplomaticParticles, GoldDivider, MetallicSweep } from "../../components/DiplomacyComponents";
import { BHUTAN_SCENE_THEMES, BhutanSatelliteMap, BhutanTintedBackdrop } from "../../components/BhutanMalariaComponents";

export const Scene03_Overview: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = BHUTAN_SCENE_THEMES.scene3;

  const headPop = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 16, stiffness: 105 } });
  const c1 = spring({ frame: Math.max(0, frame - 14), fps, config: { damping: 16, stiffness: 100 } });
  const c2 = spring({ frame: Math.max(0, frame - 32), fps, config: { damping: 16, stiffness: 100 } });
  const c3 = spring({ frame: Math.max(0, frame - 52), fps, config: { damping: 16, stiffness: 100 } });

  return (
    <AbsoluteFill>
      <BhutanTintedBackdrop src="assets/images/bhutan_malaria/scene03/who_headquarters.jpg" themeKey="scene3" />
      <DiplomaticParticles count={18} />

      <div
        style={{
          position: "absolute",
          top: 158,
          left: 48,
          right: 48,
          display: "flex",
          flexDirection: "column",
          gap: 18,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", opacity: headPop }}>
          <div>
            <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 20, fontWeight: 900, letterSpacing: 2.4, color: theme.accent }}>
              CERTIFICATION OVERVIEW
            </div>
            <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 44, fontWeight: 900, color: DIPLO_COLORS.white }}>
              AT A GLANCE
            </div>
          </div>
          <div style={{ background: "rgba(255,255,255,0.92)", padding: "8px 14px", borderRadius: 12 }}>
            <Img src={staticFile("assets/images/bhutan_malaria/logos/who_logo.png")} style={{ height: 42, objectFit: "contain" }} />
          </div>
        </div>

        <GoldDivider width="100%" delay={8} />

        {/* WHO SEAR Map */}
        <BhutanSatelliteMap mode="sear" width={984} height={330} delay={10} />

        {/* Certification */}
        <div
          style={{
            padding: "18px 24px",
            borderRadius: 18,
            background: theme.cardBg,
            borderLeft: `6px solid ${DIPLO_COLORS.goldBright}`,
            border: `1.5px solid ${DIPLO_COLORS.gold}55`,
            opacity: c1,
            transform: `translateX(${(1 - c1) * 30}px)`,
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 20, fontWeight: 900, letterSpacing: 1.8, color: DIPLO_COLORS.goldBright }}>
            CERTIFICATION
          </div>
          <div style={{ fontFamily: DIPLO_FONTS.body, fontSize: 27, fontWeight: 800, color: DIPLO_COLORS.white, marginTop: 4 }}>
            16 December 2026 by World Health Organization (WHO).
          </div>
          <MetallicSweep delay={18} duration={40} />
        </div>

        {/* Global Rank */}
        <div
          style={{
            padding: "18px 24px",
            borderRadius: 18,
            background: theme.cardBg,
            borderLeft: `6px solid ${theme.accent}`,
            border: `1.5px solid ${theme.accent}66`,
            opacity: c2,
            transform: `translateX(${(1 - c2) * -30}px)`,
          }}
        >
          <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 20, fontWeight: 900, letterSpacing: 1.8, color: theme.accent }}>
            GLOBAL RANK
          </div>
          <div style={{ fontFamily: DIPLO_FONTS.body, fontSize: 26, fontWeight: 800, color: DIPLO_COLORS.white, marginTop: 4, lineHeight: 1.3 }}>
            <span style={{ color: DIPLO_COLORS.goldBright }}>48th country globally</span> and{" "}
            <span style={{ color: theme.accent }}>4th in WHO South-East Asia Region (SEAR)</span> to achieve malaria-free status.
          </div>
        </div>
      </div>

      {/* Bottom Area Strip: Last Recorded Case */}
      <div
        style={{
          position: "absolute",
          bottom: 130,
          left: 48,
          right: 48,
          padding: "20px 28px",
          borderRadius: 20,
          background: theme.cardBg,
          border: `2px solid ${DIPLO_COLORS.gold}88`,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          opacity: c3,
          transform: `translateY(${(1 - c3) * 20}px)`,
        }}
      >
        <div>
          <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 20, fontWeight: 900, letterSpacing: 1.8, color: DIPLO_COLORS.goldBright }}>
            LAST CASE RECORDED
          </div>
          <div style={{ fontFamily: DIPLO_FONTS.body, fontSize: 22, fontWeight: 700, color: DIPLO_COLORS.textSecondary, marginTop: 2 }}>
            Zero indigenous transmission since
          </div>
        </div>
        <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 34, fontWeight: 900, color: theme.accent }}>
          November 2021
        </div>
      </div>
    </AbsoluteFill>
  );
};
