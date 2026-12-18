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
import { DIPLO_COLORS, DIPLO_FONTS, DIPLO_SAFE } from "../../theme/diplomacyPalette";
import {
  CinematicPhotoBackdrop,
  DiplomaticParticles,
  GoldDivider,
  MetallicSweep,
  TricolourAccentBar,
} from "../../components/DiplomacyComponents";

const DETAILS = [
  {
    label: "APPOINTED BY",
    value: "Appointments Committee of the Cabinet (ACC)",
    highlight: false,
  },
  {
    label: "CURRENT ROLE",
    value: "Deputy National Security Adviser (NSA)",
    highlight: false,
  },
  {
    label: "ASSUMES CHARGE",
    value: "30 December 2026",
    highlight: true,
  },
  {
    label: "PREDECESSOR",
    value: "Vikram Misri",
    highlight: false,
  },
  {
    label: "TENURE",
    value: "Until 29 December 2028 or until further orders, whichever is earlier.",
    highlight: false,
  },
];

export const Scene02_Appointment: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const headerProg = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: { damping: 18, stiffness: 110 },
  });

  const portraitProg = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 16, stiffness: 95 },
  });

  const stampProg = spring({
    frame: Math.max(0, frame - 32),
    fps,
    config: { damping: 12, stiffness: 160 },
  });

  // Subtle portrait parallax
  const portraitScale = interpolate(frame, [0, durationInFrames], [1.02, 1.1]);
  const portraitY = interpolate(frame, [0, durationInFrames], [0, -14]);

  return (
    <AbsoluteFill style={{ backgroundColor: DIPLO_COLORS.navyDeep }}>
      <CinematicPhotoBackdrop
        src="assets/images/pavan_kapoor/scene02/south_block_delhi.jpg"
        startScale={1.06}
        endScale={1.16}
        panX={[-10, 14]}
        overlayOpacity={0.70}
      />

      <DiplomaticParticles count={22} opacityScale={0.8} />

      <AbsoluteFill
        style={{
          paddingTop: DIPLO_SAFE.top + 16,
          paddingLeft: DIPLO_SAFE.left,
          paddingRight: DIPLO_SAFE.right,
          paddingBottom: DIPLO_SAFE.bottom - 20,
          display: "flex",
          flexDirection: "column",
          gap: 18,
        }}
      >
        {/* Section Header */}
        <div
          style={{
            opacity: headerProg,
            transform: `translateY(${interpolate(headerProg, [0, 1], [-18, 0])}px)`,
          }}
        >
          <div
            style={{
              fontFamily: DIPLO_FONTS.heading,
              fontSize: 24,
              fontWeight: 800,
              letterSpacing: 2.4,
              color: DIPLO_COLORS.goldBright,
              marginBottom: 6,
            }}
          >
            01 • APPOINTMENT OVERVIEW
          </div>
          <TricolourAccentBar width={150} height={4} delay={6} />
        </div>

        {/* Portrait Parallax Card + Official Appointment Stamp */}
        <div
          style={{
            display: "flex",
            gap: 22,
            alignItems: "center",
            opacity: portraitProg,
            transform: `translateY(${interpolate(portraitProg, [0, 1], [24, 0])}px)`,
            background: DIPLO_COLORS.panelBg,
            border: `1.5px solid ${DIPLO_COLORS.gold}66`,
            borderRadius: 22,
            padding: 18,
            boxShadow: "0 20px 50px rgba(0,0,0,0.68)",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <MetallicSweep delay={16} duration={34} />

          <div
            style={{
              width: 240,
              height: 300,
              borderRadius: 16,
              overflow: "hidden",
              border: `2px solid ${DIPLO_COLORS.gold}`,
              flexShrink: 0,
              position: "relative",
            }}
          >
            <Img
              src={staticFile("assets/images/pavan_kapoor/scene02/pavan_kapoor_portrait.jpg")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "55% 14%",
                transform: `scale(${portraitScale}) translateY(${portraitY}px)`,
              }}
            />
          </div>

          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
            <div
              style={{
                fontFamily: DIPLO_FONTS.heading,
                fontSize: 38,
                fontWeight: 900,
                color: DIPLO_COLORS.white,
                lineHeight: 1.08,
              }}
            >
              PAVAN KAPOOR
            </div>
            <div
              style={{
                fontFamily: DIPLO_FONTS.body,
                fontSize: 21,
                fontWeight: 700,
                color: DIPLO_COLORS.goldLight,
              }}
            >
              Next Foreign Secretary of India
            </div>
            <GoldDivider delay={20} height={2} />
            <div
              style={{
                display: "inline-flex",
                alignSelf: "flex-start",
                marginTop: 6,
                padding: "8px 16px",
                borderRadius: 10,
                border: `2px solid ${DIPLO_COLORS.goldBright}`,
                background: DIPLO_COLORS.panelBurgundyBg,
                transform: `scale(${interpolate(stampProg, [0, 1], [1.4, 1])}) rotate(-3deg)`,
                opacity: stampProg,
              }}
            >
              <span
                style={{
                  fontFamily: DIPLO_FONTS.heading,
                  fontSize: 17,
                  fontWeight: 900,
                  letterSpacing: 1.8,
                  color: DIPLO_COLORS.goldBright,
                }}
              >
                ACC APPROVED • 2026
              </span>
            </div>
          </div>
        </div>

        {/* Appointment Details Stack */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {DETAILS.map((item, idx) => {
            const p = spring({
              frame: Math.max(0, frame - (24 + idx * 14)),
              fps,
              config: { damping: 18, stiffness: 115 },
            });
            return (
              <div
                key={item.label}
                style={{
                  opacity: p,
                  transform: `translateX(${interpolate(p, [0, 1], [32, 0])}px)`,
                  background: item.highlight ? "rgba(30, 64, 175, 0.36)" : DIPLO_COLORS.panelGlass,
                  borderLeft: `5px solid ${item.highlight ? DIPLO_COLORS.saffron : DIPLO_COLORS.gold}`,
                  borderTop: `1px solid ${DIPLO_COLORS.gold}33`,
                  borderRight: `1px solid ${DIPLO_COLORS.gold}33`,
                  borderBottom: `1px solid ${DIPLO_COLORS.gold}33`,
                  borderRadius: 14,
                  padding: "16px 22px",
                  boxShadow: "0 10px 26px rgba(0,0,0,0.45)",
                }}
              >
                <div
                  style={{
                    fontFamily: DIPLO_FONTS.heading,
                    fontSize: 20,
                    fontWeight: 800,
                    letterSpacing: 1.5,
                    color: DIPLO_COLORS.goldBright,
                    marginBottom: 4,
                  }}
                >
                  {item.label}
                </div>
                <div
                  style={{
                    fontFamily: DIPLO_FONTS.body,
                    fontSize: item.highlight ? 28 : 23,
                    fontWeight: item.highlight ? 900 : 700,
                    color: DIPLO_COLORS.white,
                    lineHeight: 1.28,
                  }}
                >
                  {item.value}
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Architectural Showcase Card (fills lower canvas cleanly) */}
        <div
          style={{
            marginTop: "auto",
            borderRadius: 20,
            overflow: "hidden",
            border: `1.5px solid ${DIPLO_COLORS.gold}66`,
            height: 270,
            position: "relative",
            boxShadow: "0 18px 44px rgba(0,0,0,0.65)",
          }}
        >
          <Img
            src={staticFile("assets/images/pavan_kapoor/scene02/south_block_delhi.jpg")}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `scale(${interpolate(frame, [0, durationInFrames], [1.04, 1.12])})`,
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "linear-gradient(180deg, transparent 35%, rgba(4,10,26,0.92) 100%)",
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: 16,
              left: 22,
              right: 22,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span
              style={{
                fontFamily: DIPLO_FONTS.heading,
                fontSize: 18,
                fontWeight: 800,
                letterSpacing: 1.5,
                color: DIPLO_COLORS.goldLight,
              }}
            >
              CENTRAL SECRETARIAT • NEW DELHI
            </span>
            <span
              style={{
                fontFamily: DIPLO_FONTS.heading,
                fontSize: 15,
                fontWeight: 800,
                color: DIPLO_COLORS.white,
                padding: "5px 12px",
                borderRadius: 8,
                background: "rgba(30,64,175,0.65)",
                border: `1px solid ${DIPLO_COLORS.gold}66`,
              }}
            >
              CHARGE: 30 DEC 2026
            </span>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
