import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import {
  AnimatedRootsSVG,
  SoilBackdrop,
  SoilGoldDivider,
  SoilTopBar,
} from "../../components/SoilComponents";
import { SOIL_COLORS, SOIL_FONTS, SOIL_SAFE } from "../../theme/soilPalette";

export const SoilThemeScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const headerSpring = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: { damping: 16, stiffness: 125 },
  });
  const leftSpring = spring({
    frame: Math.max(0, frame - 18),
    fps,
    config: { damping: 15, stiffness: 115 },
  });
  const rightSpring = spring({
    frame: Math.max(0, frame - 26),
    fps,
    config: { damping: 15, stiffness: 115 },
  });

  // Switch photo in top visual strip from farmer examining soil to tractor in farmland
  const tractorMix = interpolate(frame, [45, 65], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const photoZoom = interpolate(frame, [0, durationInFrames], [1.02, 1.12], {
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
        imageSrc="assets/images/soil/farmer_soil.png"
        zoomFrom={1.05}
        zoomTo={1.15}
        overlayTop="rgba(24, 15, 8, 0.86)"
        overlayMid="rgba(36, 21, 12, 0.82)"
        overlayBottom="rgba(18, 11, 6, 0.94)"
      />

      <SoilTopBar category="WORLD SOIL DAY" sceneLabel="2026 THEME" />

      <div
        style={{
          position: "absolute",
          top: SOIL_SAFE.top + 10,
          left: SOIL_SAFE.left,
          right: SOIL_SAFE.right,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          zIndex: 20,
        }}
      >
        {/* Top dual-image showcase: Farmer soil -> Tractor */}
        <div
          style={{
            width: "100%",
            height: 250,
            borderRadius: 24,
            overflow: "hidden",
            position: "relative",
            border: `2px solid ${SOIL_COLORS.gold}80`,
            boxShadow: "0 16px 38px rgba(0,0,0,0.5)",
            marginBottom: 24,
          }}
        >
          <Img
            src={staticFile("assets/images/soil/farmer_soil.png")}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `scale(${photoZoom})`,
              opacity: 1 - tractorMix,
            }}
          />
          <Img
            src={staticFile("assets/images/soil/tractor_field.png")}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `scale(${photoZoom})`,
              opacity: tractorMix,
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "linear-gradient(180deg, transparent 40%, rgba(24,15,8,0.85) 100%)",
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: 14,
              left: 22,
              fontFamily: SOIL_FONTS.heading,
              fontSize: 20,
              fontWeight: 700,
              color: SOIL_COLORS.goldLight,
              letterSpacing: 1.2,
            }}
          >
            {tractorMix < 0.5 ? "EXAMINING SOIL STRUCTURE" : "HEAVY MACHINERY & COMPACTION"}
          </div>
        </div>

        {/* Theme Banner */}
        <div
          style={{
            width: "100%",
            background: `linear-gradient(135deg, ${SOIL_COLORS.greenDeep}, ${SOIL_COLORS.earthDeep})`,
            border: `2px solid ${SOIL_COLORS.gold}`,
            borderRadius: 22,
            padding: "20px 26px",
            textAlign: "center",
            transform: `translateY(${(1 - headerSpring) * 24}px)`,
            opacity: headerSpring,
            boxShadow: "0 14px 32px rgba(0,0,0,0.45)",
          }}
        >
          <div
            style={{
              fontFamily: SOIL_FONTS.heading,
              fontSize: 22,
              fontWeight: 800,
              color: SOIL_COLORS.gold,
              letterSpacing: 2.5,
              marginBottom: 8,
            }}
          >
            2026 THEME
          </div>
          <div
            style={{
              fontFamily: SOIL_FONTS.heading,
              fontSize: 36,
              fontWeight: 900,
              color: SOIL_COLORS.cream,
              lineHeight: 1.22,
            }}
          >
            “Tackle soil compaction, boost food production.”
          </div>
        </div>

        <SoilGoldDivider width={500} delay={14} style={{ margin: "22px 0" }} />

        {/* Split-Screen Comparison: Healthy Soil vs Compacted Soil */}
        <div
          style={{
            width: "100%",
            display: "flex",
            gap: 20,
          }}
        >
          {/* LEFT: Healthy Soil */}
          <div
            style={{
              flex: 1,
              background: "rgba(15, 56, 32, 0.88)",
              border: `2px solid ${SOIL_COLORS.greenSprout}`,
              borderRadius: 22,
              padding: "18px 14px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
              transform: `translateX(${(1 - leftSpring) * -40}px)`,
              opacity: leftSpring,
              boxShadow: "0 14px 30px rgba(0,0,0,0.45)",
            }}
          >
            <div
              style={{
                background: SOIL_COLORS.greenSprout,
                color: SOIL_COLORS.earthDark,
                fontFamily: SOIL_FONTS.heading,
                fontSize: 22,
                fontWeight: 900,
                padding: "6px 18px",
                borderRadius: 999,
                marginBottom: 8,
              }}
            >
              HEALTHY SOIL
            </div>
            <div
              style={{
                fontFamily: SOIL_FONTS.heading,
                fontSize: 23,
                fontWeight: 800,
                color: SOIL_COLORS.cream,
                marginBottom: 10,
              }}
            >
              Good Root Growth
            </div>
            <AnimatedRootsSVG healthy={true} startDelay={22} width={410} height={330} />
          </div>

          {/* RIGHT: Compacted Soil */}
          <div
            style={{
              flex: 1,
              background: "rgba(79, 17, 28, 0.88)",
              border: "2px solid #E06D7E",
              borderRadius: 22,
              padding: "18px 14px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
              transform: `translateX(${(1 - rightSpring) * 40}px)`,
              opacity: rightSpring,
              boxShadow: "0 14px 30px rgba(0,0,0,0.45)",
            }}
          >
            <div
              style={{
                background: "#E06D7E",
                color: SOIL_COLORS.earthDark,
                fontFamily: SOIL_FONTS.heading,
                fontSize: 22,
                fontWeight: 900,
                padding: "6px 18px",
                borderRadius: 999,
                marginBottom: 8,
              }}
            >
              COMPACTED SOIL
            </div>
            <div
              style={{
                fontFamily: SOIL_FONTS.heading,
                fontSize: 23,
                fontWeight: 800,
                color: SOIL_COLORS.cream,
                marginBottom: 10,
              }}
            >
              Limited Root Growth
            </div>
            <AnimatedRootsSVG healthy={false} startDelay={28} width={410} height={330} />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
