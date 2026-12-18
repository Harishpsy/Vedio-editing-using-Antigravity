import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { DIPLO_COLORS, DIPLO_FONTS, DIPLO_SAFE } from "../../theme/diplomacyPalette";
import {
  CinematicPhotoBackdrop,
  DiplomaticParticles,
  GoldDivider,
  MetallicSweep,
} from "../../components/DiplomacyComponents";
import { FlagPairBadge, QATAR_ACCENTS } from "../../components/IndiaQatarComponents";

export const Scene03_Overview: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const ministryOp = interpolate(frame, [110, 165], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const headerPop = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 16, stiffness: 105 } });
  const c1 = spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 16, stiffness: 100 } });
  const c2 = spring({ frame: Math.max(0, frame - 36), fps, config: { damping: 16, stiffness: 100 } });
  const c3 = spring({ frame: Math.max(0, frame - 54), fps, config: { damping: 16, stiffness: 100 } });

  const items = [
    {
      label: "AGREEMENT",
      value: "Bilateral Investment Agreement (BIA) negotiations.",
      accent: DIPLO_COLORS.goldBright,
      prog: c1,
    },
    {
      label: "MEETING",
      value: "2nd India–Qatar Joint Task Force on Investment (JTFI).",
      accent: QATAR_ACCENTS.cyan,
      prog: c2,
    },
    {
      label: "VENUE",
      value: "New Delhi, Delhi.",
      accent: DIPLO_COLORS.saffron,
      prog: c3,
    },
  ];

  return (
    <AbsoluteFill>
      <CinematicPhotoBackdrop
        src="assets/images/india_qatar/scene03/india_qatar_meeting.jpg"
        startScale={1.02}
        endScale={1.13}
        overlayOpacity={0.76}
      />
      <AbsoluteFill style={{ opacity: ministryOp }}>
        <CinematicPhotoBackdrop
          src="assets/images/india_qatar/scene03/ministry_of_finance.jpg"
          startScale={1.04}
          endScale={1.14}
          overlayOpacity={0.78}
        />
      </AbsoluteFill>
      <DiplomaticParticles count={18} />

      <div
        style={{
          position: "absolute",
          top: DIPLO_SAFE.top + 30,
          left: DIPLO_SAFE.left,
          right: DIPLO_SAFE.right,
          display: "flex",
          flexDirection: "column",
          gap: 24,
        }}
      >
        {/* Title Banner */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            transform: `translateY(${(1 - headerPop) * 20}px)`,
            opacity: headerPop,
          }}
        >
          <div>
            <div
              style={{
                fontFamily: DIPLO_FONTS.heading,
                fontSize: 18,
                fontWeight: 800,
                letterSpacing: 2.8,
                color: QATAR_ACCENTS.cyan,
              }}
            >
              DIPLOMATIC BRIEFING
            </div>
            <div
              style={{
                fontFamily: DIPLO_FONTS.heading,
                fontSize: 44,
                fontWeight: 900,
                color: DIPLO_COLORS.white,
                letterSpacing: 1.0,
              }}
            >
              MEETING OVERVIEW
            </div>
          </div>
          <FlagPairBadge size={48} delay={8} />
        </div>

        <GoldDivider width="100%" delay={10} />

        {/* Animated Agreement Document Emblem */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 20,
            padding: "18px 24px",
            borderRadius: 18,
            background: "rgba(14, 34, 77, 0.85)",
            border: `1.5px solid ${DIPLO_COLORS.gold}66`,
            opacity: c1,
          }}
        >
          <svg width={56} height={64} viewBox="0 0 56 64">
            <rect x={4} y={4} width={48} height={56} rx={6} fill="#0F2958" stroke={DIPLO_COLORS.goldBright} strokeWidth={2.5} />
            <line x1={14} y1={18} x2={42} y2={18} stroke={DIPLO_COLORS.goldLight} strokeWidth={3} strokeLinecap="round" />
            <line x1={14} y1={28} x2={42} y2={28} stroke="#93C5FD" strokeWidth={2.5} strokeLinecap="round" />
            <line x1={14} y1={38} x2={34} y2={38} stroke="#93C5FD" strokeWidth={2.5} strokeLinecap="round" />
            <circle cx={40} cy={47} r={7} fill={DIPLO_COLORS.gold} />
          </svg>
          <div>
            <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 20, fontWeight: 800, color: DIPLO_COLORS.goldBright, letterSpacing: 1.4 }}>
              BILATERAL INVESTMENT FRAMEWORK
            </div>
            <div style={{ fontFamily: DIPLO_FONTS.body, fontSize: 22, fontWeight: 700, color: DIPLO_COLORS.white, marginTop: 4 }}>
              Negotiations Concluded Successfully
            </div>
          </div>
        </div>

        {/* 3 Structured Overview Cards */}
        {items.map((item, idx) => (
          <div
            key={idx}
            style={{
              padding: "24px 28px",
              borderRadius: 20,
              background: DIPLO_COLORS.panelBg,
              borderLeft: `6px solid ${item.accent}`,
              borderTop: `1px solid ${DIPLO_COLORS.gold}44`,
              borderRight: `1px solid ${DIPLO_COLORS.gold}44`,
              borderBottom: `1px solid ${DIPLO_COLORS.gold}44`,
              boxShadow: "0 18px 40px rgba(0,0,0,0.58)",
              transform: `translateX(${(1 - item.prog) * 40}px)`,
              opacity: item.prog,
              position: "relative",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                fontFamily: DIPLO_FONTS.heading,
                fontSize: 21,
                fontWeight: 900,
                letterSpacing: 1.8,
                color: item.accent,
                marginBottom: 8,
              }}
            >
              {item.label}
            </div>
            <div
              style={{
                fontFamily: DIPLO_FONTS.body,
                fontSize: 30,
                fontWeight: 800,
                color: DIPLO_COLORS.white,
                lineHeight: 1.28,
              }}
            >
              {item.value}
            </div>
            <MetallicSweep delay={20 + idx * 14} duration={42} />
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
