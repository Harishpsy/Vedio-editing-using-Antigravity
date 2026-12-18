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
  AnimatedGlobeMap,
  CinematicPhotoBackdrop,
  DiplomaticParticles,
  GoldDivider,
  MetallicSweep,
  TricolourAccentBar,
} from "../../components/DiplomacyComponents";

export const Scene06_Ending: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const photoProg = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 16, stiffness: 95 },
  });

  const textProg = spring({
    frame: Math.max(0, frame - 22),
    fps,
    config: { damping: 18, stiffness: 105 },
  });

  const fadeOut = interpolate(frame, [durationInFrames - 18, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const globeLon = interpolate(frame, [0, durationInFrames], [48, 72]);

  const india = { id: "ind", label: "NEW DELHI", lat: 28.6, lon: 77.2, isOrigin: true, labelAnchor: "right" as const };
  const hubs = [
    { id: "mpm", label: "MOZAMBIQUE", lat: -25.9, lon: 32.6, labelAnchor: "right" as const },
    { id: "swz", label: "SWAZILAND", lat: -26.3, lon: 31.1, labelAnchor: "left" as const },
    { id: "isr", label: "ISRAEL", lat: 31.8, lon: 35.2, labelAnchor: "left" as const },
    { id: "uae", label: "UAE", lat: 24.5, lon: 54.4, labelAnchor: "bottom" as const },
    { id: "rus", label: "RUSSIA", lat: 55.8, lon: 37.6, labelAnchor: "top" as const },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: DIPLO_COLORS.navyDeep, opacity: fadeOut }}>
      {/* Dramatic Camera Pullback on New Delhi Sunset */}
      <CinematicPhotoBackdrop
        src="assets/images/pavan_kapoor/scene06/raisina_hill_sunset.jpg"
        startScale={1.18}
        endScale={1.03}
        panX={[0, 0]}
        panY={[-12, 8]}
        overlayOpacity={0.68}
      />

      {/* Background Global Network */}
      <div
        style={{
          position: "absolute",
          top: 130,
          left: "50%",
          transform: "translateX(-50%)",
          opacity: 0.34,
          pointerEvents: "none",
        }}
      >
        <AnimatedGlobeMap
          centerLat={24}
          centerLon={globeLon}
          size={680}
          markers={[india, ...hubs]}
          routes={hubs.map((h) => ({
            from: india,
            to: h,
            startFrame: 0,
            endFrame: 24,
          }))}
        />
      </div>

      <DiplomaticParticles count={36} />

      <AbsoluteFill
        style={{
          paddingTop: DIPLO_SAFE.top + 28,
          paddingLeft: DIPLO_SAFE.left,
          paddingRight: DIPLO_SAFE.right,
          paddingBottom: DIPLO_SAFE.bottom,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        {/* Dramatic Portrait Reveal */}
        <div
          style={{
            width: "100%",
            opacity: photoProg,
            transform: `scale(${interpolate(photoProg, [0, 1], [0.92, 1])})`,
            borderRadius: 24,
            overflow: "hidden",
            border: `2px solid ${DIPLO_COLORS.gold}`,
            boxShadow: "0 26px 64px rgba(0,0,0,0.78)",
            position: "relative",
            height: 500,
          }}
        >
          <Img
            src={staticFile("assets/images/pavan_kapoor/scene06/pavan_kapoor_diplomat.jpg")}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "50% 20%",
              transform: `scale(${interpolate(frame, [0, durationInFrames], [1.08, 1.0])})`,
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "linear-gradient(180deg, transparent 55%, rgba(4,10,26,0.90) 100%)",
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: 18,
              left: 22,
              right: 22,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <Img
                src={staticFile("assets/images/pavan_kapoor/flags/india.png")}
                style={{
                  width: 58,
                  height: 38,
                  borderRadius: 6,
                  border: `1.5px solid ${DIPLO_COLORS.gold}`,
                }}
              />
              <span
                style={{
                  fontFamily: DIPLO_FONTS.heading,
                  fontSize: 20,
                  fontWeight: 800,
                  letterSpacing: 1.4,
                  color: DIPLO_COLORS.goldLight,
                }}
              >
                MINISTRY OF EXTERNAL AFFAIRS • INDIA
              </span>
            </div>
          </div>
        </div>

        {/* Global Diplomatic Footprint Bar (fills middle cleanly) */}
        <div
          style={{
            width: "100%",
            background: DIPLO_COLORS.panelGlass,
            border: `1.5px solid ${DIPLO_COLORS.gold}55`,
            borderRadius: 20,
            padding: "18px 22px",
            display: "flex",
            flexDirection: "column",
            gap: 12,
            boxShadow: "0 18px 40px rgba(0,0,0,0.58)",
          }}
        >
          <div
            style={{
              fontFamily: DIPLO_FONTS.heading,
              fontSize: 19,
              fontWeight: 800,
              letterSpacing: 1.8,
              color: DIPLO_COLORS.goldBright,
              textAlign: "center",
            }}
          >
            GLOBAL DIPLOMATIC FOOTPRINT • FOUR REGIONS
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
            {[
              { flag: "mozambique.png", name: "MOZAMBIQUE" },
              { flag: "eswatini.png", name: "SWAZILAND" },
              { flag: "israel.png", name: "ISRAEL" },
              { flag: "uae.png", name: "UAE" },
              { flag: "russia.png", name: "RUSSIA" },
            ].map((c) => (
              <div key={c.name} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                <Img
                  src={staticFile(`assets/images/pavan_kapoor/flags/${c.flag}`)}
                  style={{
                    width: "100%",
                    height: 54,
                    objectFit: "cover",
                    borderRadius: 8,
                    border: `1.5px solid ${DIPLO_COLORS.gold}77`,
                  }}
                />
                <span
                  style={{
                    fontFamily: DIPLO_FONTS.heading,
                    fontSize: 12,
                    fontWeight: 800,
                    letterSpacing: 0.8,
                    color: DIPLO_COLORS.textSecondary,
                  }}
                >
                  {c.name}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Closing Typography Card */}
        <div
          style={{
            width: "100%",
            opacity: textProg,
            transform: `translateY(${interpolate(textProg, [0, 1], [28, 0])}px)`,
            background: DIPLO_COLORS.panelBg,
            border: `1.5px solid ${DIPLO_COLORS.gold}88`,
            borderRadius: 24,
            padding: "30px 32px",
            textAlign: "center",
            boxShadow: "0 24px 60px rgba(0,0,0,0.75)",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <MetallicSweep delay={26} duration={40} repeatEvery={90} />
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 14 }}>
            <TricolourAccentBar width={180} height={5} delay={24} />
          </div>

          <div
            style={{
              fontFamily: DIPLO_FONTS.heading,
              fontSize: 54,
              fontWeight: 900,
              color: DIPLO_COLORS.white,
              letterSpacing: 1.5,
              lineHeight: 1.05,
            }}
          >
            PAVAN KAPOOR
          </div>

          <div
            style={{
              fontFamily: DIPLO_FONTS.heading,
              fontSize: 27,
              fontWeight: 900,
              color: DIPLO_COLORS.goldBright,
              letterSpacing: 1.2,
              marginTop: 10,
            }}
          >
            INDIA&apos;S NEXT FOREIGN SECRETARY
          </div>

          <GoldDivider delay={32} style={{ margin: "18px 0" }} />

          <div
            style={{
              fontFamily: DIPLO_FONTS.body,
              fontSize: 21,
              fontWeight: 700,
              letterSpacing: 1.3,
              color: DIPLO_COLORS.textSecondary,
              lineHeight: 1.35,
            }}
          >
            STRENGTHENING INDIA&apos;S GLOBAL DIPLOMATIC RELATIONS
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
