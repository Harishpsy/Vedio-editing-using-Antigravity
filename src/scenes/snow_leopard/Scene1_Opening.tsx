import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import {
  CountUpNumber,
  DocumentaryBadge,
  GoldIceDivider,
  SnowBackdrop,
} from "../../components/SnowLeopardComponents";
import { SNOW_COLORS, SNOW_FONTS, SNOW_SAFE } from "../../theme/snowLeopardPalette";

export const Scene1_Opening: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleEnter = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 16, stiffness: 110 },
  });

  const numberEnter = spring({
    frame: Math.max(0, frame - 22),
    fps,
    config: { damping: 14, stiffness: 100 },
  });

  const glowPulse = 0.75 + Math.sin(frame * 0.12) * 0.25;

  return (
    <AbsoluteFill>
      <SnowBackdrop
        imageSrc="assets/images/snow_leopard/hero_snow_leopard.jpg"
        zoomFrom={1.0}
        zoomTo={1.18}
        panXFrom={0}
        panXTo={-10}
        panYFrom={0}
        panYTo={-12}
        overlayTop="rgba(8, 18, 30, 0.58)"
        overlayMid="rgba(8, 18, 30, 0.28)"
        overlayBottom="rgba(8, 18, 30, 0.88)"
        snowCount={34}
      />

      <AbsoluteFill
        style={{
          paddingTop: SNOW_SAFE.top + 30,
          paddingBottom: SNOW_SAFE.bottom,
          paddingLeft: SNOW_SAFE.left,
          paddingRight: SNOW_SAFE.right,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        {/* Top Documentary Tag */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
          <DocumentaryBadge label="IUCN ASSESSMENT 2026" accentColor={SNOW_COLORS.goldLight} delay={2} />
        </div>

        {/* Center-Lower Bold Headline Reveal */}
        <div
          style={{
            width: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            gap: 18,
            marginBottom: 40,
          }}
        >
          <div
            style={{
              backgroundColor: "rgba(8, 18, 30, 0.78)",
              border: `1.5px solid ${SNOW_COLORS.borderGold}`,
              borderRadius: 28,
              padding: "30px 34px",
              width: "100%",
              boxShadow: "0 24px 60px rgba(0, 0, 0, 0.65)",
              transform: `translateY(${(1 - titleEnter) * 32}px)`,
              opacity: titleEnter,
            }}
          >
            <div
              style={{
                fontFamily: SNOW_FONTS.heading,
                fontSize: 34,
                fontWeight: 800,
                letterSpacing: 3,
                color: SNOW_COLORS.iceCyan,
                textTransform: "uppercase",
                marginBottom: 12,
              }}
            >
              GLOBAL SNOW LEOPARD POPULATION
            </div>

            <GoldIceDivider width="72%" delay={16} style={{ margin: "0 auto 18px auto" }} />

            <div
              style={{
                fontFamily: SNOW_FONTS.heading,
                fontSize: 138,
                fontWeight: 900,
                lineHeight: 1.0,
                color: SNOW_COLORS.goldLight,
                textShadow: `0 0 ${34 * glowPulse}px rgba(252, 211, 77, 0.55)`,
                transform: `scale(${0.86 + numberEnter * 0.14})`,
                opacity: numberEnter,
              }}
            >
              <CountUpNumber to={6118} from={4200} delay={14} durationFrames={42} />
            </div>

            <div
              style={{
                marginTop: 14,
                fontFamily: SNOW_FONTS.body,
                fontSize: 25,
                fontWeight: 600,
                color: SNOW_COLORS.snowSoft,
                letterSpacing: 0.8,
                opacity: interpolate(frame, [34, 52], [0, 1], { extrapolateRight: "clamp" }),
              }}
            >
              Panthera uncia • High-Altitude Himalayas &amp; Central Asia
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
