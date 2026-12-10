import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import {
  CountUpNumber,
  DocumentaryBadge,
  GlassStatCard,
  SnowBackdrop,
} from "../../components/SnowLeopardComponents";
import { SNOW_COLORS, SNOW_FONTS, SNOW_SAFE } from "../../theme/snowLeopardPalette";

const AnimatedRiskBar: React.FC<{
  label: string;
  sublabel: string;
  percent: number;
  maxPercent?: number;
  delay: number;
  color: string;
}> = ({ label, sublabel, percent, maxPercent = 35, delay, color }) => {
  const frame = useCurrentFrame();
  const fill = interpolate(frame, [delay, delay + 32], [0, percent / maxPercent], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <div>
          <span
            style={{
              fontFamily: SNOW_FONTS.heading,
              fontSize: 28,
              fontWeight: 800,
              color: SNOW_COLORS.snowWhite,
            }}
          >
            {label}
          </span>
          <span
            style={{
              fontFamily: SNOW_FONTS.body,
              fontSize: 23,
              fontWeight: 600,
              color: SNOW_COLORS.mutedSlate,
              marginLeft: 12,
            }}
          >
            {sublabel}
          </span>
        </div>
        <span
          style={{
            fontFamily: SNOW_FONTS.heading,
            fontSize: 40,
            fontWeight: 900,
            color,
          }}
        >
          -<CountUpNumber to={percent} delay={delay} durationFrames={30} suffix="%" />
        </span>
      </div>

      <div
        style={{
          width: "100%",
          height: 18,
          borderRadius: 999,
          backgroundColor: "rgba(255, 255, 255, 0.10)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${Math.min(100, fill * 100)}%`,
            height: "100%",
            borderRadius: 999,
            background: `linear-gradient(90deg, ${color}, #FBBF24)`,
          }}
        />
      </div>
    </div>
  );
};

export const Scene4_ClimateRisk: React.FC = () => {
  return (
    <AbsoluteFill>
      <SnowBackdrop
        imageSrc="assets/images/snow_leopard/melting_glacier.jpg"
        zoomFrom={1.0}
        zoomTo={1.14}
        panXFrom={-8}
        panXTo={10}
        overlayTop="rgba(8, 18, 30, 0.78)"
        overlayMid="rgba(14, 29, 47, 0.65)"
        overlayBottom="rgba(8, 18, 30, 0.92)"
        snowCount={20}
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
          <DocumentaryBadge label="CLIMATE & HABITAT RISK" accentColor={SNOW_COLORS.coral} delay={0} />
        </div>

        {/* Global Habitat Loss Card */}
        <GlassStatCard
          delay={10}
          borderColor="rgba(249, 115, 22, 0.55)"
          style={{ textAlign: "center", padding: "28px 30px" }}
        >
          <div
            style={{
              fontFamily: SNOW_FONTS.heading,
              fontSize: 24,
              fontWeight: 700,
              letterSpacing: 1.8,
              color: SNOW_COLORS.goldLight,
              textTransform: "uppercase",
            }}
          >
            Projected Global Habitat Loss by 2050
          </div>
          <div
            style={{
              fontFamily: SNOW_FONTS.heading,
              fontSize: 92,
              fontWeight: 900,
              color: SNOW_COLORS.coral,
              marginTop: 8,
              lineHeight: 1.05,
            }}
          >
            <CountUpNumber to={9} delay={14} durationFrames={22} />–
            <CountUpNumber to={30} delay={18} durationFrames={30} suffix="%" />
          </div>
          <div
            style={{
              fontFamily: SNOW_FONTS.body,
              fontSize: 25,
              fontWeight: 600,
              color: SNOW_COLORS.snowSoft,
              marginTop: 8,
            }}
          >
            Glacial retreat &amp; warming alpine zones
          </div>
        </GlassStatCard>

        {/* Nepal & Qinghai Decline Bars */}
        <GlassStatCard
          delay={48}
          borderColor={SNOW_COLORS.borderFrost}
          style={{ display: "flex", flexDirection: "column", gap: 36, padding: "36px 32px" }}
        >
          <AnimatedRiskBar
            label="Nepal"
            sublabel="by 2030"
            percent={15}
            delay={58}
            color={SNOW_COLORS.goldLight}
          />
          <AnimatedRiskBar
            label="Nepal"
            sublabel="by 2050"
            percent={22}
            delay={84}
            color={SNOW_COLORS.coral}
          />
          <AnimatedRiskBar
            label="China's Qinghai"
            sublabel="by 2050"
            percent={24}
            delay={116}
            color={SNOW_COLORS.crimson}
          />
        </GlassStatCard>

        {/* Climate Impact Summary Strip */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16 }}>
          <GlassStatCard delay={68} borderColor={SNOW_COLORS.borderGold} style={{ padding: "20px 14px", textAlign: "center" }}>
            <div style={{ fontFamily: SNOW_FONTS.heading, fontSize: 20, fontWeight: 700, color: SNOW_COLORS.mutedSlate }}>NEPAL 2030</div>
            <div style={{ fontFamily: SNOW_FONTS.heading, fontSize: 42, fontWeight: 900, color: SNOW_COLORS.goldLight, marginTop: 4 }}>-15%</div>
          </GlassStatCard>
          <GlassStatCard delay={92} borderColor="rgba(249, 115, 22, 0.55)" style={{ padding: "20px 14px", textAlign: "center" }}>
            <div style={{ fontFamily: SNOW_FONTS.heading, fontSize: 20, fontWeight: 700, color: SNOW_COLORS.mutedSlate }}>NEPAL 2050</div>
            <div style={{ fontFamily: SNOW_FONTS.heading, fontSize: 42, fontWeight: 900, color: SNOW_COLORS.coral, marginTop: 4 }}>-22%</div>
          </GlassStatCard>
          <GlassStatCard delay={120} borderColor="rgba(239, 68, 68, 0.55)" style={{ padding: "20px 14px", textAlign: "center" }}>
            <div style={{ fontFamily: SNOW_FONTS.heading, fontSize: 20, fontWeight: 700, color: SNOW_COLORS.mutedSlate }}>QINGHAI 2050</div>
            <div style={{ fontFamily: SNOW_FONTS.heading, fontSize: 42, fontWeight: 900, color: SNOW_COLORS.crimson, marginTop: 4 }}>-24%</div>
          </GlassStatCard>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
