import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import {
  CountUpNumber,
  DocumentaryBadge,
  GlassStatCard,
  GoldIceDivider,
  SnowBackdrop,
} from "../../components/SnowLeopardComponents";
import { SNOW_COLORS, SNOW_FONTS, SNOW_SAFE } from "../../theme/snowLeopardPalette";

export const Scene2_IUCNAssessment: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerEnter = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: { damping: 16, stiffness: 120 },
  });

  const statusPulse = 0.85 + Math.sin(frame * 0.14) * 0.15;

  return (
    <AbsoluteFill>
      <SnowBackdrop
        imageSrc="assets/images/snow_leopard/snow_leopard_portrait.jpg"
        zoomFrom={1.06}
        zoomTo={1.16}
        panXFrom={-10}
        panXTo={8}
        overlayTop="rgba(8, 18, 30, 0.82)"
        overlayMid="rgba(14, 29, 47, 0.72)"
        overlayBottom="rgba(8, 18, 30, 0.94)"
        snowCount={18}
      />

      <AbsoluteFill
        style={{
          paddingTop: SNOW_SAFE.top + 8,
          paddingBottom: SNOW_SAFE.bottom,
          paddingLeft: SNOW_SAFE.left,
          paddingRight: SNOW_SAFE.right,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", justifyContent: "center" }}>
          <DocumentaryBadge label="IUCN RED LIST ASSESSMENT" accentColor={SNOW_COLORS.iceCyan} delay={0} />
        </div>

        {/* Organization & Main Population */}
        <div
          style={{
            textAlign: "center",
            transform: `translateY(${(1 - headerEnter) * 20}px)`,
            opacity: headerEnter,
          }}
        >
          <div
            style={{
              fontFamily: SNOW_FONTS.heading,
              fontSize: 34,
              fontWeight: 800,
              color: SNOW_COLORS.snowWhite,
              lineHeight: 1.25,
            }}
          >
            International Union for
            <br />
            Conservation of Nature
          </div>
          <GoldIceDivider width="55%" delay={12} style={{ margin: "16px auto 0 auto" }} />
        </div>

        {/* Population + Vulnerable Status Card */}
        <GlassStatCard
          delay={10}
          borderColor={SNOW_COLORS.borderGold}
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            gap: 14,
          }}
        >
          <div
            style={{
              fontFamily: SNOW_FONTS.heading,
              fontSize: 23,
              fontWeight: 700,
              letterSpacing: 2,
              color: SNOW_COLORS.mutedSlate,
              textTransform: "uppercase",
            }}
          >
            Estimated Global Population
          </div>

          <div
            style={{
              fontFamily: SNOW_FONTS.heading,
              fontSize: 96,
              fontWeight: 900,
              lineHeight: 1.0,
              color: SNOW_COLORS.goldLight,
            }}
          >
            <CountUpNumber to={6118} from={5000} delay={12} durationFrames={32} />
          </div>

          <div
            style={{
              marginTop: 6,
              padding: "10px 28px",
              borderRadius: 999,
              backgroundColor: "rgba(245, 158, 11, 0.20)",
              border: `2px solid ${SNOW_COLORS.gold}`,
              boxShadow: `0 0 20px rgba(245, 158, 11, ${0.35 * statusPulse})`,
              fontFamily: SNOW_FONTS.heading,
              fontSize: 28,
              fontWeight: 800,
              letterSpacing: 1.8,
              color: SNOW_COLORS.goldLight,
            }}
          >
            IUCN STATUS: VULNERABLE
          </div>
        </GlassStatCard>

        {/* Two Highlight Cards */}
        <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
          <GlassStatCard
            delay={42}
            borderColor="rgba(239, 68, 68, 0.45)"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 20,
              padding: "30px 32px",
            }}
          >
            <div style={{ flex: 1 }}>
              <div
                style={{
                  fontFamily: SNOW_FONTS.heading,
                  fontSize: 22,
                  fontWeight: 700,
                  color: SNOW_COLORS.crimsonLight,
                  textTransform: "uppercase",
                  letterSpacing: 1.2,
                }}
              >
                Projected Decline
              </div>
              <div
                style={{
                  fontFamily: SNOW_FONTS.body,
                  fontSize: 27,
                  fontWeight: 600,
                  color: SNOW_COLORS.snowSoft,
                  marginTop: 4,
                }}
              >
                In the next 24 years
              </div>
            </div>
            <div
              style={{
                fontFamily: SNOW_FONTS.heading,
                fontSize: 56,
                fontWeight: 900,
                color: SNOW_COLORS.crimson,
              }}
            >
              ≥<CountUpNumber to={10} delay={46} durationFrames={28} suffix="%" />
            </div>
          </GlassStatCard>

          <GlassStatCard
            delay={78}
            borderColor={SNOW_COLORS.borderFrost}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 20,
              padding: "30px 32px",
            }}
          >
            <div style={{ flex: 1 }}>
              <div
                style={{
                  fontFamily: SNOW_FONTS.heading,
                  fontSize: 22,
                  fontWeight: 700,
                  color: SNOW_COLORS.iceCyan,
                  textTransform: "uppercase",
                  letterSpacing: 1.2,
                }}
              >
                Habitat Coverage
              </div>
              <div
                style={{
                  fontFamily: SNOW_FONTS.body,
                  fontSize: 27,
                  fontWeight: 600,
                  color: SNOW_COLORS.snowSoft,
                  marginTop: 4,
                }}
              >
                Nearly 2.36 million sq. km
              </div>
            </div>
            <div
              style={{
                fontFamily: SNOW_FONTS.heading,
                fontSize: 50,
                fontWeight: 900,
                color: SNOW_COLORS.iceCyan,
                textAlign: "right",
              }}
            >
              <CountUpNumber to={2.36} decimals={2} delay={82} durationFrames={28} suffix="M" />
              <div style={{ fontSize: 20, fontWeight: 700, color: SNOW_COLORS.snowSoft }}>
                sq. km
              </div>
            </div>
          </GlassStatCard>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
