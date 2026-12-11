import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { AIIB_COLORS, AIIB_FONTS, AIIB_SAFE } from "../../theme/aiibPalette";
import {
  AiibBackdrop,
  EnergyParticleField,
  GoldDivider,
  LensFlareOverlay,
  MetallicSweep,
  TechGridOverlay,
} from "../../components/AiibComponents";

export const Scene04_FocusAreas: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // 3 sectors across 300 frames: A (0-100), B (100-200), C (200-300)
  const sector: 0 | 1 | 2 = frame < 100 ? 0 : frame < 200 ? 1 : 2;
  const localFrame = frame - sector * 100;

  const cardProg = spring({
    frame: Math.max(0, localFrame),
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  const ghgProg = spring({
    frame: Math.max(0, frame - 235),
    fps,
    config: { damping: 14, stiffness: 115 },
  });

  // Flowing green-energy particle transition burst around frames 95-110 and 195-210
  const burst1 = Math.exp(-Math.pow((frame - 100) / 8, 2));
  const burst2 = Math.exp(-Math.pow((frame - 200) / 8, 2));
  const streamOpacity = Math.max(0.25, burst1, burst2);

  const turbineAngle = frame * 4.5;
  const bessCharge = interpolate(localFrame, [8, 86], [28, 98], {
    extrapolateLeft: "clamp",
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
        opacity: exitOpacity,
        overflow: "hidden",
      }}
    >
      {/* Dynamic Sector Backdrop */}
      {sector === 0 && (
        <AiibBackdrop
          imageSrc="assets/images/aiib/wind_turbines_india.jpg"
          zoomFrom={1.04}
          zoomTo={1.18}
          panXFrom={-10}
          panXTo={12}
          imageOpacity={0.62}
          particleCount={0}
        />
      )}
      {sector === 1 && (
        <AiibBackdrop
          imageSrc="assets/images/aiib/bess_facility.jpg"
          zoomFrom={1.05}
          zoomTo={1.2}
          panXFrom={12}
          panXTo={-14}
          imageOpacity={0.58}
          particleCount={0}
        />
      )}
      {sector === 2 && (
        <AiibBackdrop
          imageSrc="assets/images/aiib/electric_bus_india.jpg"
          zoomFrom={1.05}
          zoomTo={1.22}
          panXFrom={-26}
          panXTo={22}
          imageOpacity={0.6}
          particleCount={0}
        />
      )}

      <TechGridOverlay opacity={0.22} />
      <EnergyParticleField count={32} mode="stream" opacityScale={streamOpacity} />
      <LensFlareOverlay xPct={76} yPct={22} opacity={0.65} />

      <div
        style={{
          position: "absolute",
          top: AIIB_SAFE.top + 8,
          left: AIIB_SAFE.left,
          right: AIIB_SAFE.left,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        {/* Sector Step Indicator Pills */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            marginBottom: 20,
          }}
        >
          {["01 RENEWABLE ENERGY", "02 BESS STORAGE", "03 E-MOBILITY"].map((label, idx) => {
            const active = sector === idx;
            return (
              <div
                key={label}
                style={{
                  padding: "9px 18px",
                  borderRadius: 999,
                  background: active ? AIIB_COLORS.emeraldBright : "rgba(3, 21, 14, 0.78)",
                  border: `1.5px solid ${active ? AIIB_COLORS.goldBright : "rgba(255,255,255,0.2)"}`,
                  fontFamily: AIIB_FONTS.heading,
                  fontSize: 16,
                  fontWeight: 800,
                  color: active ? AIIB_COLORS.forestDeep : AIIB_COLORS.textSecondary,
                  letterSpacing: 1,
                }}
              >
                {label}
              </div>
            );
          })}
        </div>

        {/* SECTOR A: RENEWABLE ENERGY (RE) */}
        {sector === 0 && (
          <div
            style={{
              width: "100%",
              display: "flex",
              flexDirection: "column",
              gap: 22,
              transform: `scale(${0.92 + 0.08 * cardProg})`,
              opacity: cardProg,
            }}
          >
            {/* Solar Farm Inset + Wind Turbine Overlay */}
            <div
              style={{
                width: "100%",
                height: 520,
                borderRadius: 28,
                overflow: "hidden",
                border: `2.5px solid ${AIIB_COLORS.emeraldGlow}`,
                boxShadow: "0 24px 55px rgba(0,0,0,0.65)",
                position: "relative",
              }}
            >
              <Img
                src={staticFile("assets/images/aiib/solar_plant_india.jpg")}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  transform: `scale(${interpolate(localFrame, [0, 100], [1.02, 1.14])})`,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background: "linear-gradient(180deg, rgba(3,21,14,0.15) 0%, rgba(3,21,14,0.82) 100%)",
                }}
              />
              <MetallicSweep delay={8} duration={28} />

              {/* Animated Wind Turbine Overlay */}
              <svg
                width="260"
                height="260"
                viewBox="0 0 200 200"
                style={{ position: "absolute", top: 20, right: 20 }}
              >
                <line x1="100" y1="90" x2="100" y2="195" stroke={AIIB_COLORS.white} strokeWidth="5" />
                <g transform={`translate(100, 90) rotate(${turbineAngle})`}>
                  {[0, 120, 240].map((deg) => (
                    <path
                      key={deg}
                      d="M0 0 L-6 -64 L0 -74 L6 -64 Z"
                      fill={AIIB_COLORS.white}
                      transform={`rotate(${deg})`}
                    />
                  ))}
                </g>
                <circle cx="100" cy="90" r="8" fill={AIIB_COLORS.goldBright} />
              </svg>

              <div style={{ position: "absolute", bottom: 28, left: 28, right: 28 }}>
                <div
                  style={{
                    fontFamily: AIIB_FONTS.heading,
                    fontSize: 20,
                    fontWeight: 800,
                    color: AIIB_COLORS.goldBright,
                    letterSpacing: 2,
                  }}
                >
                  FOCUS AREA 01 • SOLAR &amp; WIND POWER
                </div>
                <div
                  style={{
                    fontFamily: AIIB_FONTS.heading,
                    fontSize: 44,
                    fontWeight: 900,
                    color: AIIB_COLORS.white,
                    lineHeight: 1.12,
                    marginTop: 6,
                  }}
                >
                  RENEWABLE ENERGY (RE)
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SECTOR B: BATTERY ENERGY STORAGE SYSTEMS (BESS) */}
        {sector === 1 && (
          <div
            style={{
              width: "100%",
              display: "flex",
              flexDirection: "column",
              gap: 22,
              transform: `scale(${0.92 + 0.08 * cardProg})`,
              opacity: cardProg,
            }}
          >
            <div
              style={{
                width: "100%",
                borderRadius: 28,
                padding: "32px 30px",
                background: "linear-gradient(155deg, rgba(4, 24, 16, 0.92), rgba(2, 48, 60, 0.88))",
                border: `2.5px solid ${AIIB_COLORS.skyBright}`,
                boxShadow: `0 24px 55px rgba(0,0,0,0.68), 0 0 32px ${AIIB_COLORS.skyBright}33`,
                position: "relative",
                overflow: "hidden",
              }}
            >
              <MetallicSweep delay={8} duration={26} />
              <div
                style={{
                  fontFamily: AIIB_FONTS.heading,
                  fontSize: 20,
                  fontWeight: 800,
                  color: AIIB_COLORS.skyLight,
                  letterSpacing: 2,
                }}
              >
                FOCUS AREA 02 • GRID STABILITY
              </div>
              <div
                style={{
                  fontFamily: AIIB_FONTS.heading,
                  fontSize: 40,
                  fontWeight: 900,
                  color: AIIB_COLORS.white,
                  lineHeight: 1.14,
                  marginTop: 6,
                }}
              >
                BATTERY ENERGY STORAGE SYSTEMS (BESS)
              </div>

              <GoldDivider width="100%" delay={6} style={{ marginTop: 18, marginBottom: 24 }} />

              {/* 3D Animated Battery Modules & Green Energy Flow */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
                {[0, 1, 2, 3].map((modIdx) => {
                  const modCharge = Math.min(100, Math.max(15, bessCharge - modIdx * 8));
                  return (
                    <div
                      key={modIdx}
                      style={{
                        flex: 1,
                        height: 220,
                        borderRadius: 18,
                        background: "rgba(3, 21, 14, 0.9)",
                        border: `2px solid ${AIIB_COLORS.emeraldGlow}`,
                        padding: 10,
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "flex-end",
                        position: "relative",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: "100%",
                          height: `${modCharge}%`,
                          borderRadius: 10,
                          background: `linear-gradient(180deg, ${AIIB_COLORS.goldBright} 0%, ${AIIB_COLORS.emeraldBright} 45%, ${AIIB_COLORS.skyBlue} 100%)`,
                          boxShadow: `0 0 22px ${AIIB_COLORS.emeraldGlow}88`,
                        }}
                      />
                      <div
                        style={{
                          position: "absolute",
                          top: 12,
                          left: 0,
                          right: 0,
                          textAlign: "center",
                          fontFamily: AIIB_FONTS.mono,
                          fontSize: 18,
                          fontWeight: 800,
                          color: AIIB_COLORS.white,
                        }}
                      >
                        {Math.round(modCharge)}%
                      </div>
                    </div>
                  );
                })}
              </div>

              <div
                style={{
                  marginTop: 18,
                  textAlign: "center",
                  fontFamily: AIIB_FONTS.body,
                  fontSize: 22,
                  fontWeight: 700,
                  color: AIIB_COLORS.emeraldGlow,
                }}
              >
                ⚡ Storing Clean Power for 24×7 Renewable Dispatch
              </div>
            </div>
          </div>
        )}

        {/* SECTOR C: SUSTAINABLE TRANSPORTATION */}
        {sector === 2 && (
          <div
            style={{
              width: "100%",
              display: "flex",
              flexDirection: "column",
              gap: 20,
              transform: `scale(${0.92 + 0.08 * cardProg})`,
              opacity: cardProg,
            }}
          >
            <div
              style={{
                width: "100%",
                borderRadius: 28,
                padding: "28px 30px",
                background: "linear-gradient(155deg, rgba(4, 24, 16, 0.92), rgba(11, 59, 40, 0.88))",
                border: `2.5px solid ${AIIB_COLORS.emeraldGlow}`,
                boxShadow: "0 24px 55px rgba(0,0,0,0.68)",
                position: "relative",
                overflow: "hidden",
              }}
            >
              <MetallicSweep delay={8} duration={26} />
              <div
                style={{
                  fontFamily: AIIB_FONTS.heading,
                  fontSize: 20,
                  fontWeight: 800,
                  color: AIIB_COLORS.goldBright,
                  letterSpacing: 2,
                }}
              >
                FOCUS AREA 03 • CLEAN URBAN MOBILITY
              </div>
              <div
                style={{
                  fontFamily: AIIB_FONTS.heading,
                  fontSize: 38,
                  fontWeight: 900,
                  color: AIIB_COLORS.white,
                  lineHeight: 1.15,
                  marginTop: 8,
                }}
              >
                SUSTAINABLE TRANSPORTATION &amp; INNOVATIVE TECHNOLOGIES
              </div>

              <div
                style={{
                  marginTop: 20,
                  display: "flex",
                  gap: 14,
                  flexWrap: "wrap",
                }}
              >
                {["ELECTRIC BUSES", "EV CHARGING INFRASTRUCTURE", "LOW-CARBON CITIES"].map((tag) => (
                  <div
                    key={tag}
                    style={{
                      padding: "10px 18px",
                      borderRadius: 12,
                      background: "rgba(56, 189, 248, 0.16)",
                      border: `1.5px solid ${AIIB_COLORS.skyBright}88`,
                      fontFamily: AIIB_FONTS.heading,
                      fontSize: 18,
                      fontWeight: 800,
                      color: AIIB_COLORS.skyLight,
                    }}
                  >
                    {tag}
                  </div>
                ))}
              </div>
            </div>

            {/* Final Highlight Banner */}
            <div
              style={{
                width: "100%",
                padding: "22px 28px",
                borderRadius: 22,
                background: `linear-gradient(90deg, ${AIIB_COLORS.emerald}, ${AIIB_COLORS.skyBlue})`,
                border: `2px solid ${AIIB_COLORS.goldBright}`,
                boxShadow: `0 16px 40px rgba(0,0,0,0.55), 0 0 28px ${AIIB_COLORS.emeraldGlow}55`,
                textAlign: "center",
                transform: `translateY(${(1 - ghgProg) * 24}px)`,
                opacity: ghgProg,
              }}
            >
              <div
                style={{
                  fontFamily: AIIB_FONTS.heading,
                  fontSize: 30,
                  fontWeight: 900,
                  letterSpacing: 1.4,
                  color: AIIB_COLORS.white,
                }}
              >
                REDUCING GREENHOUSE GAS (GHG) EMISSIONS
              </div>
            </div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
