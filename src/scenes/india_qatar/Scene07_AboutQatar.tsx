import React from "react";
import { AbsoluteFill, Img, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { DIPLO_COLORS, DIPLO_FONTS, DIPLO_SAFE } from "../../theme/diplomacyPalette";
import {
  CinematicPhotoBackdrop,
  DiplomaticParticles,
  GoldDivider,
  MetallicSweep,
} from "../../components/DiplomacyComponents";
import { IndiaQatarMap3D, QATAR_ACCENTS } from "../../components/IndiaQatarComponents";

export const Scene07_AboutQatar: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headPop = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 16, stiffness: 105 } });
  const c1 = spring({ frame: Math.max(0, frame - 16), fps, config: { damping: 16, stiffness: 100 } });
  const c2 = spring({ frame: Math.max(0, frame - 36), fps, config: { damping: 16, stiffness: 100 } });
  const c3 = spring({ frame: Math.max(0, frame - 54), fps, config: { damping: 16, stiffness: 100 } });

  return (
    <AbsoluteFill>
      <CinematicPhotoBackdrop
        src="assets/images/india_qatar/scene07/doha_aerial.jpg"
        startScale={1.02}
        endScale={1.14}
        overlayOpacity={0.78}
      />
      <DiplomaticParticles count={18} />

      <div
        style={{
          position: "absolute",
          top: DIPLO_SAFE.top + 24,
          left: DIPLO_SAFE.left,
          right: DIPLO_SAFE.right,
          display: "flex",
          flexDirection: "column",
          gap: 18,
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            opacity: headPop,
          }}
        >
          <div>
            <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 20, fontWeight: 800, letterSpacing: 2.2, color: DIPLO_COLORS.goldBright }}>
              STATIC GK • INFOGRAPHIC STRIP
            </div>
            <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 44, fontWeight: 900, color: DIPLO_COLORS.white }}>
              ABOUT QATAR
            </div>
          </div>
          <Img
            src={staticFile("assets/images/india_qatar/flags/qatar.png")}
            style={{
              width: 96,
              height: 50,
              borderRadius: 8,
              border: `2px solid ${DIPLO_COLORS.gold}`,
              objectFit: "cover",
            }}
          />
        </div>

        <GoldDivider width="100%" delay={8} />

        {/* Qatar Map */}
        <IndiaQatarMap3D width={936} height={265} delay={10} focusMode="qatar" />

        {/* 1. PRIME MINISTER */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 20,
            padding: "18px 24px",
            borderRadius: 20,
            background: DIPLO_COLORS.panelBg,
            border: `2px solid ${DIPLO_COLORS.gold}77`,
            opacity: c1,
            transform: `translateY(${(1 - c1) * 20}px)`,
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: 100,
              height: 118,
              borderRadius: 14,
              overflow: "hidden",
              border: `2px solid ${DIPLO_COLORS.gold}`,
              flexShrink: 0,
            }}
          >
            <Img
              src={staticFile("assets/images/india_qatar/scene07/pm_qatar.jpg")}
              style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top center" }}
            />
          </div>
          <div>
            <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 20, fontWeight: 900, letterSpacing: 1.8, color: DIPLO_COLORS.goldBright }}>
              PRIME MINISTER
            </div>
            <div style={{ fontFamily: DIPLO_FONTS.body, fontSize: 27, fontWeight: 900, color: DIPLO_COLORS.white, marginTop: 6, lineHeight: 1.25 }}>
              Sheikh Mohammed bin Abdulrahman bin Jassim Al Thani.
            </div>
          </div>
          <MetallicSweep delay={22} duration={40} />
        </div>

        {/* 2 & 3. CAPITAL & CURRENCY */}
        <div style={{ display: "flex", gap: 18 }}>
          <div
            style={{
              flex: 1,
              padding: "22px 24px",
              borderRadius: 20,
              background: DIPLO_COLORS.panelBg,
              borderLeft: `6px solid ${QATAR_ACCENTS.cyan}`,
              border: `1.5px solid ${QATAR_ACCENTS.cyan}55`,
              opacity: c2,
              transform: `translateY(${(1 - c2) * 22}px)`,
            }}
          >
            <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 20, fontWeight: 900, letterSpacing: 1.8, color: QATAR_ACCENTS.cyan }}>
              CAPITAL
            </div>
            <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 34, fontWeight: 900, color: DIPLO_COLORS.white, marginTop: 8 }}>
              Doha.
            </div>
          </div>

          <div
            style={{
              flex: 1.2,
              padding: "22px 24px",
              borderRadius: 20,
              background: DIPLO_COLORS.panelBg,
              borderLeft: `6px solid ${DIPLO_COLORS.goldBright}`,
              border: `1.5px solid ${DIPLO_COLORS.gold}66`,
              opacity: c3,
              transform: `translateY(${(1 - c3) * 22}px)`,
            }}
          >
            <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 20, fontWeight: 900, letterSpacing: 1.8, color: DIPLO_COLORS.goldBright }}>
              CURRENCY
            </div>
            <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 30, fontWeight: 900, color: DIPLO_COLORS.white, marginTop: 8 }}>
              Qatari Riyal (QAR).
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
