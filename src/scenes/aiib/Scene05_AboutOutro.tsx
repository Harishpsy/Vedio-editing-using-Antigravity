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

export const Scene05_AboutOutro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const isOutro = frame >= 165;
  const outroFrame = Math.max(0, frame - 165);

  const hqProg = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 15, stiffness: 115 },
  });

  const outroProg = spring({
    frame: outroFrame,
    fps,
    config: { damping: 14, stiffness: 105 },
  });

  const titleProg = spring({
    frame: Math.max(0, outroFrame - 16),
    fps,
    config: { damping: 14, stiffness: 110 },
  });

  const fadeOut = interpolate(frame, [durationInFrames - 18, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: AIIB_COLORS.forestDeep,
        opacity: fadeOut,
        overflow: "hidden",
      }}
    >
      {/* Part 1 Backdrop: Beijing AIIB Headquarters | Part 2: Green India Landscape */}
      {!isOutro ? (
        <AiibBackdrop
          imageSrc="assets/images/aiib/aiib_hq_beijing.jpg"
          zoomFrom={1.04}
          zoomTo={1.18}
          panXFrom={-12}
          panXTo={12}
          imageOpacity={0.56}
          particleCount={0}
        />
      ) : (
        <AiibBackdrop
          imageSrc="assets/images/aiib/green_city_infra.jpg"
          zoomFrom={1.06}
          zoomTo={1.2}
          panXFrom={10}
          panXTo={-10}
          imageOpacity={0.34}
          particleCount={0}
        />
      )}

      <TechGridOverlay opacity={0.26} />
      <EnergyParticleField count={32} mode="ascend" />
      <LensFlareOverlay xPct={78} yPct={22} opacity={0.75} />

      {/* PART 1: ABOUT AIIB (Beijing HQ) */}
      {!isOutro && (
        <div
          style={{
            position: "absolute",
            top: AIIB_SAFE.top + 14,
            left: AIIB_SAFE.left,
            right: AIIB_SAFE.left,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 24,
            opacity: interpolate(frame, [148, 165], [1, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          <AiibLogo3D delay={4} scale={1.0} />

          <div
            style={{
              width: "100%",
              borderRadius: 28,
              padding: "30px 32px",
              background: "linear-gradient(155deg, rgba(4, 24, 16, 0.92), rgba(3, 21, 14, 0.95))",
              border: `2px solid ${AIIB_COLORS.goldBright}99`,
              boxShadow: "0 24px 56px rgba(0,0,0,0.68)",
              transform: `translateY(${(1 - hqProg) * 32}px)`,
              opacity: hqProg,
              position: "relative",
              overflow: "hidden",
            }}
          >
            <MetallicSweep delay={12} duration={30} />
            <div
              style={{
                fontFamily: AIIB_FONTS.heading,
                fontSize: 24,
                fontWeight: 900,
                letterSpacing: 2.5,
                color: AIIB_COLORS.goldBright,
                textAlign: "center",
              }}
            >
              ABOUT AIIB
            </div>

            <GoldDivider width="100%" delay={10} style={{ marginTop: 14, marginBottom: 22 }} />

            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              {[
                { label: "INCORPORATED", value: "2016", accent: AIIB_COLORS.emeraldGlow },
                { label: "PRESIDENT", value: "ZOU JIAYI", accent: AIIB_COLORS.goldBright },
                { label: "HEADQUARTERS", value: "BEIJING, CHINA", accent: AIIB_COLORS.skyLight },
              ].map((row, idx) => {
                const rowProg = spring({
                  frame: Math.max(0, frame - (16 + idx * 10)),
                  fps,
                  config: { damping: 15, stiffness: 120 },
                });
                return (
                  <div
                    key={row.label}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "16px 22px",
                      borderRadius: 16,
                      background: "rgba(255,255,255,0.05)",
                      border: `1px solid ${row.accent}55`,
                      transform: `translateX(${(1 - rowProg) * 30}px)`,
                      opacity: rowProg,
                    }}
                  >
                    <span
                      style={{
                        fontFamily: AIIB_FONTS.heading,
                        fontSize: 20,
                        fontWeight: 800,
                        letterSpacing: 1.6,
                        color: AIIB_COLORS.textSecondary,
                      }}
                    >
                      {row.label}
                    </span>
                    <span
                      style={{
                        fontFamily: AIIB_FONTS.heading,
                        fontSize: 28,
                        fontWeight: 900,
                        color: row.accent,
                      }}
                    >
                      {row.value}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* PART 2: CINEMATIC OUTRO (3D India Map + 4 Connected Pillars + Final Title) */}
      {isOutro && (
        <div
          style={{
            position: "absolute",
            top: AIIB_SAFE.top + 4,
            left: AIIB_SAFE.left,
            right: AIIB_SAFE.left,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            opacity: outroProg,
          }}
        >
          {/* 3D India Map with Connected Sector Nodes */}
          <div style={{ position: "relative", width: "100%", height: 470, display: "flex", justifyContent: "center" }}>
            <India3DMap tiltDeg={22} scale={0.78} showHubs showArcs />

            {/* 4 Connected Sector Pills around Map */}
            {[
              { label: "SOLAR ENERGY", top: 24, left: 10 },
              { label: "WIND TURBINES", top: 24, right: 10 },
              { label: "BATTERY STORAGE", bottom: 32, left: 10 },
              { label: "E-TRANSPORT", bottom: 32, right: 10 },
            ].map((pill) => (
              <div
                key={pill.label}
                style={{
                  position: "absolute",
                  top: pill.top,
                  bottom: pill.bottom,
                  left: pill.left,
                  right: pill.right,
                  padding: "9px 16px",
                  borderRadius: 999,
                  background: "rgba(3, 21, 14, 0.88)",
                  border: `1.5px solid ${AIIB_COLORS.emeraldGlow}`,
                  fontFamily: AIIB_FONTS.heading,
                  fontSize: 16,
                  fontWeight: 800,
                  color: AIIB_COLORS.emeraldGlow,
                  boxShadow: `0 0 18px ${AIIB_COLORS.emeraldGlow}44`,
                }}
              >
                ● {pill.label}
              </div>
            ))}
          </div>

          {/* Dramatic Financial-News Final Title */}
          <div
            style={{
              width: "100%",
              padding: "28px 30px",
              borderRadius: 26,
              background: "linear-gradient(145deg, rgba(4, 24, 16, 0.94), rgba(11, 59, 40, 0.9))",
              border: `2.5px solid ${AIIB_COLORS.goldBright}`,
              boxShadow: `0 22px 54px rgba(0,0,0,0.75), 0 0 36px ${AIIB_COLORS.goldBright}44`,
              textAlign: "center",
              transform: `scale(${0.9 + 0.1 * titleProg})`,
              opacity: titleProg,
              position: "relative",
              overflow: "hidden",
            }}
          >
            <MetallicSweep delay={175} duration={28} />
            <div
              style={{
                fontFamily: AIIB_FONTS.heading,
                fontSize: 40,
                fontWeight: 900,
                lineHeight: 1.15,
                background: `linear-gradient(180deg, #FFFFFF 0%, ${AIIB_COLORS.goldLight} 50%, ${AIIB_COLORS.goldBright} 100%)`,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              USD 1.25 BILLION FOR A GREENER INDIA
            </div>

            <GoldDivider width="85%" delay={185} style={{ margin: "16px auto" }} />

            <div
              style={{
                fontFamily: AIIB_FONTS.heading,
                fontSize: 18,
                fontWeight: 800,
                letterSpacing: 1.6,
                color: AIIB_COLORS.skyLight,
                lineHeight: 1.4,
              }}
            >
              CLIMATE FINANCE | SUSTAINABLE INFRASTRUCTURE | LOW-CARBON DEVELOPMENT
            </div>

            <div style={{ marginTop: 18, display: "flex", justifyContent: "center" }}>
              <AiibLogo3D delay={190} scale={0.76} compact />
            </div>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
