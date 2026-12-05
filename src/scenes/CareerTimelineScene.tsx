import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import {
  AnimatedBackdrop,
  BRAND,
  TopBroadcastBar,
} from "../components/BrandIdentity";

export const CareerTimelineScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const timelineItems = [
    {
      period: "Since Oct 2017",
      role: "Party Leader — Moderate Party",
      highlight: true,
      delay: 8,
    },
    {
      period: "1988–1992",
      role: "Moderate Youth League Chairman",
      highlight: false,
      delay: 18,
    },
    {
      period: "1991–2000 & 2014–2022",
      role: "Member of Parliament (Riksdag)",
      highlight: false,
      delay: 28,
    },
    {
      period: "2003–2006",
      role: "Municipal Commissioner for Finance",
      highlight: false,
      delay: 38,
    },
    {
      period: "2006–2010",
      role: "Stockholm Vice Mayor for Social Affairs",
      highlight: false,
      delay: 48,
    },
    {
      period: "2010–2014",
      role: "Minister for Social Security",
      highlight: true,
      delay: 58,
    },
  ];

  const spineHeight = interpolate(frame, [6, 65], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
      }}
    >
      <AnimatedBackdrop opacity={0.16} zoomFrom={1.0} zoomTo={1.06} />
      <TopBroadcastBar category="Political Journey" sceneLabel="CAREER TIMELINE" />

      <div
        style={{
          position: "absolute",
          inset: 0,
          paddingTop: 158,
          paddingLeft: BRAND.safeZone.left,
          paddingRight: BRAND.safeZone.left,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <div
          style={{
            fontFamily: BRAND.fonts.heading,
            fontSize: 40,
            fontWeight: 800,
            color: BRAND.colors.white,
            letterSpacing: 1.2,
            textTransform: "uppercase",
            marginBottom: 26,
            textAlign: "center",
          }}
        >
          ABOUT <span style={{ color: BRAND.colors.gold }}>ULF KRISTERSSON</span>
        </div>

        {/* Vertical Timeline */}
        <div
          style={{
            position: "relative",
            width: "100%",
            paddingLeft: 56,
            display: "flex",
            flexDirection: "column",
            gap: 18,
          }}
        >
          {/* Gold Vertical Spine */}
          <div
            style={{
              position: "absolute",
              left: 20,
              top: 16,
              width: 4,
              height: `${spineHeight * 0.93}%`,
              background: `linear-gradient(180deg, ${BRAND.colors.goldLight} 0%, ${BRAND.colors.gold} 70%, ${BRAND.colors.royalBlue} 100%)`,
              borderRadius: 4,
            }}
          />

          {timelineItems.map((item) => {
            const prog = spring({
              frame: Math.max(0, frame - item.delay),
              fps,
              config: { damping: 16, stiffness: 120 },
            });

            return (
              <div
                key={item.role}
                style={{
                  position: "relative",
                  background: item.highlight
                    ? "rgba(20, 86, 160, 0.85)"
                    : "rgba(8, 30, 66, 0.88)",
                  border: `1.5px solid ${
                    item.highlight
                      ? BRAND.colors.gold
                      : "rgba(214, 173, 67, 0.4)"
                  }`,
                  borderRadius: 18,
                  padding: "18px 26px",
                  boxShadow: "0 12px 30px rgba(0,0,0,0.4)",
                  opacity: prog,
                  transform: `translateX(${Math.round((1 - prog) * 36)}px)`,
                }}
              >
                {/* Timeline Dot */}
                <div
                  style={{
                    position: "absolute",
                    left: -46,
                    top: "50%",
                    transform: `translateY(-50%) scale(${prog})`,
                    width: 22,
                    height: 22,
                    borderRadius: "50%",
                    background: item.highlight
                      ? BRAND.colors.goldLight
                      : BRAND.colors.navy,
                    border: `4px solid ${BRAND.colors.gold}`,
                    boxShadow: "0 0 12px rgba(214, 173, 67, 0.65)",
                  }}
                />
                <div
                  style={{
                    fontFamily: BRAND.fonts.heading,
                    fontSize: 20,
                    fontWeight: 800,
                    color: BRAND.colors.goldLight,
                    letterSpacing: 1,
                    textTransform: "uppercase",
                    marginBottom: 4,
                  }}
                >
                  {item.period}
                </div>
                <div
                  style={{
                    fontFamily: BRAND.fonts.heading,
                    fontSize: 27,
                    fontWeight: 700,
                    color: BRAND.colors.white,
                    lineHeight: 1.25,
                  }}
                >
                  {item.role}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
