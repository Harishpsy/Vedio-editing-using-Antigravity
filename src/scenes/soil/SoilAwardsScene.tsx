import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SoilBackdrop, SoilGoldDivider, SoilTopBar } from "../../components/SoilComponents";
import { SOIL_COLORS, SOIL_FONTS, SOIL_SAFE } from "../../theme/soilPalette";
import { SOIL_TIMELINE } from "../../data/soilTimeline";

const AwardMedalSVG: React.FC<{
  primary: string;
  secondary: string;
  ribbon: string;
  editionText: string;
}> = ({ primary, secondary, ribbon, editionText }) => (
  <svg width="160" height="175" viewBox="0 0 160 175" style={{ filter: "drop-shadow(0 14px 28px rgba(0,0,0,0.6))" }}>
    {/* Ribbons */}
    <path d="M52,10 L74,78 L42,78 Z" fill={ribbon} />
    <path d="M108,10 L86,78 L118,78 Z" fill={ribbon} opacity="0.88" />
    {/* Outer Starburst Ring */}
    <circle cx="80" cy="108" r="56" fill={primary} stroke={secondary} strokeWidth="5" />
    <circle cx="80" cy="108" r="45" fill="none" stroke={secondary} strokeWidth="2.5" strokeDasharray="6 4" />
    {/* Laurel / Trophy Inner */}
    <path d="M80,78 L86,94 L103,94 L89,104 L94,120 L80,110 L66,120 L71,104 L57,94 L74,94 Z" fill={secondary} />
    <text x="80" y="144" textAnchor="middle" fill={secondary} fontSize="14" fontWeight="900" fontFamily={SOIL_FONTS.heading}>
      {editionText}
    </text>
  </svg>
);

export const SoilAwardsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const splitFrame = SOIL_TIMELINE.scenes.awards.splitFrame ?? Math.floor(durationInFrames / 2);

  const isGlinka = frame >= splitFrame;
  const localFrame = isGlinka ? frame - splitFrame : frame;

  const medalSpring = spring({
    frame: Math.max(0, localFrame - 4),
    fps,
    config: { damping: 12, stiffness: 125 },
  });
  const cardSpring = spring({
    frame: Math.max(0, localFrame - 14),
    fps,
    config: { damping: 15, stiffness: 120 },
  });

  // Transition dip around splitFrame
  const transitionDip = isGlinka
    ? interpolate(localFrame, [0, 8], [0.25, 1], { extrapolateRight: "clamp" })
    : interpolate(frame, [splitFrame - 6, splitFrame], [1, 0.25], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });

  const sceneOut = interpolate(
    frame,
    [durationInFrames - 10, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill style={{ opacity: sceneOut }}>
      <SoilBackdrop
        imageSrc="assets/images/soil/agri_sunrise.png"
        zoomFrom={1.04}
        zoomTo={1.16}
        overlayTop={isGlinka ? "rgba(37, 14, 68, 0.88)" : "rgba(38, 22, 8, 0.88)"}
        overlayMid={isGlinka ? "rgba(76, 29, 149, 0.72)" : "rgba(74, 46, 14, 0.72)"}
        overlayBottom={isGlinka ? "rgba(22, 8, 42, 0.96)" : "rgba(22, 13, 6, 0.96)"}
      />

      <SoilTopBar
        category="INTERNATIONAL AWARDS"
        sceneLabel={isGlinka ? "AWARD 2 OF 2" : "AWARD 1 OF 2"}
      />

      <div
        style={{
          position: "absolute",
          top: SOIL_SAFE.top + 16,
          left: SOIL_SAFE.left,
          right: SOIL_SAFE.right,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          opacity: transitionDip,
          zIndex: 20,
        }}
      >
        {/* Medal */}
        <div
          style={{
            transform: `scale(${0.75 + medalSpring * 0.25}) rotate(${(1 - medalSpring) * -12}deg)`,
            marginBottom: 14,
          }}
        >
          {isGlinka ? (
            <AwardMedalSVG
              primary={SOIL_COLORS.purpleRich}
              secondary={SOIL_COLORS.goldLight}
              ribbon={SOIL_COLORS.gold}
              editionText="11TH"
            />
          ) : (
            <AwardMedalSVG
              primary="#7A5612"
              secondary={SOIL_COLORS.goldLight}
              ribbon={SOIL_COLORS.burgundy}
              editionText="9TH"
            />
          )}
        </div>

        {/* Award Title */}
        <div
          style={{
            background: isGlinka
              ? `linear-gradient(135deg, ${SOIL_COLORS.purpleRich}, ${SOIL_COLORS.purpleDeep})`
              : `linear-gradient(135deg, #6E4911, ${SOIL_COLORS.earthDark})`,
            border: `2px solid ${SOIL_COLORS.goldLight}`,
            borderRadius: 20,
            padding: "16px 28px",
            marginBottom: 20,
            width: "100%",
            boxShadow: isGlinka
              ? "0 14px 36px rgba(109, 40, 217, 0.45)"
              : "0 14px 36px rgba(214, 173, 67, 0.30)",
          }}
        >
          <div
            style={{
              fontFamily: SOIL_FONTS.heading,
              fontSize: 20,
              fontWeight: 800,
              color: SOIL_COLORS.goldLight,
              letterSpacing: 2.5,
              marginBottom: 6,
            }}
          >
            {isGlinka ? "11TH EDITION • 2026" : "9TH EDITION • 2026"}
          </div>
          <h2
            style={{
              margin: 0,
              fontFamily: SOIL_FONTS.heading,
              fontSize: 38,
              fontWeight: 900,
              color: SOIL_COLORS.cream,
              lineHeight: 1.18,
            }}
          >
            {isGlinka
              ? "GLINKA WORLD SOIL PRIZE 2026"
              : "KING BHUMIBOL WORLD SOIL DAY AWARD 2026"}
          </h2>
        </div>

        <SoilGoldDivider width={460} delay={8} style={{ marginBottom: 24 }} />

        {/* Winner & Reason Card */}
        <div
          style={{
            width: "100%",
            display: "flex",
            flexDirection: "column",
            gap: 20,
            transform: `translateY(${(1 - cardSpring) * 35}px)`,
            opacity: cardSpring,
          }}
        >
          <div
            style={{
              background: isGlinka ? "rgba(37, 14, 68, 0.90)" : SOIL_COLORS.panelDark,
              border: `2px solid ${isGlinka ? SOIL_COLORS.purpleLight : SOIL_COLORS.gold}`,
              borderRadius: 24,
              padding: "26px 28px",
              textAlign: "left",
              boxShadow: "0 16px 36px rgba(0,0,0,0.48)",
            }}
          >
            <div
              style={{
                fontFamily: SOIL_FONTS.heading,
                fontSize: 20,
                fontWeight: 800,
                color: SOIL_COLORS.goldLight,
                letterSpacing: 2,
                marginBottom: 8,
              }}
            >
              WINNER
            </div>
            <div
              style={{
                fontFamily: SOIL_FONTS.heading,
                fontSize: 34,
                fontWeight: 900,
                color: SOIL_COLORS.cream,
                lineHeight: 1.25,
              }}
            >
              {isGlinka
                ? "Professor Lazizakhon Akramovna Gafurova, Uzbekistan."
                : "Indian Society of Soil Science, India."}
            </div>
          </div>

          <div
            style={{
              background: isGlinka ? "rgba(55, 20, 98, 0.86)" : SOIL_COLORS.panelGreen,
              border: `2px solid ${SOIL_COLORS.gold}90`,
              borderRadius: 24,
              padding: "26px 28px",
              textAlign: "left",
              boxShadow: "0 16px 36px rgba(0,0,0,0.48)",
            }}
          >
            <div
              style={{
                fontFamily: SOIL_FONTS.heading,
                fontSize: 20,
                fontWeight: 800,
                color: isGlinka ? SOIL_COLORS.purpleLight : SOIL_COLORS.greenSprout,
                letterSpacing: 2,
                marginBottom: 8,
              }}
            >
              RECOGNITION
            </div>
            <div
              style={{
                fontFamily: SOIL_FONTS.heading,
                fontSize: 31,
                fontWeight: 800,
                color: SOIL_COLORS.cream,
                lineHeight: 1.3,
              }}
            >
              {isGlinka
                ? "Research, digital soil mapping and sustainable soil management."
                : "2025 campaign, ‘Healthy Soils for Healthy Cities’."}
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
