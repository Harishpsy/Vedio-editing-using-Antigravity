import React from "react";
import { AbsoluteFill, Img, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { DIPLO_COLORS, DIPLO_FONTS, DIPLO_SAFE } from "../../theme/diplomacyPalette";
import {
  CinematicPhotoBackdrop,
  DiplomaticParticles,
  GoldDivider,
  MetallicSweep,
  TricolourAccentBar,
} from "../../components/DiplomacyComponents";
import { QATAR_ACCENTS } from "../../components/IndiaQatarComponents";

export const Scene04_CoChairs: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titlePop = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 16, stiffness: 105 } });
  const indiaPop = spring({ frame: Math.max(0, frame - 16), fps, config: { damping: 16, stiffness: 95 } });
  const qatarPop = spring({ frame: Math.max(0, frame - 42), fps, config: { damping: 16, stiffness: 95 } });

  return (
    <AbsoluteFill>
      <CinematicPhotoBackdrop
        src="assets/images/india_qatar/scene01/diplomatic_meeting_intro.jpg"
        startScale={1.06}
        endScale={1.14}
        overlayOpacity={0.84}
      />
      <DiplomaticParticles count={18} />

      <div
        style={{
          position: "absolute",
          top: DIPLO_SAFE.top + 24,
          left: DIPLO_SAFE.left,
          right: DIPLO_SAFE.right,
          display: "flex",
          flexDirection: "column",
          gap: 22,
        }}
      >
        {/* Header */}
        <div style={{ opacity: titlePop, transform: `translateY(${(1 - titlePop) * 18}px)` }}>
          <div
            style={{
              fontFamily: DIPLO_FONTS.heading,
              fontSize: 21,
              fontWeight: 800,
              letterSpacing: 2.4,
              color: DIPLO_COLORS.goldBright,
            }}
          >
            2ND JTFI MEETING LEADERSHIP
          </div>
          <div
            style={{
              fontFamily: DIPLO_FONTS.heading,
              fontSize: 44,
              fontWeight: 900,
              color: DIPLO_COLORS.white,
            }}
          >
            CO-CHAIRS
          </div>
        </div>

        <GoldDivider width="100%" delay={8} />

        {/* INDIA CO-CHAIR: Nirmala Sitharaman */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 26,
            padding: "24px 26px",
            borderRadius: 24,
            background: DIPLO_COLORS.panelBg,
            border: `2px solid ${DIPLO_COLORS.saffron}88`,
            boxShadow: "0 20px 48px rgba(0,0,0,0.68)",
            transform: `translateX(${(1 - indiaPop) * -45}px)`,
            opacity: indiaPop,
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: 210,
              height: 260,
              borderRadius: 18,
              overflow: "hidden",
              border: `2.5px solid ${DIPLO_COLORS.gold}`,
              flexShrink: 0,
              boxShadow: "0 12px 30px rgba(0,0,0,0.6)",
            }}
          >
            <Img
              src={staticFile("assets/images/india_qatar/scene04/nirmala_sitharaman.jpg")}
              style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top center" }}
            />
          </div>

          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
              <Img
                src={staticFile("assets/images/india_qatar/flags/india.png")}
                style={{ width: 46, height: 30, borderRadius: 4, objectFit: "cover" }}
              />
              <span
                style={{
                  fontFamily: DIPLO_FONTS.heading,
                  fontSize: 18,
                  fontWeight: 900,
                  letterSpacing: 2.2,
                  color: DIPLO_COLORS.saffron,
                }}
              >
                INDIA
              </span>
            </div>

            <div
              style={{
                fontFamily: DIPLO_FONTS.heading,
                fontSize: 32,
                fontWeight: 900,
                color: DIPLO_COLORS.goldBright,
                lineHeight: 1.15,
              }}
            >
              NIRMALA SITHARAMAN
            </div>
            <div
              style={{
                marginTop: 10,
                fontFamily: DIPLO_FONTS.body,
                fontSize: 23,
                fontWeight: 700,
                color: DIPLO_COLORS.white,
                lineHeight: 1.35,
              }}
            >
              Union Minister
              <br />
              Ministry of Finance
              <br />
              <span style={{ color: DIPLO_COLORS.textSecondary, fontWeight: 600 }}>
                Government of India
              </span>
            </div>
            <div style={{ marginTop: 14 }}>
              <TricolourAccentBar width={180} height={4} delay={24} />
            </div>
          </div>
          <MetallicSweep delay={20} duration={42} />
        </div>

        {/* QATAR CO-CHAIR: Ahmed bin Mohammed Al-Sayed */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 26,
            padding: "24px 26px",
            borderRadius: 24,
            background: DIPLO_COLORS.panelBurgundyBg,
            border: `2px solid ${QATAR_ACCENTS.maroon}`,
            boxShadow: "0 20px 48px rgba(0,0,0,0.68)",
            transform: `translateX(${(1 - qatarPop) * 45}px)`,
            opacity: qatarPop,
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: 210,
              height: 260,
              borderRadius: 18,
              overflow: "hidden",
              border: `2.5px solid ${DIPLO_COLORS.gold}`,
              flexShrink: 0,
              boxShadow: "0 12px 30px rgba(0,0,0,0.6)",
            }}
          >
            <Img
              src={staticFile("assets/images/india_qatar/scene04/ahmed_al_sayed.jpg")}
              style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top center" }}
            />
          </div>

          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
              <Img
                src={staticFile("assets/images/india_qatar/flags/qatar.png")}
                style={{ width: 52, height: 28, borderRadius: 4, objectFit: "cover" }}
              />
              <span
                style={{
                  fontFamily: DIPLO_FONTS.heading,
                  fontSize: 18,
                  fontWeight: 900,
                  letterSpacing: 2.2,
                  color: QATAR_ACCENTS.cyan,
                }}
              >
                QATAR
              </span>
            </div>

            <div
              style={{
                fontFamily: DIPLO_FONTS.heading,
                fontSize: 30,
                fontWeight: 900,
                color: DIPLO_COLORS.goldBright,
                lineHeight: 1.15,
              }}
            >
              AHMED BIN MOHAMMED AL-SAYED
            </div>
            <div
              style={{
                marginTop: 10,
                fontFamily: DIPLO_FONTS.body,
                fontSize: 23,
                fontWeight: 700,
                color: DIPLO_COLORS.white,
                lineHeight: 1.35,
              }}
            >
              Minister of State for Foreign Trade Affairs
              <br />
              <span style={{ color: DIPLO_COLORS.textSecondary, fontWeight: 600 }}>Qatar</span>
            </div>
          </div>
          <MetallicSweep delay={46} duration={42} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
