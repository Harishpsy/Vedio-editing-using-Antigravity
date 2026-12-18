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

export const Scene01_Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const meaOpacity = interpolate(frame, [durationInFrames * 0.35, durationInFrames * 0.55], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const titleProg = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 16, stiffness: 105 },
  });
  const subProg = spring({
    frame: Math.max(0, frame - 22),
    fps,
    config: { damping: 18, stiffness: 100 },
  });
  const flagProg = spring({
    frame: Math.max(0, frame - 14),
    fps,
    config: { damping: 16, stiffness: 95 },
  });

  const globeLon = interpolate(frame, [0, durationInFrames], [65, 82]);
  const titleScale = interpolate(titleProg, [0, 1], [0.88, 1]);
  const titleRotateX = interpolate(titleProg, [0, 1], [18, 0]);

  const indiaOrigin = { id: "ind", label: "NEW DELHI", lat: 28.6, lon: 77.2, isOrigin: true };
  const hubs = [
    { id: "mpm", label: "MAPUTO", lat: -25.9, lon: 32.6 },
    { id: "tlv", label: "JERUSALEM", lat: 31.8, lon: 35.2 },
    { id: "auh", label: "ABU DHABI", lat: 24.5, lon: 54.4 },
    { id: "mow", label: "MOSCOW", lat: 55.8, lon: 37.6 },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: DIPLO_COLORS.navyDeep }}>
      {/* Aerial New Delhi */}
      <CinematicPhotoBackdrop
        src="assets/images/pavan_kapoor/scene01/new_delhi_aerial.jpg"
        startScale={1.08}
        endScale={1.22}
        panX={[0, -24]}
        overlayOpacity={0.58}
      />

      {/* Cross-fade to MEA North & South Block */}
      <AbsoluteFill style={{ opacity: meaOpacity }}>
        <CinematicPhotoBackdrop
          src="assets/images/pavan_kapoor/scene01/mea_building_intro.jpg"
          startScale={1.04}
          endScale={1.15}
          panX={[12, -12]}
          overlayOpacity={0.62}
        />
      </AbsoluteFill>

      {/* Background Animated 3D Real-World Global Map */}
      <div
        style={{
          position: "absolute",
          top: 230,
          left: "50%",
          transform: "translateX(-50%)",
          opacity: 0.85,
          pointerEvents: "none",
        }}
      >
        <AnimatedGlobeMap
          centerLat={22}
          centerLon={globeLon}
          size={760}
          markers={[indiaOrigin, ...hubs]}
          routes={hubs.map((h, i) => ({
            from: indiaOrigin,
            to: h,
            startFrame: 12 + i * 10,
            endFrame: 56 + i * 10,
          }))}
        />
      </div>

      <DiplomaticParticles count={34} />

      {/* Main Content */}
      <AbsoluteFill
        style={{
          paddingTop: DIPLO_SAFE.top + 36,
          paddingLeft: DIPLO_SAFE.left,
          paddingRight: DIPLO_SAFE.right,
          paddingBottom: DIPLO_SAFE.bottom,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        {/* Top Indian Flag Waving Card */}
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            opacity: flagProg,
            transform: `translateY(${interpolate(flagProg, [0, 1], [-24, 0])}px)`,
          }}
        >
          <div
            style={{
              width: 280,
              height: 168,
              borderRadius: 16,
              overflow: "hidden",
              border: `2px solid ${DIPLO_COLORS.gold}88`,
              boxShadow: "0 18px 40px rgba(0,0,0,0.65)",
              position: "relative",
            }}
          >
            <Img
              src={staticFile("assets/images/pavan_kapoor/scene01/india_flag_waving.jpg")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transform: `scale(${1.05 + Math.sin(frame * 0.08) * 0.03})`,
              }}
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
                letterSpacing: 1.2,
                color: DIPLO_COLORS.goldLight,
              }}
            >
              NEW DELHI • INDIA
            </div>
          </div>
        </div>

        {/* 3D Headline Block */}
        <div
          style={{
            perspective: 900,
            transform: `scale(${titleScale}) rotateX(${titleRotateX}deg)`,
            opacity: titleProg,
            background: "rgba(4, 10, 26, 0.80)",
            border: `1.5px solid ${DIPLO_COLORS.gold}77`,
            borderRadius: 24,
            padding: "36px 34px",
            boxShadow: "0 24px 60px rgba(0,0,0,0.75)",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <MetallicSweep delay={18} duration={38} repeatEvery={90} />

          <TricolourAccentBar width={160} height={5} delay={10} style={{ marginBottom: 18 }} />

          <div
            style={{
              fontFamily: DIPLO_FONTS.heading,
              fontSize: 26,
              fontWeight: 800,
              letterSpacing: 2.6,
              color: DIPLO_COLORS.goldBright,
              marginBottom: 10,
            }}
          >
            MAJOR DIPLOMATIC APPOINTMENT
          </div>

          <div
            style={{
              fontFamily: DIPLO_FONTS.heading,
              fontSize: 72,
              fontWeight: 900,
              lineHeight: 1.02,
              letterSpacing: 1.5,
              color: DIPLO_COLORS.white,
              textShadow: "0 6px 24px rgba(0,0,0,0.65)",
            }}
          >
            PAVAN KAPOOR
          </div>

          <GoldDivider delay={18} style={{ margin: "20px 0" }} />

          <div
            style={{
              opacity: subProg,
              transform: `translateY(${interpolate(subProg, [0, 1], [18, 0])}px)`,
              fontFamily: DIPLO_FONTS.heading,
              fontSize: 34,
              fontWeight: 800,
              lineHeight: 1.25,
              color: DIPLO_COLORS.goldLight,
              letterSpacing: 0.6,
            }}
          >
            APPOINTED AS INDIA&apos;S NEXT FOREIGN SECRETARY
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
