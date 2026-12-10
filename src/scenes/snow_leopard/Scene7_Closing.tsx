import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import {
  DocumentaryBadge,
  GoldIceDivider,
  SnowBackdrop,
} from "../../components/SnowLeopardComponents";
import { SNOW_COLORS, SNOW_FONTS, SNOW_SAFE } from "../../theme/snowLeopardPalette";

export const Scene7_Closing: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardEnter = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 16, stiffness: 110 },
  });

  const outroOpacity = interpolate(frame, [26, 46], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill>
      <SnowBackdrop
        imageSrc="assets/images/snow_leopard/himalaya_peaks.jpg"
        zoomFrom={1.12}
        zoomTo={1.0}
        panXFrom={8}
        panXTo={0}
        overlayTop="rgba(8, 18, 30, 0.62)"
        overlayMid="rgba(8, 18, 30, 0.34)"
        overlayBottom="rgba(8, 18, 30, 0.90)"
        snowCount={30}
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
        <DocumentaryBadge label="CONSERVATION CALL TO ACTION" accentColor={SNOW_COLORS.emeraldLight} delay={0} />

        <div
          style={{
            width: "100%",
            backgroundColor: "rgba(8, 18, 30, 0.80)",
            border: `1.5px solid ${SNOW_COLORS.borderGold}`,
            borderRadius: 28,
            padding: "36px 32px",
            textAlign: "center",
            boxShadow: "0 24px 60px rgba(0, 0, 0, 0.65)",
            transform: `translateY(${(1 - cardEnter) * 28}px) scale(${0.94 + cardEnter * 0.06})`,
            opacity: cardEnter,
            marginBottom: 40,
          }}
        >
          <div
            style={{
              fontFamily: SNOW_FONTS.heading,
              fontSize: 48,
              fontWeight: 900,
              lineHeight: 1.2,
              color: SNOW_COLORS.snowWhite,
              letterSpacing: 1,
            }}
          >
            PROTECT THE
            <br />
            <span style={{ color: SNOW_COLORS.goldLight }}>SNOW LEOPARD.</span>
          </div>

          <GoldIceDivider width="68%" delay={14} style={{ margin: "22px auto" }} />

          <div
            style={{
              fontFamily: SNOW_FONTS.heading,
              fontSize: 42,
              fontWeight: 900,
              lineHeight: 1.2,
              color: SNOW_COLORS.iceCyan,
              letterSpacing: 1,
            }}
          >
            PRESERVE THE HIMALAYAS.
          </div>

          <div
            style={{
              marginTop: 28,
              display: "inline-flex",
              alignItems: "center",
              gap: 12,
              padding: "16px 32px",
              borderRadius: 999,
              backgroundColor: "rgba(245, 158, 11, 0.20)",
              border: `2px solid ${SNOW_COLORS.goldLight}`,
              fontFamily: SNOW_FONTS.heading,
              fontSize: 26,
              fontWeight: 800,
              color: SNOW_COLORS.goldLight,
              opacity: outroOpacity,
            }}
          >
            Follow CareersCloud for More Current Affairs
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
