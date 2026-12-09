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
import { DEFENCE_COLORS, DEFENCE_FONTS, DEFENCE_SAFE } from "../../theme/defencePalette";
import {
  DefenceBackdrop,
  GoldDivider,
  HudFrame,
  MetallicSweep,
  TechGridOverlay,
} from "../../components/DefenceComponents";

export const Scene02_Inauguration: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const portraitProg = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: { damping: 16, stiffness: 115 },
  });

  const nameProg = spring({
    frame: Math.max(0, frame - 16),
    fps,
    config: { damping: 15, stiffness: 120 },
  });

  const headlineProg = spring({
    frame: Math.max(0, frame - 26),
    fps,
    config: { damping: 16, stiffness: 115 },
  });

  const locationProg = spring({
    frame: Math.max(0, frame - 36),
    fps,
    config: { damping: 16, stiffness: 120 },
  });

  // Continuous 3D camera push & subtle portrait Ken Burns
  const portraitScale = interpolate(frame, [0, durationInFrames], [1.0, 1.07], {
    extrapolateRight: "clamp",
  });
  const cardTiltY = interpolate(frame, [0, durationInFrames], [-3.5, 3.5], {
    extrapolateRight: "clamp",
  });
  const buildingCardScale = interpolate(frame, [0, durationInFrames], [0.98, 1.05], {
    extrapolateRight: "clamp",
  });

  // Smooth fade-out at end
  const exitOpacity = interpolate(
    frame,
    [Math.max(0, durationInFrames - 12), durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: DEFENCE_COLORS.obsidian,
        opacity: exitOpacity,
        overflow: "hidden",
      }}
    >
      {/* SRIJAN Start-up Village Building with 3D camera push */}
      <DefenceBackdrop
        imageSrc="assets/images/defence/srijan_building.jpg"
        zoomFrom={1.0}
        zoomTo={1.18}
        panXFrom={-14}
        panXTo={18}
        panYFrom={6}
        panYTo={-10}
        imageOpacity={0.55}
        imageFilter="saturate(1.05) contrast(1.08) brightness(0.82)"
        overlayTop="rgba(4, 7, 13, 0.86)"
        overlayMid="rgba(8, 18, 36, 0.64)"
        overlayBottom="rgba(4, 7, 13, 0.94)"
        glowColor="rgba(212, 168, 67, 0.20)"
        particleCount={24}
      />

      <TechGridOverlay gridSize={88} opacity={0.32} />

      {/* Full-frame inauguration light-sweep */}
      <MetallicSweep
        delay={18}
        duration={48}
        repeatEvery={95}
        width={260}
        color="rgba(243, 210, 122, 0.16)"
      />

      {/* Safe-Zone Layout */}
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
          gap: 24,
          perspective: 1200,
        }}
      >
        {/* Top Inauguration Stage Row: Official Portrait + Floating Building Preview */}
        <div
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "100%",
          }}
        >
          {/* Floating secondary SRIJAN architectural inset card on right depth */}
          <div
            style={{
              position: "absolute",
              right: 8,
              bottom: 18,
              width: 260,
              height: 170,
              borderRadius: 14,
              overflow: "hidden",
              border: `1.5px solid ${DEFENCE_COLORS.borderCyan}`,
              boxShadow: "0 18px 40px rgba(0, 0, 0, 0.65)",
              transform: `scale(${buildingCardScale}) translateX(${(1 - portraitProg) * 50}px)`,
              opacity: portraitProg * 0.92,
              zIndex: 2,
            }}
          >
            <Img
              src={staticFile("assets/images/defence/srijan_building.jpg")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />
            <div
              style={{
                position: "absolute",
                inset: 0,
                background:
                  "linear-gradient(180deg, transparent 45%, rgba(4, 10, 22, 0.90) 100%)",
              }}
            />
            <div
              style={{
                position: "absolute",
                bottom: 8,
                left: 12,
                right: 12,
                fontFamily: DEFENCE_FONTS.mono,
                fontSize: 13,
                fontWeight: 700,
                letterSpacing: 1.4,
                color: DEFENCE_COLORS.cyanBright,
              }}
            >
              SRIJAN FACILITY • HYD
            </div>
          </div>

          {/* Rajnath Singh Official Portrait (622x832 -> 470x628 preserves exact aspect ratio) */}
          <HudFrame
            label="INAUGURATION"
            statusText="DRDO • ASL"
            accentColor={DEFENCE_COLORS.goldLight}
            delay={4}
            style={{
              width: 470,
              overflow: "hidden",
              transform: `translateY(${(1 - portraitProg) * 36}px) rotateY(${cardTiltY}deg) scale(${0.94 + portraitProg * 0.06})`,
              zIndex: 4,
            }}
          >
            <div
              style={{
                position: "relative",
                width: "100%",
                height: 580,
                overflow: "hidden",
                backgroundColor: DEFENCE_COLORS.navyDeep,
              }}
            >
              <Img
                src={staticFile("assets/images/defence/rajnath_singh.jpg")}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: "50% 10%",
                  transform: `scale(${portraitScale})`,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "linear-gradient(180deg, transparent 68%, rgba(4, 7, 13, 0.84) 100%)",
                  pointerEvents: "none",
                }}
              />
              <MetallicSweep
                delay={14}
                duration={36}
                width={170}
                color="rgba(255, 240, 190, 0.25)"
              />
              <div
                style={{
                  position: "absolute",
                  bottom: 14,
                  left: 18,
                  right: 18,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <span
                  style={{
                    fontFamily: DEFENCE_FONTS.mono,
                    fontSize: 15,
                    fontWeight: 700,
                    letterSpacing: 2,
                    color: DEFENCE_COLORS.goldLight,
                  }}
                >
                  RAKSHA MANTRI
                </span>
                <span
                  style={{
                    fontFamily: DEFENCE_FONTS.mono,
                    fontSize: 14,
                    fontWeight: 700,
                    color: DEFENCE_COLORS.cyanBright,
                  }}
                >
                  GOVT. OF INDIA
                </span>
              </div>
            </div>
          </HudFrame>
        </div>

        {/* Title & Inauguration Text Block */}
        <div
          style={{
            width: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            marginTop: 6,
          }}
        >
          <div
            style={{
              fontFamily: DEFENCE_FONTS.heading,
              fontSize: 64,
              fontWeight: 900,
              letterSpacing: 3,
              lineHeight: 1.06,
              background: `linear-gradient(135deg, ${DEFENCE_COLORS.white} 0%, ${DEFENCE_COLORS.goldLight} 60%, ${DEFENCE_COLORS.gold} 100%)`,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              transform: `translateY(${(1 - nameProg) * 32}px)`,
              opacity: nameProg,
              filter: "drop-shadow(0 8px 24px rgba(0,0,0,0.65))",
            }}
          >
            RAJNATH SINGH
          </div>

          <GoldDivider width="68%" delay={18} style={{ marginTop: 14, marginBottom: 18 }} />

          <div
            style={{
              position: "relative",
              overflow: "hidden",
              padding: "16px 30px",
              borderRadius: 14,
              background: DEFENCE_COLORS.panelHud,
              border: `1.5px solid ${DEFENCE_COLORS.borderGold}`,
              boxShadow: "0 14px 34px rgba(0, 0, 0, 0.5)",
              transform: `translateY(${(1 - headlineProg) * 26}px) scale(${0.95 + headlineProg * 0.05})`,
              opacity: headlineProg,
              marginBottom: 16,
            }}
          >
            <MetallicSweep delay={32} duration={36} width={150} />
            <div
              style={{
                fontFamily: DEFENCE_FONTS.heading,
                fontSize: 38,
                fontWeight: 800,
                color: DEFENCE_COLORS.white,
                letterSpacing: 0.4,
              }}
            >
              Inaugurates{" "}
              <span style={{ color: DEFENCE_COLORS.goldLight }}>
                SRIJAN Start-up Village
              </span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "11px 24px",
              borderRadius: 999,
              background: "rgba(8, 20, 38, 0.85)",
              border: `1px solid ${DEFENCE_COLORS.borderCyan}`,
              transform: `translateY(${(1 - locationProg) * 20}px)`,
              opacity: locationProg,
            }}
          >
            <span
              style={{
                width: 9,
                height: 9,
                borderRadius: "50%",
                backgroundColor: DEFENCE_COLORS.cyan,
                boxShadow: `0 0 10px ${DEFENCE_COLORS.cyan}`,
              }}
            />
            <span
              style={{
                fontFamily: DEFENCE_FONTS.mono,
                fontSize: 20,
                fontWeight: 700,
                letterSpacing: 1.2,
                color: DEFENCE_COLORS.iceBlue,
              }}
            >
              Hyderabad • DRDO • Advanced Systems Laboratory (ASL)
            </span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
