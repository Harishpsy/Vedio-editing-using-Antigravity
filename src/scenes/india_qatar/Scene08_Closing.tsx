import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { DIPLO_COLORS, DIPLO_FONTS } from "../../theme/diplomacyPalette";
import {
  CinematicPhotoBackdrop,
  DiplomaticParticles,
  GoldDivider,
  MetallicSweep,
  TricolourAccentBar,
} from "../../components/DiplomacyComponents";
import { BrandLogo } from "../../components/BrandLogo";
import { FlagPairBadge, QATAR_ACCENTS } from "../../components/IndiaQatarComponents";

export const Scene08_Closing: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const pop = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 14, stiffness: 100 } });
  const textPop = spring({ frame: Math.max(0, frame - 20), fps, config: { damping: 16, stiffness: 105 } });
  const followPulse = 1 + 0.03 * Math.sin(frame * 0.16);
  const fadeOut = interpolate(
    frame,
    [Math.max(0, durationInFrames - 22), durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill style={{ opacity: fadeOut }}>
      <CinematicPhotoBackdrop
        src="assets/images/india_qatar/scene08/doha_night_skyline.jpg"
        startScale={1.03}
        endScale={1.14}
        overlayOpacity={0.76}
      />
      <DiplomaticParticles count={26} />

      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "0 64px",
          gap: 28,
        }}
      >
        <FlagPairBadge size={64} delay={4} />

        {/* Prominent Official CareersCloud Logo */}
        <div
          style={{
            padding: "28px 46px",
            borderRadius: 26,
            background: "rgba(4, 10, 26, 0.88)",
            border: `2px solid ${DIPLO_COLORS.goldBright}`,
            boxShadow: `0 24px 64px rgba(0,0,0,0.8), 0 0 42px ${DIPLO_COLORS.gold}33`,
            transform: `scale(${0.88 + 0.12 * pop})`,
            opacity: pop,
            position: "relative",
            overflow: "hidden",
          }}
        >
          <BrandLogo variant="dark" height={102} shadow={false} />
          <MetallicSweep delay={10} duration={36} />
        </div>

        <GoldDivider width={520} delay={16} />

        {/* EXACT ON-SCREEN TEXT */}
        <div
          style={{
            textAlign: "center",
            transform: `translateY(${(1 - textPop) * 20}px) scale(${followPulse})`,
            opacity: textPop,
            padding: "22px 36px",
            borderRadius: 22,
            background: `linear-gradient(135deg, ${DIPLO_COLORS.navyMid}E6, ${QATAR_ACCENTS.maroon}CC)`,
            border: `2px solid ${DIPLO_COLORS.gold}99`,
            boxShadow: "0 18px 44px rgba(0,0,0,0.68)",
          }}
        >
          <div
            style={{
              fontFamily: DIPLO_FONTS.heading,
              fontSize: 38,
              fontWeight: 900,
              letterSpacing: 2.2,
              color: DIPLO_COLORS.goldBright,
            }}
          >
            FOLLOW CAREERSCLOUD
          </div>
          <div
            style={{
              marginTop: 8,
              fontFamily: DIPLO_FONTS.heading,
              fontSize: 26,
              fontWeight: 800,
              letterSpacing: 1.8,
              color: DIPLO_COLORS.white,
            }}
          >
            FOR MORE CURRENT AFFAIRS
          </div>
        </div>

        <TricolourAccentBar width={280} height={5} delay={24} />
      </div>
    </AbsoluteFill>
  );
};
