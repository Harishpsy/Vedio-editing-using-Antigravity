import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import {
  CountUpNumber,
  DocumentaryBadge,
  GlassStatCard,
  SnowBackdrop,
} from "../../components/SnowLeopardComponents";
import { SNOW_COLORS, SNOW_FONTS, SNOW_SAFE } from "../../theme/snowLeopardPalette";

const MAP_PINS = [
  { name: "Uzbekistan", x: 185, y: 120, status: "Stable", color: SNOW_COLORS.iceCyan, delay: 95 },
  { name: "Mongolia", x: 640, y: 95, status: "Stable", color: SNOW_COLORS.iceCyan, delay: 112 },
  { name: "India", x: 350, y: 275, status: "Stable", color: SNOW_COLORS.iceCyan, delay: 128 },
  { name: "Bhutan", x: 525, y: 310, status: "+39% Increase", color: SNOW_COLORS.emeraldLight, delay: 148, highlight: true },
];

export const Scene3_KeyFindings: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const arcDraw = interpolate(frame, [10, 65], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill>
      <SnowBackdrop
        imageSrc="assets/images/snow_leopard/himalaya_peaks.jpg"
        zoomFrom={1.04}
        zoomTo={1.12}
        panXFrom={8}
        panXTo={-10}
        overlayTop="rgba(8, 18, 30, 0.85)"
        overlayMid="rgba(14, 29, 47, 0.78)"
        overlayBottom="rgba(8, 18, 30, 0.94)"
        snowCount={16}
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
          <DocumentaryBadge label="KEY FINDINGS • HIMALAYAN RANGE" accentColor={SNOW_COLORS.iceCyan} delay={0} />
        </div>

        {/* Extinct & Possibly Extinct Range Cards */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
          <GlassStatCard
            delay={12}
            borderColor="rgba(239, 68, 68, 0.48)"
            style={{ padding: "20px 22px", textAlign: "center" }}
          >
            <div
              style={{
                fontFamily: SNOW_FONTS.heading,
                fontSize: 21,
                fontWeight: 700,
                color: SNOW_COLORS.crimsonLight,
                textTransform: "uppercase",
                letterSpacing: 1,
              }}
            >
              Extinct Areas
            </div>
            <div
              style={{
                fontFamily: SNOW_FONTS.heading,
                fontSize: 48,
                fontWeight: 900,
                color: SNOW_COLORS.crimson,
                marginTop: 8,
              }}
            >
              <CountUpNumber to={1980} delay={16} durationFrames={30} />
            </div>
            <div
              style={{
                fontFamily: SNOW_FONTS.body,
                fontSize: 22,
                fontWeight: 600,
                color: SNOW_COLORS.snowSoft,
              }}
            >
              sq. km
            </div>
          </GlassStatCard>

          <GlassStatCard
            delay={34}
            borderColor={SNOW_COLORS.borderGold}
            style={{ padding: "20px 22px", textAlign: "center" }}
          >
            <div
              style={{
                fontFamily: SNOW_FONTS.heading,
                fontSize: 21,
                fontWeight: 700,
                color: SNOW_COLORS.goldLight,
                textTransform: "uppercase",
                letterSpacing: 1,
              }}
            >
              Possibly Extinct
            </div>
            <div
              style={{
                fontFamily: SNOW_FONTS.heading,
                fontSize: 48,
                fontWeight: 900,
                color: SNOW_COLORS.gold,
                marginTop: 8,
              }}
            >
              <CountUpNumber to={12890} delay={38} durationFrames={34} />
            </div>
            <div
              style={{
                fontFamily: SNOW_FONTS.body,
                fontSize: 22,
                fontWeight: 600,
                color: SNOW_COLORS.snowSoft,
              }}
            >
              sq. km
            </div>
          </GlassStatCard>
        </div>

        {/* Animated Himalayan & Central Asian Range Map */}
        <GlassStatCard
          delay={20}
          borderColor={SNOW_COLORS.borderFrost}
          style={{
            padding: "20px 20px 18px 20px",
            position: "relative",
          }}
        >
          <div
            style={{
              fontFamily: SNOW_FONTS.heading,
              fontSize: 23,
              fontWeight: 800,
              color: SNOW_COLORS.snowWhite,
              textAlign: "center",
              marginBottom: 10,
              letterSpacing: 1,
            }}
          >
            REGIONAL POPULATION TRENDS
          </div>

          <svg viewBox="0 0 820 420" style={{ width: "100%", height: "auto", overflow: "visible" }}>
            {/* Subtle topographic grid */}
            <defs>
              <radialGradient id="mapGlow" cx="50%" cy="50%" r="55%">
                <stop offset="0%" stopColor="rgba(56, 189, 248, 0.18)" />
                <stop offset="100%" stopColor="rgba(8, 18, 30, 0)" />
              </radialGradient>
            </defs>
            <rect x="0" y="0" width="820" height="420" rx="18" fill="url(#mapGlow)" />

            {/* Stylized Mountain Range Silhouette */}
            <path
              d="M 60 280 Q 170 110 310 190 T 520 260 T 760 150"
              fill="none"
              stroke="rgba(125, 211, 252, 0.25)"
              strokeWidth="44"
              strokeLinecap="round"
            />

            {/* Animated Range Arc */}
            <path
              d="M 185 120 Q 290 220 350 275 Q 440 315 525 310 M 185 120 Q 410 70 640 95"
              fill="none"
              stroke={SNOW_COLORS.iceCyan}
              strokeWidth="3.5"
              strokeDasharray="900"
              strokeDashoffset={900 * (1 - arcDraw)}
              strokeLinecap="round"
              opacity={0.75}
            />

            {/* Country Pins */}
            {MAP_PINS.map((pin) => {
              const pEnter = spring({
                frame: Math.max(0, frame - pin.delay),
                fps,
                config: { damping: 14, stiffness: 140 },
              });
              const pulse = 1 + Math.sin(frame * 0.14 + pin.x) * 0.15;

              return (
                <g key={pin.name} opacity={pEnter} transform={`translate(${pin.x}, ${pin.y})`}>
                  <circle
                    r={pin.highlight ? 26 * pulse : 18 * pulse}
                    fill={pin.color}
                    opacity={0.22}
                  />
                  <circle r={pin.highlight ? 11 : 8} fill={pin.color} />
                  <circle r={4} fill="#FFFFFF" />

                  {/* Label Pill */}
                  <g transform={`translate(${pin.x > 550 ? -105 : 18}, -22)`}>
                    <rect
                      x="0"
                      y="0"
                      width={pin.highlight ? 215 : 155}
                      height="58"
                      rx="12"
                      fill="rgba(8, 18, 30, 0.92)"
                      stroke={pin.color}
                      strokeWidth="2"
                    />
                    <text
                      x="14"
                      y="25"
                      fill="#FFFFFF"
                      fontFamily={SNOW_FONTS.heading}
                      fontSize="20"
                      fontWeight="800"
                    >
                      {pin.name}
                    </text>
                    <text
                      x="14"
                      y="47"
                      fill={pin.color}
                      fontFamily={SNOW_FONTS.heading}
                      fontSize="17"
                      fontWeight="800"
                    >
                      {pin.status}
                    </text>
                  </g>
                </g>
              );
            })}
          </svg>
        </GlassStatCard>

        {/* Bhutan Highlight Callout */}
        <GlassStatCard
          delay={145}
          borderColor="rgba(16, 185, 129, 0.55)"
          bgColor="rgba(16, 185, 129, 0.14)"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "18px 28px",
          }}
        >
          <div>
            <div
              style={{
                fontFamily: SNOW_FONTS.heading,
                fontSize: 22,
                fontWeight: 700,
                color: SNOW_COLORS.emeraldLight,
                letterSpacing: 1.2,
              }}
            >
              CONSERVATION SUCCESS • BHUTAN
            </div>
            <div
              style={{
                fontFamily: SNOW_FONTS.body,
                fontSize: 25,
                fontWeight: 600,
                color: SNOW_COLORS.snowWhite,
                marginTop: 2,
              }}
            >
              Stable in Uzbekistan, Mongolia &amp; India
            </div>
          </div>
          <div
            style={{
              fontFamily: SNOW_FONTS.heading,
              fontSize: 52,
              fontWeight: 900,
              color: SNOW_COLORS.emeraldLight,
            }}
          >
            +<CountUpNumber to={39} delay={150} durationFrames={28} suffix="%" />
          </div>
        </GlassStatCard>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
