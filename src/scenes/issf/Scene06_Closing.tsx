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

export const Scene06_Closing: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const photoIn = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 15, stiffness: 105 },
  });
  const photoZoom = interpolate(frame, [0, 240], [1.0, 1.09], {
    extrapolateRight: "clamp",
  });
  const textIn = spring({
    frame: Math.max(0, frame - 22),
    fps,
    config: { damping: 16, stiffness: 115 },
  });
  const endTagIn = spring({
    frame: Math.max(0, frame - 60),
    fps,
    config: { damping: 16, stiffness: 115 },
  });

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 35%, ${ISSF_COLORS.navyMid} 0%, ${ISSF_COLORS.navyDark} 55%, ${ISSF_COLORS.navyDeep} 100%)`,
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
          opacity: 0.2,
        }}
      />

      <GoldenSpotlight x={540} y={480} radius={800} opacity={0.36} />
      <GoldenParticleField count={40} mode="ascend" opacityScale={1.2} />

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
          justifyContent: "center",
          gap: 24,
        }}
      >
        {/* Award-winning Portrait */}
        <div
          style={{
            position: "relative",
            width: 470,
            height: 470,
            borderRadius: "50%",
            padding: 8,
            background: `linear-gradient(135deg, ${ISSF_COLORS.goldLight}, ${ISSF_COLORS.goldBright}, ${ISSF_COLORS.gold})`,
            boxShadow: `0 0 64px rgba(245, 197, 66, 0.45), 0 24px 60px rgba(0,0,0,0.65)`,
            transform: `scale(${photoIn})`,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              borderRadius: "50%",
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
                objectPosition: "50% 16%",
                transform: `scale(${photoZoom})`,
              }}
            />
          </div>
          <MetallicSweep delay={16} duration={40} repeatEvery={90} />
        </div>

        {/* Congratulations Headline */}
        <div
          style={{
            textAlign: "center",
            opacity: textIn,
            transform: `translateY(${(1 - textIn) * 24}px)`,
          }}
        >
          <h2
            style={{
              margin: 0,
              fontFamily: ISSF_FONTS.heading,
              fontSize: 56,
              fontWeight: 900,
              lineHeight: 1.12,
              color: ISSF_COLORS.goldBright,
              textShadow: "0 6px 24px rgba(0,0,0,0.7)",
            }}
          >
            Congratulations, Esha Singh!
          </h2>
          <GoldDivider width={440} delay={28} height={4} style={{ marginTop: 14 }} />
        </div>

        {/* Golden Trophy + Closing Statement */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 16,
            opacity: endTagIn,
            transform: `scale(${0.92 + 0.08 * endTagIn})`,
          }}
        >
          <AnimatedTrophy3D size={146} delay={36} />

          <div
            style={{
              padding: "18px 34px",
              borderRadius: 999,
              background: `linear-gradient(90deg, ${ISSF_COLORS.navyMid}, rgba(245, 197, 66, 0.25), ${ISSF_COLORS.navyMid})`,
              border: `2px solid ${ISSF_COLORS.goldBright}`,
              boxShadow: "0 12px 32px rgba(0,0,0,0.5)",
              textAlign: "center",
            }}
          >
            <span
              style={{
                fontFamily: ISSF_FONTS.heading,
                fontSize: 32,
                fontWeight: 900,
                color: ISSF_COLORS.white,
              }}
            >
              A Proud Moment for Indian Shooting!
            </span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
