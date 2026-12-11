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
  AnimatedTrophy3D,
  GoldDivider,
  GoldenParticleField,
  GoldenSpotlight,
  MetallicSweep,
} from "../../components/IssfComponents";

export const Scene02_Achievement: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const photoScale = interpolate(frame, [0, 210], [1.02, 1.09], {
    extrapolateRight: "clamp",
  });
  const card1 = spring({
    frame: Math.max(0, frame - 22),
    fps,
    config: { damping: 16, stiffness: 115 },
  });
  const card2 = spring({
    frame: Math.max(0, frame - 82),
    fps,
    config: { damping: 16, stiffness: 115 },
  });

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(170deg, ${ISSF_COLORS.navyDeep} 0%, ${ISSF_COLORS.navyDark} 48%, ${ISSF_COLORS.navyMid} 100%)`,
      }}
    >
      <GoldenSpotlight x={540} y={390} radius={680} opacity={0.30} />
      <GoldenParticleField count={36} mode="ascend" opacityScale={1.1} />

      <div
        style={{
          position: "absolute",
          top: ISSF_SAFE.top + 16,
          left: ISSF_SAFE.left,
          right: ISSF_SAFE.right,
          bottom: ISSF_SAFE.bottom,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "flex-start",
          gap: 24,
        }}
      >
        {/* Top Highlighted Portrait */}
        <div
          style={{
            position: "relative",
            width: 390,
            height: 390,
            borderRadius: 36,
            padding: 6,
            background: `linear-gradient(135deg, ${ISSF_COLORS.goldLight}, ${ISSF_COLORS.goldBright}, ${ISSF_COLORS.gold})`,
            boxShadow: `0 20px 54px rgba(0,0,0,0.6), 0 0 40px rgba(245,197,66,0.3)`,
          }}
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              borderRadius: 30,
              overflow: "hidden",
              backgroundColor: ISSF_COLORS.navyDeep,
            }}
          >
            <Img
              src={staticFile("assets/images/issf/esha_singh_award.png")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "50% 15%",
                transform: `scale(${photoScale})`,
              }}
            />
          </div>
          <MetallicSweep delay={12} duration={36} repeatEvery={90} />

          {/* Name Pill */}
          <div
            style={{
              position: "absolute",
              bottom: -20,
              left: "50%",
              transform: "translateX(-50%)",
              backgroundColor: ISSF_COLORS.goldBright,
              padding: "8px 34px",
              borderRadius: 999,
              boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
              whiteSpace: "nowrap",
            }}
          >
            <span
              style={{
                fontFamily: ISSF_FONTS.heading,
                fontSize: 30,
                fontWeight: 900,
                color: ISSF_COLORS.navyDeep,
              }}
            >
              ESHA SINGH (INDIA)
            </span>
          </div>
        </div>

        <div style={{ marginTop: 14, textAlign: "center" }}>
          <span
            style={{
              fontFamily: ISSF_FONTS.heading,
              fontSize: 24,
              fontWeight: 800,
              letterSpacing: 3,
              color: ISSF_COLORS.goldLight,
              textTransform: "uppercase",
            }}
          >
            DOUBLE HONOUR AT ROME
          </span>
          <GoldDivider width={320} delay={10} height={3} style={{ marginTop: 10 }} />
        </div>

        {/* Award 1 */}
        <div
          style={{
            width: "100%",
            position: "relative",
            overflow: "hidden",
            borderRadius: 26,
            padding: "24px 28px",
            background: `linear-gradient(135deg, rgba(14, 37, 84, 0.94), rgba(6, 18, 44, 0.96))`,
            border: `2.5px solid ${ISSF_COLORS.goldBright}`,
            boxShadow: `0 16px 40px rgba(0, 0, 0, 0.55), 0 0 28px rgba(245, 197, 66, 0.22)`,
            display: "flex",
            alignItems: "center",
            gap: 22,
            transform: `translateX(${(1 - card1) * -70}px) scale(${0.92 + 0.08 * card1})`,
            opacity: card1,
          }}
        >
          <AnimatedTrophy3D size={92} delay={22} />
          <div style={{ flex: 1 }}>
            <div
              style={{
                fontFamily: ISSF_FONTS.heading,
                fontSize: 18,
                fontWeight: 800,
                letterSpacing: 2,
                color: ISSF_COLORS.goldLight,
                textTransform: "uppercase",
                marginBottom: 6,
              }}
            >
              AWARD 01 • DISCIPLINE WINNER
            </div>
            <div
              style={{
                fontFamily: ISSF_FONTS.heading,
                fontSize: 34,
                fontWeight: 900,
                lineHeight: 1.2,
                color: ISSF_COLORS.white,
              }}
            >
              Pistol Women Athlete of the Year 2026
            </div>
          </div>
          <MetallicSweep delay={30} duration={36} />
        </div>

        {/* Award 2 */}
        <div
          style={{
            width: "100%",
            position: "relative",
            overflow: "hidden",
            borderRadius: 26,
            padding: "24px 28px",
            background: `linear-gradient(135deg, rgba(157, 23, 77, 0.28), rgba(14, 37, 84, 0.94))`,
            border: `2.5px solid ${ISSF_COLORS.goldBright}`,
            boxShadow: `0 16px 40px rgba(0, 0, 0, 0.55), 0 0 28px rgba(245, 197, 66, 0.22)`,
            display: "flex",
            alignItems: "center",
            gap: 22,
            transform: `translateX(${(1 - card2) * 70}px) scale(${0.92 + 0.08 * card2})`,
            opacity: card2,
          }}
        >
          <AnimatedTrophy3D size={92} delay={82} />
          <div style={{ flex: 1 }}>
            <div
              style={{
                fontFamily: ISSF_FONTS.heading,
                fontSize: 18,
                fontWeight: 800,
                letterSpacing: 2,
                color: ISSF_COLORS.goldLight,
                textTransform: "uppercase",
                marginBottom: 6,
              }}
            >
              AWARD 02 • 4,164 VOTES
            </div>
            <div
              style={{
                fontFamily: ISSF_FONTS.heading,
                fontSize: 34,
                fontWeight: 900,
                lineHeight: 1.2,
                color: ISSF_COLORS.white,
              }}
            >
              People&apos;s Choice Award – Women
            </div>
          </div>
          <MetallicSweep delay={90} duration={36} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
