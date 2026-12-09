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
  HudFrame,
  MetallicSweep,
  ParticleField,
  TechGridOverlay,
} from "../../components/DefenceComponents";

interface InnovationStat {
  target: number;
  suffix: string;
  label: string;
  sublabel: string;
  tag: string;
  accent: string;
  delay: number;
}

const STATS: InnovationStat[] = [
  {
    target: 19,
    suffix: "",
    label: "Start-up-led Projects",
    sublabel: "Next-gen autonomous & defence R&D prototypes",
    tag: "PRJ-19",
    accent: DEFENCE_COLORS.cyanBright,
    delay: 22,
  },
  {
    target: 67,
    suffix: "",
    label: "Technology Transfer Agreements",
    sublabel: "DRDO IP licensed for domestic production",
    tag: "ToT-67",
    accent: DEFENCE_COLORS.goldLight,
    delay: 46,
  },
  {
    target: 21,
    suffix: "+",
    label: "Indian Industries",
    sublabel: "Private & MSME defence manufacturing partners",
    tag: "IND-21+",
    accent: DEFENCE_COLORS.emeraldHud,
    delay: 70,
  },
];

export const Scene04_SrijanInnovation: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const headerProg = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 120 },
  });

  const schematicProg = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 16, stiffness: 110 },
  });

  const radarAngle = (frame * 3.8) % 360;
  const droneFloatY = Math.sin(frame * 0.08) * 6;
  const pulseScale = 1 + Math.sin(frame * 0.14) * 0.04;

  // Smooth exit transition
  const exitStart = Math.max(0, durationInFrames - 16);
  const exitOpacity = interpolate(frame, [exitStart, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const exitScale = interpolate(frame, [exitStart, durationInFrames], [1, 1.06], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: DEFENCE_COLORS.obsidian,
        perspective: 1400,
        overflow: "hidden",
        opacity: exitOpacity,
        transform: `scale(${exitScale})`,
      }}
    >
      {/* Modern Defence Tech Lab Backdrop */}
      <DefenceBackdrop
        imageSrc="assets/images/defence/defence_lab.jpg"
        zoomFrom={1.04}
        zoomTo={1.18}
        panXFrom={-14}
        panXTo={18}
        panYFrom={6}
        panYTo={-10}
        imageOpacity={0.56}
        imageFilter="saturate(1.05) contrast(1.12) brightness(0.76)"
        overlayTop="rgba(4, 7, 13, 0.90)"
        overlayMid="rgba(8, 18, 36, 0.64)"
        overlayBottom="rgba(4, 7, 13, 0.94)"
        glowColor="rgba(56, 189, 248, 0.20)"
        particleCount={0}
      />

      <TechGridOverlay gridSize={76} opacity={0.36} scanline accentColor={DEFENCE_COLORS.cyan} />
      <ParticleField count={24} mode="ascend" />

      {/* Main Content Container within Safe Zones */}
      <AbsoluteFill
        style={{
          paddingTop: DEFENCE_SAFE.top + 8,
          paddingBottom: DEFENCE_SAFE.bottom,
          paddingLeft: DEFENCE_SAFE.left,
          paddingRight: DEFENCE_SAFE.right,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 28,
        }}
      >
        {/* Header Block */}
        <div
          style={{
            opacity: headerProg,
            transform: `translateY(${(1 - headerProg) * 24}px)`,
          }}
        >
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              padding: "6px 16px",
              borderRadius: 999,
              background: "rgba(56, 189, 248, 0.14)",
              border: `1px solid ${DEFENCE_COLORS.borderCyan}`,
              marginBottom: 12,
            }}
          >
            <div
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                backgroundColor: DEFENCE_COLORS.cyanBright,
                boxShadow: `0 0 10px ${DEFENCE_COLORS.cyanBright}`,
              }}
            />
            <span
              style={{
                fontFamily: DEFENCE_FONTS.mono,
                fontSize: 16,
                fontWeight: 700,
                letterSpacing: 2,
                color: DEFENCE_COLORS.cyanBright,
              }}
            >
              INDIGENOUS DEFENCE R&D
            </span>
          </div>

          <h1
            style={{
              margin: 0,
              fontFamily: DEFENCE_FONTS.heading,
              fontSize: 52,
              fontWeight: 900,
              lineHeight: 1.08,
              letterSpacing: 0.8,
              color: DEFENCE_COLORS.white,
              textShadow: "0 8px 28px rgba(0, 0, 0, 0.75)",
            }}
          >
            SRIJAN{" "}
            <span style={{ color: DEFENCE_COLORS.goldLight }}>START-UP</span>{" "}
            ECOSYSTEM
          </h1>

          <GoldDivider width="65%" delay={10} height={3} style={{ marginTop: 14 }} />
        </div>

        {/* Animated Drone / Radar / Electronic HUD Schematics Strip */}
        <HudFrame
          label="TACTICAL HUD • TELEMETRY"
          statusText="ACTIVE LINK"
          accentColor={DEFENCE_COLORS.cyan}
          delay={8}
          style={{
            padding: "16px 20px",
            transform: `scale(${0.96 + schematicProg * 0.04}) rotateX(${(1 - schematicProg) * 8}deg)`,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 16,
            }}
          >
            {/* 1. Radar Sweep SVG */}
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <svg width="118" height="118" viewBox="0 0 120 120">
                <defs>
                  <linearGradient id="radarSweepGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor={DEFENCE_COLORS.cyanBright} stopOpacity="0.65" />
                    <stop offset="100%" stopColor={DEFENCE_COLORS.cyan} stopOpacity="0" />
                  </linearGradient>
                </defs>
                <circle
                  cx="60"
                  cy="60"
                  r="52"
                  fill="rgba(8, 20, 38, 0.75)"
                  stroke={DEFENCE_COLORS.cyan}
                  strokeWidth="1.5"
                  strokeOpacity="0.6"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="34"
                  fill="none"
                  stroke={DEFENCE_COLORS.cyan}
                  strokeWidth="1"
                  strokeDasharray="4 4"
                  strokeOpacity="0.45"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="16"
                  fill="none"
                  stroke={DEFENCE_COLORS.cyan}
                  strokeWidth="1"
                  strokeOpacity="0.4"
                />
                <line x1="8" y1="60" x2="112" y2="60" stroke={DEFENCE_COLORS.cyan} strokeOpacity="0.25" />
                <line x1="60" y1="8" x2="60" y2="112" stroke={DEFENCE_COLORS.cyan} strokeOpacity="0.25" />
                <g transform={`rotate(${radarAngle} 60 60)`}>
                  <path d="M 60 60 L 60 8 A 52 52 0 0 1 104 34 Z" fill="url(#radarSweepGrad)" />
                  <line x1="60" y1="60" x2="60" y2="8" stroke={DEFENCE_COLORS.cyanBright} strokeWidth="2" />
                </g>
                <circle
                  cx="82"
                  cy="38"
                  r={3.5 * pulseScale}
                  fill={DEFENCE_COLORS.goldLight}
                />
                <circle
                  cx="40"
                  cy="78"
                  r={2.8 * pulseScale}
                  fill={DEFENCE_COLORS.emeraldHud}
                />
              </svg>
              <div>
                <div
                  style={{
                    fontFamily: DEFENCE_FONTS.mono,
                    fontSize: 13,
                    color: DEFENCE_COLORS.silverMuted,
                    letterSpacing: 1.4,
                  }}
                >
                  RADAR LOCK
                </div>
                <div
                  style={{
                    fontFamily: DEFENCE_FONTS.mono,
                    fontSize: 20,
                    fontWeight: 800,
                    color: DEFENCE_COLORS.cyanBright,
                  }}
                >
                  {Math.round(radarAngle)}° AZM
                </div>
              </div>
            </div>

            {/* 2. Drone Schematic SVG */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                transform: `translateY(${droneFloatY}px)`,
              }}
            >
              <svg width="160" height="96" viewBox="0 0 160 96">
                {/* UAV / Drone tactical outline */}
                <path
                  d="M 80 12 L 94 34 L 146 48 L 146 56 L 92 52 L 88 76 L 104 86 L 80 82 L 56 86 L 72 76 L 68 52 L 14 56 L 14 48 L 66 34 Z"
                  fill="rgba(56, 189, 248, 0.14)"
                  stroke={DEFENCE_COLORS.goldLight}
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <circle cx="80" cy="44" r="5" fill={DEFENCE_COLORS.cyanBright} />
                <line
                  x1="28"
                  y1="50"
                  x2="28"
                  y2="34"
                  stroke={DEFENCE_COLORS.cyan}
                  strokeWidth="1.5"
                  strokeDasharray="3 2"
                />
                <line
                  x1="132"
                  y1="50"
                  x2="132"
                  y2="34"
                  stroke={DEFENCE_COLORS.cyan}
                  strokeWidth="1.5"
                  strokeDasharray="3 2"
                />
              </svg>
              <span
                style={{
                  fontFamily: DEFENCE_FONTS.mono,
                  fontSize: 13,
                  fontWeight: 700,
                  letterSpacing: 1.8,
                  color: DEFENCE_COLORS.goldLight,
                }}
              >
                UAV • EW SYSTEMS
              </span>
            </div>

            {/* 3. Electronic Waveform SVG */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6 }}>
              <svg width="160" height="72" viewBox="0 0 160 72">
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((bar) => {
                  const h = 14 + Math.abs(Math.sin(frame * 0.18 + bar * 0.7)) * 44;
                  return (
                    <rect
                      key={bar}
                      x={bar * 16 + 2}
                      y={64 - h}
                      width="10"
                      height={h}
                      rx="3"
                      fill={bar % 3 === 0 ? DEFENCE_COLORS.goldLight : DEFENCE_COLORS.cyan}
                      opacity="0.88"
                    />
                  );
                })}
              </svg>
              <span
                style={{
                  fontFamily: DEFENCE_FONTS.mono,
                  fontSize: 13,
                  color: DEFENCE_COLORS.emeraldHud,
                  letterSpacing: 1.2,
                }}
              >
                RF SPECTRUM: NOMINAL
              </span>
            </div>
          </div>
          <MetallicSweep delay={16} duration={42} repeatEvery={110} opacity={0.45} />
        </HudFrame>

        {/* Three Large Animated Numerical Counters */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 20,
          }}
        >
          {STATS.map((stat, idx) => {
            const cardProg = spring({
              frame: Math.max(0, frame - stat.delay),
              fps,
              config: { damping: 15, stiffness: 115 },
            });

            const countVal = Math.round(
              interpolate(
                frame,
                [stat.delay + 4, stat.delay + 48],
                [0, stat.target],
                { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
              )
            );

            const barFill = interpolate(
              frame,
              [stat.delay + 6, stat.delay + 52],
              [0, 100],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
            );

            const tiltY = (1 - cardProg) * (idx % 2 === 0 ? -10 : 10);

            return (
              <div
                key={stat.tag}
                style={{
                  position: "relative",
                  overflow: "hidden",
                  borderRadius: 18,
                  padding: "22px 26px",
                  background:
                    "linear-gradient(135deg, rgba(12, 24, 46, 0.90) 0%, rgba(6, 13, 26, 0.94) 100%)",
                  border: `1.5px solid ${stat.accent}55`,
                  boxShadow: `0 18px 42px rgba(0, 0, 0, 0.55), inset 0 0 24px ${stat.accent}14`,
                  opacity: cardProg,
                  transform: `translateY(${(1 - cardProg) * 32}px) rotateY(${tiltY}deg)`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 24,
                }}
              >
                {/* Left: Animated Big Counter */}
                <div
                  style={{
                    minWidth: 190,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-start",
                  }}
                >
                  <span
                    style={{
                      fontFamily: DEFENCE_FONTS.mono,
                      fontSize: 13,
                      fontWeight: 700,
                      letterSpacing: 2,
                      color: stat.accent,
                      marginBottom: 4,
                    }}
                  >
                    {stat.tag}
                  </span>
                  <div
                    style={{
                      fontFamily: DEFENCE_FONTS.heading,
                      fontSize: 82,
                      fontWeight: 900,
                      lineHeight: 0.95,
                      color: stat.accent,
                      textShadow: `0 0 26px ${stat.accent}55`,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {countVal}
                    {countVal >= stat.target ? stat.suffix : ""}
                  </div>
                </div>

                {/* Right: Label & Progress Accent */}
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      fontFamily: DEFENCE_FONTS.heading,
                      fontSize: 31,
                      fontWeight: 800,
                      color: DEFENCE_COLORS.white,
                      lineHeight: 1.18,
                      marginBottom: 8,
                    }}
                  >
                    {stat.label}
                  </div>
                  <div
                    style={{
                      fontFamily: DEFENCE_FONTS.body,
                      fontSize: 20,
                      fontWeight: 500,
                      color: DEFENCE_COLORS.silverMuted,
                      lineHeight: 1.3,
                      marginBottom: 14,
                    }}
                  >
                    {stat.sublabel}
                  </div>
                  <div
                    style={{
                      width: "100%",
                      height: 5,
                      borderRadius: 999,
                      backgroundColor: "rgba(255, 255, 255, 0.10)",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: `${barFill}%`,
                        height: "100%",
                        background: `linear-gradient(90deg, ${stat.accent}, ${DEFENCE_COLORS.white})`,
                        boxShadow: `0 0 12px ${stat.accent}`,
                      }}
                    />
                  </div>
                </div>

                <MetallicSweep
                  delay={stat.delay + 12}
                  duration={34}
                  width={150}
                  color="rgba(255, 255, 255, 0.16)"
                />
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
