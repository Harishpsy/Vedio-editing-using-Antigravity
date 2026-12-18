import React from "react";
import { AbsoluteFill, Img, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { DIPLO_COLORS, DIPLO_FONTS } from "../../theme/diplomacyPalette";
import { DiplomaticParticles, GoldDivider, MetallicSweep } from "../../components/DiplomacyComponents";
import { BHUTAN_SCENE_THEMES, BhutanTintedBackdrop } from "../../components/BhutanMalariaComponents";

export const Scene08_AboutWHO: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = BHUTAN_SCENE_THEMES.scene8;

  const headPop = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 16, stiffness: 105 } });
  const c1 = spring({ frame: Math.max(0, frame - 14), fps, config: { damping: 16, stiffness: 100 } });
  const c2 = spring({ frame: Math.max(0, frame - 34), fps, config: { damping: 16, stiffness: 100 } });
  const c3 = spring({ frame: Math.max(0, frame - 52), fps, config: { damping: 16, stiffness: 100 } });

  return (
    <AbsoluteFill>
      <BhutanTintedBackdrop src="assets/images/bhutan_malaria/scene08/geneva_switzerland.jpg" themeKey="scene8" />
      <DiplomaticParticles count={18} />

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
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", opacity: headPop }}>
          <div>
            <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 20, fontWeight: 900, letterSpacing: 2.2, color: DIPLO_COLORS.goldBright }}>
              STATIC GK • ORGANISATION PROFILE
            </div>
            <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 44, fontWeight: 900, color: DIPLO_COLORS.white }}>
              ABOUT WHO
            </div>
          </div>
          <div style={{ background: "rgba(255,255,255,0.94)", padding: "10px 18px", borderRadius: 14 }}>
            <Img src={staticFile("assets/images/bhutan_malaria/logos/who_logo.png")} style={{ height: 48, objectFit: "contain" }} />
          </div>
        </div>

        <GoldDivider width="100%" delay={8} />

        {/* ESTABLISHED & HEADQUARTERS */}
        <div style={{ display: "flex", gap: 18 }}>
          <div
            style={{
              flex: 0.85,
              padding: "22px 24px",
              borderRadius: 20,
              background: theme.cardBg,
              borderLeft: `6px solid ${DIPLO_COLORS.goldBright}`,
              border: `1.5px solid ${DIPLO_COLORS.gold}66`,
              opacity: c1,
            }}
          >
            <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 20, fontWeight: 900, letterSpacing: 1.8, color: DIPLO_COLORS.goldBright }}>
              ESTABLISHED
            </div>
            <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 44, fontWeight: 900, color: DIPLO_COLORS.white, marginTop: 8 }}>
              1948.
            </div>
          </div>

          <div
            style={{
              flex: 1.35,
              padding: "22px 24px",
              borderRadius: 20,
              background: theme.cardBg,
              borderLeft: `6px solid ${theme.accent}`,
              border: `1.5px solid ${theme.accent}66`,
              opacity: c2,
            }}
          >
            <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 20, fontWeight: 900, letterSpacing: 1.8, color: theme.accent }}>
              HEADQUARTERS
            </div>
            <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 32, fontWeight: 900, color: DIPLO_COLORS.white, marginTop: 8 }}>
              Geneva, Switzerland.
            </div>
          </div>
        </div>

        {/* DIRECTOR-GENERAL */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 24,
            padding: "24px 26px",
            borderRadius: 22,
            background: theme.cardBg,
            border: `2px solid ${DIPLO_COLORS.gold}88`,
            opacity: c3,
            transform: `translateY(${(1 - c3) * 20}px)`,
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: 170,
              height: 210,
              borderRadius: 16,
              overflow: "hidden",
              border: `2.5px solid ${DIPLO_COLORS.goldBright}`,
              flexShrink: 0,
            }}
          >
            <Img
              src={staticFile("assets/images/bhutan_malaria/scene08/tedros_who.jpg")}
              style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top center" }}
            />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 20, fontWeight: 900, letterSpacing: 1.8, color: DIPLO_COLORS.goldBright }}>
              DIRECTOR-GENERAL (DG)
            </div>
            <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 33, fontWeight: 900, color: DIPLO_COLORS.white, marginTop: 10, lineHeight: 1.2 }}>
              Dr. Tedros Adhanom Ghebreyesus.
            </div>
          </div>
          <MetallicSweep delay={58} duration={40} />
        </div>
      </div>

      {/* Bottom Area Strip: Geneva UN Health Hub */}
      <div
        style={{
          position: "absolute",
          bottom: 130,
          left: 48,
          right: 48,
          padding: "18px 26px",
          borderRadius: 20,
          background: theme.cardBg,
          border: `1.5px solid ${theme.accent}77`,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          opacity: c3,
        }}
      >
        <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 22, fontWeight: 800, color: DIPLO_COLORS.white }}>
          World Health Organization (WHO)
        </div>
        <div style={{ fontFamily: DIPLO_FONTS.mono, fontSize: 20, fontWeight: 800, color: theme.accent }}>
          GENEVA • EST. 1948
        </div>
      </div>
    </AbsoluteFill>
  );
};
