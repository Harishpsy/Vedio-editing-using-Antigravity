import React from "react";
import { spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import {
  AnimatedBackdrop,
  BRAND,
  GoldDivider,
  SwedishFlagSVG,
  TopBroadcastBar,
} from "../components/BrandIdentity";

export const ProfileScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const photoSpring = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 100 },
  });

  const cardSpring = spring({
    frame: Math.max(0, frame - 10),
    fps,
    config: { damping: 16, stiffness: 110 },
  });

  const items = [
    { label: "NAME", value: "Ulf Kristersson", highlight: true },
    { label: "POSITION", value: "Prime Minister of Sweden", highlight: false },
    { label: "POLITICAL PARTY", value: "Moderate Party", highlight: true },
    { label: "FIRST TERM", value: "2022–2026", highlight: false },
  ];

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
        imageSrc={staticFile("assets/images/riksdag_building.jpg")}
        opacity={0.28}
        zoomFrom={1.02}
        zoomTo={1.1}
      />
      <TopBroadcastBar category="Leader Profile" sceneLabel="SWEDEN PM" />

      <div
        style={{
          position: "absolute",
          inset: 0,
          paddingTop: 165,
          paddingLeft: BRAND.safeZone.left,
          paddingRight: BRAND.safeZone.left,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        {/* Section Title */}
        <div
          style={{
            fontFamily: BRAND.fonts.heading,
            fontSize: 42,
            fontWeight: 800,
            color: BRAND.colors.white,
            letterSpacing: 1.5,
            textTransform: "uppercase",
            marginBottom: 24,
            textAlign: "center",
          }}
        >
          WHO IS <span style={{ color: BRAND.colors.gold }}>ULF KRISTERSSON?</span>
        </div>

        {/* Portrait Frame + Flag */}
        <div
          style={{
            position: "relative",
            width: 470,
            height: 520,
            borderRadius: 28,
            overflow: "hidden",
            border: `3px solid ${BRAND.colors.gold}`,
            boxShadow: "0 10px 28px rgba(4, 24, 54, 0.3)",
            opacity: photoSpring >= 0.999 ? 1 : photoSpring,
          }}
        >
          <img
            src={staticFile("assets/images/ulf_kristersson.jpg")}
            alt="Ulf Kristersson"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center 18%",
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              height: 110,
              background:
                "linear-gradient(180deg, transparent 0%, rgba(4, 24, 54, 0.92) 100%)",
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
              padding: "0 22px 18px 22px",
            }}
          >
            <div
              style={{
                background: BRAND.colors.burgundy,
                border: `1px solid ${BRAND.colors.gold}`,
                borderRadius: 8,
                padding: "6px 14px",
                color: BRAND.colors.white,
                fontFamily: BRAND.fonts.heading,
                fontSize: 18,
                fontWeight: 700,
                letterSpacing: 1,
              }}
            >
              RE-ELECTED PM
            </div>
            <SwedishFlagSVG width={92} height={58} waving />
          </div>
        </div>

        {/* Animated Identification Card */}
        <div
          style={{
            marginTop: 32,
            width: "100%",
            background: "rgba(8, 30, 66, 0.92)",
            border: `2px solid rgba(214, 173, 67, 0.6)`,
            borderRadius: 24,
            padding: "26px 34px",
            boxShadow: "0 8px 20px rgba(4, 24, 54, 0.22)",
            opacity: cardSpring >= 0.999 ? 1 : cardSpring,
            transform:
              cardSpring >= 0.999
                ? "none"
                : `translateY(${Math.round((1 - cardSpring) * 32)}px)`,
          }}
        >
          {items.map((item, idx) => {
            const rowProg = spring({
              frame: Math.max(0, frame - (16 + idx * 7)),
              fps,
              config: { damping: 16, stiffness: 120 },
            });
            return (
              <div key={item.label}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "13px 0",
                    opacity: rowProg >= 0.999 ? 1 : rowProg,
                    transform:
                      rowProg >= 0.999
                        ? "none"
                        : `translateX(${Math.round((1 - rowProg) * 24)}px)`,
                  }}
                >
                  <span
                    style={{
                      fontFamily: BRAND.fonts.heading,
                      fontSize: 22,
                      fontWeight: 700,
                      color: BRAND.colors.gold,
                      letterSpacing: 1.4,
                    }}
                  >
                    {item.label}
                  </span>
                  <span
                    style={{
                      fontFamily: BRAND.fonts.heading,
                      fontSize: 28,
                      fontWeight: 800,
                      color: item.highlight ? BRAND.colors.goldLight : BRAND.colors.white,
                      textAlign: "right",
                    }}
                  >
                    {item.value}
                  </span>
                </div>
                {idx < items.length - 1 && <GoldDivider delay={18 + idx * 6} />}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
