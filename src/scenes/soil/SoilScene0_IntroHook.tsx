import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SOIL_COLORS, SOIL_FONTS, SOIL_SAFE } from "../../theme/soilPalette";
import { ParticleField3D } from "../../components/SoilCinematic3D";

export const SoilScene0_IntroHook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoProg = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 115 },
  });
  const badgeProg = spring({
    frame: Math.max(0, frame - 12),
    fps,
    config: { damping: 15, stiffness: 120 },
  });
  const titleProg = spring({
    frame: Math.max(0, frame - 24),
    fps,
    config: { damping: 14, stiffness: 110 },
  });

  const ringRot = interpolate(frame, [0, 105], [0, 90]);
  const sweepX = interpolate(frame, [16, 70], [-240, 1120], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Smooth zoom-dive transition into Scene 1's falling soil
  const exitZoom = interpolate(frame, [86, 105], [1, 1.24], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const exitOpacity = interpolate(frame, [90, 105], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 38%, #1E5E38 0%, #0F291A 45%, ${SOIL_COLORS.earthDark} 100%)`,
        transform: `scale(${exitZoom})`,
        opacity: exitOpacity,
        overflow: "hidden",
      }}
    >
      <ParticleField3D mode="ambient" count={32} />

      <div
        style={{
          position: "absolute",
          top: SOIL_SAFE.top,
          left: SOIL_SAFE.left,
          right: SOIL_SAFE.right,
          bottom: SOIL_SAFE.bottom,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 32,
          textAlign: "center",
        }}
      >
        {/* Rotating Golden Orbital Rings + CareersCloud Logo */}
        <div
          style={{
            position: "relative",
            width: 340,
            height: 340,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${0.78 + logoProg * 0.22})`,
            opacity: logoProg,
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: "50%",
              border: `2.5px dashed ${SOIL_COLORS.goldLight}`,
              transform: `rotate(${ringRot}deg)`,
              opacity: 0.75,
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 18,
              borderRadius: "50%",
              border: `2px solid rgba(107, 203, 95, 0.55)`,
              transform: `rotate(${-ringRot * 1.4}deg)`,
            }}
          />
          <div
            style={{
              width: 268,
              height: 268,
              borderRadius: "50%",
              background: "rgba(18, 12, 8, 0.88)",
              border: `3px solid ${SOIL_COLORS.gold}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 28,
              boxShadow: "0 0 60px rgba(214, 173, 67, 0.42)",
              overflow: "hidden",
              position: "relative",
            }}
          >
            <Img
              src={staticFile("assets/images/Final Logo Svg white (1).svg")}
              style={{ width: "100%", height: "100%", objectFit: "contain" }}
            />
            <div
              style={{
                position: "absolute",
                top: -20,
                left: sweepX - 380,
                width: 90,
                height: 320,
                background:
                  "linear-gradient(90deg, transparent, rgba(255,255,255,0.28), transparent)",
                transform: "rotate(22deg)",
              }}
            />
          </div>
        </div>

        {/* Badge */}
        <div
          style={{
            transform: `translateY(${(1 - badgeProg) * 24}px)`,
            opacity: badgeProg,
            padding: "10px 30px",
            borderRadius: 999,
            background: "rgba(214, 173, 67, 0.18)",
            border: `1.5px solid ${SOIL_COLORS.goldLight}`,
            fontFamily: SOIL_FONTS.heading,
            fontSize: 24,
            fontWeight: 900,
            letterSpacing: 3.5,
            color: SOIL_COLORS.goldLight,
          }}
        >
          CAREERSCLOUD • CURRENT AFFAIRS
        </div>

        {/* Hook Title */}
        <div
          style={{
            transform: `translateY(${(1 - titleProg) * 36}px) scale(${0.88 + titleProg * 0.12})`,
            opacity: titleProg,
            fontFamily: SOIL_FONTS.heading,
            fontSize: 64,
            fontWeight: 900,
            lineHeight: 1.12,
            color: SOIL_COLORS.cream,
            textShadow: "0 10px 34px rgba(0,0,0,0.75)",
          }}
        >
          WORLD SOIL DAY{" "}
          <span style={{ color: SOIL_COLORS.greenSprout }}>2026</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
