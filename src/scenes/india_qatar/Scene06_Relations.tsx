import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { DIPLO_COLORS, DIPLO_FONTS, DIPLO_SAFE } from "../../theme/diplomacyPalette";
import {
  CinematicPhotoBackdrop,
  DiplomaticParticles,
  GoldDivider,
  MetallicSweep,
} from "../../components/DiplomacyComponents";
import { FlagPairBadge, QATAR_ACCENTS } from "../../components/IndiaQatarComponents";

export const Scene06_Relations: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const finOpacity = interpolate(frame, [200, 270], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const headPop = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 16, stiffness: 105 } });
  const c1 = spring({ frame: Math.max(0, frame - 16), fps, config: { damping: 16, stiffness: 100 } });
  const c2 = spring({ frame: Math.max(0, frame - 55), fps, config: { damping: 16, stiffness: 100 } });
  const c3 = spring({ frame: Math.max(0, frame - 115), fps, config: { damping: 16, stiffness: 100 } });
  const c4 = spring({ frame: Math.max(0, frame - 170), fps, config: { damping: 16, stiffness: 100 } });

  const investCounter = interpolate(frame, [62, 118], [0, 10], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  }).toFixed(0);

  const tradeCounter = interpolate(frame, [175, 240], [0, 13], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  }).toFixed(0);

  return (
    <AbsoluteFill>
      <CinematicPhotoBackdrop
        src="assets/images/india_qatar/scene06/hamad_port_qatar.jpg"
        startScale={1.0}
        endScale={1.12}
        overlayOpacity={0.78}
      />
      <AbsoluteFill style={{ opacity: finOpacity }}>
        <CinematicPhotoBackdrop
          src="assets/images/india_qatar/scene06/doha_financial_district.jpg"
          startScale={1.03}
          endScale={1.13}
          overlayOpacity={0.8}
        />
      </AbsoluteFill>
      <DiplomaticParticles count={22} />

      <div
        style={{
          position: "absolute",
          top: DIPLO_SAFE.top + 22,
          left: DIPLO_SAFE.left,
          right: DIPLO_SAFE.right,
          display: "flex",
          flexDirection: "column",
          gap: 16,
        }}
      >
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
              ECONOMIC & DIPLOMATIC TIES
            </div>
            <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 40, fontWeight: 900, color: DIPLO_COLORS.white }}>
              INDIA–QATAR RELATIONS
            </div>
          </div>
          <FlagPairBadge size={44} delay={6} />
        </div>

        <GoldDivider width="100%" delay={8} />

        {/* 1. STRATEGIC PARTNERSHIP */}
        <div
          style={{
            padding: "16px 22px",
            borderRadius: 18,
            background: DIPLO_COLORS.panelBg,
            borderLeft: `6px solid ${DIPLO_COLORS.saffron}`,
            border: `1.5px solid ${DIPLO_COLORS.gold}55`,
            opacity: c1,
            transform: `translateX(${(1 - c1) * 32}px)`,
          }}
        >
          <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 20, fontWeight: 900, letterSpacing: 1.8, color: DIPLO_COLORS.saffron }}>
            1. STRATEGIC PARTNERSHIP
          </div>
          <div style={{ fontFamily: DIPLO_FONTS.body, fontSize: 25, fontWeight: 800, color: DIPLO_COLORS.white, marginTop: 4 }}>
            Strategic Partnership (SP) in <span style={{ color: DIPLO_COLORS.goldBright }}>February 2025</span>.
          </div>
        </div>

        {/* 2. INVESTMENT COMMITMENT (USD 10 BILLION) */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 18,
            padding: "16px 22px",
            borderRadius: 18,
            background: DIPLO_COLORS.panelBurgundyBg,
            border: `2px solid ${DIPLO_COLORS.gold}77`,
            opacity: c2,
            transform: `translateX(${(1 - c2) * -32}px)`,
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: 96,
              height: 112,
              borderRadius: 14,
              overflow: "hidden",
              border: `2px solid ${DIPLO_COLORS.gold}`,
              flexShrink: 0,
            }}
          >
            <Img
              src={staticFile("assets/images/india_qatar/scene06/tamim_bin_hamad.jpg")}
              style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top center" }}
            />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 20, fontWeight: 900, letterSpacing: 1.8, color: DIPLO_COLORS.goldLight }}>
              2. INVESTMENT COMMITMENT
            </div>
            <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 34, fontWeight: 900, color: DIPLO_COLORS.goldBright, marginTop: 2 }}>
              USD {investCounter} BILLION
            </div>
            <div style={{ fontFamily: DIPLO_FONTS.body, fontSize: 21, fontWeight: 700, color: DIPLO_COLORS.white, marginTop: 2 }}>
              Announced by Qatar&apos;s Amir Sheikh Tamim bin Hamad Al-Thani.
            </div>
          </div>
          <MetallicSweep delay={65} duration={42} />
        </div>

        {/* 3. TRADE PARTNER RANKING */}
        <div
          style={{
            padding: "16px 22px",
            borderRadius: 18,
            background: DIPLO_COLORS.panelBg,
            borderLeft: `6px solid ${QATAR_ACCENTS.cyan}`,
            border: `1.5px solid ${QATAR_ACCENTS.cyan}55`,
            opacity: c3,
            transform: `translateX(${(1 - c3) * 32}px)`,
          }}
        >
          <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 20, fontWeight: 900, letterSpacing: 1.8, color: QATAR_ACCENTS.cyan }}>
            3. TRADE
          </div>
          <div style={{ fontFamily: DIPLO_FONTS.body, fontSize: 25, fontWeight: 800, color: DIPLO_COLORS.white, marginTop: 4 }}>
            India became Qatar&apos;s <span style={{ color: QATAR_ACCENTS.cyan }}>2nd-largest trading partner</span> in 2025.
          </div>
        </div>

        {/* 4. BILATERAL TRADE (APPROX USD 13 BILLION) */}
        <div
          style={{
            padding: "18px 24px",
            borderRadius: 20,
            background: "rgba(5, 14, 36, 0.92)",
            border: `2px solid ${QATAR_ACCENTS.cyan}88`,
            opacity: c4,
            transform: `translateY(${(1 - c4) * 24}px)`,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 20, fontWeight: 900, letterSpacing: 1.8, color: QATAR_ACCENTS.cyan }}>
              4. BILATERAL TRADE
            </div>
            <div style={{ fontFamily: DIPLO_FONTS.body, fontSize: 23, fontWeight: 700, color: DIPLO_COLORS.textSecondary, marginTop: 4 }}>
              Total Bilateral Trade Volume
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 21, fontWeight: 900, color: DIPLO_COLORS.goldBright, letterSpacing: 1.4 }}>
              APPROXIMATELY
            </div>
            <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 38, fontWeight: 900, color: QATAR_ACCENTS.cyan }}>
              USD {tradeCounter} BILLION
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
