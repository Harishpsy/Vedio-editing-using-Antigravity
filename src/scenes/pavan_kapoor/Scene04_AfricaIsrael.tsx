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

export const Scene04_AfricaIsrael: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Crossfade photos: Mozambique -> Eswatini/Swaziland -> Israel
  const swaziOpacity = interpolate(frame, [durationInFrames * 0.27, durationInFrames * 0.38], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const israelOpacity = interpolate(frame, [durationInFrames * 0.56, durationInFrames * 0.69], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Rotate 3D globe smoothly from Indian Ocean/Southern Africa toward Middle East
  const centerLat = interpolate(frame, [0, durationInFrames * 0.5, durationInFrames], [4, -4, 22], {
    extrapolateRight: "clamp",
  });
  const centerLon = interpolate(frame, [0, durationInFrames * 0.5, durationInFrames], [64, 48, 52], {
    extrapolateRight: "clamp",
  });

  const card1Prog = spring({
    frame: Math.max(0, frame - 14),
    fps,
    config: { damping: 16, stiffness: 105 },
  });
  const card2Prog = spring({
    frame: Math.max(0, frame - 115),
    fps,
    config: { damping: 16, stiffness: 105 },
  });

  const india = { id: "ind", label: "INDIA", lat: 28.6, lon: 77.2, isOrigin: true, labelAnchor: "right" as const };
  const moz = { id: "moz", label: "MOZAMBIQUE", lat: -25.9, lon: 32.6, labelAnchor: "right" as const };
  const swz = { id: "swz", label: "SWAZILAND", lat: -26.3, lon: 31.1, labelAnchor: "left" as const };
  const isr = { id: "isr", label: "ISRAEL", lat: 31.8, lon: 35.2, labelAnchor: "left" as const };

  return (
    <AbsoluteFill style={{ backgroundColor: DIPLO_COLORS.navyDeep }}>
      <CinematicPhotoBackdrop
        src="assets/images/pavan_kapoor/scene04/mozambique_maputo.jpg"
        startScale={1.06}
        endScale={1.16}
        overlayOpacity={0.72}
      />
      <AbsoluteFill style={{ opacity: swaziOpacity }}>
        <CinematicPhotoBackdrop
          src="assets/images/pavan_kapoor/scene04/eswatini_mbabane.jpg"
          startScale={1.05}
          endScale={1.15}
          overlayOpacity={0.72}
        />
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: israelOpacity }}>
        <CinematicPhotoBackdrop
          src="assets/images/pavan_kapoor/scene04/israel_jerusalem.jpg"
          startScale={1.05}
          endScale={1.16}
          overlayOpacity={0.70}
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
              letterSpacing: 2.3,
              color: DIPLO_COLORS.goldBright,
              marginBottom: 6,
            }}
          >
            04 • DIPLOMATIC ASSIGNMENTS
          </div>
          <TricolourAccentBar width={150} height={4} delay={6} />
        </div>

        {/* 3D Animated Real-World Globe */}
        <div style={{ display: "flex", justifyContent: "center", margin: "-6px 0" }}>
          <AnimatedGlobeMap
            centerLat={centerLat}
            centerLon={centerLon}
            size={610}
            markers={[india, moz, swz, isr]}
            routes={[
              { from: india, to: moz, startFrame: 12, endFrame: 68 },
              { from: india, to: swz, startFrame: 26, endFrame: 84 },
              { from: india, to: isr, startFrame: 105, endFrame: 165 },
            ]}
          />
        </div>

        {/* Regional Photo Strip (fills space between globe and cards) */}
        <div style={{ display: "flex", gap: 12, height: 158 }}>
          {[
            { src: "assets/images/pavan_kapoor/scene04/mozambique_maputo.jpg", label: "MOZAMBIQUE" },
            { src: "assets/images/pavan_kapoor/scene04/eswatini_mbabane.jpg", label: "SWAZILAND" },
            { src: "assets/images/pavan_kapoor/scene04/israel_jerusalem.jpg", label: "ISRAEL" },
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
                  padding: "6px 10px",
                  background: "linear-gradient(0deg, rgba(4,10,26,0.92), transparent)",
                  fontFamily: DIPLO_FONTS.heading,
                  fontSize: 13,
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
          {/* 01. Mozambique & Swaziland */}
          <div
            style={{
              opacity: card1Prog,
              transform: `translateY(${interpolate(card1Prog, [0, 1], [28, 0])}px)`,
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
                  01. HIGH COMMISSIONER
                </div>
                <div
                  style={{
                    fontFamily: DIPLO_FONTS.heading,
                    fontSize: 30,
                    fontWeight: 900,
                    color: DIPLO_COLORS.white,
                    marginTop: 4,
                  }}
                >
                  Mozambique &amp; Swaziland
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
                  January 2014 – Early 2016
                </div>
              </div>

              <div style={{ display: "flex", gap: 10 }}>
                <Img
                  src={staticFile("assets/images/pavan_kapoor/flags/mozambique.png")}
                  style={{
                    width: 78,
                    height: 52,
                    objectFit: "cover",
                    borderRadius: 8,
                    border: `1.5px solid ${DIPLO_COLORS.gold}88`,
                  }}
                />
                <Img
                  src={staticFile("assets/images/pavan_kapoor/flags/eswatini.png")}
                  style={{
                    width: 78,
                    height: 52,
                    objectFit: "cover",
                    borderRadius: 8,
                    border: `1.5px solid ${DIPLO_COLORS.gold}88`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* 02. Israel */}
          <div
            style={{
              opacity: card2Prog,
              transform: `translateY(${interpolate(card2Prog, [0, 1], [28, 0])}px)`,
              background: DIPLO_COLORS.panelBg,
              border: `1.5px solid ${DIPLO_COLORS.royalBright}88`,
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
                  02. AMBASSADOR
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
                  Israel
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
                  March 2016 – September 2019
                </div>
              </div>

              <Img
                src={staticFile("assets/images/pavan_kapoor/flags/israel.png")}
                style={{
                  width: 92,
                  height: 62,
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
