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

const WINNERS = [
  { cat: "Rifle Women", winner: "Jeanette Hegg Duestad (Norway)", highlight: false },
  { cat: "Rifle Men", winner: "Sheng Lihao (China)", highlight: false },
  { cat: "Pistol Women", winner: "Esha Singh (India)", highlight: true },
  { cat: "Pistol Men", winner: "Florian Peter (Germany)", highlight: false },
  { cat: "Shotgun Women", winner: "Jessica Rossi (Italy)", highlight: false },
  { cat: "Shotgun Men", winner: "Abdulrahman Alfaihan (Kuwait)", highlight: false },
  { cat: "People's Choice Women", winner: "Esha Singh (India) • 4,164 Votes", highlight: true },
] as const;

export const Scene04_Winners: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerIn = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 120 },
  });

  const shahuIn = spring({
    frame: Math.max(0, frame - 130),
    fps,
    config: { damping: 15, stiffness: 110 },
  });

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(175deg, ${ISSF_COLORS.navyDeep} 0%, ${ISSF_COLORS.navyDark} 55%, ${ISSF_COLORS.navyMid} 100%)`,
      }}
    >
      <GoldenSpotlight x={540} y={520} radius={700} opacity={0.22} />
      <GoldenParticleField count={26} mode="ascend" />

      <div
        style={{
          position: "absolute",
          top: ISSF_SAFE.top + 8,
          left: ISSF_SAFE.left,
          right: ISSF_SAFE.right,
          bottom: ISSF_SAFE.bottom,
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        <div
          style={{
            textAlign: "center",
            opacity: headerIn,
            transform: `translateY(${(1 - headerIn) * 18}px)`,
          }}
        >
          <span
            style={{
              fontFamily: ISSF_FONTS.heading,
              fontSize: 21,
              fontWeight: 800,
              letterSpacing: 2.6,
              color: ISSF_COLORS.goldBright,
              textTransform: "uppercase",
            }}
          >
            GLOBAL HONOURS
          </span>
          <h2
            style={{
              margin: "4px 0 10px",
              fontFamily: ISSF_FONTS.heading,
              fontSize: 44,
              fontWeight: 900,
              color: ISSF_COLORS.white,
            }}
          >
            ISSF 2026 Award Winners
          </h2>
          <GoldDivider width={320} delay={6} height={3} />
        </div>

        {/* Horizontal Reveal List */}
        <div style={{ display: "flex", flexDirection: "column", gap: 11, marginTop: 4 }}>
          {WINNERS.map((row, idx) => {
            const p = spring({
              frame: Math.max(0, frame - (12 + idx * 14)),
              fps,
              config: { damping: 17, stiffness: 130 },
            });
            const fromDir = idx % 2 === 0 ? -1 : 1;

            return (
              <div
                key={row.cat}
                style={{
                  position: "relative",
                  overflow: "hidden",
                  borderRadius: 16,
                  padding: row.highlight ? "15px 20px" : "12px 20px",
                  background: row.highlight
                    ? `linear-gradient(90deg, rgba(245, 197, 66, 0.28), rgba(14, 37, 84, 0.94))`
                    : ISSF_COLORS.panelBg,
                  border: row.highlight
                    ? `2px solid ${ISSF_COLORS.goldBright}`
                    : `1px solid ${ISSF_COLORS.gold}44`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 14,
                  transform: `translateX(${(1 - p) * 60 * fromDir}px)`,
                  opacity: p,
                  boxShadow: row.highlight ? `0 0 24px rgba(245, 197, 66, 0.25)` : "none",
                }}
              >
                <span
                  style={{
                    fontFamily: ISSF_FONTS.heading,
                    fontSize: 21,
                    fontWeight: 800,
                    color: row.highlight ? ISSF_COLORS.goldLight : ISSF_COLORS.textMuted,
                    whiteSpace: "nowrap",
                  }}
                >
                  {row.cat}
                </span>
                <span
                  style={{
                    fontFamily: ISSF_FONTS.body,
                    fontSize: row.highlight ? 25 : 23,
                    fontWeight: row.highlight ? 900 : 700,
                    color: row.highlight ? ISSF_COLORS.goldBright : ISSF_COLORS.white,
                    textAlign: "right",
                  }}
                >
                  {row.winner}
                </span>
                {row.highlight && <MetallicSweep delay={20 + idx * 14} duration={36} />}
              </div>
            );
          })}
        </div>

        {/* Shahu Tushar Mane Featured Card */}
        <div
          style={{
            marginTop: 6,
            position: "relative",
            overflow: "hidden",
            borderRadius: 24,
            padding: "16px 20px",
            background: `linear-gradient(135deg, rgba(14, 37, 84, 0.96), rgba(245, 197, 66, 0.18))`,
            border: `2.5px solid ${ISSF_COLORS.goldBright}`,
            boxShadow: `0 14px 36px rgba(0,0,0,0.55), 0 0 28px rgba(245,197,66,0.22)`,
            display: "flex",
            alignItems: "center",
            gap: 20,
            transform: `translateX(${(1 - shahuIn) * 80}px)`,
            opacity: shahuIn,
          }}
        >
          <div
            style={{
              width: 145,
              height: 145,
              borderRadius: 20,
              overflow: "hidden",
              border: `2px solid ${ISSF_COLORS.goldLight}`,
              flexShrink: 0,
            }}
          >
            <Img
              src={staticFile("assets/images/issf/shahu_tushar_mane.png")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "50% 18%",
              }}
            />
          </div>
          <div style={{ flex: 1 }}>
            <div
              style={{
                fontFamily: ISSF_FONTS.heading,
                fontSize: 18,
                fontWeight: 800,
                letterSpacing: 1.8,
                color: ISSF_COLORS.goldLight,
                textTransform: "uppercase",
                marginBottom: 4,
              }}
            >
              PEOPLE&apos;S CHOICE AWARD – MEN
            </div>
            <div
              style={{
                fontFamily: ISSF_FONTS.heading,
                fontSize: 31,
                fontWeight: 900,
                color: ISSF_COLORS.white,
                lineHeight: 1.15,
              }}
            >
              Shahu Tushar Mane (India)
            </div>
            <div
              style={{
                fontFamily: ISSF_FONTS.body,
                fontSize: 24,
                fontWeight: 800,
                color: ISSF_COLORS.goldBright,
                marginTop: 6,
              }}
            >
              3,001 Votes
            </div>
          </div>
          <MetallicSweep delay={140} duration={36} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
