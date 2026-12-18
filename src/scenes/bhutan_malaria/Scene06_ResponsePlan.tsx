import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { DIPLO_COLORS, DIPLO_FONTS } from "../../theme/diplomacyPalette";
import { DiplomaticParticles, GoldDivider, MetallicSweep } from "../../components/DiplomacyComponents";
import { BHUTAN_SCENE_THEMES, BhutanTintedBackdrop } from "../../components/BhutanMalariaComponents";

export const Scene06_ResponsePlan: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = BHUTAN_SCENE_THEMES.scene6;

  const headPop = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 16, stiffness: 105 } });
  const s1 = spring({ frame: Math.max(0, frame - 16), fps, config: { damping: 16, stiffness: 100 } });
  const s2 = spring({ frame: Math.max(0, frame - 36), fps, config: { damping: 16, stiffness: 100 } });
  const s3 = spring({ frame: Math.max(0, frame - 58), fps, config: { damping: 16, stiffness: 100 } });
  const roadPop = spring({ frame: Math.max(0, frame - 84), fps, config: { damping: 16, stiffness: 100 } });

  const steps = [
    { num: "1", text: "Free treatment.", color: "#34D399", prog: s1 },
    { num: "2", text: "Household screening – Day 1.", color: "#38BDF8", prog: s2 },
    { num: "3", text: "24–48 hours for investigations within 1–3 days.", color: DIPLO_COLORS.goldBright, prog: s3 },
  ];

  return (
    <AbsoluteFill>
      <BhutanTintedBackdrop src="assets/images/bhutan_malaria/scene06/lab_microscopy.jpg" themeKey="scene6" />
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
            SURVEILLANCE & STRATEGY
          </div>
          <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 40, fontWeight: 900, color: DIPLO_COLORS.white }}>
            MALARIA RESPONSE & FUTURE PLAN
          </div>
        </div>

        <GoldDivider width="100%" delay={8} />

        {/* 1-2-3 RESPONSE */}
        <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 22, fontWeight: 900, letterSpacing: 2, color: DIPLO_COLORS.goldBright }}>
          1–2–3 RESPONSE
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {steps.map((st, idx) => (
            <div
              key={idx}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 20,
                padding: "20px 24px",
                borderRadius: 20,
                background: theme.cardBg,
                borderLeft: `7px solid ${st.color}`,
                border: `1.5px solid ${st.color}66`,
                opacity: st.prog,
                transform: `translateX(${(1 - st.prog) * 32}px)`,
              }}
            >
              <div
                style={{
                  width: 60,
                  height: 60,
                  borderRadius: "50%",
                  background: st.color,
                  color: "#040A1A",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: DIPLO_FONTS.heading,
                  fontSize: 30,
                  fontWeight: 900,
                  flexShrink: 0,
                }}
              >
                {st.num}
              </div>
              <div style={{ fontFamily: DIPLO_FONTS.body, fontSize: 27, fontWeight: 800, color: DIPLO_COLORS.white, lineHeight: 1.3 }}>
                {st.text}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Area Strip: ROADMAP 2026-2030 */}
      <div
        style={{
          position: "absolute",
          bottom: 130,
          left: 48,
          right: 48,
          padding: "24px 28px",
          borderRadius: 22,
          background: theme.cardBg,
          border: `2px solid ${DIPLO_COLORS.goldBright}`,
          boxShadow: "0 20px 44px rgba(0,0,0,0.65)",
          opacity: roadPop,
          transform: `translateY(${(1 - roadPop) * 24}px)`,
          overflow: "hidden",
        }}
      >
        <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 20, fontWeight: 900, letterSpacing: 2, color: DIPLO_COLORS.goldBright }}>
          ROADMAP
        </div>
        <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 32, fontWeight: 900, color: DIPLO_COLORS.white, marginTop: 6 }}>
          National Strategic Plan (2026–2030).
        </div>
        <MetallicSweep delay={92} duration={40} />
      </div>
    </AbsoluteFill>
  );
};
