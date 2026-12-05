import React from "react";
import { interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import {
  AnimatedBackdrop,
  BRAND,
  SwedenEmblemSVG,
  SwedishFlagSVG,
  TopBroadcastBar,
} from "../components/BrandIdentity";

export const SwedenStaticGKScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cards = [
    {
      label: "MONARCH",
      value: "King Carl XVI Gustaf",
      delay: 12,
      icon: (
        <svg width="46" height="46" viewBox="0 0 48 48">
          <path
            d="M8 34 L6 16 L16 24 L24 12 L32 24 L42 16 L40 34 Z"
            fill={BRAND.colors.goldLight}
          />
          <rect x="8" y="36" width="32" height="5" rx="2" fill={BRAND.colors.gold} />
        </svg>
      ),
    },
    {
      label: "CAPITAL",
      value: "Stockholm",
      delay: 24,
      icon: (
        <svg width="46" height="46" viewBox="0 0 48 48">
          <path
            d="M24 6 C16 6 10 12.5 10 20.5 C10 31 24 42 24 42 C24 42 38 31 38 20.5 C38 12.5 32 6 24 6 Z"
            fill={BRAND.colors.goldLight}
          />
          <circle cx="24" cy="20" r="6" fill={BRAND.colors.navy} />
        </svg>
      ),
    },
    {
      label: "CURRENCY",
      value: "Swedish Krona (SEK)",
      delay: 36,
      icon: (
        <svg width="46" height="46" viewBox="0 0 48 48">
          <circle
            cx="24"
            cy="24"
            r="18"
            fill="none"
            stroke={BRAND.colors.goldLight}
            strokeWidth="3.5"
          />
          <text
            x="24"
            y="30"
            textAnchor="middle"
            fill={BRAND.colors.goldLight}
            fontFamily={BRAND.fonts.heading}
            fontSize="18"
            fontWeight="800"
          >
            kr
          </text>
        </svg>
      ),
    },
  ];

  const headerSpring = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 110 },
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
      <AnimatedBackdrop
        imageSrc={staticFile("assets/images/stockholm_waterfront.jpg")}
        opacity={0.34}
        zoomFrom={1.0}
        zoomTo={1.08}
      />
      <TopBroadcastBar category="Static GK" sceneLabel="SWEDEN FACTS" />

      <div
        style={{
          position: "absolute",
          inset: 0,
          paddingTop: 168,
          paddingLeft: BRAND.safeZone.left,
          paddingRight: BRAND.safeZone.left,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        {/* Header with Flag & Emblem */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 24,
            marginBottom: 24,
            opacity: headerSpring,
            transform: `translateY(${(1 - headerSpring) * 20}px)`,
          }}
        >
          <SwedishFlagSVG width={120} height={75} waving />
          <SwedenEmblemSVG size={82} />
        </div>

        <div
          style={{
            fontFamily: BRAND.fonts.heading,
            fontSize: 42,
            fontWeight: 800,
            color: BRAND.colors.white,
            letterSpacing: 1.4,
            textTransform: "uppercase",
            textAlign: "center",
            marginBottom: 38,
          }}
        >
          STATIC GK: <span style={{ color: BRAND.colors.gold }}>ABOUT SWEDEN</span>
        </div>

        {/* 3 Premium Info Cards */}
        <div
          style={{
            width: "100%",
            display: "flex",
            flexDirection: "column",
            gap: 26,
          }}
        >
          {cards.map((c) => {
            const prog = spring({
              frame: Math.max(0, frame - c.delay),
              fps,
              config: { damping: 15, stiffness: 105 },
            });
            return (
              <div
                key={c.label}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 26,
                  background: "rgba(8, 30, 66, 0.92)",
                  border: `2px solid ${BRAND.colors.gold}`,
                  borderRadius: 24,
                  padding: "30px 34px",
                  boxShadow: "0 20px 48px rgba(0,0,0,0.5)",
                  opacity: prog,
                  transform: `translateY(${(1 - prog) * 30}px) scale(${interpolate(
                    prog,
                    [0, 1],
                    [0.95, 1]
                  )})`,
                }}
              >
                <div
                  style={{
                    width: 84,
                    height: 84,
                    borderRadius: 20,
                    background: "rgba(20, 86, 160, 0.72)",
                    border: "1.5px solid rgba(214, 173, 67, 0.55)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  {c.icon}
                </div>
                <div>
                  <div
                    style={{
                      fontFamily: BRAND.fonts.heading,
                      fontSize: 21,
                      fontWeight: 700,
                      color: BRAND.colors.gold,
                      letterSpacing: 1.8,
                      marginBottom: 6,
                    }}
                  >
                    {c.label}
                  </div>
                  <div
                    style={{
                      fontFamily: BRAND.fonts.heading,
                      fontSize: 36,
                      fontWeight: 800,
                      color: BRAND.colors.white,
                    }}
                  >
                    {c.value}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
