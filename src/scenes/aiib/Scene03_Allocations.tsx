import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { AIIB_COLORS, AIIB_FONTS, AIIB_SAFE } from "../../theme/aiibPalette";
import {
  AiibBackdrop,
  EnergyParticleField,
  GoldDivider,
  MetallicSweep,
  TechGridOverlay,
} from "../../components/AiibComponents";

interface InstitutionItem {
  short: string;
  fullName: string;
  amount: number;
  isLead?: boolean;
  seqGroup: 0 | 1 | 2;
}

const INSTITUTIONS: InstitutionItem[] = [
  {
    short: "IIFCL",
    fullName: "India Infrastructure Finance Company Limited (IIFCL)",
    amount: 200,
    seqGroup: 0,
  },
  {
    short: "NABARD",
    fullName: "National Bank for Agriculture and Rural Development (NABARD)",
    amount: 200,
    seqGroup: 0,
  },
  {
    short: "UBI",
    fullName: "Union Bank of India (UBI)",
    amount: 200,
    seqGroup: 0,
  },
  {
    short: "NaBFID",
    fullName: "National Bank for Financing Infrastructure and Development (NaBFID)",
    amount: 300,
    isLead: true,
    seqGroup: 1,
  },
  {
    short: "RBL",
    fullName: "RBL Bank",
    amount: 150,
    seqGroup: 2,
  },
  {
    short: "AU SFB",
    fullName: "AU Small Finance Bank",
    amount: 100,
    seqGroup: 2,
  },
  {
    short: "IDFC FIRST",
    fullName: "IDFC FIRST Bank",
    amount: 100,
    seqGroup: 2,
  },
];

export const Scene03_Allocations: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // 3 readable sequence windows across 330 frames (11s)
  const activeGroup: 0 | 1 | 2 = frame < 108 ? 0 : frame < 208 ? 1 : 2;
  const groupStart = activeGroup === 0 ? 0 : activeGroup === 1 ? 108 : 208;
  const localFrame = frame - groupStart;

  const titleProg = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: { damping: 16, stiffness: 120 },
  });

  const activeItems = INSTITUTIONS.filter((inst) => inst.seqGroup === activeGroup);

  const exitOpacity = interpolate(frame, [durationInFrames - 12, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: AIIB_COLORS.forestDeep,
        opacity: exitOpacity,
        overflow: "hidden",
      }}
    >
      <AiibBackdrop
        imageSrc="assets/images/aiib/indian_banking_hq.jpg"
        zoomFrom={1.08}
        zoomTo={1.22}
        panXFrom={10}
        panXTo={-14}
        imageOpacity={0.34}
        overlayTop="rgba(3, 21, 14, 0.92)"
        overlayMid="rgba(6, 35, 24, 0.68)"
        overlayBottom="rgba(3, 21, 14, 0.96)"
        particleCount={0}
      />

      <TechGridOverlay opacity={0.28} />
      <EnergyParticleField count={26} mode="ascend" />

      <div
        style={{
          position: "absolute",
          top: AIIB_SAFE.top + 4,
          left: AIIB_SAFE.left,
          right: AIIB_SAFE.left,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        {/* Scene Header */}
        <div
          style={{
            textAlign: "center",
            opacity: titleProg,
            transform: `translateY(${(1 - titleProg) * 20}px)`,
          }}
        >
          <div
            style={{
              fontFamily: AIIB_FONTS.heading,
              fontSize: 22,
              fontWeight: 800,
              letterSpacing: 2.2,
              color: AIIB_COLORS.goldBright,
              textTransform: "uppercase",
            }}
          >
            FINANCING ALLOCATION • USD 1.25 BILLION
          </div>
          <div
            style={{
              fontFamily: AIIB_FONTS.heading,
              fontSize: 40,
              fontWeight: 900,
              color: AIIB_COLORS.white,
              marginTop: 4,
            }}
          >
            7 INDIAN FINANCIAL PILLARS
          </div>
        </div>

        <GoldDivider width={480} delay={10} style={{ marginTop: 14, marginBottom: 22 }} />

        {/* 3D Architectural 7-Pillar Institution Building */}
        <div
          style={{
            width: "100%",
            padding: "20px 22px 16px",
            borderRadius: 24,
            background: "linear-gradient(180deg, rgba(6, 35, 24, 0.9), rgba(3, 21, 14, 0.95))",
            border: `1.5px solid ${AIIB_COLORS.emeraldBright}66`,
            boxShadow: "0 18px 44px rgba(0,0,0,0.55)",
          }}
        >
          {/* Pediment Roof */}
          <svg width="100%" height="58" viewBox="0 0 900 58" style={{ display: "block" }}>
            <defs>
              <linearGradient id="roofGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor={AIIB_COLORS.emerald} />
                <stop offset="50%" stopColor={AIIB_COLORS.goldBright} />
                <stop offset="100%" stopColor={AIIB_COLORS.skyBlue} />
              </linearGradient>
            </defs>
            <polygon points="450,4 885,52 15,52" fill="rgba(16, 185, 129, 0.22)" stroke="url(#roofGrad)" strokeWidth="3" />
            <text
              x="450"
              y="40"
              textAnchor="middle"
              fill={AIIB_COLORS.goldLight}
              fontFamily={AIIB_FONTS.heading}
              fontSize="17"
              fontWeight="800"
              letterSpacing="3"
            >
              CLIMATE MITIGATION ON-LENDING ARCHITECTURE
            </text>
          </svg>

          {/* 7 Illuminated Pillars */}
          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
              gap: 12,
              height: 250,
              padding: "12px 8px 0",
            }}
          >
            {INSTITUTIONS.map((inst, idx) => {
              const pillarDelay = idx * 8;
              const riseProg = spring({
                frame: Math.max(0, frame - pillarDelay),
                fps,
                config: { damping: 14, stiffness: 110 },
              });
              const isHighlighted = inst.seqGroup === activeGroup;
              const maxH = inst.isLead ? 215 : inst.amount === 200 ? 175 : inst.amount === 150 ? 150 : 130;
              const pillarH = maxH * riseProg;

              return (
                <div
                  key={inst.short}
                  style={{
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "flex-end",
                    height: "100%",
                  }}
                >
                  {/* Amount Tag */}
                  <div
                    style={{
                      fontFamily: AIIB_FONTS.heading,
                      fontSize: 16,
                      fontWeight: 900,
                      color: inst.isLead
                        ? AIIB_COLORS.goldBright
                        : isHighlighted
                        ? AIIB_COLORS.white
                        : AIIB_COLORS.textMuted,
                      marginBottom: 6,
                      opacity: riseProg,
                    }}
                  >
                    ${inst.amount}M
                  </div>

                  {/* Glowing Pillar Shaft */}
                  <div
                    style={{
                      width: "82%",
                      height: pillarH,
                      borderRadius: "10px 10px 4px 4px",
                      background: inst.isLead
                        ? `linear-gradient(180deg, ${AIIB_COLORS.goldLight} 0%, ${AIIB_COLORS.goldBright} 45%, ${AIIB_COLORS.gold} 100%)`
                        : isHighlighted
                        ? `linear-gradient(180deg, ${AIIB_COLORS.emeraldGlow} 0%, ${AIIB_COLORS.emeraldBright} 50%, ${AIIB_COLORS.skyBlue} 100%)`
                        : "linear-gradient(180deg, rgba(16, 185, 129, 0.35), rgba(2, 132, 199, 0.22))",
                      border: inst.isLead
                        ? `2px solid ${AIIB_COLORS.white}`
                        : isHighlighted
                        ? `1.5px solid ${AIIB_COLORS.emeraldGlow}`
                        : "1px solid rgba(255,255,255,0.18)",
                      boxShadow: inst.isLead
                        ? `0 0 28px ${AIIB_COLORS.goldBright}99`
                        : isHighlighted
                        ? `0 0 20px ${AIIB_COLORS.emeraldGlow}66`
                        : "none",
                      position: "relative",
                      overflow: "hidden",
                    }}
                  >
                    {(isHighlighted || inst.isLead) && (
                      <MetallicSweep delay={groupStart + idx * 4} duration={24} repeatEvery={60} width={80} />
                    )}
                  </div>

                  {/* Pillar Base Label */}
                  <div
                    style={{
                      marginTop: 8,
                      fontFamily: AIIB_FONTS.heading,
                      fontSize: 14,
                      fontWeight: 800,
                      color: inst.isLead
                        ? AIIB_COLORS.goldLight
                        : isHighlighted
                        ? AIIB_COLORS.white
                        : AIIB_COLORS.textMuted,
                      textAlign: "center",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {inst.short}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Readable Sequential Spotlight Cards */}
        <div
          style={{
            width: "100%",
            marginTop: 26,
            display: "flex",
            flexDirection: "column",
            gap: 18,
          }}
        >
          {activeItems.map((inst, idx) => {
            const cardProg = spring({
              frame: Math.max(0, localFrame - idx * 8),
              fps,
              config: { damping: 14, stiffness: 120 },
            });
            const countedAmt = Math.round(
              interpolate(localFrame, [idx * 8, idx * 8 + 26], [0, inst.amount], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })
            );

            return (
              <div
                key={inst.short}
                style={{
                  borderRadius: 24,
                  padding: inst.isLead ? "38px 34px" : "24px 28px",
                  background: inst.isLead
                    ? "linear-gradient(135deg, rgba(38, 30, 8, 0.94), rgba(11, 59, 40, 0.92))"
                    : "linear-gradient(135deg, rgba(6, 35, 24, 0.92), rgba(3, 21, 14, 0.95))",
                  border: inst.isLead
                    ? `2.5px solid ${AIIB_COLORS.goldBright}`
                    : `2px solid ${AIIB_COLORS.emeraldBright}99`,
                  boxShadow: inst.isLead
                    ? `0 20px 50px rgba(0,0,0,0.7), 0 0 36px ${AIIB_COLORS.goldBright}44`
                    : "0 14px 36px rgba(0,0,0,0.55)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 20,
                  transform: `translateX(${(1 - cardProg) * 44}px) scale(${0.94 + 0.06 * cardProg})`,
                  opacity: cardProg,
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                <MetallicSweep delay={groupStart + idx * 10} duration={26} />

                <div style={{ flex: 1 }}>
                  {inst.isLead && (
                    <div
                      style={{
                        display: "inline-block",
                        padding: "5px 14px",
                        borderRadius: 999,
                        background: AIIB_COLORS.goldBright,
                        color: AIIB_COLORS.forestDeep,
                        fontFamily: AIIB_FONTS.heading,
                        fontSize: 15,
                        fontWeight: 900,
                        letterSpacing: 1.5,
                        marginBottom: 10,
                      }}
                    >
                      LARGEST ALLOCATION • CENTRAL PILLAR
                    </div>
                  )}
                  <div
                    style={{
                      fontFamily: AIIB_FONTS.heading,
                      fontSize: inst.isLead ? 32 : 26,
                      fontWeight: 800,
                      color: AIIB_COLORS.white,
                      lineHeight: 1.25,
                    }}
                  >
                    {inst.fullName}
                  </div>
                </div>

                <div
                  style={{
                    textAlign: "right",
                    flexShrink: 0,
                    padding: inst.isLead ? "16px 26px" : "12px 20px",
                    borderRadius: 18,
                    background: inst.isLead
                      ? "rgba(245, 197, 66, 0.16)"
                      : "rgba(16, 185, 129, 0.16)",
                    border: `1.5px solid ${
                      inst.isLead ? AIIB_COLORS.goldBright : AIIB_COLORS.emeraldGlow
                    }`,
                  }}
                >
                  <div
                    style={{
                      fontFamily: AIIB_FONTS.heading,
                      fontSize: inst.isLead ? 44 : 34,
                      fontWeight: 900,
                      color: inst.isLead ? AIIB_COLORS.goldBright : AIIB_COLORS.emeraldGlow,
                      lineHeight: 1,
                    }}
                  >
                    USD {countedAmt}
                  </div>
                  <div
                    style={{
                      fontFamily: AIIB_FONTS.heading,
                      fontSize: inst.isLead ? 20 : 17,
                      fontWeight: 800,
                      color: AIIB_COLORS.white,
                      letterSpacing: 1.2,
                      marginTop: 4,
                    }}
                  >
                    MILLION
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
