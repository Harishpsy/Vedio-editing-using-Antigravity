import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { DIPLO_COLORS, DIPLO_FONTS } from "../../theme/diplomacyPalette";
import { DiplomaticParticles, GoldDivider, MetallicSweep } from "../../components/DiplomacyComponents";
import { BrandLogo } from "../../components/BrandLogo";
import { BHUTAN_SCENE_THEMES, BhutanTintedBackdrop } from "../../components/BhutanMalariaComponents";

export const Scene09_Closing: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = BHUTAN_SCENE_THEMES.scene9;

  const pop = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 14, stiffness: 100 } });
  const textPop = spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 16, stiffness: 105 } });
  const followPulse = 1 + 0.03 * Math.sin(frame * 0.16);
  const fadeOut = interpolate(frame, [Math.max(0, durationInFrames - 22), durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ opacity: fadeOut }}>
      <BhutanTintedBackdrop src="assets/images/bhutan_malaria/scene09/thimphu_dzong.jpg" themeKey="scene9" />
      <DiplomaticParticles count={26} />

      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "0 60px",
          gap: 28,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18, opacity: pop }}>
          <Img
            src={staticFile("assets/images/bhutan_malaria/flags/bhutan.png")}
            style={{ width: 92, height: 60, borderRadius: 8, border: `2px solid ${DIPLO_COLORS.gold}`, objectFit: "cover" }}
          />
          <div style={{ padding: "10px 22px", borderRadius: 999, background: "#065F46", border: "2px solid #34D399", fontFamily: DIPLO_FONTS.heading, fontSize: 20, fontWeight: 900, color: "#A7F3D0" }}>
            ✓ BHUTAN MALARIA-FREE
          </div>
        </div>

        {/* BIG CareersCloud Logo */}
        <div
          style={{
            padding: "30px 48px",
            borderRadius: 28,
            background: theme.cardBg,
            border: `2.5px solid ${DIPLO_COLORS.goldBright}`,
            boxShadow: `0 24px 64px rgba(0,0,0,0.82), 0 0 42px ${DIPLO_COLORS.gold}33`,
            transform: `scale(${0.88 + 0.12 * pop})`,
            opacity: pop,
            position: "relative",
            overflow: "hidden",
          }}
        >
          <BrandLogo variant="dark" height={116} shadow={false} />
          <MetallicSweep delay={10} duration={36} />
        </div>

        <GoldDivider width={540} delay={14} />

        {/* EXACT ON-SCREEN TEXT */}
        <div
          style={{
            textAlign: "center",
            transform: `translateY(${(1 - textPop) * 20}px) scale(${followPulse})`,
            opacity: textPop,
            padding: "24px 38px",
            borderRadius: 22,
            background: "linear-gradient(135deg, rgba(6, 78, 59, 0.92), rgba(17, 24, 39, 0.92))",
            border: `2px solid ${DIPLO_COLORS.goldBright}`,
            boxShadow: "0 18px 44px rgba(0,0,0,0.68)",
          }}
        >
          <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 40, fontWeight: 900, letterSpacing: 2.2, color: DIPLO_COLORS.goldBright }}>
            FOLLOW CAREERSCLOUD
          </div>
          <div style={{ marginTop: 8, fontFamily: DIPLO_FONTS.heading, fontSize: 27, fontWeight: 800, letterSpacing: 1.8, color: DIPLO_COLORS.white }}>
            FOR MORE CURRENT AFFAIRS
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
