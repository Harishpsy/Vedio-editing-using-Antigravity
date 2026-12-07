import React from "react";
import { AbsoluteFill, Img, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SoilBackdrop, SoilGoldDivider, SoilTopBar } from "../../components/SoilComponents";
import { SOIL_COLORS, SOIL_FONTS, SOIL_SAFE } from "../../theme/soilPalette";

export const SoilClosingScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const line1 = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 14, stiffness: 120 } });
  const line2 = spring({ frame: Math.max(0, frame - 16), fps, config: { damping: 14, stiffness: 120 } });
  const line3 = spring({ frame: Math.max(0, frame - 26), fps, config: { damping: 14, stiffness: 120 } });
  const brandSpring = spring({ frame: Math.max(0, frame - 42), fps, config: { damping: 15, stiffness: 115 } });

  return (
    <AbsoluteFill>
      <SoilBackdrop
        imageSrc="assets/images/soil/farmer_soil.png"
        zoomFrom={1.0}
        zoomTo={1.14}
        overlayTop="rgba(18, 12, 6, 0.80)"
        overlayMid="rgba(15, 56, 32, 0.65)"
        overlayBottom="rgba(18, 12, 6, 0.94)"
        particleCount={26}
      />

      <SoilTopBar category="WORLD SOIL DAY 2026" sceneLabel="CAREERSCLOUD" />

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
        {/* Bold Closing Message */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 14,
            marginBottom: 30,
          }}
        >
          <div
            style={{
              fontFamily: SOIL_FONTS.heading,
              fontSize: 64,
              fontWeight: 900,
              color: SOIL_COLORS.cream,
              letterSpacing: 1.5,
              transform: `scale(${line1})`,
              opacity: line1,
              textShadow: "0 8px 26px rgba(0,0,0,0.65)",
            }}
          >
            HEALTHY SOIL.
          </div>
          <div
            style={{
              fontFamily: SOIL_FONTS.heading,
              fontSize: 64,
              fontWeight: 900,
              color: SOIL_COLORS.greenSprout,
              letterSpacing: 1.5,
              transform: `scale(${line2})`,
              opacity: line2,
              textShadow: "0 8px 26px rgba(0,0,0,0.65)",
            }}
          >
            HEALTHY FOOD.
          </div>
          <div
            style={{
              fontFamily: SOIL_FONTS.heading,
              fontSize: 64,
              fontWeight: 900,
              color: SOIL_COLORS.goldLight,
              letterSpacing: 1.5,
              transform: `scale(${line3})`,
              opacity: line3,
              textShadow: "0 8px 26px rgba(0,0,0,0.65)",
            }}
          >
            HEALTHY FUTURE.
          </div>
        </div>

        <SoilGoldDivider width={480} delay={30} style={{ marginBottom: 34 }} />

        {/* CareersCloud Branding Card */}
        <div
          style={{
            width: "100%",
            background: "rgba(22, 13, 7, 0.90)",
            border: `2.5px solid ${SOIL_COLORS.gold}`,
            borderRadius: 30,
            padding: "36px 32px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 18,
            transform: `translateY(${(1 - brandSpring) * 40}px) scale(${0.92 + brandSpring * 0.08})`,
            opacity: brandSpring,
            boxShadow: "0 20px 50px rgba(0,0,0,0.6)",
          }}
        >
          <Img
            src={staticFile("assets/images/Final Logo Svg white (1).svg")}
            alt="CareersCloud"
            style={{ width: 460, height: 150, objectFit: "contain" }}
          />
          <div
            style={{
              background: `linear-gradient(90deg, ${SOIL_COLORS.greenRich}, ${SOIL_COLORS.earthBrown})`,
              border: `1.5px solid ${SOIL_COLORS.goldLight}`,
              borderRadius: 999,
              padding: "12px 34px",
              fontFamily: SOIL_FONTS.heading,
              fontSize: 28,
              fontWeight: 800,
              color: SOIL_COLORS.cream,
              letterSpacing: 1.5,
            }}
          >
            Stay Updated. Stay Ahead.
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
