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

export const Scene01_Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoPop = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 14, stiffness: 100 } });
  const badgePop = spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 16, stiffness: 110 } });
  const titlePop = spring({ frame: Math.max(0, frame - 28), fps, config: { damping: 18, stiffness: 105 } });

  const fadeOut = interpolate(frame, [90, 105], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ opacity: fadeOut }}>
      <CinematicPhotoBackdrop
        src="assets/images/india_qatar/scene01/diplomatic_meeting_intro.jpg"
        startScale={1.04}
        endScale={1.15}
        overlayOpacity={0.78}
      />
      <DiplomaticParticles count={24} />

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
        {/* Official CareersCloud Logo Reveal */}
        <div
          style={{
            padding: "26px 42px",
            borderRadius: 24,
            background: "rgba(4, 10, 26, 0.84)",
            border: `2px solid ${DIPLO_COLORS.gold}88`,
            boxShadow: `0 24px 60px rgba(0,0,0,0.75), 0 0 40px ${DIPLO_COLORS.gold}28`,
            transform: `scale(${0.86 + 0.14 * logoPop})`,
            opacity: logoPop,
            position: "relative",
            overflow: "hidden",
          }}
        >
          <BrandLogo variant="dark" height={96} shadow={false} />
          <MetallicSweep delay={8} duration={36} />
        </div>

        {/* CURRENT AFFAIRS EXPLAINED */}
        <div
          style={{
            padding: "10px 28px",
            borderRadius: 999,
            background: `linear-gradient(90deg, ${DIPLO_COLORS.navyMid}, ${QATAR_ACCENTS.maroon})`,
            border: `1.5px solid ${DIPLO_COLORS.goldBright}`,
            transform: `translateY(${(1 - badgePop) * 18}px)`,
            opacity: badgePop,
            boxShadow: "0 10px 28px rgba(0,0,0,0.5)",
          }}
        >
          <span
            style={{
              fontFamily: DIPLO_FONTS.heading,
              fontSize: 22,
              fontWeight: 900,
              letterSpacing: 3.2,
              color: DIPLO_COLORS.goldLight,
            }}
          >
            CURRENT AFFAIRS EXPLAINED
          </span>
        </div>

        <GoldDivider width={540} delay={22} />

        {/* Flags & Diplomatic Theme */}
        <FlagPairBadge size={70} delay={26} />

        <div
          style={{
            textAlign: "center",
            transform: `translateY(${(1 - titlePop) * 20}px)`,
            opacity: titlePop,
          }}
        >
          <div
            style={{
              fontFamily: DIPLO_FONTS.heading,
              fontSize: 30,
              fontWeight: 800,
              color: DIPLO_COLORS.white,
              letterSpacing: 1.4,
            }}
          >
            INDIA – QATAR ECONOMIC DIPLOMACY
          </div>
          <div style={{ marginTop: 14, display: "flex", justifyContent: "center" }}>
            <TricolourAccentBar width={260} height={5} delay={34} />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
