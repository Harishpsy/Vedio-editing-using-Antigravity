import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SOIL_COLORS, SOIL_FONTS, SOIL_SAFE } from "../../theme/soilPalette";
import { Globe3D, ParticleField3D } from "../../components/SoilCinematic3D";

export const SoilScene3_Celebration: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 285 frames total (9.5s): Rotating 3D Globe landing on Central Asia (69.2° E)
  const globeRot = interpolate(frame, [0, 140], [8, 66], {
    extrapolateRight: "clamp",
  });
  // 64-142: Camera zooms into Central Asia & pin lights up over Tashkent
  const globeZoom = interpolate(frame, [60, 142], [1.0, 2.35], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const pinPulse = interpolate(frame, [70, 94], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const globeOpacity = interpolate(frame, [128, 154], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 132-285: Tashkent architectural view morphs out of the glowing marker
  const archReveal = interpolate(frame, [130, 156], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const archScale = interpolate(frame, [130, 285], [1.14, 1.02], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const cardProg = spring({
    frame: Math.max(0, frame - 148),
    fps,
    config: { damping: 16, stiffness: 115 },
  });

  // 262-285: Transition into Golden Particle Explosion (Scene 4)
  const burstProg = interpolate(frame, [262, 285], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#061522", overflow: "hidden" }}>
      {/* Tashkent Architectural View */}
      <AbsoluteFill
        style={{
          opacity: archReveal * (1 - burstProg * 0.65),
          transform: `scale(${archScale})`,
        }}
      >
        <Img
          src={staticFile("assets/images/soil/tashkent_uzbekistan.png")}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(180deg, rgba(12, 22, 34, 0.72) 0%, rgba(15, 56, 32, 0.48) 46%, rgba(20, 12, 8, 0.90) 100%)",
          }}
        />
      </AbsoluteFill>

      {/* 3D Rotating Globe + Central Asia Zoom */}
      {globeOpacity > 0.01 && (
        <AbsoluteFill
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            opacity: globeOpacity,
          }}
        >
          <Globe3D
            size={520}
            rotationDeg={globeRot}
            zoom={globeZoom}
            showPin={frame > 42}
            pinPulse={pinPulse}
          />
          {frame > 48 && (
            <div
              style={{
                marginTop: 38,
                padding: "10px 28px",
                borderRadius: 999,
                background: "rgba(15, 56, 32, 0.85)",
                border: `1.5px solid ${SOIL_COLORS.goldLight}`,
                color: SOIL_COLORS.goldLight,
                fontFamily: SOIL_FONTS.heading,
                fontSize: 28,
                fontWeight: 800,
                letterSpacing: 3,
                opacity: pinPulse,
              }}
            >
              CENTRAL ASIA • TASHKENT
            </div>
          )}
        </AbsoluteFill>
      )}

      {/* Global Celebration 2026 Details */}
      <div
        style={{
          position: "absolute",
          top: SOIL_SAFE.top + 30,
          left: SOIL_SAFE.left,
          right: SOIL_SAFE.right,
          opacity: cardProg * (1 - burstProg),
          transform: `translateY(${(1 - cardProg) * 44}px)`,
          display: "flex",
          flexDirection: "column",
          gap: 24,
        }}
      >
        <div
          style={{
            alignSelf: "flex-start",
            background: SOIL_COLORS.gold,
            color: SOIL_COLORS.earthDark,
            fontFamily: SOIL_FONTS.heading,
            fontSize: 24,
            fontWeight: 900,
            letterSpacing: 3,
            padding: "10px 26px",
            borderRadius: 999,
          }}
        >
          GLOBAL CELEBRATION 2026
        </div>

        <div
          style={{
            background: "rgba(20, 14, 10, 0.84)",
            border: `2px solid ${SOIL_COLORS.goldLight}`,
            borderRadius: 30,
            padding: "38px 36px",
            backdropFilter: "blur(8px)",
            boxShadow: "0 24px 60px rgba(0,0,0,0.65)",
          }}
        >
          <div
            style={{
              fontFamily: SOIL_FONTS.heading,
              fontSize: 48,
              fontWeight: 900,
              color: SOIL_COLORS.cream,
              lineHeight: 1.15,
            }}
          >
            Tashkent, Uzbekistan
          </div>
          <div
            style={{
              marginTop: 10,
              fontFamily: SOIL_FONTS.heading,
              fontSize: 30,
              fontWeight: 800,
              color: SOIL_COLORS.goldLight,
            }}
          >
            3 December 2026
          </div>

          <div
            style={{
              height: 2,
              background: "rgba(240, 206, 117, 0.35)",
              margin: "24px 0",
            }}
          />

          <div
            style={{
              fontFamily: SOIL_FONTS.body,
              fontSize: 24,
              fontWeight: 700,
              color: SOIL_COLORS.greenSprout,
              marginBottom: 8,
            }}
          >
            ORGANIZERS
          </div>
          <div
            style={{
              fontFamily: SOIL_FONTS.heading,
              fontSize: 28,
              fontWeight: 800,
              color: SOIL_COLORS.cream,
              lineHeight: 1.35,
            }}
          >
            FAO | Global Soil Partnership | Government of Uzbekistan
          </div>

          <div
            style={{
              marginTop: 24,
              padding: "20px 24px",
              borderRadius: 18,
              background: "rgba(30, 94, 56, 0.55)",
              borderLeft: `5px solid ${SOIL_COLORS.goldLight}`,
              fontFamily: SOIL_FONTS.body,
              fontSize: 27,
              fontWeight: 700,
              lineHeight: 1.35,
              color: SOIL_COLORS.cream,
            }}
          >
            International Conference on Soil Health, Sustainable Agriculture and Food Security.
          </div>
        </div>
      </div>

      {burstProg > 0 && (
        <ParticleField3D mode="goldenBurst" count={52} progress={burstProg} />
      )}
    </AbsoluteFill>
  );
};
