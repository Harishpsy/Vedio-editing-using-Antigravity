import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { DIPLO_COLORS, DIPLO_FONTS, DIPLO_SAFE } from "../../theme/diplomacyPalette";
import {
  CinematicPhotoBackdrop,
  DiplomaticParticles,
  GoldDivider,
  MetallicSweep,
} from "../../components/DiplomacyComponents";
import { QATAR_ACCENTS } from "../../components/IndiaQatarComponents";

export const Scene05_KeyDevelopments: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const portOpacity = interpolate(frame, [120, 175], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const headPop = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 16, stiffness: 105 } });
  const c1 = spring({ frame: Math.max(0, frame - 16), fps, config: { damping: 16, stiffness: 100 } });
  const c2 = spring({ frame: Math.max(0, frame - 40), fps, config: { damping: 16, stiffness: 100 } });
  const c3 = spring({ frame: Math.max(0, frame - 66), fps, config: { damping: 16, stiffness: 100 } });

  const chartProgress = interpolate(frame, [75, 165], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fastTrackX = interpolate(frame, [45, 120], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill>
      <CinematicPhotoBackdrop
        src="assets/images/india_qatar/scene05/investment_forum.jpg"
        startScale={1.02}
        endScale={1.12}
        overlayOpacity={0.78}
      />
      <AbsoluteFill style={{ opacity: portOpacity }}>
        <CinematicPhotoBackdrop
          src="assets/images/india_qatar/scene05/container_port_trade.jpg"
          startScale={1.03}
          endScale={1.14}
          overlayOpacity={0.76}
        />
      </AbsoluteFill>
      <DiplomaticParticles count={20} />

      <div
        style={{
          position: "absolute",
          top: DIPLO_SAFE.top + 26,
          left: DIPLO_SAFE.left,
          right: DIPLO_SAFE.right,
          display: "flex",
          flexDirection: "column",
          gap: 20,
        }}
      >
        <div style={{ opacity: headPop, transform: `translateY(${(1 - headPop) * 18}px)` }}>
          <div
            style={{
              fontFamily: DIPLO_FONTS.heading,
              fontSize: 18,
              fontWeight: 800,
              letterSpacing: 2.8,
              color: QATAR_ACCENTS.cyan,
            }}
          >
            BILATERAL ROADMAP
          </div>
          <div
            style={{
              fontFamily: DIPLO_FONTS.heading,
              fontSize: 44,
              fontWeight: 900,
              color: DIPLO_COLORS.white,
            }}
          >
            KEY DEVELOPMENTS
          </div>
        </div>

        <GoldDivider width="100%" delay={8} />

        {/* 1. REVIEW: June 2024 Timeline */}
        <div
          style={{
            padding: "20px 26px",
            borderRadius: 20,
            background: DIPLO_COLORS.panelBg,
            borderLeft: `6px solid ${DIPLO_COLORS.goldBright}`,
            border: `1.5px solid ${DIPLO_COLORS.gold}55`,
            transform: `translateY(${(1 - c1) * 24}px)`,
            opacity: c1,
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 20, fontWeight: 900, letterSpacing: 1.8, color: DIPLO_COLORS.goldBright }}>
              REVIEW
            </span>
            <span style={{ fontFamily: DIPLO_FONTS.mono, fontSize: 20, fontWeight: 800, color: QATAR_ACCENTS.cyan }}>
              JUNE 2024 → PRESENT
            </span>
          </div>
          <div style={{ fontFamily: DIPLO_FONTS.body, fontSize: 27, fontWeight: 800, color: DIPLO_COLORS.white, marginTop: 8 }}>
            Progress since 1st JTFI meeting – <span style={{ color: DIPLO_COLORS.goldBright }}>June 2024</span>.
          </div>
          <MetallicSweep delay={20} duration={40} />
        </div>

        {/* 2. INITIATIVE: Fast Track Mechanism */}
        <div
          style={{
            padding: "20px 26px",
            borderRadius: 20,
            background: DIPLO_COLORS.panelBg,
            borderLeft: `6px solid ${QATAR_ACCENTS.cyan}`,
            border: `1.5px solid ${QATAR_ACCENTS.cyan}55`,
            transform: `translateY(${(1 - c2) * 24}px)`,
            opacity: c2,
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 20, fontWeight: 900, letterSpacing: 1.8, color: QATAR_ACCENTS.cyan }}>
            INITIATIVE
          </div>
          <div style={{ fontFamily: DIPLO_FONTS.body, fontSize: 29, fontWeight: 800, color: DIPLO_COLORS.white, marginTop: 8 }}>
            <span style={{ color: QATAR_ACCENTS.cyan }}>Fast Track</span> mechanism.
          </div>
          {/* Animated speed / progress bar */}
          <div
            style={{
              marginTop: 14,
              height: 10,
              borderRadius: 999,
              backgroundColor: "rgba(255,255,255,0.12)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${Math.round(fastTrackX * 100)}%`,
                height: "100%",
                background: `linear-gradient(90deg, ${QATAR_ACCENTS.cyan}, ${DIPLO_COLORS.goldBright})`,
                boxShadow: `0 0 14px ${QATAR_ACCENTS.cyan}`,
              }}
            />
          </div>
        </div>

        {/* 3. TRADE TARGET: Double Bilateral Trade by 2030 + Rising Chart */}
        <div
          style={{
            padding: "22px 26px",
            borderRadius: 22,
            background: "rgba(5, 14, 36, 0.9)",
            border: `2px solid ${DIPLO_COLORS.gold}88`,
            boxShadow: "0 20px 44px rgba(0,0,0,0.65)",
            transform: `translateY(${(1 - c3) * 26}px)`,
            opacity: c3,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 20, fontWeight: 900, letterSpacing: 1.8, color: DIPLO_COLORS.saffron }}>
              TRADE TARGET
            </span>
            <span
              style={{
                padding: "4px 14px",
                borderRadius: 999,
                background: DIPLO_COLORS.goldBright,
                color: DIPLO_COLORS.navyDeep,
                fontFamily: DIPLO_FONTS.heading,
                fontSize: 18,
                fontWeight: 900,
              }}
            >
              2× BY 2030
            </span>
          </div>

          <div style={{ fontFamily: DIPLO_FONTS.body, fontSize: 28, fontWeight: 800, color: DIPLO_COLORS.white, marginTop: 8 }}>
            Double bilateral trade by <span style={{ color: DIPLO_COLORS.goldBright }}>2030</span>.
          </div>

          {/* Animated Rising Trade Bar Chart */}
          <svg width="100%" height={135} viewBox="0 0 840 135" style={{ marginTop: 12 }}>
            {[0.25, 0.42, 0.58, 0.78, 1.0].map((val, idx) => {
              const barW = 92;
              const gap = 64;
              const x = 40 + idx * (barW + gap);
              const maxH = 95;
              const h = maxH * val * chartProgress;
              const y = 112 - h;
              const isTarget = idx === 4;
              return (
                <g key={idx}>
                  <rect
                    x={x}
                    y={y}
                    width={barW}
                    height={h}
                    rx={8}
                    fill={isTarget ? DIPLO_COLORS.goldBright : QATAR_ACCENTS.cyan}
                    opacity={isTarget ? 1 : 0.72}
                  />
                  <text
                    x={x + barW / 2}
                    y={130}
                    textAnchor="middle"
                    fill={isTarget ? DIPLO_COLORS.goldBright : DIPLO_COLORS.textSecondary}
                    fontSize={15}
                    fontWeight={800}
                    fontFamily={DIPLO_FONTS.mono}
                  >
                    {2026 + idx}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </AbsoluteFill>
  );
};
