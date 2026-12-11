import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { ISSF_COLORS, ISSF_FONTS, ISSF_SAFE } from "../../theme/issfPalette";
import {
  GoldDivider,
  GoldenParticleField,
  GoldenSpotlight,
  MetallicSweep,
  ShootingTargetSVG,
} from "../../components/IssfComponents";

const PROFILE_FACTS = [
  { label: "WORLD RANKING", value: "No. 1 in Women's 25m Pistol" },
  { label: "ISSF WORLD CUP 2026 (MUNICH)", value: "Gold Medal" },
  { label: "WORLD RECORDS", value: "Senior & Junior (43 Hits)" },
  { label: "OLYMPIC PARTICIPATION", value: "Paris Olympics 2024" },
  {
    label: "HISTORIC ACHIEVEMENT",
    value: "Youngest Senior Women's 10m Air Pistol National Champion at Age 13 (2018)",
  },
  { label: "HONOUR", value: "Arjuna Award 2023" },
] as const;

export const Scene05_About: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const photoPan = interpolate(frame, [0, 240], [1.0, 1.08], {
    extrapolateRight: "clamp",
  });
  const headerIn = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 120 },
  });

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(170deg, ${ISSF_COLORS.navyDeep} 0%, ${ISSF_COLORS.navyDark} 50%, ${ISSF_COLORS.navyMid} 100%)`,
      }}
    >
      <GoldenSpotlight x={280} y={320} radius={620} opacity={0.26} />
      <GoldenParticleField count={24} mode="ambient" />

      {/* Animated Shooting Target behind aiming photo */}
      <div style={{ position: "absolute", top: 150, right: 30 }}>
        <ShootingTargetSVG size={300} opacity={0.22} />
      </div>

      <div
        style={{
          position: "absolute",
          top: ISSF_SAFE.top + 8,
          left: ISSF_SAFE.left,
          right: ISSF_SAFE.right,
          bottom: ISSF_SAFE.bottom,
          display: "flex",
          flexDirection: "column",
          gap: 16,
        }}
      >
        {/* Top Row: Aiming Photo + Title */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 22,
            opacity: headerIn,
            transform: `translateY(${(1 - headerIn) * 18}px)`,
          }}
        >
          <div
            style={{
              width: 300,
              height: 280,
              borderRadius: 24,
              overflow: "hidden",
              border: `3px solid ${ISSF_COLORS.goldBright}`,
              boxShadow: "0 14px 36px rgba(0,0,0,0.55)",
              flexShrink: 0,
            }}
          >
            <Img
              src={staticFile("assets/images/issf/esha_singh_aiming.png")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "50% 10%",
                transform: `scale(${photoPan})`,
              }}
            />
          </div>

          <div style={{ flex: 1 }}>
            <div
              style={{
                fontFamily: ISSF_FONTS.heading,
                fontSize: 20,
                fontWeight: 800,
                letterSpacing: 2.2,
                color: ISSF_COLORS.goldBright,
                textTransform: "uppercase",
              }}
            >
              CHAMPION PROFILE
            </div>
            <h2
              style={{
                margin: "6px 0 12px",
                fontFamily: ISSF_FONTS.heading,
                fontSize: 42,
                fontWeight: 900,
                lineHeight: 1.1,
                color: ISSF_COLORS.white,
              }}
            >
              About Esha Singh
            </h2>
            <GoldDivider width={220} delay={8} height={3} />
          </div>
        </div>

        {/* Clean Uncluttered Fact Cards */}
        <div style={{ display: "flex", flexDirection: "column", gap: 13, marginTop: 4 }}>
          {PROFILE_FACTS.map((fact, idx) => {
            const p = spring({
              frame: Math.max(0, frame - (16 + idx * 18)),
              fps,
              config: { damping: 16, stiffness: 120 },
            });
            return (
              <div
                key={fact.label}
                style={{
                  position: "relative",
                  overflow: "hidden",
                  borderRadius: 18,
                  padding: "14px 22px",
                  backgroundColor: ISSF_COLORS.panelBg,
                  border: `1.5px solid ${ISSF_COLORS.gold}55`,
                  borderLeft: `5px solid ${ISSF_COLORS.goldBright}`,
                  transform: `translateY(${(1 - p) * 20}px)`,
                  opacity: p,
                }}
              >
                <div
                  style={{
                    fontFamily: ISSF_FONTS.heading,
                    fontSize: 17,
                    fontWeight: 800,
                    letterSpacing: 1.8,
                    color: ISSF_COLORS.goldLight,
                    marginBottom: 4,
                  }}
                >
                  {fact.label}
                </div>
                <div
                  style={{
                    fontFamily: ISSF_FONTS.body,
                    fontSize: idx === 4 ? 24 : 28,
                    fontWeight: 800,
                    lineHeight: 1.24,
                    color: ISSF_COLORS.white,
                  }}
                >
                  {fact.value}
                </div>
                <MetallicSweep delay={22 + idx * 18} duration={32} opacity={0.45} />
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
