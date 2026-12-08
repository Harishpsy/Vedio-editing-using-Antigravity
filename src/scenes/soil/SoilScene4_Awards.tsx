import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SOIL_COLORS, SOIL_FONTS, SOIL_SAFE } from "../../theme/soilPalette";
import { AwardMedal3D, ParticleField3D } from "../../components/SoilCinematic3D";

export const SoilScene4_Awards: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 360 frames total (12.0s): 0-180 King Bhumibol, 180-360 Glinka
  const isGlinka = frame >= 180;

  const burstIn = interpolate(frame, [0, 38], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Gold medal spins in, then at 164-180 spins rapidly toward camera to morph into Purple crest
  const goldRotY =
    frame < 164
      ? interpolate(frame, [8, 164], [-140, 28], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : interpolate(frame, [164, 180], [28, 360], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const purpleRotY = interpolate(frame, [180, 218, 338], [-180, 0, 24], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const medalScale =
    frame < 164
      ? spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 13, stiffness: 110 } })
      : frame < 180
      ? interpolate(frame, [164, 180], [1, 1.38])
      : interpolate(frame, [180, 200], [1.32, 1], { extrapolateRight: "clamp" });

  const card1Prog = spring({
    frame: Math.max(0, frame - 20),
    fps,
    config: { damping: 16, stiffness: 120 },
  });
  const card2Prog = spring({
    frame: Math.max(0, frame - 188),
    fps,
    config: { damping: 16, stiffness: 120 },
  });

  const exitFade = interpolate(frame, [340, 360], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        background: isGlinka
          ? `radial-gradient(circle at 50% 25%, ${SOIL_COLORS.purpleRich} 0%, ${SOIL_COLORS.purpleDeep} 58%, #0E051B 100%)`
          : `radial-gradient(circle at 50% 25%, #5E4014 0%, ${SOIL_COLORS.earthDark} 68%, #120B06 100%)`,
        opacity: exitFade,
        overflow: "hidden",
      }}
    >
      <ParticleField3D mode="ambient" count={26} />
      {frame < 36 && <ParticleField3D mode="goldenBurst" count={48} progress={burstIn} />}

      <div
        style={{
          position: "absolute",
          top: SOIL_SAFE.top + 10,
          left: SOIL_SAFE.left,
          right: SOIL_SAFE.right,
          bottom: SOIL_SAFE.bottom,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 36,
        }}
      >
        {/* 3D Rotating Award Medal / Crest */}
        <AwardMedal3D
          variant={isGlinka ? "purple" : "gold"}
          rotateY={isGlinka ? purpleRotY : goldRotY}
          scale={medalScale}
        />

        {/* Award 1: King Bhumibol */}
        {!isGlinka && (
          <div
            style={{
              width: "100%",
              background: "rgba(28, 18, 10, 0.88)",
              border: `2.5px solid ${SOIL_COLORS.goldLight}`,
              borderRadius: 30,
              padding: "38px 36px",
              textAlign: "center",
              transform: `translateY(${(1 - card1Prog) * 40}px)`,
              opacity: card1Prog,
              boxShadow: "0 24px 60px rgba(0,0,0,0.65)",
            }}
          >
            <div
              style={{
                fontFamily: SOIL_FONTS.heading,
                fontSize: 22,
                fontWeight: 900,
                letterSpacing: 3,
                color: SOIL_COLORS.goldLight,
                marginBottom: 12,
              }}
            >
              INTERNATIONAL AWARD
            </div>
            <div
              style={{
                fontFamily: SOIL_FONTS.heading,
                fontSize: 38,
                fontWeight: 900,
                lineHeight: 1.18,
                color: SOIL_COLORS.cream,
                marginBottom: 24,
              }}
            >
              KING BHUMIBOL WORLD SOIL DAY AWARD 2026
            </div>

            <div
              style={{
                background: "rgba(214, 173, 67, 0.16)",
                borderRadius: 20,
                padding: "20px 24px",
                marginBottom: 18,
              }}
            >
              <div style={{ fontSize: 20, fontWeight: 800, color: SOIL_COLORS.goldLight, letterSpacing: 2 }}>
                WINNER
              </div>
              <div
                style={{
                  fontFamily: SOIL_FONTS.heading,
                  fontSize: 32,
                  fontWeight: 900,
                  color: SOIL_COLORS.cream,
                  marginTop: 6,
                }}
              >
                Indian Society of Soil Science, India
              </div>
            </div>

            <div
              style={{
                fontFamily: SOIL_FONTS.body,
                fontSize: 26,
                fontWeight: 700,
                color: SOIL_COLORS.mutedLight,
                lineHeight: 1.35,
              }}
            >
              2025 campaign –{" "}
              <span style={{ color: SOIL_COLORS.greenSprout }}>
                Healthy Soils for Healthy Cities.
              </span>
            </div>
          </div>
        )}

        {/* Award 2: Glinka World Soil Prize */}
        {isGlinka && (
          <div
            style={{
              width: "100%",
              background: "rgba(24, 10, 48, 0.90)",
              border: `2.5px solid ${SOIL_COLORS.purpleLight}`,
              borderRadius: 30,
              padding: "38px 36px",
              textAlign: "center",
              transform: `translateY(${(1 - card2Prog) * 40}px)`,
              opacity: card2Prog,
              boxShadow: "0 24px 60px rgba(0,0,0,0.65)",
            }}
          >
            <div
              style={{
                fontFamily: SOIL_FONTS.heading,
                fontSize: 22,
                fontWeight: 900,
                letterSpacing: 3,
                color: SOIL_COLORS.goldLight,
                marginBottom: 12,
              }}
            >
              INTERNATIONAL PRIZE
            </div>
            <div
              style={{
                fontFamily: SOIL_FONTS.heading,
                fontSize: 40,
                fontWeight: 900,
                lineHeight: 1.18,
                color: SOIL_COLORS.cream,
                marginBottom: 24,
              }}
            >
              GLINKA WORLD SOIL PRIZE 2026
            </div>

            <div
              style={{
                background: "rgba(167, 139, 250, 0.18)",
                borderRadius: 20,
                padding: "20px 24px",
                marginBottom: 18,
              }}
            >
              <div style={{ fontSize: 20, fontWeight: 800, color: SOIL_COLORS.purpleLight, letterSpacing: 2 }}>
                WINNER
              </div>
              <div
                style={{
                  fontFamily: SOIL_FONTS.heading,
                  fontSize: 31,
                  fontWeight: 900,
                  color: SOIL_COLORS.cream,
                  marginTop: 6,
                }}
              >
                Professor Lazizakhon Akramovna Gafurova, Uzbekistan
              </div>
            </div>

            <div
              style={{
                fontFamily: SOIL_FONTS.body,
                fontSize: 26,
                fontWeight: 700,
                color: SOIL_COLORS.mutedLight,
                lineHeight: 1.35,
              }}
            >
              Research, digital soil mapping and sustainable soil management.
            </div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
