import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SoilBackdrop, SoilGoldDivider, SoilTopBar } from "../../components/SoilComponents";
import { SOIL_COLORS, SOIL_FONTS, SOIL_SAFE } from "../../theme/soilPalette";

export const SoilFaoScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const logoSpring = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  const points = [
    { label: "DIRECTOR-GENERAL", value: "QU Dongyu (China)", delay: 16 },
    { label: "HEADQUARTERS", value: "Rome, Italy", delay: 34 },
    { label: "ESTABLISHED", value: "1945", delay: 52 },
  ];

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
        zoomFrom={1.06}
        zoomTo={1.0}
        overlayTop="rgba(18, 28, 18, 0.84)"
        overlayMid="rgba(15, 56, 32, 0.72)"
        overlayBottom="rgba(22, 13, 6, 0.94)"
      />

      <SoilTopBar category="STATIC GK" sceneLabel="ABOUT FAO" />

      <div
        style={{
          position: "absolute",
          top: SOIL_SAFE.top + 26,
          left: SOIL_SAFE.left,
          right: SOIL_SAFE.right,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          zIndex: 20,
        }}
      >
        {/* FAO Official Emblem */}
        <div
          style={{
            background: "rgba(253, 248, 238, 0.96)",
            border: `3px solid ${SOIL_COLORS.gold}`,
            borderRadius: 32,
            padding: "24px 36px",
            transform: `scale(${logoSpring})`,
            opacity: logoSpring,
            boxShadow: "0 18px 44px rgba(0,0,0,0.5)",
            marginBottom: 22,
          }}
        >
          <Img
            src={staticFile("assets/images/soil/fao_emblem.png")}
            style={{ width: 170, height: 170, objectFit: "contain" }}
          />
        </div>

        <h2
          style={{
            margin: 0,
            fontFamily: SOIL_FONTS.heading,
            fontSize: 52,
            fontWeight: 900,
            color: SOIL_COLORS.cream,
            letterSpacing: 1.5,
          }}
        >
          ABOUT <span style={{ color: SOIL_COLORS.goldLight }}>FAO</span>
        </h2>

        <SoilGoldDivider width={420} delay={10} style={{ margin: "18px 0 30px" }} />

        <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 22 }}>
          {points.map((pt, idx) => {
            const s = spring({
              frame: Math.max(0, frame - pt.delay),
              fps,
              config: { damping: 15, stiffness: 120 },
            });
            return (
              <div
                key={idx}
                style={{
                  background: SOIL_COLORS.panelDark,
                  border: `2px solid ${SOIL_COLORS.gold}88`,
                  borderRadius: 22,
                  padding: "24px 30px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  transform: `translateY(${(1 - s) * 30}px)`,
                  opacity: s,
                  boxShadow: "0 14px 32px rgba(0,0,0,0.45)",
                }}
              >
                <span
                  style={{
                    fontFamily: SOIL_FONTS.heading,
                    fontSize: 21,
                    fontWeight: 800,
                    color: SOIL_COLORS.greenSprout,
                    letterSpacing: 1.8,
                  }}
                >
                  {pt.label}
                </span>
                <span
                  style={{
                    fontFamily: SOIL_FONTS.heading,
                    fontSize: 33,
                    fontWeight: 900,
                    color: SOIL_COLORS.cream,
                    textAlign: "right",
                  }}
                >
                  {pt.value}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
