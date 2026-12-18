import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { DIPLO_COLORS, DIPLO_FONTS } from "../../theme/diplomacyPalette";
import { DiplomaticParticles, GoldDivider, MetallicSweep } from "../../components/DiplomacyComponents";
import { BrandLogo } from "../../components/BrandLogo";
import { BHUTAN_SCENE_THEMES, BhutanTintedBackdrop } from "../../components/BhutanMalariaComponents";

export const Scene01_Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = BHUTAN_SCENE_THEMES.scene1;

  const logoPop = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 14, stiffness: 100 } });
  const badgePop = spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 16, stiffness: 110 } });
  const titlePop = spring({ frame: Math.max(0, frame - 28), fps, config: { damping: 18, stiffness: 105 } });
  const fadeOut = interpolate(frame, [90, 105], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ opacity: fadeOut }}>
      <BhutanTintedBackdrop src="assets/images/bhutan_malaria/scene01/himalayan_bhutan.jpg" themeKey="scene1" />
      <DiplomaticParticles count={24} />

      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "0 60px",
          gap: 30,
        }}
      >
        {/* BIG CareersCloud Logo Reveal */}
        <div
          style={{
            padding: "30px 48px",
            borderRadius: 28,
            background: theme.cardBg,
            border: `2.5px solid ${DIPLO_COLORS.goldBright}`,
            boxShadow: `0 24px 64px rgba(0,0,0,0.78), 0 0 44px ${theme.accent}33`,
            transform: `scale(${0.86 + 0.14 * logoPop})`,
            opacity: logoPop,
            position: "relative",
            overflow: "hidden",
          }}
        >
          <BrandLogo variant="dark" height={122} shadow={false} />
          <MetallicSweep delay={8} duration={36} />
        </div>

        <div
          style={{
            padding: "12px 32px",
            borderRadius: 999,
            background: "linear-gradient(90deg, #0D4F5C, #115E59)",
            border: `2px solid ${DIPLO_COLORS.goldBright}`,
            transform: `translateY(${(1 - badgePop) * 18}px)`,
            opacity: badgePop,
          }}
        >
          <span style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 23, fontWeight: 900, letterSpacing: 3.2, color: DIPLO_COLORS.goldLight }}>
            CURRENT AFFAIRS EXPLAINED
          </span>
        </div>

        <GoldDivider width={560} delay={22} />

        <div style={{ display: "flex", alignItems: "center", gap: 22, opacity: titlePop }}>
          <Img
            src={staticFile("assets/images/bhutan_malaria/flags/bhutan.png")}
            style={{ width: 112, height: 74, borderRadius: 10, border: `2px solid ${DIPLO_COLORS.gold}`, objectFit: "cover" }}
          />
          <div style={{ textAlign: "left" }}>
            <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 20, fontWeight: 800, color: theme.accent, letterSpacing: 2 }}>
              GLOBAL PUBLIC HEALTH
            </div>
            <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 32, fontWeight: 900, color: DIPLO_COLORS.white }}>
              BHUTAN • HIMALAYAS
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
