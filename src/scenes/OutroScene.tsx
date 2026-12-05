import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import {
  AnimatedBackdrop,
  ApexAcademyLogo,
  BRAND,
  GoldDivider,
  TopBroadcastBar,
} from "../components/BrandIdentity";

export const OutroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const cardSpring = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 100 },
  });

  const logoSpring = spring({
    frame: Math.max(0, frame - 14),
    fps,
    config: { damping: 14, stiffness: 95 },
  });

  const ctaSpring = spring({
    frame: Math.max(0, frame - 26),
    fps,
    config: { damping: 16, stiffness: 110 },
  });

  const fadeOut = interpolate(
    frame,
    [durationInFrames - 18, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        opacity: fadeOut,
      }}
    >
      <AnimatedBackdrop opacity={0.18} zoomFrom={1.0} zoomTo={1.04} />
      <TopBroadcastBar category="Exam Prep" sceneLabel="CURRENT AFFAIRS" />

      <div
        style={{
          position: "absolute",
          inset: 0,
          paddingTop: 220,
          paddingLeft: BRAND.safeZone.left,
          paddingRight: BRAND.safeZone.left,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
        }}
      >
        <div
          style={{
            background: BRAND.colors.burgundy,
            border: `1.5px solid ${BRAND.colors.gold}`,
            borderRadius: 999,
            padding: "10px 30px",
            fontFamily: BRAND.fonts.heading,
            fontSize: 22,
            fontWeight: 800,
            color: BRAND.colors.white,
            letterSpacing: 1.6,
            opacity: cardSpring,
            transform: `translateY(${(1 - cardSpring) * 20}px)`,
          }}
        >
          IMPORTANT FOR COMPETITIVE EXAMS
        </div>

        <div
          style={{
            marginTop: 34,
            fontFamily: BRAND.fonts.heading,
            fontSize: 52,
            fontWeight: 900,
            color: BRAND.colors.white,
            lineHeight: 1.2,
            opacity: cardSpring,
            transform: `translateY(${(1 - cardSpring) * 24}px)`,
          }}
        >
          Stay Updated.
          <br />
          <span style={{ color: BRAND.colors.goldLight }}>Stay Exam Ready.</span>
        </div>

        <GoldDivider width={480} delay={12} style={{ marginTop: 44, marginBottom: 50 }} />

        <div
          style={{
            opacity: logoSpring,
            transform: `scale(${interpolate(logoSpring, [0, 1], [0.88, 1])})`,
          }}
        >
          <ApexAcademyLogo size={140} />
        </div>

        <div
          style={{
            marginTop: 52,
            background: "rgba(8, 30, 66, 0.9)",
            border: `2px solid ${BRAND.colors.gold}`,
            borderRadius: 20,
            padding: "22px 38px",
            boxShadow: "0 16px 40px rgba(0,0,0,0.45)",
            opacity: ctaSpring,
            transform: `translateY(${(1 - ctaSpring) * 22}px)`,
          }}
        >
          <div
            style={{
              fontFamily: BRAND.fonts.heading,
              fontSize: 28,
              fontWeight: 700,
              color: BRAND.colors.white,
            }}
          >
            Follow for Daily Current Affairs &amp; Exam Updates
          </div>
          <div
            style={{
              marginTop: 8,
              fontFamily: BRAND.fonts.heading,
              fontSize: 20,
              fontWeight: 600,
              color: BRAND.colors.gold,
              letterSpacing: 1.5,
            }}
          >
            UPSC • SSC • BANKING • STATE PSC
          </div>
        </div>
      </div>
    </div>
  );
};
