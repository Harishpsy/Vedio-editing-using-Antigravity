import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SoilBackdrop, SoilGoldDivider, SoilTopBar } from "../../components/SoilComponents";
import { SOIL_COLORS, SOIL_FONTS, SOIL_SAFE } from "../../theme/soilPalette";

const CalendarIcon: React.FC = () => (
  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke={SOIL_COLORS.goldLight} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="3" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
    <circle cx="12" cy="15.5" r="2" fill={SOIL_COLORS.greenSprout} stroke="none" />
  </svg>
);

const PeopleIcon: React.FC = () => (
  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke={SOIL_COLORS.goldLight} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

const TargetIcon: React.FC = () => (
  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke={SOIL_COLORS.goldLight} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <circle cx="12" cy="12" r="6" />
    <circle cx="12" cy="12" r="2" fill={SOIL_COLORS.greenSprout} stroke="none" />
  </svg>
);

export const SoilOverviewScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const headerSpring = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: { damping: 16, stiffness: 120 },
  });

  const items = [
    {
      label: "OBSERVED",
      value: "5 December annually.",
      icon: <CalendarIcon />,
      delay: 14,
      accent: SOIL_COLORS.goldLight,
    },
    {
      label: "OBSERVANCE",
      value: "13th edition in 2026.",
      icon: <PeopleIcon />,
      delay: 34,
      accent: SOIL_COLORS.greenSprout,
    },
    {
      label: "PURPOSE",
      value: "Promote soil health and sustainable soil management.",
      icon: <TargetIcon />,
      delay: 54,
      accent: SOIL_COLORS.goldLight,
    },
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
        imageSrc="assets/images/soil/young_plant.png"
        zoomFrom={1.0}
        zoomTo={1.12}
        overlayTop="rgba(20, 12, 6, 0.84)"
        overlayMid="rgba(15, 56, 32, 0.72)"
        overlayBottom="rgba(20, 12, 6, 0.94)"
      />

      <SoilTopBar category="WORLD SOIL DAY" sceneLabel="OVERVIEW" />

      <div
        style={{
          position: "absolute",
          top: SOIL_SAFE.top + 36,
          left: SOIL_SAFE.left,
          right: SOIL_SAFE.right,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          zIndex: 20,
        }}
      >
        <div
          style={{
            transform: `translateY(${(1 - headerSpring) * 24}px)`,
            opacity: headerSpring,
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontFamily: SOIL_FONTS.heading,
              fontSize: 22,
              fontWeight: 800,
              color: SOIL_COLORS.greenSprout,
              letterSpacing: 3,
              marginBottom: 8,
            }}
          >
            KEY EXAM FACTS
          </div>
          <h2
            style={{
              margin: 0,
              fontFamily: SOIL_FONTS.heading,
              fontSize: 52,
              fontWeight: 900,
              color: SOIL_COLORS.cream,
              letterSpacing: 0.8,
            }}
          >
            WORLD SOIL DAY – OVERVIEW
          </h2>
        </div>

        <SoilGoldDivider width={520} delay={10} style={{ margin: "26px 0 36px" }} />

        <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 28 }}>
          {items.map((item, idx) => {
            const s = spring({
              frame: Math.max(0, frame - item.delay),
              fps,
              config: { damping: 15, stiffness: 120 },
            });
            return (
              <div
                key={idx}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 24,
                  background: SOIL_COLORS.panelDark,
                  border: `2px solid ${SOIL_COLORS.gold}88`,
                  borderRadius: 26,
                  padding: "30px 30px",
                  transform: `translateX(${(1 - s) * 60}px) scale(${0.95 + s * 0.05})`,
                  opacity: s,
                  boxShadow: "0 18px 40px rgba(0,0,0,0.48)",
                }}
              >
                <div
                  style={{
                    width: 92,
                    height: 92,
                    borderRadius: 22,
                    background: `linear-gradient(135deg, ${SOIL_COLORS.greenRich}, ${SOIL_COLORS.earthBrown})`,
                    border: `2px solid ${SOIL_COLORS.gold}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  {item.icon}
                </div>
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      fontFamily: SOIL_FONTS.heading,
                      fontSize: 21,
                      fontWeight: 800,
                      color: item.accent,
                      letterSpacing: 2,
                      marginBottom: 8,
                    }}
                  >
                    {item.label}
                  </div>
                  <div
                    style={{
                      fontFamily: SOIL_FONTS.heading,
                      fontSize: 34,
                      fontWeight: 800,
                      color: SOIL_COLORS.cream,
                      lineHeight: 1.25,
                    }}
                  >
                    {item.value}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
