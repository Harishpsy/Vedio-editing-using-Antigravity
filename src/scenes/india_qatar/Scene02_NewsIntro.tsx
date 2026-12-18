import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { DIPLO_COLORS, DIPLO_FONTS, DIPLO_SAFE } from "../../theme/diplomacyPalette";
import {
  CinematicPhotoBackdrop,
  DiplomaticParticles,
  GoldDivider,
  MetallicSweep,
  TricolourAccentBar,
} from "../../components/DiplomacyComponents";
import { FlagPairBadge, IndiaQatarMap3D, QATAR_ACCENTS } from "../../components/IndiaQatarComponents";

export const Scene02_NewsIntro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Transition from New Delhi aerial to Doha skyline mid-scene
  const dohaOpacity = interpolate(frame, [95, 145], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const cardPop = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 16, stiffness: 100 } });
  const subPop = spring({ frame: Math.max(0, frame - 24), fps, config: { damping: 18, stiffness: 105 } });

  return (
    <AbsoluteFill>
      <CinematicPhotoBackdrop
        src="assets/images/india_qatar/scene02/new_delhi_aerial.jpg"
        startScale={1.0}
        endScale={1.12}
        overlayOpacity={0.72}
      />
      <AbsoluteFill style={{ opacity: dohaOpacity }}>
        <CinematicPhotoBackdrop
          src="assets/images/india_qatar/scene02/doha_skyline.jpg"
          startScale={1.03}
          endScale={1.14}
          overlayOpacity={0.74}
        />
      </AbsoluteFill>
      <DiplomaticParticles count={20} />

      <div
        style={{
          position: "absolute",
          top: DIPLO_SAFE.top + 28,
          left: DIPLO_SAFE.left,
          right: DIPLO_SAFE.right,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 22,
        }}
      >
        <FlagPairBadge size={58} delay={4} />

        {/* 3D Diplomatic Headline Card */}
        <div
          style={{
            width: "100%",
            padding: "30px 32px",
            borderRadius: 24,
            background: DIPLO_COLORS.panelBg,
            border: `2px solid ${DIPLO_COLORS.gold}88`,
            boxShadow: "0 24px 60px rgba(0,0,0,0.72)",
            transform: `perspective(1000px) rotateX(${(1 - cardPop) * 14}deg) translateY(${(1 - cardPop) * 30}px)`,
            opacity: cardPop,
            position: "relative",
            overflow: "hidden",
            textAlign: "center",
          }}
        >
          <div
            style={{
              display: "inline-block",
              padding: "6px 18px",
              borderRadius: 999,
              backgroundColor: QATAR_ACCENTS.maroon,
              border: `1px solid ${DIPLO_COLORS.gold}`,
              marginBottom: 14,
            }}
          >
            <span
              style={{
                fontFamily: DIPLO_FONTS.heading,
                fontSize: 16,
                fontWeight: 900,
                letterSpacing: 2.2,
                color: DIPLO_COLORS.goldLight,
              }}
            >
              BREAKING DIPLOMATIC UPDATE
            </span>
          </div>

          <div
            style={{
              fontFamily: DIPLO_FONTS.heading,
              fontSize: 44,
              fontWeight: 900,
              color: DIPLO_COLORS.goldBright,
              letterSpacing: 1.5,
              lineHeight: 1.15,
              textShadow: "0 4px 18px rgba(0,0,0,0.65)",
            }}
          >
            INDIA & QATAR
          </div>

          <div
            style={{
              marginTop: 12,
              fontFamily: DIPLO_FONTS.heading,
              fontSize: 30,
              fontWeight: 800,
              color: DIPLO_COLORS.white,
              lineHeight: 1.25,
            }}
          >
            CONCLUDE BILATERAL INVESTMENT AGREEMENT (BIA) NEGOTIATIONS
          </div>

          <div style={{ margin: "16px auto" }}>
            <GoldDivider width={480} delay={16} />
          </div>

          <div
            style={{
              fontFamily: DIPLO_FONTS.heading,
              fontSize: 22,
              fontWeight: 800,
              color: QATAR_ACCENTS.cyan,
              letterSpacing: 1.1,
            }}
          >
            DURING 2ND JTFI MEETING • NEW DELHI
          </div>

          <MetallicSweep delay={18} duration={44} />
        </div>

        {/* 3D Geopolitical Route Map */}
        <div style={{ opacity: subPop, width: "100%" }}>
          <IndiaQatarMap3D width={936} height={370} delay={22} focusMode="both" />
        </div>

        <TricolourAccentBar width={320} height={4} delay={30} />
      </div>
    </AbsoluteFill>
  );
};
