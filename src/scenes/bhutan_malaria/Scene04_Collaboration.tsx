import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { DIPLO_COLORS, DIPLO_FONTS } from "../../theme/diplomacyPalette";
import { DiplomaticParticles, GoldDivider, MetallicSweep } from "../../components/DiplomacyComponents";
import { BHUTAN_SCENE_THEMES, BhutanTintedBackdrop } from "../../components/BhutanMalariaComponents";

export const Scene04_Collaboration: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = BHUTAN_SCENE_THEMES.scene4;

  const swapOp = interpolate(frame, [130, 190], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const headPop = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 16, stiffness: 105 } });
  const c1 = spring({ frame: Math.max(0, frame - 16), fps, config: { damping: 16, stiffness: 100 } });
  const c2 = spring({ frame: Math.max(0, frame - 42), fps, config: { damping: 16, stiffness: 100 } });
  const c3 = spring({ frame: Math.max(0, frame - 68), fps, config: { damping: 16, stiffness: 100 } });

  return (
    <AbsoluteFill>
      <BhutanTintedBackdrop src="assets/images/bhutan_malaria/scene04/bhutan_hospital.jpg" themeKey="scene4" />
      <AbsoluteFill style={{ opacity: swapOp }}>
        <BhutanTintedBackdrop src="assets/images/bhutan_malaria/scene04/malaria_screening.jpg" themeKey="scene4" />
      </AbsoluteFill>
      <DiplomaticParticles count={20} />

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
        <div style={{ opacity: headPop }}>
          <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 20, fontWeight: 900, letterSpacing: 2.2, color: theme.accent }}>
            HEALTHCARE INFRASTRUCTURE & PARTNERS
          </div>
          <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 40, fontWeight: 900, color: DIPLO_COLORS.white }}>
            CERTIFICATION & COLLABORATION
          </div>
        </div>

        <GoldDivider width="100%" delay={8} />

        {/* LEAD AGENCIES */}
        <div
          style={{
            padding: "20px 24px",
            borderRadius: 20,
            background: theme.cardBg,
            borderLeft: `6px solid ${theme.accent}`,
            border: `1.5px solid ${theme.accent}66`,
            opacity: c1,
            transform: `translateX(${(1 - c1) * 32}px)`,
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 20, fontWeight: 900, letterSpacing: 1.8, color: theme.accent }}>
            LEAD AGENCIES
          </div>
          <div style={{ fontFamily: DIPLO_FONTS.body, fontSize: 26, fontWeight: 800, color: DIPLO_COLORS.white, marginTop: 6, lineHeight: 1.32 }}>
            Bhutan&apos;s <span style={{ color: DIPLO_COLORS.goldBright }}>Ministry of Health (MoH)</span> and{" "}
            <span style={{ color: theme.accent }}>Vector-borne Disease Control Programme (VDCP)</span>, supported by Global Fund and WHO.
          </div>
          <MetallicSweep delay={20} duration={42} />
        </div>

        {/* CRITERIA */}
        <div
          style={{
            padding: "20px 24px",
            borderRadius: 20,
            background: theme.cardBg,
            borderLeft: `6px solid ${DIPLO_COLORS.goldBright}`,
            border: `1.5px solid ${DIPLO_COLORS.gold}66`,
            opacity: c2,
            transform: `translateX(${(1 - c2) * -32}px)`,
          }}
        >
          <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 20, fontWeight: 900, letterSpacing: 1.8, color: DIPLO_COLORS.goldBright }}>
            CRITERIA
          </div>
          <div style={{ fontFamily: DIPLO_FONTS.body, fontSize: 27, fontWeight: 800, color: DIPLO_COLORS.white, marginTop: 6 }}>
            At least <span style={{ color: DIPLO_COLORS.goldBright }}>3 consecutive years</span> without indigenous transmission.
          </div>
        </div>

        {/* ASSESSMENT */}
        <div
          style={{
            padding: "20px 24px",
            borderRadius: 20,
            background: theme.cardBg,
            borderLeft: `6px solid #34D399`,
            border: `1.5px solid #34D39966`,
            opacity: c3,
            transform: `translateY(${(1 - c3) * 20}px)`,
          }}
        >
          <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 20, fontWeight: 900, letterSpacing: 1.8, color: "#34D399" }}>
            ASSESSMENT TIMELINE
          </div>
          <div style={{ fontFamily: DIPLO_FONTS.body, fontSize: 26, fontWeight: 800, color: DIPLO_COLORS.white, marginTop: 6, lineHeight: 1.32 }}>
            Pre-validation in <span style={{ color: DIPLO_COLORS.goldBright }}>June 2025</span>; expert assessment during{" "}
            <span style={{ color: theme.accent }}>24–31 August 2026</span>.
          </div>
        </div>
      </div>

      {/* Bottom Visual Strip: Field Screening Photo + Partner Badges */}
      <div
        style={{
          position: "absolute",
          bottom: 120,
          left: 48,
          right: 48,
          display: "flex",
          gap: 18,
          alignItems: "center",
          padding: "16px 20px",
          borderRadius: 20,
          background: theme.cardBg,
          border: `1.5px solid ${theme.accent}66`,
          opacity: c3,
        }}
      >
        <Img
          src={staticFile("assets/images/bhutan_malaria/scene04/malaria_screening.jpg")}
          style={{ width: 220, height: 125, borderRadius: 12, objectFit: "cover", border: `1.5px solid ${DIPLO_COLORS.gold}` }}
        />
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 20, fontWeight: 900, color: DIPLO_COLORS.goldBright, letterSpacing: 1.6 }}>
            COLLABORATIVE SURVEILLANCE
          </div>
          <div style={{ fontFamily: DIPLO_FONTS.body, fontSize: 23, fontWeight: 700, color: DIPLO_COLORS.white, marginTop: 6 }}>
            MoH • VDCP • Global Fund • WHO
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
