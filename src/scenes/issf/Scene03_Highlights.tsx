import React from "react";
import {
  AbsoluteFill,
  Img,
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
} from "../../components/IssfComponents";

const HIGHLIGHTS = [
  {
    label: "EVENT",
    value: "International Shooting Sport Federation (ISSF) Athlete of the Year Awards 2026",
    accent: ISSF_COLORS.goldBright,
  },
  {
    label: "HELD ON",
    value: "7 December 2026",
    accent: ISSF_COLORS.goldLight,
  },
  {
    label: "VENUE",
    value: "Spazio Novecento, Rome, Italy",
    accent: ISSF_COLORS.goldBright,
  },
  {
    label: "OCCASION",
    value: "ISSF World Cup Final 2026",
    accent: ISSF_COLORS.goldLight,
  },
] as const;

export const Scene03_Highlights: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerIn = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 120 },
  });
  const statIn = spring({
    frame: Math.max(0, frame - 96),
    fps,
    config: { damping: 16, stiffness: 115 },
  });

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, ${ISSF_COLORS.navyDeep} 0%, ${ISSF_COLORS.navyDark} 60%, ${ISSF_COLORS.navyMid} 100%)`,
      }}
    >
      <Img
        src={staticFile("assets/images/issf/rome_skyline.png")}
        style={{
          position: "absolute",
          bottom: 220,
          left: 0,
          width: "100%",
          height: 260,
          objectFit: "cover",
          opacity: 0.22,
        }}
      />

      <GoldenSpotlight x={540} y={320} radius={640} opacity={0.22} />
      <GoldenParticleField count={22} mode="ambient" />

      <div
        style={{
          position: "absolute",
          top: ISSF_SAFE.top + 10,
          left: ISSF_SAFE.left,
          right: ISSF_SAFE.right,
          bottom: ISSF_SAFE.bottom,
          display: "flex",
          flexDirection: "column",
          gap: 20,
        }}
      >
        {/* Title */}
        <div
          style={{
            textAlign: "center",
            opacity: headerIn,
            transform: `translateY(${(1 - headerIn) * 20}px)`,
          }}
        >
          <span
            style={{
              fontFamily: ISSF_FONTS.heading,
              fontSize: 22,
              fontWeight: 800,
              letterSpacing: 3,
              color: ISSF_COLORS.goldBright,
              textTransform: "uppercase",
            }}
          >
            EVENT OVERVIEW
          </span>
          <h2
            style={{
              margin: "6px 0 12px",
              fontFamily: ISSF_FONTS.heading,
              fontSize: 52,
              fontWeight: 900,
              color: ISSF_COLORS.white,
            }}
          >
            Key Highlights
          </h2>
          <GoldDivider width={300} delay={6} height={4} />
        </div>

        {/* Detail Cards */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 6 }}>
          {HIGHLIGHTS.map((item, idx) => {
            const p = spring({
              frame: Math.max(0, frame - (14 + idx * 18)),
              fps,
              config: { damping: 16, stiffness: 120 },
            });
            return (
              <div
                key={item.label}
                style={{
                  position: "relative",
                  overflow: "hidden",
                  borderRadius: 22,
                  padding: "20px 26px",
                  backgroundColor: ISSF_COLORS.panelBg,
                  border: `1.5px solid ${ISSF_COLORS.gold}66`,
                  borderLeft: `6px solid ${item.accent}`,
                  boxShadow: "0 12px 32px rgba(0,0,0,0.45)",
                  transform: `translateY(${(1 - p) * 24}px)`,
                  opacity: p,
                }}
              >
                <div
                  style={{
                    fontFamily: ISSF_FONTS.heading,
                    fontSize: 18,
                    fontWeight: 800,
                    letterSpacing: 2,
                    color: item.accent,
                    marginBottom: 6,
                  }}
                >
                  {item.label}
                </div>
                <div
                  style={{
                    fontFamily: ISSF_FONTS.body,
                    fontSize: idx === 0 ? 27 : 31,
                    fontWeight: 800,
                    lineHeight: 1.28,
                    color: ISSF_COLORS.white,
                  }}
                >
                  {item.value}
                </div>
                <MetallicSweep delay={18 + idx * 18} duration={32} opacity={0.6} />
              </div>
            );
          })}
        </div>

        {/* Bottom 2 Stat Pills: Total Awards & Awards Won by India */}
        <div
          style={{
            display: "flex",
            gap: 18,
            marginTop: 4,
            opacity: statIn,
            transform: `scale(${0.92 + 0.08 * statIn})`,
          }}
        >
          <div
            style={{
              flex: 1,
              borderRadius: 22,
              padding: "18px 20px",
              backgroundColor: ISSF_COLORS.panelGlass,
              border: `1.5px solid ${ISSF_COLORS.gold}77`,
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontFamily: ISSF_FONTS.heading,
                fontSize: 48,
                fontWeight: 900,
                color: ISSF_COLORS.goldBright,
                lineHeight: 1.05,
              }}
            >
              8
            </div>
            <div
              style={{
                fontFamily: ISSF_FONTS.body,
                fontSize: 20,
                fontWeight: 700,
                color: ISSF_COLORS.textSecondary,
                marginTop: 6,
              }}
            >
              Total Awards (6 Discipline + 2 People&apos;s Choice)
            </div>
          </div>

          <div
            style={{
              flex: 1,
              borderRadius: 22,
              padding: "18px 20px",
              background: `linear-gradient(135deg, rgba(245, 197, 66, 0.22), rgba(14, 37, 84, 0.92))`,
              border: `2px solid ${ISSF_COLORS.goldBright}`,
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontFamily: ISSF_FONTS.heading,
                fontSize: 48,
                fontWeight: 900,
                color: ISSF_COLORS.goldBright,
                lineHeight: 1.05,
              }}
            >
              3
            </div>
            <div
              style={{
                fontFamily: ISSF_FONTS.body,
                fontSize: 22,
                fontWeight: 800,
                color: ISSF_COLORS.white,
                marginTop: 6,
              }}
            >
              Awards Won by India
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
