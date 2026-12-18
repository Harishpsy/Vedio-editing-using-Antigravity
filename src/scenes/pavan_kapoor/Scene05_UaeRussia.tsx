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
  MetallicSweep,
  TricolourAccentBar,
} from "../../components/DiplomacyComponents";

export const Scene05_UaeRussia: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const russiaOpacity = interpolate(frame, [durationInFrames * 0.44, durationInFrames * 0.58], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const centerLat = interpolate(frame, [0, durationInFrames * 0.5, durationInFrames], [25, 36, 46], {
    extrapolateRight: "clamp",
  });
  const centerLon = interpolate(frame, [0, durationInFrames * 0.5, durationInFrames], [64, 56, 52], {
    extrapolateRight: "clamp",
  });

  const card3Prog = spring({
    frame: Math.max(0, frame - 14),
    fps,
    config: { damping: 16, stiffness: 105 },
  });
  const card4Prog = spring({
    frame: Math.max(0, frame - 115),
    fps,
    config: { damping: 16, stiffness: 105 },
  });

  const india = { id: "ind", label: "INDIA", lat: 28.6, lon: 77.2, isOrigin: true };
  const uae = { id: "uae", label: "UAE", lat: 24.5, lon: 54.4 };
  const rus = { id: "rus", label: "RUSSIA", lat: 55.8, lon: 37.6 };

  return (
    <AbsoluteFill style={{ backgroundColor: DIPLO_COLORS.navyDeep }}>
      <CinematicPhotoBackdrop
        src="assets/images/pavan_kapoor/scene05/uae_abu_dhabi.jpg"
        startScale={1.06}
        endScale={1.16}
        panX={[-12, 14]}
        overlayOpacity={0.70}
      />
      <AbsoluteFill style={{ opacity: russiaOpacity }}>
        <CinematicPhotoBackdrop
          src="assets/images/pavan_kapoor/scene05/russia_moscow_kremlin.jpg"
          startScale={1.06}
          endScale={1.16}
          panX={[12, -16]}
          overlayOpacity={0.68}
        />
      </AbsoluteFill>

      <DiplomaticParticles count={22} opacityScale={0.75} />

      <AbsoluteFill
        style={{
          paddingTop: DIPLO_SAFE.top + 14,
          paddingLeft: DIPLO_SAFE.left,
          paddingRight: DIPLO_SAFE.right,
          paddingBottom: DIPLO_SAFE.bottom - 10,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        {/* Header */}
        <div>
          <div
            style={{
              fontFamily: DIPLO_FONTS.heading,
              fontSize: 24,
              fontWeight: 800,
              letterSpacing: 2.2,
              color: DIPLO_COLORS.goldBright,
              marginBottom: 6,
            }}
          >
            04 • DIPLOMATIC ASSIGNMENTS (CONT.)
          </div>
          <TricolourAccentBar width={150} height={4} delay={6} />
        </div>

        {/* 3D Animated Real-World Globe */}
        <div style={{ display: "flex", justifyContent: "center", margin: "-6px 0" }}>
          <AnimatedGlobeMap
            centerLat={centerLat}
            centerLon={centerLon}
            size={610}
            markers={[india, uae, rus]}
            routes={[
              { from: india, to: uae, startFrame: 12, endFrame: 76 },
              { from: india, to: rus, startFrame: 105, endFrame: 175 },
            ]}
          />
        </div>

        {/* Regional Photo Strip (fills space between globe and cards) */}
        <div style={{ display: "flex", gap: 14, height: 168 }}>
          {[
            { src: "assets/images/pavan_kapoor/scene05/uae_abu_dhabi.jpg", label: "ABU DHABI • UAE" },
            { src: "assets/images/pavan_kapoor/scene05/russia_moscow_kremlin.jpg", label: "MOSCOW • RUSSIA" },
          ].map((item) => (
            <div
              key={item.label}
              style={{
                flex: 1,
                borderRadius: 14,
                overflow: "hidden",
                border: `1.5px solid ${DIPLO_COLORS.gold}66`,
                position: "relative",
                boxShadow: "0 12px 28px rgba(0,0,0,0.55)",
              }}
            >
              <Img
                src={staticFile(item.src)}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
              <div
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  right: 0,
                  padding: "6px 12px",
                  background: "linear-gradient(0deg, rgba(4,10,26,0.92), transparent)",
                  fontFamily: DIPLO_FONTS.heading,
                  fontSize: 14,
                  fontWeight: 800,
                  letterSpacing: 1.1,
                  color: DIPLO_COLORS.goldLight,
                  textAlign: "center",
                }}
              >
                {item.label}
              </div>
            </div>
          ))}
        </div>

        {/* Assignment Cards */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {/* 03. UAE */}
          <div
            style={{
              opacity: card3Prog,
              transform: `translateY(${interpolate(card3Prog, [0, 1], [28, 0])}px)`,
              background: DIPLO_COLORS.panelBg,
              border: `1.5px solid ${DIPLO_COLORS.gold}66`,
              borderRadius: 20,
              padding: "18px 22px",
              boxShadow: "0 18px 44px rgba(0,0,0,0.68)",
              position: "relative",
              overflow: "hidden",
            }}
          >
            <MetallicSweep delay={20} duration={32} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div
                  style={{
                    fontFamily: DIPLO_FONTS.heading,
                    fontSize: 21,
                    fontWeight: 800,
                    letterSpacing: 1.6,
                    color: DIPLO_COLORS.goldBright,
                  }}
                >
                  03. AMBASSADOR
                </div>
                <div
                  style={{
                    fontFamily: DIPLO_FONTS.heading,
                    fontSize: 28,
                    fontWeight: 900,
                    color: DIPLO_COLORS.white,
                    marginTop: 4,
                  }}
                >
                  United Arab Emirates (UAE)
                </div>
                <div
                  style={{
                    fontFamily: DIPLO_FONTS.body,
                    fontSize: 20,
                    fontWeight: 700,
                    color: DIPLO_COLORS.goldLight,
                    marginTop: 4,
                  }}
                >
                  October 2019 – November 2021
                </div>
              </div>

              <Img
                src={staticFile("assets/images/pavan_kapoor/flags/uae.png")}
                style={{
                  width: 96,
                  height: 54,
                  objectFit: "cover",
                  borderRadius: 8,
                  border: `1.5px solid ${DIPLO_COLORS.gold}88`,
                }}
              />
            </div>
          </div>

          {/* 04. Russia */}
          <div
            style={{
              opacity: card4Prog,
              transform: `translateY(${interpolate(card4Prog, [0, 1], [28, 0])}px)`,
              background: DIPLO_COLORS.panelBg,
              border: `1.5px solid ${DIPLO_COLORS.saffron}88`,
              borderRadius: 20,
              padding: "18px 22px",
              boxShadow: "0 18px 44px rgba(0,0,0,0.68)",
              position: "relative",
              overflow: "hidden",
            }}
          >
            <MetallicSweep delay={122} duration={32} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div
                  style={{
                    fontFamily: DIPLO_FONTS.heading,
                    fontSize: 21,
                    fontWeight: 800,
                    letterSpacing: 1.6,
                    color: DIPLO_COLORS.goldBright,
                  }}
                >
                  04. AMBASSADOR
                </div>
                <div
                  style={{
                    fontFamily: DIPLO_FONTS.heading,
                    fontSize: 32,
                    fontWeight: 900,
                    color: DIPLO_COLORS.white,
                    marginTop: 4,
                  }}
                >
                  Russia
                </div>
                <div
                  style={{
                    fontFamily: DIPLO_FONTS.body,
                    fontSize: 20,
                    fontWeight: 700,
                    color: DIPLO_COLORS.goldLight,
                    marginTop: 4,
                  }}
                >
                  November 2021 – February 2024
                </div>
              </div>

              <Img
                src={staticFile("assets/images/pavan_kapoor/flags/russia.png")}
                style={{
                  width: 96,
                  height: 64,
                  objectFit: "cover",
                  borderRadius: 8,
                  border: `1.5px solid ${DIPLO_COLORS.gold}88`,
                }}
              />
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
