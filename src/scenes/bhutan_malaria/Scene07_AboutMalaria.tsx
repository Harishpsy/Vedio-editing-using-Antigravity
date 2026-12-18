import React from "react";
import { AbsoluteFill, Img, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { DIPLO_COLORS, DIPLO_FONTS } from "../../theme/diplomacyPalette";
import { DiplomaticParticles, GoldDivider, MetallicSweep } from "../../components/DiplomacyComponents";
import { BHUTAN_SCENE_THEMES, BhutanTintedBackdrop } from "../../components/BhutanMalariaComponents";

export const Scene07_AboutMalaria: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = BHUTAN_SCENE_THEMES.scene7;

  const headPop = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 16, stiffness: 105 } });
  const c1 = spring({ frame: Math.max(0, frame - 16), fps, config: { damping: 16, stiffness: 100 } });
  const c2 = spring({ frame: Math.max(0, frame - 46), fps, config: { damping: 16, stiffness: 100 } });

  const pulse = 1 + 0.05 * Math.sin(frame * 0.14);

  return (
    <AbsoluteFill>
      <BhutanTintedBackdrop src="assets/images/bhutan_malaria/scene07/anopheles_mosquito.jpg" themeKey="scene7" />
      <DiplomaticParticles count={20} />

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
        <div style={{ opacity: headPop }}>
          <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 20, fontWeight: 900, letterSpacing: 2.4, color: theme.accent }}>
            SCIENTIFIC BRIEF • STATIC GK
          </div>
          <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 44, fontWeight: 900, color: DIPLO_COLORS.white }}>
            ABOUT MALARIA
          </div>
        </div>

        <GoldDivider width="100%" delay={8} />

        {/* Macro Mosquito Card + Scientific Plasmodium Visual */}
        <div
          style={{
            display: "flex",
            gap: 20,
            padding: "20px",
            borderRadius: 22,
            background: theme.cardBg,
            border: `2px solid ${theme.accent}77`,
            opacity: c1,
          }}
        >
          <Img
            src={staticFile("assets/images/bhutan_malaria/scene07/anopheles_mosquito.jpg")}
            style={{
              width: 310,
              height: 230,
              borderRadius: 16,
              objectFit: "cover",
              border: `2px solid ${DIPLO_COLORS.gold}`,
            }}
          />

          {/* Scientific Plasmodium Parasite SVG */}
          <div
            style={{
              flex: 1,
              borderRadius: 16,
              background: "rgba(18, 4, 18, 0.8)",
              border: `1.5px solid ${theme.accent}55`,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: 14,
            }}
          >
            <svg width={150} height={130} viewBox="0 0 150 130" style={{ transform: `scale(${pulse})` }}>
              <circle cx={75} cy={65} r={46} fill="rgba(244, 114, 182, 0.16)" stroke="#F472B6" strokeWidth={2} strokeDasharray="6 4" />
              <ellipse cx={75} cy={65} rx={30} ry={14} transform="rotate(-25 75 65)" fill="#F472B6" opacity={0.85} />
              <circle cx={66} cy={62} r={7} fill="#FDE68A" />
              <circle cx={88} cy={70} r={4} fill="#38BDF8" />
            </svg>
            <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 18, fontWeight: 900, color: theme.accent, letterSpacing: 1.2 }}>
              PLASMODIUM PARASITE
            </div>
          </div>
        </div>

        {/* CAUSE */}
        <div
          style={{
            padding: "22px 26px",
            borderRadius: 20,
            background: theme.cardBg,
            borderLeft: `6px solid ${DIPLO_COLORS.goldBright}`,
            border: `1.5px solid ${DIPLO_COLORS.gold}66`,
            opacity: c1,
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 20, fontWeight: 900, letterSpacing: 2, color: DIPLO_COLORS.goldBright }}>
            CAUSE
          </div>
          <div style={{ fontFamily: DIPLO_FONTS.body, fontSize: 27, fontWeight: 800, color: DIPLO_COLORS.white, marginTop: 6, lineHeight: 1.32 }}>
            <span style={{ color: theme.accent }}>Plasmodium</span> parasites transmitted by infected female{" "}
            <span style={{ color: DIPLO_COLORS.goldBright }}>Anopheles</span> mosquitoes.
          </div>
          <MetallicSweep delay={20} duration={40} />
        </div>
      </div>

      {/* Bottom Area Strip: WORLD MALARIA DAY */}
      <div
        style={{
          position: "absolute",
          bottom: 130,
          left: 48,
          right: 48,
          padding: "22px 28px",
          borderRadius: 22,
          background: theme.cardBg,
          border: `2px solid ${DIPLO_COLORS.goldBright}`,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          opacity: c2,
          transform: `translateY(${(1 - c2) * 22}px)`,
        }}
      >
        <div>
          <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 20, fontWeight: 900, letterSpacing: 2, color: DIPLO_COLORS.goldBright }}>
            WORLD MALARIA DAY
          </div>
          <div style={{ fontFamily: DIPLO_FONTS.body, fontSize: 22, fontWeight: 700, color: DIPLO_COLORS.textSecondary, marginTop: 4 }}>
            Annual Global Health Observance
          </div>
        </div>
        <div
          style={{
            padding: "12px 26px",
            borderRadius: 14,
            background: DIPLO_COLORS.goldBright,
            color: "#1F071D",
            fontFamily: DIPLO_FONTS.heading,
            fontSize: 32,
            fontWeight: 900,
          }}
        >
          25 April
        </div>
      </div>
    </AbsoluteFill>
  );
};
