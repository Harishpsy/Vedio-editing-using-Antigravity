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

export const Scene05_ProductionExports: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const headerProg = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 120 },
  });

  // Panel 1: Defence Production (appears early)
  const prodProg = spring({
    frame: Math.max(0, frame - 14),
    fps,
    config: { damping: 16, stiffness: 110 },
  });
  const prodBar2014 = interpolate(frame, [24, 58], [0, 26], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const prodBar2026 = interpolate(frame, [32, 92], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const prodVal2014 = Math.round(
    interpolate(frame, [24, 58], [0, 46000], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );
  const prodVal2026 = interpolate(frame, [32, 92], [0, 1.78], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Panel 2: Defence Exports (appears mid-scene)
  const expProg = spring({
    frame: Math.max(0, frame - 68),
    fps,
    config: { damping: 16, stiffness: 110 },
  });
  const expBar2014 = interpolate(frame, [80, 110], [0, 6], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const expBar2026 = interpolate(frame, [88, 152], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const expVal2026 = Math.round(
    interpolate(frame, [88, 152], [0, 38424], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );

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
      {/* Defence Manufacturing Facility Backdrop */}
      <DefenceBackdrop
        imageSrc="assets/images/defence/defence_manufacturing.jpg"
        zoomFrom={1.06}
        zoomTo={1.2}
        panXFrom={16}
        panXTo={-18}
        panYFrom={-6}
        panYTo={10}
        imageOpacity={0.58}
        imageFilter="saturate(1.06) contrast(1.12) brightness(0.75)"
        overlayTop="rgba(4, 7, 13, 0.90)"
        overlayMid="rgba(8, 16, 32, 0.62)"
        overlayBottom="rgba(4, 7, 13, 0.95)"
        glowColor="rgba(212, 168, 67, 0.18)"
        particleCount={0}
      />

      <TechGridOverlay gridSize={84} opacity={0.34} scanline accentColor={DEFENCE_COLORS.gold} />
      <ParticleField count={22} mode="stream" />

      {/* Main Content within Safe Zones */}
      <AbsoluteFill
        style={{
          paddingTop: DEFENCE_SAFE.top + 8,
          paddingBottom: DEFENCE_SAFE.bottom,
          paddingLeft: DEFENCE_SAFE.left,
          paddingRight: DEFENCE_SAFE.right,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 42,
        }}
      >
        {/* Header */}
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
              background: "rgba(212, 168, 67, 0.14)",
              border: `1px solid ${DEFENCE_COLORS.borderGold}`,
              marginBottom: 12,
            }}
          >
            <span
              style={{
                fontFamily: DEFENCE_FONTS.mono,
                fontSize: 16,
                fontWeight: 700,
                letterSpacing: 2,
                color: DEFENCE_COLORS.goldLight,
              }}
            >
              INDUSTRIAL GROWTH • 2014 → FY26
            </span>
          </div>

          <h1
            style={{
              margin: 0,
              fontFamily: DEFENCE_FONTS.heading,
              fontSize: 50,
              fontWeight: 900,
              lineHeight: 1.08,
              color: DEFENCE_COLORS.white,
              textShadow: "0 8px 28px rgba(0, 0, 0, 0.78)",
            }}
          >
            PRODUCTION &amp;{" "}
            <span style={{ color: DEFENCE_COLORS.goldLight }}>EXPORTS SURGE</span>
          </h1>

          <GoldDivider width="68%" delay={8} height={3} style={{ marginTop: 14 }} />
        </div>

        {/* Two-Card Stack with Tight Balanced Spacing */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 36,
          }}
        >
        {/* Comparison Card 1: DEFENCE PRODUCTION */}
        <HudFrame
          label="01 • DEFENCE PRODUCTION"
          statusText="~3.87× GROWTH"
          accentColor={DEFENCE_COLORS.gold}
          delay={14}
          style={{
            padding: "24px 26px",
            transform: `translateY(${(1 - prodProg) * 28}px) rotateX(${(1 - prodProg) * 8}deg)`,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            {/* 2014 Baseline Bar */}
            <div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                  marginBottom: 10,
                }}
              >
                <span
                  style={{
                    fontFamily: DEFENCE_FONTS.mono,
                    fontSize: 20,
                    fontWeight: 700,
                    color: DEFENCE_COLORS.silverMuted,
                    letterSpacing: 1.2,
                  }}
                >
                  2014 BASELINE
                </span>
                <span
                  style={{
                    fontFamily: DEFENCE_FONTS.heading,
                    fontSize: 28,
                    fontWeight: 800,
                    color: DEFENCE_COLORS.silver,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  2014 – Rs. {prodVal2014.toLocaleString("en-IN")} Crore
                </span>
              </div>
              <div
                style={{
                  width: "100%",
                  height: 30,
                  borderRadius: 10,
                  backgroundColor: "rgba(255, 255, 255, 0.08)",
                  border: "1px solid rgba(148, 163, 184, 0.25)",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${prodBar2014}%`,
                    height: "100%",
                    borderRadius: 8,
                    background: "linear-gradient(90deg, #475569, #94A3B8)",
                  }}
                />
              </div>
            </div>

            {/* FY26 Record Bar */}
            <div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                  marginBottom: 10,
                }}
              >
                <span
                  style={{
                    fontFamily: DEFENCE_FONTS.mono,
                    fontSize: 20,
                    fontWeight: 800,
                    color: DEFENCE_COLORS.goldLight,
                    letterSpacing: 1.2,
                  }}
                >
                  FY26 RECORD
                </span>
                <span
                  style={{
                    fontFamily: DEFENCE_FONTS.heading,
                    fontSize: 32,
                    fontWeight: 900,
                    color: DEFENCE_COLORS.goldBright,
                    textShadow: `0 0 18px ${DEFENCE_COLORS.gold}66`,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  FY26 – Rs. {prodVal2026.toFixed(2)} Lakh Crore
                </span>
              </div>
              <div
                style={{
                  width: "100%",
                  height: 44,
                  borderRadius: 12,
                  backgroundColor: "rgba(255, 255, 255, 0.08)",
                  border: `1.5px solid ${DEFENCE_COLORS.borderGold}`,
                  overflow: "hidden",
                  position: "relative",
                }}
              >
                <div
                  style={{
                    width: `${prodBar2026}%`,
                    height: "100%",
                    borderRadius: 10,
                    background: `linear-gradient(90deg, ${DEFENCE_COLORS.bronze}, ${DEFENCE_COLORS.gold}, ${DEFENCE_COLORS.goldBright})`,
                    boxShadow: `0 0 24px ${DEFENCE_COLORS.gold}88`,
                  }}
                />
              </div>
            </div>
          </div>
          <MetallicSweep delay={36} duration={36} repeatEvery={120} opacity={0.55} />
        </HudFrame>

        {/* Comparison Card 2: DEFENCE EXPORTS */}
        <HudFrame
          label="02 • DEFENCE EXPORTS"
          statusText="38×+ SURGE"
          accentColor={DEFENCE_COLORS.cyan}
          delay={68}
          style={{
            padding: "24px 26px",
            transform: `translateY(${(1 - expProg) * 28}px) rotateX(${(1 - expProg) * 8}deg)`,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            {/* 2014 Baseline Bar */}
            <div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                  marginBottom: 10,
                }}
              >
                <span
                  style={{
                    fontFamily: DEFENCE_FONTS.mono,
                    fontSize: 20,
                    fontWeight: 700,
                    color: DEFENCE_COLORS.silverMuted,
                    letterSpacing: 1.2,
                  }}
                >
                  2014 BASELINE
                </span>
                <span
                  style={{
                    fontFamily: DEFENCE_FONTS.heading,
                    fontSize: 27,
                    fontWeight: 800,
                    color: DEFENCE_COLORS.silver,
                  }}
                >
                  2014 – Below Rs. 1,000 Crore
                </span>
              </div>
              <div
                style={{
                  width: "100%",
                  height: 30,
                  borderRadius: 10,
                  backgroundColor: "rgba(255, 255, 255, 0.08)",
                  border: "1px solid rgba(148, 163, 184, 0.25)",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${expBar2014}%`,
                    height: "100%",
                    borderRadius: 8,
                    background: "linear-gradient(90deg, #475569, #94A3B8)",
                  }}
                />
              </div>
            </div>

            {/* FY26 Record Bar */}
            <div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                  marginBottom: 10,
                }}
              >
                <span
                  style={{
                    fontFamily: DEFENCE_FONTS.mono,
                    fontSize: 20,
                    fontWeight: 800,
                    color: DEFENCE_COLORS.cyanBright,
                    letterSpacing: 1.2,
                  }}
                >
                  FY26 RECORD
                </span>
                <span
                  style={{
                    fontFamily: DEFENCE_FONTS.heading,
                    fontSize: 32,
                    fontWeight: 900,
                    color: DEFENCE_COLORS.cyanBright,
                    textShadow: `0 0 18px ${DEFENCE_COLORS.cyan}77`,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  FY26 – Rs. {expVal2026.toLocaleString("en-IN")} Crore
                </span>
              </div>
              <div
                style={{
                  width: "100%",
                  height: 44,
                  borderRadius: 12,
                  backgroundColor: "rgba(255, 255, 255, 0.08)",
                  border: `1.5px solid ${DEFENCE_COLORS.borderCyan}`,
                  overflow: "hidden",
                  position: "relative",
                }}
              >
                <div
                  style={{
                    width: `${expBar2026}%`,
                    height: "100%",
                    borderRadius: 10,
                    background: `linear-gradient(90deg, ${DEFENCE_COLORS.tealHud}, ${DEFENCE_COLORS.cyan}, ${DEFENCE_COLORS.cyanBright})`,
                    boxShadow: `0 0 24px ${DEFENCE_COLORS.cyan}88`,
                  }}
                />
              </div>
            </div>
          </div>
          <MetallicSweep
            delay={92}
            duration={36}
            repeatEvery={120}
            color="rgba(103, 232, 249, 0.24)"
            opacity={0.55}
          />
        </HudFrame>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
