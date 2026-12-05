import React from "react";
import { interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import {
  AnimatedBackdrop,
  BRAND,
  SwedenEmblemSVG,
  TopBroadcastBar,
} from "../components/BrandIdentity";

export const CoalitionScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const parties = [
    { name: "Moderate Party", tag: "Lead Partner", color: "#38BDF8", delay: 10 },
    { name: "Centre Party", tag: "Coalition Partner", color: "#34D399", delay: 18 },
    { name: "Christian Democrats", tag: "Coalition Partner", color: "#A78BFA", delay: 26 },
    { name: "Liberal Party", tag: "Coalition Partner", color: "#FBBF24", delay: 34 },
  ];

  const hubSpring = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: { damping: 16, stiffness: 110 },
  });

  const dateSpring = spring({
    frame: Math.max(0, frame - 46),
    fps,
    config: { damping: 15, stiffness: 105 },
  });

  const lineProg = interpolate(frame, [16, 48], [0, 1], {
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
      <AnimatedBackdrop
        imageSrc={staticFile("assets/images/riksdag_building.jpg")}
        opacity={0.22}
        zoomFrom={1.04}
        zoomTo={1.1}
      />
      <TopBroadcastBar category="Coalition" sceneLabel="4 PARTIES" />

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
        <div
          style={{
            fontFamily: BRAND.fonts.heading,
            fontSize: 40,
            fontWeight: 800,
            color: BRAND.colors.white,
            letterSpacing: 1.2,
            textTransform: "uppercase",
            textAlign: "center",
          }}
        >
          GOVERNMENT <span style={{ color: BRAND.colors.gold }}>FORMATION</span>
        </div>

        {/* Central Coalition Hub */}
        <div
          style={{
            marginTop: 28,
            display: "flex",
            alignItems: "center",
            gap: 18,
            background: "rgba(8, 30, 66, 0.94)",
            border: `2px solid ${BRAND.colors.gold}`,
            borderRadius: 22,
            padding: "18px 34px",
            boxShadow: "0 8px 20px rgba(4, 24, 54, 0.25)",
            opacity: hubSpring >= 0.999 ? 1 : hubSpring,
          }}
        >
          <SwedenEmblemSVG size={68} />
          <div>
            <div
              style={{
                fontFamily: BRAND.fonts.heading,
                fontSize: 18,
                fontWeight: 700,
                color: BRAND.colors.gold,
                letterSpacing: 1.5,
              }}
            >
              COALITION GOVERNMENT
            </div>
            <div
              style={{
                fontFamily: BRAND.fonts.heading,
                fontSize: 28,
                fontWeight: 800,
                color: BRAND.colors.white,
              }}
            >
              4-Party Alliance
            </div>
          </div>
        </div>

        {/* Animated Connector Lines SVG */}
        <svg width="880" height="72" viewBox="0 0 880 72" style={{ marginTop: 4 }}>
          {[110, 330, 550, 770].map((x, idx) => (
            <path
              key={idx}
              d={`M 440 0 C 440 36, ${x} 36, ${x} 72`}
              fill="none"
              stroke={BRAND.colors.gold}
              strokeWidth="3"
              strokeDasharray="240"
              strokeDashoffset={240 * (1 - lineProg)}
              opacity={0.75}
            />
          ))}
        </svg>

        {/* 2x2 Coalition Parties Grid */}
        <div
          style={{
            width: "100%",
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 20,
          }}
        >
          {parties.map((p) => {
            const prog = spring({
              frame: Math.max(0, frame - p.delay),
              fps,
              config: { damping: 15, stiffness: 110 },
            });
            return (
              <div
                key={p.name}
                style={{
                  background: "rgba(8, 30, 66, 0.92)",
                  border: `1.5px solid rgba(214, 173, 67, 0.5)`,
                  borderTop: `6px solid ${p.color}`,
                  borderRadius: 20,
                  padding: "26px 24px",
                  boxShadow: "0 8px 20px rgba(4, 24, 54, 0.22)",
                  opacity: prog >= 0.999 ? 1 : prog,
                  transform:
                    prog >= 0.999
                      ? "none"
                      : `translateY(${Math.round((1 - prog) * 28)}px)`,
                }}
              >
                <div
                  style={{
                    fontFamily: BRAND.fonts.heading,
                    fontSize: 17,
                    fontWeight: 700,
                    color: p.color,
                    letterSpacing: 1.2,
                    textTransform: "uppercase",
                    marginBottom: 8,
                  }}
                >
                  {p.tag}
                </div>
                <div
                  style={{
                    fontFamily: BRAND.fonts.heading,
                    fontSize: 30,
                    fontWeight: 800,
                    color: BRAND.colors.white,
                    lineHeight: 1.2,
                  }}
                >
                  {p.name}
                </div>
              </div>
            );
          })}
        </div>

        {/* Formal Change Banner */}
        <div
          style={{
            marginTop: 34,
            width: "100%",
            background: `linear-gradient(135deg, ${BRAND.colors.royalBlue} 0%, ${BRAND.colors.navy} 100%)`,
            border: `2px solid ${BRAND.colors.gold}`,
            borderRadius: 22,
            padding: "26px 34px",
            boxShadow: "0 8px 22px rgba(4, 24, 54, 0.25)",
            opacity: dateSpring >= 0.999 ? 1 : dateSpring,
            transform:
              dateSpring >= 0.999
                ? "none"
                : `translateY(${Math.round((1 - dateSpring) * 26)}px)`,
            display: "flex",
            flexDirection: "column",
            gap: 10,
            alignItems: "center",
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontFamily: BRAND.fonts.heading,
              fontSize: 30,
              fontWeight: 800,
              color: BRAND.colors.goldLight,
            }}
          >
            Formal Change: 4 December 2026
          </div>
          <div
            style={{
              fontFamily: BRAND.fonts.body,
              fontSize: 26,
              fontWeight: 600,
              color: BRAND.colors.white,
            }}
          >
            Royal Palace, Stockholm, Sweden
          </div>
        </div>
      </div>
    </div>
  );
};
