import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { DIPLO_COLORS, DIPLO_FONTS } from "../../theme/diplomacyPalette";
import { DiplomaticParticles, GoldDivider } from "../../components/DiplomacyComponents";
import { BHUTAN_SCENE_THEMES, BhutanTintedBackdrop } from "../../components/BhutanMalariaComponents";

export const Scene05_Timeline: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = BHUTAN_SCENE_THEMES.scene5;

  const headPop = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 16, stiffness: 105 } });
  const m1 = spring({ frame: Math.max(0, frame - 16), fps, config: { damping: 16, stiffness: 100 } });
  const m2 = spring({ frame: Math.max(0, frame - 44), fps, config: { damping: 16, stiffness: 100 } });
  const m3 = spring({ frame: Math.max(0, frame - 74), fps, config: { damping: 16, stiffness: 100 } });
  const m4 = spring({ frame: Math.max(0, frame - 102), fps, config: { damping: 16, stiffness: 100 } });

  const caseCounter = Math.round(
    interpolate(frame, [48, 86], [0, 40000], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
  ).toLocaleString("en-US");

  const milestones = [
    { year: "1964", text: "National Malaria Eradication Programme (NMEP) launched.", prog: m1, color: DIPLO_COLORS.goldBright },
    { year: "1994", text: `Cases peaked at nearly ${caseCounter}.`, prog: m2, color: "#FB7185" },
    { year: "2010", text: "National strategy adopted.", prog: m3, color: "#38BDF8" },
    { year: "2021", text: "Last indigenous case recorded.", prog: m4, color: "#34D399" },
  ];

  return (
    <AbsoluteFill>
      <BhutanTintedBackdrop src="assets/images/bhutan_malaria/scene05/bhutan_rural_valley.jpg" themeKey="scene5" />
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
            HISTORICAL MILESTONES (1964 – 2021)
          </div>
          <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 44, fontWeight: 900, color: DIPLO_COLORS.white }}>
            SIX-DECADE PROGRESS
          </div>
        </div>

        <GoldDivider width="100%" delay={8} />

        {/* 4 Chronological Timeline Cards */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {milestones.map((m, idx) => (
            <div
              key={idx}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 20,
                padding: "18px 24px",
                borderRadius: 20,
                background: theme.cardBg,
                borderLeft: `7px solid ${m.color}`,
                border: `1.5px solid ${m.color}66`,
                boxShadow: "0 16px 36px rgba(0,0,0,0.6)",
                opacity: m.prog,
                transform: `translateX(${(1 - m.prog) * 34}px)`,
              }}
            >
              <div
                style={{
                  minWidth: 112,
                  padding: "10px 14px",
                  borderRadius: 14,
                  background: "rgba(0,0,0,0.45)",
                  border: `1.5px solid ${m.color}`,
                  textAlign: "center",
                  fontFamily: DIPLO_FONTS.heading,
                  fontSize: 30,
                  fontWeight: 900,
                  color: m.color,
                }}
              >
                {m.year}
              </div>
              <div style={{ fontFamily: DIPLO_FONTS.body, fontSize: 25, fontWeight: 800, color: DIPLO_COLORS.white, lineHeight: 1.3 }}>
                {m.text}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Area Strip: 60-Year Trajectory Summary */}
      <div
        style={{
          position: "absolute",
          bottom: 130,
          left: 48,
          right: 48,
          padding: "20px 28px",
          borderRadius: 20,
          background: theme.cardBg,
          border: `2px solid ${DIPLO_COLORS.gold}88`,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          opacity: m4,
        }}
      >
        <div>
          <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 20, fontWeight: 900, color: DIPLO_COLORS.goldBright, letterSpacing: 1.8 }}>
            60-YEAR REDUCTION
          </div>
          <div style={{ fontFamily: DIPLO_FONTS.body, fontSize: 24, fontWeight: 800, color: DIPLO_COLORS.white, marginTop: 4 }}>
            ~40,000 Cases (1994) → 0 Indigenous Cases
          </div>
        </div>
        <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 32, fontWeight: 900, color: "#34D399" }}>
          100% ELIMINATED
        </div>
      </div>
    </AbsoluteFill>
  );
};
