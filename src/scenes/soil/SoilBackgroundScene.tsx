import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SoilBackdrop, SoilGoldDivider, SoilTopBar } from "../../components/SoilComponents";
import { SOIL_COLORS, SOIL_FONTS, SOIL_SAFE } from "../../theme/soilPalette";

export const SoilBackgroundScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const headerSpring = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: { damping: 16, stiffness: 120 },
  });
  const unSpring = spring({
    frame: Math.max(0, frame - 10),
    fps,
    config: { damping: 14, stiffness: 115 },
  });
  const faoSpring = spring({
    frame: Math.max(0, frame - 24),
    fps,
    config: { damping: 14, stiffness: 115 },
  });

  const milestones = [
    {
      label: "PROPOSED BY",
      text: "International Union of Soil Sciences, with FAO.",
      delay: 18,
    },
    {
      label: "UN RECOGNITION",
      text: "20 December 2013.",
      delay: 42,
    },
    {
      label: "RESOLUTION",
      text: "A/RES/68/232.",
      delay: 62,
    },
    {
      label: "FIRST OBSERVED",
      text: "5 December 2014.",
      delay: 82,
    },
  ];

  const lineProgress = interpolate(frame, [18, 95], [0, 1], {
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
        zoomFrom={1.08}
        zoomTo={1.0}
        overlayTop="rgba(22, 14, 8, 0.88)"
        overlayMid="rgba(30, 22, 16, 0.84)"
        overlayBottom="rgba(18, 11, 6, 0.95)"
      />

      <SoilTopBar category="WORLD SOIL DAY" sceneLabel="BACKGROUND" />

      <div
        style={{
          position: "absolute",
          top: SOIL_SAFE.top + 20,
          left: SOIL_SAFE.left,
          right: SOIL_SAFE.right,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          zIndex: 20,
        }}
      >
        <h2
          style={{
            margin: 0,
            fontFamily: SOIL_FONTS.heading,
            fontSize: 54,
            fontWeight: 900,
            color: SOIL_COLORS.cream,
            letterSpacing: 2,
            opacity: headerSpring,
            transform: `translateY(${(1 - headerSpring) * 20}px)`,
          }}
        >
          BACKGROUND
        </h2>

        <SoilGoldDivider width={420} delay={8} style={{ margin: "18px 0 26px" }} />

        {/* Official UN & FAO Emblems */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 36,
            marginBottom: 34,
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              transform: `scale(${unSpring})`,
              opacity: unSpring,
              background: "rgba(253, 248, 238, 0.95)",
              borderRadius: 24,
              padding: "16px 26px",
              border: `2.5px solid ${SOIL_COLORS.gold}`,
              boxShadow: "0 14px 32px rgba(0,0,0,0.45)",
            }}
          >
            <Img
              src={staticFile("assets/images/soil/un_emblem.png")}
              style={{ width: 120, height: 105, objectFit: "contain" }}
            />
            <span
              style={{
                marginTop: 8,
                fontFamily: SOIL_FONTS.heading,
                fontSize: 18,
                fontWeight: 800,
                color: SOIL_COLORS.earthDark,
              }}
            >
              UNITED NATIONS
            </span>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              transform: `scale(${faoSpring})`,
              opacity: faoSpring,
              background: "rgba(253, 248, 238, 0.95)",
              borderRadius: 24,
              padding: "16px 26px",
              border: `2.5px solid ${SOIL_COLORS.gold}`,
              boxShadow: "0 14px 32px rgba(0,0,0,0.45)",
            }}
          >
            <Img
              src={staticFile("assets/images/soil/fao_emblem.png")}
              style={{ width: 120, height: 105, objectFit: "contain" }}
            />
            <span
              style={{
                marginTop: 8,
                fontFamily: SOIL_FONTS.heading,
                fontSize: 18,
                fontWeight: 800,
                color: SOIL_COLORS.earthDark,
              }}
            >
              FAO
            </span>
          </div>
        </div>

        {/* Animated Vertical Timeline */}
        <div style={{ width: "100%", position: "relative", paddingLeft: 44 }}>
          <div
            style={{
              position: "absolute",
              left: 17,
              top: 18,
              width: 5,
              height: `${lineProgress * 88}%`,
              background: `linear-gradient(180deg, ${SOIL_COLORS.goldLight}, ${SOIL_COLORS.greenSprout})`,
              borderRadius: 4,
            }}
          />

          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            {milestones.map((m, idx) => {
              const s = spring({
                frame: Math.max(0, frame - m.delay),
                fps,
                config: { damping: 15, stiffness: 125 },
              });
              return (
                <div
                  key={idx}
                  style={{
                    position: "relative",
                    background: SOIL_COLORS.panelDark,
                    border: `1.5px solid ${SOIL_COLORS.gold}80`,
                    borderRadius: 20,
                    padding: "20px 26px",
                    transform: `translateX(${(1 - s) * 45}px)`,
                    opacity: s,
                    boxShadow: "0 12px 28px rgba(0,0,0,0.42)",
                  }}
                >
                  {/* Timeline node */}
                  <div
                    style={{
                      position: "absolute",
                      left: -37,
                      top: "50%",
                      transform: `translateY(-50%) scale(${s})`,
                      width: 22,
                      height: 22,
                      borderRadius: "50%",
                      backgroundColor: SOIL_COLORS.goldLight,
                      border: `4px solid ${SOIL_COLORS.earthDark}`,
                      boxShadow: `0 0 12px ${SOIL_COLORS.gold}`,
                    }}
                  />
                  <div
                    style={{
                      fontFamily: SOIL_FONTS.heading,
                      fontSize: 19,
                      fontWeight: 800,
                      color: SOIL_COLORS.greenSprout,
                      letterSpacing: 1.8,
                      marginBottom: 4,
                    }}
                  >
                    {m.label}
                  </div>
                  <div
                    style={{
                      fontFamily: SOIL_FONTS.heading,
                      fontSize: 31,
                      fontWeight: 800,
                      color: SOIL_COLORS.cream,
                      lineHeight: 1.25,
                    }}
                  >
                    {m.text}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
