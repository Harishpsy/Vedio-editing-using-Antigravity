import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SoilBackdrop, SoilGoldDivider, SoilTopBar } from "../../components/SoilComponents";
import { SOIL_COLORS, SOIL_FONTS, SOIL_SAFE } from "../../theme/soilPalette";

const LocationPinSVG: React.FC<{ bounce: number }> = ({ bounce }) => (
  <svg
    width="74"
    height="74"
    viewBox="0 0 24 24"
    fill="none"
    style={{ transform: `translateY(${bounce}px)`, filter: "drop-shadow(0 8px 16px rgba(0,0,0,0.6))" }}
  >
    <path
      d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"
      fill={SOIL_COLORS.goldLight}
      stroke={SOIL_COLORS.earthDark}
      strokeWidth="1.5"
    />
    <circle cx="12" cy="9" r="3" fill={SOIL_COLORS.burgundy} />
  </svg>
);

export const SoilCelebrationScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const headerSpring = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: { damping: 16, stiffness: 120 },
  });
  const pinDrop = spring({
    frame: Math.max(0, frame - 10),
    fps,
    config: { damping: 12, stiffness: 140 },
  });
  const pinBounce = (1 - pinDrop) * -55 + Math.sin(frame * 0.14) * 5;

  const card1 = spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 15, stiffness: 120 } });
  const card2 = spring({ frame: Math.max(0, frame - 38), fps, config: { damping: 15, stiffness: 120 } });
  const card3 = spring({ frame: Math.max(0, frame - 60), fps, config: { damping: 15, stiffness: 120 } });

  const sceneOut = interpolate(
    frame,
    [durationInFrames - 10, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill style={{ opacity: sceneOut }}>
      <SoilBackdrop
        imageSrc="assets/images/soil/tashkent_uzbekistan.png"
        zoomFrom={1.02}
        zoomTo={1.15}
        panXFrom={12}
        panXTo={-14}
        overlayTop="rgba(20, 12, 6, 0.80)"
        overlayMid="rgba(28, 17, 10, 0.65)"
        overlayBottom="rgba(20, 12, 6, 0.94)"
      />

      <SoilTopBar category="WORLD SOIL DAY" sceneLabel="GLOBAL CELEBRATION" />

      <div
        style={{
          position: "absolute",
          top: SOIL_SAFE.top + 16,
          left: SOIL_SAFE.left,
          right: SOIL_SAFE.right,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          zIndex: 20,
        }}
      >
        <div style={{ marginBottom: 8 }}>
          <LocationPinSVG bounce={pinBounce} />
        </div>

        <h2
          style={{
            margin: 0,
            fontFamily: SOIL_FONTS.heading,
            fontSize: 48,
            fontWeight: 900,
            color: SOIL_COLORS.cream,
            textAlign: "center",
            letterSpacing: 1,
            opacity: headerSpring,
            transform: `translateY(${(1 - headerSpring) * 20}px)`,
          }}
        >
          GLOBAL CELEBRATION <span style={{ color: SOIL_COLORS.goldLight }}>2026</span>
        </h2>

        <SoilGoldDivider width={480} delay={10} style={{ margin: "18px 0 26px" }} />

        {/* Date & Venue Card */}
        <div
          style={{
            width: "100%",
            display: "flex",
            gap: 18,
            marginBottom: 22,
            transform: `translateY(${(1 - card1) * 30}px)`,
            opacity: card1,
          }}
        >
          <div
            style={{
              flex: 1,
              background: SOIL_COLORS.panelDark,
              border: `2px solid ${SOIL_COLORS.gold}`,
              borderRadius: 22,
              padding: "22px 22px",
              boxShadow: "0 14px 32px rgba(0,0,0,0.45)",
            }}
          >
            <div style={{ fontFamily: SOIL_FONTS.heading, fontSize: 18, fontWeight: 800, color: SOIL_COLORS.goldLight, letterSpacing: 1.8 }}>
              DATE
            </div>
            <div style={{ fontFamily: SOIL_FONTS.heading, fontSize: 31, fontWeight: 900, color: SOIL_COLORS.cream, marginTop: 6 }}>
              3 December 2026
            </div>
          </div>

          <div
            style={{
              flex: 1.15,
              background: SOIL_COLORS.panelGreen,
              border: `2px solid ${SOIL_COLORS.greenSprout}`,
              borderRadius: 22,
              padding: "22px 22px",
              boxShadow: "0 14px 32px rgba(0,0,0,0.45)",
            }}
          >
            <div style={{ fontFamily: SOIL_FONTS.heading, fontSize: 18, fontWeight: 800, color: SOIL_COLORS.greenSprout, letterSpacing: 1.8 }}>
              VENUE
            </div>
            <div style={{ fontFamily: SOIL_FONTS.heading, fontSize: 31, fontWeight: 900, color: SOIL_COLORS.cream, marginTop: 6 }}>
              Tashkent, Uzbekistan
            </div>
          </div>
        </div>

        {/* Organizers Card */}
        <div
          style={{
            width: "100%",
            background: SOIL_COLORS.panelDark,
            border: `1.5px solid ${SOIL_COLORS.gold}80`,
            borderRadius: 24,
            padding: "24px 28px",
            marginBottom: 22,
            transform: `translateX(${(1 - card2) * -45}px)`,
            opacity: card2,
            boxShadow: "0 14px 34px rgba(0,0,0,0.45)",
          }}
        >
          <div style={{ fontFamily: SOIL_FONTS.heading, fontSize: 20, fontWeight: 800, color: SOIL_COLORS.goldLight, letterSpacing: 2, marginBottom: 14 }}>
            ORGANIZERS
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            {["FAO", "Global Soil Partnership", "Government of Uzbekistan"].map((org, i) => (
              <div
                key={i}
                style={{
                  background: "rgba(30, 94, 56, 0.72)",
                  border: `1.5px solid ${SOIL_COLORS.greenSprout}`,
                  borderRadius: 14,
                  padding: "12px 20px",
                  fontFamily: SOIL_FONTS.heading,
                  fontSize: 25,
                  fontWeight: 800,
                  color: SOIL_COLORS.cream,
                }}
              >
                {org}
              </div>
            ))}
          </div>
        </div>

        {/* Event Card */}
        <div
          style={{
            width: "100%",
            background: `linear-gradient(135deg, ${SOIL_COLORS.burgundyDark}, ${SOIL_COLORS.earthDeep})`,
            border: `2px solid ${SOIL_COLORS.gold}`,
            borderRadius: 24,
            padding: "26px 30px",
            transform: `translateY(${(1 - card3) * 35}px)`,
            opacity: card3,
            boxShadow: "0 18px 40px rgba(0,0,0,0.5)",
          }}
        >
          <div style={{ fontFamily: SOIL_FONTS.heading, fontSize: 20, fontWeight: 800, color: SOIL_COLORS.goldLight, letterSpacing: 2, marginBottom: 10 }}>
            FLAGSHIP EVENT
          </div>
          <div style={{ fontFamily: SOIL_FONTS.heading, fontSize: 32, fontWeight: 800, color: SOIL_COLORS.cream, lineHeight: 1.3 }}>
            International Conference on Soil Health, Sustainable Agriculture and Food Security.
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
