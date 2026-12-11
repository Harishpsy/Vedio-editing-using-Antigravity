import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { AIIB_COLORS, AIIB_FONTS, AIIB_SAFE } from "../../theme/aiibPalette";
import {
  AiibBackdrop,
  AiibLogo3D,
  EnergyParticleField,
  GoldDivider,
  India3DMap,
  LensFlareOverlay,
  MetallicSweep,
  TechGridOverlay,
} from "../../components/AiibComponents";

export const Scene01_Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Phase 1 (0-70): Aerial green landscape + animated turbines + title
  // Phase 2 (60-180): Glowing 3D India Map + AIIB metallic logo + USD 1.25 BILLION 3D reveal
  const mapProg = spring({
    frame: Math.max(0, frame - 42),
    fps,
    config: { damping: 16, stiffness: 95 },
  });

  const titleProg = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 15, stiffness: 120 },
  });

  const numProg = spring({
    frame: Math.max(0, frame - 52),
    fps,
    config: { damping: 14, stiffness: 110 },
  });

  const instProg = spring({
    frame: Math.max(0, frame - 82),
    fps,
    config: { damping: 15, stiffness: 120 },
  });

  const countedBillion = interpolate(frame, [52, 108], [0, 1.25], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const turbineAngle = frame * 3.6;
  const cameraScale = interpolate(frame, [0, durationInFrames], [1.0, 1.09], {
    extrapolateRight: "clamp",
  });

  const exitOpacity = interpolate(frame, [durationInFrames - 12, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: AIIB_COLORS.forestDeep,
        transform: `scale(${cameraScale})`,
        opacity: exitOpacity,
        overflow: "hidden",
      }}
    >
      {/* Aerial solar/green Indian landscape */}
      <AiibBackdrop
        imageSrc="assets/images/aiib/india_green_landscape.jpg"
        zoomFrom={1.06}
        zoomTo={1.26}
        panXFrom={12}
        panXTo={-18}
        panYFrom={10}
        panYTo={-12}
        imageOpacity={0.52}
        overlayTop="rgba(3, 21, 14, 0.86)"
        overlayMid="rgba(6, 35, 24, 0.42)"
        overlayBottom="rgba(3, 21, 14, 0.94)"
        particleCount={0}
      />

      <TechGridOverlay opacity={0.28} />
      <EnergyParticleField count={34} mode="ascend" />
      <LensFlareOverlay xPct={80} yPct={18} opacity={0.75} />

      {/* Subtle animated wind turbines silhouette on horizon */}
      <svg
        width="1080"
        height="420"
        viewBox="0 0 1080 420"
        style={{
          position: "absolute",
          top: 230,
          left: 0,
          opacity: interpolate(frame, [0, 75, 115], [0.45, 0.35, 0.14], {
            extrapolateRight: "clamp",
          }),
          pointerEvents: "none",
        }}
      >
        {[
          { x: 140, y: 260, s: 0.9 },
          { x: 310, y: 280, s: 0.7 },
          { x: 890, y: 255, s: 0.95 },
        ].map((t, i) => (
          <g key={i} transform={`translate(${t.x}, ${t.y}) scale(${t.s})`}>
            <line x1="0" y1="0" x2="0" y2="160" stroke={AIIB_COLORS.emeraldGlow} strokeWidth="4" opacity="0.7" />
            <g transform={`rotate(${turbineAngle + i * 35})`}>
              {[0, 120, 240].map((deg) => (
                <path
                  key={deg}
                  d="M0 0 L-5 -62 L0 -70 L5 -62 Z"
                  fill={AIIB_COLORS.skyLight}
                  opacity="0.85"
                  transform={`rotate(${deg})`}
                />
              ))}
            </g>
            <circle cx="0" cy="0" r="6" fill={AIIB_COLORS.goldBright} />
          </g>
        ))}
      </svg>

      {/* Glowing 3D Map of India transitioning in */}
      <div
        style={{
          position: "absolute",
          top: 320,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          opacity: mapProg * 0.92,
          transform: `scale(${interpolate(mapProg, [0, 1], [0.78, 0.95])})`,
          pointerEvents: "none",
        }}
      >
        <India3DMap tiltDeg={24} scale={0.96} showHubs showArcs />
      </div>

      {/* Main Foreground Content */}
      <div
        style={{
          position: "absolute",
          top: AIIB_SAFE.top + 10,
          left: AIIB_SAFE.left,
          right: AIIB_SAFE.left,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          zIndex: 20,
        }}
      >
        {/* Metallic AIIB Logo Reveal */}
        <AiibLogo3D delay={16} scale={0.95} />

        {/* Headline */}
        <div
          style={{
            marginTop: 32,
            transform: `translateY(${(1 - titleProg) * 32}px)`,
            opacity: titleProg,
          }}
        >
          <div
            style={{
              fontFamily: AIIB_FONTS.heading,
              fontSize: 44,
              fontWeight: 900,
              letterSpacing: 2,
              lineHeight: 1.15,
              color: AIIB_COLORS.white,
              textTransform: "uppercase",
              textShadow: "0 6px 24px rgba(0,0,0,0.7)",
            }}
          >
            INDIA&apos;S{" "}
            <span style={{ color: AIIB_COLORS.emeraldGlow }}>CLIMATE FINANCE</span>
            <br />
            MILESTONE
          </div>
        </div>

        <GoldDivider width={440} delay={28} style={{ marginTop: 22 }} />

        {/* Dramatic 3D Golden Financial Figure Card */}
        <div
          style={{
            marginTop: 340,
            padding: "26px 40px",
            borderRadius: 26,
            background: "linear-gradient(145deg, rgba(4, 24, 16, 0.92), rgba(11, 59, 40, 0.86))",
            border: `2.5px solid ${AIIB_COLORS.goldBright}`,
            boxShadow: `0 22px 54px rgba(0,0,0,0.72), 0 0 38px ${AIIB_COLORS.gold}44`,
            transform: `perspective(900px) rotateX(${(1 - numProg) * 24}deg) scale(${0.86 + 0.14 * numProg})`,
            opacity: numProg,
            position: "relative",
            overflow: "hidden",
            width: "100%",
          }}
        >
          <MetallicSweep delay={58} duration={30} repeatEvery={80} />
          <div
            style={{
              fontFamily: AIIB_FONTS.heading,
              fontSize: 78,
              fontWeight: 900,
              letterSpacing: 1.5,
              lineHeight: 1.04,
              background: `linear-gradient(180deg, #FFFFFF 0%, ${AIIB_COLORS.goldLight} 45%, ${AIIB_COLORS.goldBright} 100%)`,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              filter: "drop-shadow(0 4px 16px rgba(245, 197, 66, 0.35))",
            }}
          >
            USD {countedBillion.toFixed(2)} BILLION
          </div>

          <div
            style={{
              marginTop: 14,
              display: "inline-flex",
              alignItems: "center",
              gap: 12,
              padding: "10px 26px",
              borderRadius: 999,
              background: "rgba(16, 185, 129, 0.2)",
              border: `1.5px solid ${AIIB_COLORS.emeraldGlow}`,
              opacity: instProg,
              transform: `translateY(${(1 - instProg) * 16}px)`,
            }}
          >
            <span
              style={{
                fontFamily: AIIB_FONTS.heading,
                fontSize: 28,
                fontWeight: 800,
                letterSpacing: 2,
                color: AIIB_COLORS.white,
              }}
            >
              7 INDIAN INSTITUTIONS
            </span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
