import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { DEFENCE_COLORS, DEFENCE_FONTS, DEFENCE_SAFE } from "../../theme/defencePalette";
import {
  DefenceBackdrop,
  GoldDivider,
  MetallicSweep,
  ParticleField,
  TechGridOverlay,
} from "../../components/DefenceComponents";

export const Scene01_Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const badgeProg = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 130 },
  });

  const tunnelProg = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 16, stiffness: 100 },
  });

  const titleLine1 = spring({
    frame: Math.max(0, frame - 14),
    fps,
    config: { damping: 15, stiffness: 120 },
  });

  const titleLine2 = spring({
    frame: Math.max(0, frame - 22),
    fps,
    config: { damping: 15, stiffness: 115 },
  });

  const subProg = spring({
    frame: Math.max(0, frame - 34),
    fps,
    config: { damping: 16, stiffness: 120 },
  });

  // Continuous 3D parallax tilt & turbine rotation
  const tiltX = interpolate(frame, [0, durationInFrames], [8, -4], {
    extrapolateRight: "clamp",
  });
  const tunnelScale = interpolate(frame, [0, durationInFrames], [0.92, 1.08], {
    extrapolateRight: "clamp",
  });
  const turbineRot = frame * 3.2;
  const ringPulse = Math.sin(frame * 0.12) * 0.04 + 1;

  // Smooth zoom-through exit into Scene 2
  const exitStart = Math.max(0, durationInFrames - 16);
  const exitZoom = interpolate(frame, [exitStart, durationInFrames], [1, 1.18], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const exitOpacity = interpolate(frame, [exitStart + 4, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: DEFENCE_COLORS.obsidian,
        transform: `scale(${exitZoom})`,
        opacity: exitOpacity,
        overflow: "hidden",
      }}
    >
      {/* Dark cinematic aerial Hyderabad facility zoom */}
      <DefenceBackdrop
        imageSrc="assets/images/defence/hyderabad_aerial.jpg"
        zoomFrom={1.04}
        zoomTo={1.24}
        panXFrom={16}
        panXTo={-24}
        panYFrom={10}
        panYTo={-14}
        imageOpacity={0.58}
        imageFilter="saturate(0.95) contrast(1.14) brightness(0.75)"
        overlayTop="rgba(4, 7, 13, 0.88)"
        overlayMid="rgba(8, 18, 36, 0.56)"
        overlayBottom="rgba(4, 7, 13, 0.94)"
        glowColor="rgba(56, 189, 248, 0.22)"
        particleCount={0}
      />

      <TechGridOverlay gridSize={84} opacity={0.38} />
      <ParticleField count={32} mode="ascend" />

      {/* Dramatic 3D-styled Wind Tunnel Structure SVG in background depth */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          perspective: 1100,
          pointerEvents: "none",
          opacity: 0.42 * tunnelProg,
        }}
      >
        <div
          style={{
            transform: `rotateX(${tiltX}deg) scale(${tunnelScale})`,
            transformStyle: "preserve-3d",
          }}
        >
          <svg width="860" height="860" viewBox="0 0 860 860">
            <defs>
              <radialGradient id="tunnelCore" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor={DEFENCE_COLORS.cyanBright} stopOpacity="0.34" />
                <stop offset="45%" stopColor={DEFENCE_COLORS.navySlate} stopOpacity="0.24" />
                <stop offset="100%" stopColor={DEFENCE_COLORS.obsidian} stopOpacity="0" />
              </radialGradient>
              <linearGradient id="ringGold" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={DEFENCE_COLORS.goldBright} stopOpacity="0.85" />
                <stop offset="50%" stopColor={DEFENCE_COLORS.cyan} stopOpacity="0.65" />
                <stop offset="100%" stopColor={DEFENCE_COLORS.gold} stopOpacity="0.85" />
              </linearGradient>
            </defs>

            <circle cx="430" cy="430" r="390" fill="url(#tunnelCore)" />

            {/* Concentric 3D tunnel rings */}
            {[360, 305, 250, 195, 140, 90].map((r, idx) => (
              <circle
                key={r}
                cx="430"
                cy="430"
                r={r * (idx % 2 === 0 ? ringPulse : 1)}
                fill="none"
                stroke={idx % 2 === 0 ? "url(#ringGold)" : DEFENCE_COLORS.cyan}
                strokeWidth={idx === 0 ? 3 : 1.6}
                strokeDasharray={idx % 2 === 1 ? "12 10" : undefined}
                opacity={0.28 + (5 - idx) * 0.1}
              />
            ))}

            {/* Rotating turbine blades */}
            <g transform={`translate(430, 430) rotate(${turbineRot})`}>
              {Array.from({ length: 12 }).map((_, i) => (
                <path
                  key={i}
                  d="M0,0 L-16,-125 L14,-135 Z"
                  fill={i % 2 === 0 ? DEFENCE_COLORS.cyan : DEFENCE_COLORS.goldLight}
                  opacity={0.24}
                  transform={`rotate(${i * 30})`}
                />
              ))}
              <circle
                cx="0"
                cy="0"
                r="34"
                fill={DEFENCE_COLORS.navyDeep}
                stroke={DEFENCE_COLORS.goldLight}
                strokeWidth="3"
              />
            </g>

            {/* Radial HUD ticks */}
            {Array.from({ length: 24 }).map((_, i) => (
              <line
                key={i}
                x1="430"
                y1="52"
                x2="430"
                y2={i % 3 === 0 ? "74" : "64"}
                stroke={i % 3 === 0 ? DEFENCE_COLORS.goldLight : DEFENCE_COLORS.cyan}
                strokeWidth={i % 3 === 0 ? 2.5 : 1.2}
                opacity={0.55}
                transform={`rotate(${i * 15} 430 430)`}
              />
            ))}
          </svg>
        </div>
      </div>

      {/* Main Safe-Zone Composition */}
      <div
        style={{
          position: "absolute",
          top: DEFENCE_SAFE.top,
          left: DEFENCE_SAFE.left,
          right: DEFENCE_SAFE.right,
          bottom: DEFENCE_SAFE.bottom,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          perspective: 1000,
        }}
      >
        {/* Top Frosted Aerospace Pill */}
        <div
          style={{
            position: "relative",
            overflow: "hidden",
            display: "flex",
            alignItems: "center",
            gap: 16,
            padding: "14px 32px",
            borderRadius: 999,
            background: "rgba(10, 20, 38, 0.78)",
            border: `1.5px solid ${DEFENCE_COLORS.borderGold}`,
            boxShadow: "0 16px 42px rgba(0, 0, 0, 0.55), 0 0 24px rgba(56, 189, 248, 0.16)",
            transform: `translateY(${(1 - badgeProg) * -28}px) scale(${0.92 + badgeProg * 0.08})`,
            opacity: badgeProg,
            marginBottom: 44,
          }}
        >
          <MetallicSweep delay={12} duration={42} width={120} />
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: "50%",
              backgroundColor: DEFENCE_COLORS.cyanBright,
              boxShadow: `0 0 12px ${DEFENCE_COLORS.cyanBright}`,
            }}
          />
          <span
            style={{
              fontFamily: DEFENCE_FONTS.mono,
              fontSize: 20,
              fontWeight: 800,
              letterSpacing: 3,
              color: DEFENCE_COLORS.goldLight,
            }}
          >
            DRDO • HYDERABAD • DEFENCE BRIEF
          </span>
        </div>

        <GoldDivider width="72%" delay={8} style={{ marginBottom: 42 }} />

        {/* 3D Title Reveal */}
        <div style={{ overflow: "hidden", padding: "4px 12px" }}>
          <div
            style={{
              fontFamily: DEFENCE_FONTS.heading,
              fontSize: 54,
              fontWeight: 800,
              letterSpacing: 5,
              color: DEFENCE_COLORS.cyanBright,
              textTransform: "uppercase",
              transform: `translateY(${(1 - titleLine1) * 70}px) rotateX(${(1 - titleLine1) * 28}deg)`,
              opacity: titleLine1,
              textShadow: "0 8px 28px rgba(56, 189, 248, 0.35)",
              marginBottom: 14,
            }}
          >
            INDIA&apos;S DEFENCE
          </div>
        </div>

        <div
          style={{
            position: "relative",
            overflow: "hidden",
            padding: "8px 16px",
            borderRadius: 16,
          }}
        >
          <div
            style={{
              fontFamily: DEFENCE_FONTS.heading,
              fontSize: 92,
              fontWeight: 900,
              letterSpacing: -1,
              lineHeight: 1.02,
              background: `linear-gradient(135deg, ${DEFENCE_COLORS.white} 0%, ${DEFENCE_COLORS.goldLight} 48%, ${DEFENCE_COLORS.gold} 100%)`,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              transform: `translateY(${(1 - titleLine2) * 110}px) scale(${0.92 + titleLine2 * 0.08})`,
              opacity: titleLine2,
              filter: "drop-shadow(0 14px 36px rgba(0, 0, 0, 0.75))",
            }}
          >
            INNOVATION
            <br />
            MILESTONE
          </div>
          <MetallicSweep delay={26} duration={40} width={220} color="rgba(255, 255, 255, 0.22)" />
        </div>

        <GoldDivider width="56%" delay={28} style={{ marginTop: 38, marginBottom: 32 }} />

        {/* Telemetry Tag */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            padding: "12px 26px",
            borderRadius: 12,
            background: DEFENCE_COLORS.panelHud,
            border: `1px solid ${DEFENCE_COLORS.borderCyan}`,
            transform: `translateY(${(1 - subProg) * 24}px)`,
            opacity: subProg,
          }}
        >
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: "50%",
              backgroundColor: DEFENCE_COLORS.emeraldHud,
              boxShadow: `0 0 12px ${DEFENCE_COLORS.emeraldHud}`,
            }}
          />
          <span
            style={{
              fontFamily: DEFENCE_FONTS.mono,
              fontSize: 21,
              fontWeight: 700,
              letterSpacing: 3,
              color: DEFENCE_COLORS.silver,
            }}
          >
            ATMANIRBHAR BHARAT • SPECIAL REPORT
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
