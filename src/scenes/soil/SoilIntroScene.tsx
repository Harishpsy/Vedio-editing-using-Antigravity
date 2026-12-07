import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import {
  AnimatedRootsSVG,
  SoilBackdrop,
  SoilGoldDivider,
  SoilTopBar,
} from "../../components/SoilComponents";
import { SOIL_COLORS, SOIL_FONTS, SOIL_SAFE } from "../../theme/soilPalette";

export const SoilIntroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const titleSpring = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 14, stiffness: 120 },
  });
  const dateSpring = spring({
    frame: Math.max(0, frame - 22),
    fps,
    config: { damping: 16, stiffness: 130 },
  });
  const crossOpacity = interpolate(frame, [16, 36], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const crossY = interpolate(frame, [16, 40], [50, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const sceneOut = interpolate(
    frame,
    [durationInFrames - 10, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill style={{ opacity: sceneOut }}>
      <SoilBackdrop
        imageSrc="assets/images/soil/agri_sunrise.png"
        zoomFrom={1.0}
        zoomTo={1.16}
        panXFrom={-10}
        panXTo={14}
        overlayTop="rgba(24, 15, 8, 0.68)"
        overlayMid="rgba(15, 56, 32, 0.48)"
        overlayBottom="rgba(24, 15, 8, 0.94)"
        particleCount={24}
      />

      <SoilTopBar category="CURRENT AFFAIRS" sceneLabel="DECEMBER 5" />

      <div
        style={{
          position: "absolute",
          top: SOIL_SAFE.top + 36,
          left: SOIL_SAFE.left,
          right: SOIL_SAFE.right,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          zIndex: 20,
        }}
      >
        {/* Sunrise golden pill */}
        <div
          style={{
            background: "rgba(122, 30, 46, 0.9)",
            border: `1.5px solid ${SOIL_COLORS.gold}`,
            borderRadius: 999,
            padding: "8px 24px",
            marginBottom: 24,
            transform: `scale(${titleSpring})`,
          }}
        >
          <span
            style={{
              fontFamily: SOIL_FONTS.heading,
              fontSize: 20,
              fontWeight: 800,
              color: SOIL_COLORS.goldLight,
              letterSpacing: 2.5,
            }}
          >
            GLOBAL OBSERVANCE • 13TH EDITION
          </span>
        </div>

        {/* Bold Animated Title */}
        <div
          style={{
            transform: `translateY(${(1 - titleSpring) * 35}px) scale(${0.92 + titleSpring * 0.08})`,
            opacity: titleSpring,
          }}
        >
          <h1
            style={{
              margin: 0,
              fontFamily: SOIL_FONTS.heading,
              fontSize: 82,
              fontWeight: 900,
              lineHeight: 1.04,
              color: SOIL_COLORS.cream,
              letterSpacing: 1.5,
              textShadow: "0 8px 30px rgba(0,0,0,0.65)",
            }}
          >
            WORLD SOIL
            <br />
            <span style={{ color: SOIL_COLORS.goldLight }}>DAY 2026</span>
          </h1>
        </div>

        <SoilGoldDivider width={420} delay={16} style={{ margin: "24px 0" }} />

        {/* Date Badge */}
        <div
          style={{
            transform: `scale(${dateSpring})`,
            opacity: dateSpring,
            background: `linear-gradient(135deg, ${SOIL_COLORS.greenRich}, ${SOIL_COLORS.greenDeep})`,
            border: `2px solid ${SOIL_COLORS.gold}`,
            borderRadius: 18,
            padding: "14px 44px",
            boxShadow: "0 14px 36px rgba(0,0,0,0.5)",
          }}
        >
          <span
            style={{
              fontFamily: SOIL_FONTS.heading,
              fontSize: 38,
              fontWeight: 900,
              color: SOIL_COLORS.cream,
              letterSpacing: 4,
            }}
          >
            DECEMBER 5
          </span>
        </div>

        {/* Earth cross-section with growing roots */}
        <div
          style={{
            marginTop: 42,
            opacity: crossOpacity,
            transform: `translateY(${crossY}px)`,
            background: "rgba(24, 15, 8, 0.78)",
            border: `1.5px solid ${SOIL_COLORS.gold}66`,
            borderRadius: 28,
            padding: "20px 24px 12px",
            boxShadow: "0 20px 48px rgba(0,0,0,0.6)",
          }}
        >
          <AnimatedRootsSVG healthy={true} startDelay={18} width={460} height={350} />
          <div
            style={{
              fontFamily: SOIL_FONTS.heading,
              fontSize: 20,
              fontWeight: 700,
              color: SOIL_COLORS.greenSprout,
              letterSpacing: 1.5,
              marginTop: 4,
              marginBottom: 8,
            }}
          >
            HEALTHY SOIL • FOUNDATION OF LIFE
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
