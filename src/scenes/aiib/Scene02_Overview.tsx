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

export const Scene02_Overview: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const headerProg = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 16, stiffness: 120 },
  });

  const docProg = spring({
    frame: Math.max(0, frame - 22),
    fps,
    config: { damping: 14, stiffness: 105 },
  });

  const statsProg = spring({
    frame: Math.max(0, frame - 46),
    fps,
    config: { damping: 15, stiffness: 110 },
  });

  const countedCrore = Math.round(
    interpolate(frame, [52, 120], [0, 11591], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );

  const sealRot = interpolate(frame, [26, 56], [-45, 0], {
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
      <AiibBackdrop
        imageSrc="assets/images/aiib/indian_banking_hq.jpg"
        zoomFrom={1.06}
        zoomTo={1.2}
        panXFrom={-12}
        panXTo={16}
        imageOpacity={0.38}
        overlayTop="rgba(3, 21, 14, 0.90)"
        overlayMid="rgba(6, 35, 24, 0.60)"
        overlayBottom="rgba(3, 21, 14, 0.95)"
        particleCount={0}
      />

      <TechGridOverlay opacity={0.32} />
      <EnergyParticleField count={26} mode="ambient" />
      <LensFlareOverlay xPct={24} yPct={24} opacity={0.65} />

      <div
        style={{
          position: "absolute",
          top: AIIB_SAFE.top + 8,
          left: AIIB_SAFE.left,
          right: AIIB_SAFE.left,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 20,
        }}
      >
        {/* Date & AIIB Identity */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 12,
            transform: `translateY(${(1 - headerProg) * 24}px)`,
            opacity: headerProg,
          }}
        >
          <div
            style={{
              padding: "10px 28px",
              borderRadius: 999,
              background: "linear-gradient(90deg, rgba(212,175,55,0.22), rgba(16,185,129,0.22))",
              border: `1.8px solid ${AIIB_COLORS.goldBright}`,
              fontFamily: AIIB_FONTS.heading,
              fontSize: 23,
              fontWeight: 800,
              letterSpacing: 2,
              color: AIIB_COLORS.goldLight,
            }}
          >
            AGREEMENTS SIGNED: 7 DECEMBER 2026
          </div>

          <AiibLogo3D delay={12} scale={0.82} />
        </div>

        {/* Center 3D India Map + Golden Connection Lines */}
        <div
          style={{
            position: "relative",
            width: "100%",
            height: 520,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginTop: -10,
          }}
        >
          <India3DMap tiltDeg={20} scale={0.86} showHubs showArcs />
        </div>

        {/* Cinematic Signed Financial Agreement Card */}
        <div
          style={{
            width: "100%",
            borderRadius: 26,
            padding: "26px 32px",
            background: "linear-gradient(155deg, rgba(6, 35, 24, 0.94), rgba(3, 21, 14, 0.96))",
            border: `2px solid ${AIIB_COLORS.emeraldBright}99`,
            boxShadow: "0 20px 50px rgba(0,0,0,0.65)",
            transform: `perspective(900px) rotateX(${(1 - docProg) * 18}deg) translateY(${(1 - docProg) * 32}px)`,
            opacity: docProg,
            position: "relative",
            overflow: "hidden",
            marginTop: -24,
          }}
        >
          <MetallicSweep delay={34} duration={34} repeatEvery={90} />

          {/* Top Agreement Header + Golden Seal */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
            <div>
              <div
                style={{
                  fontFamily: AIIB_FONTS.heading,
                  fontSize: 20,
                  fontWeight: 800,
                  letterSpacing: 1.8,
                  color: AIIB_COLORS.skyLight,
                  textTransform: "uppercase",
                }}
              >
                INDIA CLIMATE MITIGATION ON-LENDING PROGRAM
              </div>
              <div
                style={{
                  fontFamily: AIIB_FONTS.body,
                  fontSize: 24,
                  fontWeight: 700,
                  color: AIIB_COLORS.white,
                  marginTop: 4,
                }}
              >
                Asian Infrastructure Investment Bank (AIIB)
              </div>
            </div>

            {/* Golden Official Seal */}
            <div
              style={{
                width: 68,
                height: 68,
                borderRadius: "50%",
                background: `radial-gradient(circle, ${AIIB_COLORS.goldLight}, ${AIIB_COLORS.gold})`,
                border: `3px solid ${AIIB_COLORS.white}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                transform: `rotate(${sealRot}deg)`,
                boxShadow: `0 0 22px ${AIIB_COLORS.goldBright}66`,
              }}
            >
              <span
                style={{
                  fontFamily: AIIB_FONTS.heading,
                  fontSize: 15,
                  fontWeight: 900,
                  color: AIIB_COLORS.forestDeep,
                  textAlign: "center",
                  lineHeight: 1.05,
                }}
              >
                7 DEC
                <br />
                2026
              </span>
            </div>
          </div>

          <GoldDivider width="100%" delay={38} style={{ marginTop: 18, marginBottom: 18 }} />

          {/* Financial Totals */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 16,
              opacity: statsProg,
              transform: `translateY(${(1 - statsProg) * 14}px)`,
            }}
          >
            <div>
              <div
                style={{
                  fontFamily: AIIB_FONTS.heading,
                  fontSize: 18,
                  fontWeight: 700,
                  letterSpacing: 1.5,
                  color: AIIB_COLORS.emeraldGlow,
                }}
              >
                TOTAL FINANCING
              </div>
              <div
                style={{
                  fontFamily: AIIB_FONTS.heading,
                  fontSize: 48,
                  fontWeight: 900,
                  color: AIIB_COLORS.goldBright,
                  lineHeight: 1.1,
                }}
              >
                USD 1.25 BILLION
              </div>
            </div>

            <div
              style={{
                textAlign: "right",
                padding: "12px 20px",
                borderRadius: 16,
                background: "rgba(2, 132, 199, 0.2)",
                border: `1.5px solid ${AIIB_COLORS.skyBright}88`,
              }}
            >
              <div
                style={{
                  fontFamily: AIIB_FONTS.body,
                  fontSize: 17,
                  fontWeight: 700,
                  color: AIIB_COLORS.skyLight,
                }}
              >
                Approximately
              </div>
              <div
                style={{
                  fontFamily: AIIB_FONTS.heading,
                  fontSize: 32,
                  fontWeight: 900,
                  color: AIIB_COLORS.white,
                }}
              >
                Rs. {countedCrore.toLocaleString("en-IN")} crore
              </div>
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
