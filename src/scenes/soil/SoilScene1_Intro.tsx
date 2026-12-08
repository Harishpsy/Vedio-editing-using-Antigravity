import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SOIL_COLORS, SOIL_FONTS, SOIL_SAFE } from "../../theme/soilPalette";
import { OrganicRootAndPlant, ParticleField3D } from "../../components/SoilCinematic3D";

export const SoilScene1_Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 0-60: Photorealistic macro soil falling -> camera dives underground into real macro soil roots
  const handSoilOpacity = interpolate(frame, [0, 32, 58], [0.85, 0.75, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const rootsBgOpacity = interpolate(frame, [26, 62], [0, 0.88], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cameraDiveY = interpolate(frame, [0, 72], [-70, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cameraZoom = interpolate(frame, [0, 160, 290, 315], [1.18, 1.03, 1.08, 1.20], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Animated organic sprout growing out of the real soil
  const rootGrowth = interpolate(frame, [20, 82], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const sproutGrowth = interpolate(frame, [42, 100], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const leafSpread = interpolate(frame, [84, 134], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const plantFade = interpolate(frame, [110, 145], [0.95, 0.25], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Kinetic Motion Graphics Title & Theme
  const titleProg = spring({
    frame: Math.max(0, frame - 84),
    fps,
    config: { damping: 14, stiffness: 110 },
  });
  const dateProg = spring({
    frame: Math.max(0, frame - 102),
    fps,
    config: { damping: 15, stiffness: 120 },
  });
  const themeProg = spring({
    frame: Math.max(0, frame - 120),
    fps,
    config: { damping: 16, stiffness: 100 },
  });
  const sweepX = interpolate(frame, [88, 165], [-260, 1120], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const exitOpacity = interpolate(frame, [296, 315], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: SOIL_COLORS.earthDark,
        opacity: exitOpacity,
        overflow: "hidden",
      }}
    >
      {/* Layer 1: Photorealistic Hand Dropping Soil (0-58) */}
      {handSoilOpacity > 0.01 && (
        <AbsoluteFill
          style={{
            opacity: handSoilOpacity,
            transform: `scale(${1.05 + frame * 0.003})`,
          }}
        >
          <Img
            src={staticFile("assets/images/soil/farmer_soil.png")}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
          <AbsoluteFill style={{ background: "rgba(20, 12, 6, 0.48)" }} />
        </AbsoluteFill>
      )}

      {/* Layer 2: Photorealistic Macro Underground Soil & Volumetric Sunbeams */}
      <AbsoluteFill
        style={{
          opacity: rootsBgOpacity,
          transform: `translateY(${cameraDiveY}px) scale(${cameraZoom})`,
        }}
      >
        <Img
          src={staticFile("assets/images/soil/macro_soil_roots.jpg")}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(180deg, rgba(16, 10, 6, 0.58) 0%, rgba(16, 10, 6, 0.25) 45%, rgba(16, 10, 6, 0.82) 100%)",
          }}
        />
      </AbsoluteFill>

      {/* Macro Falling Soil Particles */}
      <ParticleField3D mode="soilFall" count={42} />

      {/* Organic Sprout Overlay */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "52%",
          transform: `translate(-50%, -50%) scale(${1 + leafSpread * 0.42})`,
          opacity: plantFade,
          pointerEvents: "none",
        }}
      >
        <OrganicRootAndPlant
          rootGrowth={rootGrowth}
          sproutGrowth={sproutGrowth}
          leafSpread={leafSpread}
          width={600}
          height={820}
        />
      </div>

      {/* Motion Graphics Title & Theme HUD */}
      <div
        style={{
          position: "absolute",
          top: SOIL_SAFE.top + 60,
          left: SOIL_SAFE.left,
          right: SOIL_SAFE.right,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          zIndex: 20,
        }}
      >
        {/* Top Motion Graphics Accent Line */}
        <div
          style={{
            width: `${titleProg * 280}px`,
            height: 4,
            background: `linear-gradient(90deg, transparent, ${SOIL_COLORS.goldLight}, transparent)`,
            marginBottom: 22,
          }}
        />

        <div
          style={{
            transform: `translateY(${(1 - titleProg) * 44}px) scale(${0.86 + titleProg * 0.14})`,
            opacity: titleProg,
            fontFamily: SOIL_FONTS.heading,
            fontSize: 78,
            fontWeight: 900,
            lineHeight: 1.04,
            letterSpacing: 2,
            color: SOIL_COLORS.cream,
            textShadow: "0 12px 36px rgba(0,0,0,0.85)",
          }}
        >
          WORLD SOIL DAY{" "}
          <span style={{ color: SOIL_COLORS.goldLight }}>2026</span>
        </div>

        <div
          style={{
            marginTop: 22,
            transform: `scale(${0.8 + dateProg * 0.2})`,
            opacity: dateProg,
            background: `linear-gradient(90deg, ${SOIL_COLORS.greenRich}, ${SOIL_COLORS.greenLeaf})`,
            border: `2px solid ${SOIL_COLORS.goldLight}`,
            borderRadius: 999,
            padding: "12px 40px",
            fontFamily: SOIL_FONTS.heading,
            fontSize: 32,
            fontWeight: 800,
            letterSpacing: 5,
            color: SOIL_COLORS.cream,
            boxShadow: "0 12px 32px rgba(0,0,0,0.55)",
          }}
        >
          DECEMBER 5
        </div>

        <div
          style={{
            marginTop: 56,
            position: "relative",
            overflow: "hidden",
            transform: `translateY(${(1 - themeProg) * 32}px)`,
            opacity: themeProg,
            background: "rgba(18, 12, 8, 0.78)",
            border: `1.5px solid rgba(240, 206, 117, 0.52)`,
            borderRadius: 26,
            padding: "30px 36px",
            backdropFilter: "blur(10px)",
            boxShadow: "0 24px 60px rgba(0,0,0,0.65)",
          }}
        >
          {/* Specular Light Sweep */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: sweepX,
              width: 140,
              height: "100%",
              background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.16), transparent)",
              transform: "skewX(-20deg)",
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              fontFamily: SOIL_FONTS.heading,
              fontSize: 22,
              fontWeight: 800,
              letterSpacing: 4,
              color: SOIL_COLORS.goldLight,
              marginBottom: 14,
            }}
          >
            2026 THEME
          </div>
          <div
            style={{
              fontFamily: SOIL_FONTS.heading,
              fontSize: 42,
              fontWeight: 800,
              lineHeight: 1.24,
              color: SOIL_COLORS.cream,
            }}
          >
            “Tackle soil compaction,{" "}
            <span style={{ color: SOIL_COLORS.greenSprout }}>
              boost food production.
            </span>
            ”
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
