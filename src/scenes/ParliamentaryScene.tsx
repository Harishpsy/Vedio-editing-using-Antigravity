import React from "react";
import { interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import {
  AnimatedBackdrop,
  BRAND,
  TopBroadcastBar,
} from "../components/BrandIdentity";

export const ParliamentaryScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerSpring = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 110 },
  });

  const stats = [
    { label: "IN FAVOUR", target: 127, color: "#34D399", delay: 14 },
    { label: "AGAINST", target: 158, color: BRAND.colors.goldLight, delay: 24 },
    { label: "ABSTAINED", target: 63, color: "#93C5FD", delay: 34 },
    { label: "ABSENT", target: 1, color: "#CBD5E1", delay: 44 },
  ];

  const ruleSpring = spring({
    frame: Math.max(0, frame - 58),
    fps,
    config: { damping: 15, stiffness: 110 },
  });

  // Animated Riksdag semicircle arcs (349 total seats)
  const totalSeats = 349;
  const arcProgress = interpolate(frame, [10, 55], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const segments = [
    { count: 127, color: "#34D399" },
    { count: 158, color: BRAND.colors.gold },
    { count: 63, color: "#60A5FA" },
    { count: 1, color: "#94A3B8" },
  ];

  const radius = 155;
  const circumference = Math.PI * radius; // semicircle
  let cumulativeFrac = 0;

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
        imageSrc={staticFile("assets/images/riksdag_chamber.jpg")}
        opacity={0.24}
        zoomFrom={1.0}
        zoomTo={1.08}
      />
      <TopBroadcastBar category="Riksdag Vote" sceneLabel="PARLIAMENT" />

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
        {/* Title & Election Date */}
        <div
          style={{
            textAlign: "center",
            opacity: headerSpring,
            transform: `translateY(${(1 - headerSpring) * 20}px)`,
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
            }}
          >
            PARLIAMENTARY <span style={{ color: BRAND.colors.gold }}>APPROVAL</span>
          </div>
          <div
            style={{
              marginTop: 12,
              display: "inline-block",
              background: "rgba(20, 86, 160, 0.72)",
              border: `1.5px solid ${BRAND.colors.gold}`,
              borderRadius: 999,
              padding: "8px 26px",
              fontFamily: BRAND.fonts.heading,
              fontSize: 23,
              fontWeight: 700,
              color: BRAND.colors.goldLight,
              letterSpacing: 1,
            }}
          >
            ELECTION DATE: 13 SEPTEMBER 2026
          </div>
        </div>

        {/* Semi-circular Riksdag Chamber Visualization */}
        <div
          style={{
            marginTop: 22,
            width: "100%",
            background: "rgba(8, 30, 66, 0.88)",
            border: "1.5px solid rgba(214, 173, 67, 0.45)",
            borderRadius: 24,
            padding: "20px 28px 18px 28px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            boxShadow: "0 18px 44px rgba(0,0,0,0.45)",
          }}
        >
          <svg width="420" height="215" viewBox="0 0 420 215">
            {/* Base track */}
            <path
              d="M 55 190 A 155 155 0 0 1 365 190"
              fill="none"
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="34"
              strokeLinecap="butt"
            />
            {segments.map((seg, i) => {
              const frac = (seg.count / totalSeats) * arcProgress;
              const segLen = frac * circumference;
              const offset = -cumulativeFrac * circumference;
              cumulativeFrac += frac;
              return (
                <path
                  key={i}
                  d="M 55 190 A 155 155 0 0 1 365 190"
                  fill="none"
                  stroke={seg.color}
                  strokeWidth="34"
                  strokeDasharray={`${segLen} ${circumference}`}
                  strokeDashoffset={offset}
                />
              );
            })}
            <text
              x="210"
              y="148"
              textAnchor="middle"
              fill={BRAND.colors.white}
              fontFamily={BRAND.fonts.heading}
              fontSize="40"
              fontWeight="800"
            >
              349
            </text>
            <text
              x="210"
              y="178"
              textAnchor="middle"
              fill={BRAND.colors.goldLight}
              fontFamily={BRAND.fonts.heading}
              fontSize="18"
              fontWeight="700"
              letterSpacing="2"
            >
              RIKSDAG SEATS
            </text>
          </svg>

          {/* 2x2 Animated Counter Grid */}
          <div
            style={{
              width: "100%",
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 18,
              marginTop: 8,
            }}
          >
            {stats.map((s) => {
              const prog = spring({
                frame: Math.max(0, frame - s.delay),
                fps,
                config: { damping: 18, stiffness: 100 },
              });
              const count = Math.round(
                interpolate(frame, [s.delay, s.delay + 24], [0, s.target], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                })
              );

              return (
                <div
                  key={s.label}
                  style={{
                    background: "rgba(4, 24, 54, 0.85)",
                    border: `1.5px solid ${s.color}66`,
                    borderLeft: `6px solid ${s.color}`,
                    borderRadius: 16,
                    padding: "18px 22px",
                    opacity: prog,
                    transform: `translateY(${(1 - prog) * 18}px)`,
                  }}
                >
                  <div
                    style={{
                      fontFamily: BRAND.fonts.heading,
                      fontSize: 19,
                      fontWeight: 700,
                      color: BRAND.colors.mutedText,
                      letterSpacing: 1.2,
                    }}
                  >
                    {s.label}
                  </div>
                  <div
                    style={{
                      fontFamily: BRAND.fonts.heading,
                      fontSize: 52,
                      fontWeight: 900,
                      color: s.color,
                      lineHeight: 1.1,
                      marginTop: 4,
                    }}
                  >
                    {count}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Rejection Threshold Highlight */}
        <div
          style={{
            marginTop: 24,
            width: "100%",
            background: `linear-gradient(135deg, rgba(142, 38, 56, 0.92) 0%, rgba(8, 43, 89, 0.95) 100%)`,
            border: `2px solid ${BRAND.colors.gold}`,
            borderRadius: 20,
            padding: "20px 28px",
            boxShadow: "0 16px 36px rgba(0,0,0,0.45)",
            opacity: ruleSpring,
            transform: `scale(${interpolate(ruleSpring, [0, 1], [0.94, 1])})`,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 8,
            }}
          >
            <span
              style={{
                fontFamily: BRAND.fonts.heading,
                fontSize: 20,
                fontWeight: 800,
                color: BRAND.colors.goldLight,
                letterSpacing: 1.5,
              }}
            >
              REJECTION RULE
            </span>
            <span
              style={{
                background: "#34D399",
                color: BRAND.colors.navyDeep,
                fontFamily: BRAND.fonts.heading,
                fontSize: 18,
                fontWeight: 900,
                padding: "4px 14px",
                borderRadius: 999,
              }}
            >
              APPROVED (158 &lt; 175)
            </span>
          </div>
          <div
            style={{
              fontFamily: BRAND.fonts.body,
              fontSize: 27,
              fontWeight: 700,
              color: BRAND.colors.white,
              lineHeight: 1.3,
            }}
          >
            At least <span style={{ color: BRAND.colors.goldLight }}>175 votes against</span> were required.
          </div>
        </div>
      </div>
    </div>
  );
};
