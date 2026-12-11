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
  ShootingTargetSVG,
} from "../../components/IssfComponents";

export const Scene01_Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const photoZoom = interpolate(frame, [0, 150], [1.0, 1.12], {
    extrapolateRight: "clamp",
  });
  const photoEntry = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 16, stiffness: 100 },
  });
  const titleEntry = spring({
    frame: Math.max(0, frame - 16),
    fps,
    config: { damping: 16, stiffness: 120 },
  });

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 28%, ${ISSF_COLORS.navyMid} 0%, ${ISSF_COLORS.navyDark} 55%, ${ISSF_COLORS.navyDeep} 100%)`,
      }}
    >
      {/* Subtle Rome Stage Backdrop */}
      <Img
        src={staticFile("assets/images/issf/rome_awards_stage.png")}
        style={{
          position: "absolute",
          bottom: 240,
          left: 0,
          width: "100%",
          height: 460,
          objectFit: "cover",
          opacity: 0.16,
        }}
      />

      <GoldenSpotlight x={540} y={480} radius={760} opacity={0.34} />
      <GoldenParticleField count={28} mode="ascend" />

      {/* Background rotating target */}
      <div style={{ position: "absolute", top: 210, left: 370 }}>
        <ShootingTargetSVG size={340} opacity={0.14} />
      </div>

      {/* Main Safe Content */}
      <div
        style={{
          position: "absolute",
          top: ISSF_SAFE.top + 20,
          left: ISSF_SAFE.left,
          right: ISSF_SAFE.right,
          bottom: ISSF_SAFE.bottom,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 26,
        }}
      >
        {/* Top Trophy + Badge */}
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <AnimatedTrophy3D size={116} delay={4} />
        </div>

        {/* Esha Singh Portrait with Smooth Camera Zoom */}
        <div
          style={{
            position: "relative",
            width: 500,
            height: 500,
            borderRadius: "50%",
            padding: 8,
            background: `linear-gradient(135deg, ${ISSF_COLORS.goldLight}, ${ISSF_COLORS.goldBright}, ${ISSF_COLORS.gold})`,
            boxShadow: `0 0 60px rgba(245, 197, 66, 0.42), 0 24px 60px rgba(0,0,0,0.65)`,
            transform: `scale(${photoEntry})`,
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
                objectPosition: "50% 18%",
                transform: `scale(${photoZoom})`,
              }}
            />
          </div>
          <MetallicSweep delay={22} duration={42} />
        </div>

        {/* Headline */}
        <div
          style={{
            textAlign: "center",
            transform: `translateY(${(1 - titleEntry) * 28}px)`,
            opacity: titleEntry,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 14,
          }}
        >
          <div
            style={{
              padding: "8px 24px",
              borderRadius: 999,
              backgroundColor: "rgba(245, 197, 66, 0.16)",
              border: `1.5px solid ${ISSF_COLORS.goldBright}`,
            }}
          >
            <span
              style={{
                fontFamily: ISSF_FONTS.heading,
                fontSize: 22,
                fontWeight: 800,
                letterSpacing: 2.2,
                color: ISSF_COLORS.goldLight,
                textTransform: "uppercase",
              }}
            >
              ISSF ATHLETE OF THE YEAR AWARDS 2026
            </span>
          </div>

          <h1
            style={{
              margin: 0,
              fontFamily: ISSF_FONTS.heading,
              fontSize: 58,
              fontWeight: 900,
              lineHeight: 1.12,
              color: ISSF_COLORS.white,
              textShadow: "0 6px 24px rgba(0, 0, 0, 0.7)",
            }}
          >
            Esha Singh Wins Big at{" "}
            <span style={{ color: ISSF_COLORS.goldBright }}>ISSF Awards 2026!</span>
          </h1>

          <GoldDivider width={420} delay={24} height={4} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
