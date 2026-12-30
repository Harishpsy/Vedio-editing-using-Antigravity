import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BrandLogo } from "../../components/BrandLogo";
import {
  AnimatedCounter,
  BroadcastTag,
  ExportGrowthChart,
  GoldDivider,
  KenBurnsPhoto,
} from "../../components/CoirComponents";
import { COIR_COLORS, COIR_FONTS } from "../../theme/coirPalette";
import coirAssets from "../../data/coirAssets.json";

/* ============================================================================
 * SCENE 01 — BRANDED INTRO (00:00 – 00:03)
 * ============================================================================ */
export const Scene1Intro: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoScale = spring({ frame, fps, config: { damping: 14, stiffness: 90 } });
  const titleSpring = spring({ frame: Math.max(0, frame - 14), fps, config: { damping: 16, stiffness: 100 } });
  const splitFade = interpolate(frame, [38, 62], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: COIR_COLORS.introBg }}>
      <KenBurnsPhoto
        src={coirAssets.intro_plantation}
        durationFrames={durationFrames}
        zoomFrom={1.04}
        zoomTo={1.16}
        filter="contrast(1.08) saturate(1.15) brightness(0.75)"
        overlayGradient="linear-gradient(180deg, rgba(20,16,11,0.72) 0%, rgba(20,16,11,0.32) 45%, rgba(20,16,11,0.86) 100%)"
      />
      {/* Secondary coir fibre texture cross-blend */}
      <KenBurnsPhoto
        src={coirAssets.intro_coir_fibre}
        durationFrames={durationFrames}
        zoomFrom={1.1}
        zoomTo={1.0}
        opacity={splitFade * 0.42}
        particles={false}
        overlayGradient="linear-gradient(180deg, rgba(20,16,11,0.5) 0%, rgba(20,16,11,0.25) 50%, rgba(20,16,11,0.75) 100%)"
      />

      {/* Centered Logo + Golden 3D Text Reveal */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "0 64px",
          paddingBottom: 220,
          textAlign: "center",
        }}
      >
        <div
          style={{
            transform: `scale(${0.78 + 0.22 * logoScale})`,
            opacity: logoScale,
            marginBottom: 42,
            filter: "drop-shadow(0 12px 36px rgba(252, 211, 77, 0.35))",
          }}
        >
          <BrandLogo variant="dark" height={130} width="auto" shadow={false} />
        </div>

        <GoldDivider width={320} delay={10} />

        <div
          style={{
            marginTop: 32,
            transform: `perspective(900px) rotateX(${interpolate(titleSpring, [0, 1], [28, 0])}deg) translateY(${interpolate(titleSpring, [0, 1], [30, 0])}px)`,
            opacity: titleSpring,
          }}
        >
          <div
            style={{
              fontFamily: COIR_FONTS.display,
              fontSize: 60,
              fontWeight: 900,
              letterSpacing: 3,
              lineHeight: 1.15,
              color: COIR_COLORS.gold,
              textShadow: "0 8px 30px rgba(0,0,0,0.85), 0 0 28px rgba(252,211,77,0.35)",
            }}
          >
            CURRENT AFFAIRS
            <br />
            <span style={{ color: COIR_COLORS.white }}>EXPLAINED</span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * SCENE 02 — MAJOR ANNOUNCEMENT (Rs. 459.03 CRORE TILL FY31)
 * ============================================================================ */
export const Scene2Announcement: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardP = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 15, stiffness: 95 } });
  const cross = interpolate(frame, [durationFrames * 0.45, durationFrames * 0.72], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: COIR_COLORS.headlineBg }}>
      <KenBurnsPhoto
        src={coirAssets.coir_handicrafts}
        durationFrames={durationFrames}
        zoomFrom={1.02}
        zoomTo={1.12}
        filter="contrast(1.06) saturate(1.1) brightness(0.72)"
      />
      <KenBurnsPhoto
        src={coirAssets.govt_msme}
        durationFrames={durationFrames}
        zoomFrom={1.08}
        zoomTo={1.0}
        opacity={cross * 0.65}
        particles={false}
      />

      <BroadcastTag label="CABINET APPROVAL" accent={COIR_COLORS.gold} />

      <div
        style={{
          position: "absolute",
          top: 250,
          left: 88,
          right: 88,
          display: "flex",
          flexDirection: "column",
          gap: 24,
          transform: `translateY(${interpolate(cardP, [0, 1], [40, 0])}px)`,
          opacity: cardP,
        }}
      >
        <div
          style={{
            fontFamily: COIR_FONTS.display,
            fontSize: 64,
            fontWeight: 900,
            lineHeight: 1.08,
            color: COIR_COLORS.white,
            textShadow: "0 6px 24px rgba(0,0,0,0.85)",
          }}
        >
          COIR VIKAS YOJANA
        </div>

        <GoldDivider width={260} delay={10} />

        {/* Golden Financial Figure Card */}
        <div
          style={{
            padding: "36px 34px",
            borderRadius: 28,
            backgroundColor: "rgba(14, 16, 20, 0.84)",
            border: `2px solid ${COIR_COLORS.gold}`,
            boxShadow: "0 20px 56px rgba(0,0,0,0.65), 0 0 40px rgba(252,211,77,0.18)",
          }}
        >
          <div style={{ fontSize: 26, fontWeight: 800, color: COIR_COLORS.muted, letterSpacing: 2, marginBottom: 12 }}>
            APPROVED BUDGET OUTLAY
          </div>
          <AnimatedCounter
            to={459.03}
            decimals={2}
            prefix="Rs. "
            suffix=" CRORE"
            delay={10}
            style={{
              fontFamily: COIR_FONTS.display,
              fontSize: 82,
              fontWeight: 900,
              color: COIR_COLORS.gold,
              textShadow: "0 0 32px rgba(252,211,77,0.45)",
              display: "block",
              lineHeight: 1.05,
            }}
          />
          <div
            style={{
              marginTop: 22,
              display: "inline-block",
              padding: "10px 22px",
              borderRadius: 12,
              backgroundColor: "rgba(56, 189, 248, 0.16)",
              border: "1.5px solid rgba(56, 189, 248, 0.55)",
              fontSize: 30,
              fontWeight: 900,
              color: COIR_COLORS.cyan,
              letterSpacing: 1.2,
            }}
          >
            CONTINUATION APPROVED TILL FY31
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * SCENE 03 — KEY HIGHLIGHTS
 * ============================================================================ */
const HIGHLIGHTS = [
  { label: "APPROVED", value: "December 2026", accent: COIR_COLORS.gold },
  { label: "SCHEME", value: "Coir Vikas Yojana (CVY)", accent: COIR_COLORS.white },
  { label: "DURATION", value: "FY27–FY31 (16th Finance Commission)", accent: COIR_COLORS.cyan },
  { label: "BUDGET OUTLAY", value: "Rs. 459.03 Crore", accent: COIR_COLORS.gold },
  { label: "TYPE", value: "Central Sector Scheme (CSS)", accent: COIR_COLORS.emerald },
  { label: "REVISED GUIDELINES", value: "1 December 2026", accent: COIR_COLORS.cyan },
  { label: "MINISTRY", value: "Ministry of MSME (MoMSME)", accent: COIR_COLORS.white },
  { label: "IMPLEMENTED BY", value: "Coir Board", accent: COIR_COLORS.gold },
];

export const Scene3Highlights: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cross = interpolate(frame, [durationFrames * 0.45, durationFrames * 0.72], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: COIR_COLORS.highlightsBg }}>
      <KenBurnsPhoto
        src={coirAssets.govt_msme}
        durationFrames={durationFrames}
        zoomFrom={1.0}
        zoomTo={1.1}
        filter="contrast(1.06) sepia(0.14) brightness(0.70)"
      />
      <KenBurnsPhoto
        src={coirAssets.coir_machinery}
        durationFrames={durationFrames}
        zoomFrom={1.1}
        zoomTo={1.02}
        opacity={cross * 0.6}
        particles={false}
      />

      <BroadcastTag label="KEY HIGHLIGHTS" accent={COIR_COLORS.warmGold} />

      <div
        style={{
          position: "absolute",
          top: 230,
          left: 88,
          right: 88,
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 18,
        }}
      >
        {HIGHLIGHTS.map((item, idx) => {
          const p = spring({ frame: Math.max(0, frame - idx * 5), fps, config: { damping: 16, stiffness: 105 } });
          return (
            <div
              key={item.label}
              style={{
                padding: "22px 22px",
                borderRadius: 20,
                backgroundColor: "rgba(18, 16, 13, 0.88)",
                border: `1.5px solid ${item.accent}44`,
                boxShadow: "0 10px 28px rgba(0,0,0,0.45)",
                transform: `translateY(${interpolate(p, [0, 1], [24, 0])}px)`,
                opacity: p,
              }}
            >
              <div style={{ fontSize: 22, fontWeight: 800, color: COIR_COLORS.muted, letterSpacing: 1.2, marginBottom: 8 }}>
                {item.label}
              </div>
              <div style={{ fontSize: 31, fontWeight: 900, color: item.accent, lineHeight: 1.2 }}>
                {item.value}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * SCENE 04 — SIX KEY COMPONENTS (6 Dynamic Sequences)
 * ============================================================================ */
const COMPONENTS_DATA = [
  {
    num: "01",
    title: "SCIENCE & TECHNOLOGY",
    desc: "Modern coir research laboratories & product innovation",
    photo: coirAssets.science_lab,
    accent: COIR_COLORS.cyan,
  },
  {
    num: "02",
    title: "SKILL UPGRADATION & TRAINING",
    desc: "Artisans learning advanced coir-making techniques",
    photo: coirAssets.skill_training,
    accent: COIR_COLORS.gold,
  },
  {
    num: "03",
    title: "MARKET PROMOTION",
    desc: "Coir products showcased at exhibitions & trade fairs",
    photo: coirAssets.trade_exhibition,
    accent: COIR_COLORS.emerald,
  },
  {
    num: "04",
    title: "DIGITALISATION & RESEARCH",
    desc: "Digital monitoring, dashboards, surveys & sector research",
    photo: coirAssets.coir_machinery,
    accent: COIR_COLORS.cyan,
    isDigital: true,
  },
  {
    num: "05",
    title: "INFRASTRUCTURE SUPPORT",
    desc: "Modern coir processing machinery & manufacturing units",
    photo: coirAssets.artisans_spinning,
    accent: COIR_COLORS.warmGold,
  },
  {
    num: "06",
    title: "WELFARE MEASURES",
    desc: "Comprehensive artisan welfare & livelihood support",
    photo: coirAssets.coir_handicrafts,
    accent: COIR_COLORS.emerald,
  },
];

export const Scene4Components: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const segFrames = Math.max(1, Math.floor(durationFrames / COMPONENTS_DATA.length));
  const activeIdx = Math.min(COMPONENTS_DATA.length - 1, Math.floor(frame / segFrames));
  const localFrame = frame - activeIdx * segFrames;
  const active = COMPONENTS_DATA[activeIdx];

  const cardP = spring({ frame: localFrame, fps, config: { damping: 15, stiffness: 110 } });

  return (
    <AbsoluteFill style={{ backgroundColor: COIR_COLORS.componentsBg }}>
      <KenBurnsPhoto
        key={active.num}
        src={active.photo}
        durationFrames={segFrames}
        zoomFrom={1.03}
        zoomTo={1.13}
        filter="contrast(1.07) saturate(1.1) brightness(0.76)"
      />

      <BroadcastTag label="SIX KEY COMPONENTS" accent={COIR_COLORS.emerald} />

      {/* Progress Pills for 6 Components */}
      <div
        style={{
          position: "absolute",
          top: 225,
          left: 88,
          right: 88,
          display: "flex",
          gap: 10,
        }}
      >
        {COMPONENTS_DATA.map((c, idx) => (
          <div
            key={c.num}
            style={{
              flex: 1,
              height: 8,
              borderRadius: 999,
              backgroundColor: idx <= activeIdx ? active.accent : "rgba(255,255,255,0.22)",
              boxShadow: idx === activeIdx ? `0 0 12px ${active.accent}` : undefined,
            }}
          />
        ))}
      </div>

      {/* Hero Component Card */}
      <div
        style={{
          position: "absolute",
          top: 270,
          left: 88,
          right: 88,
          padding: "36px 34px",
          borderRadius: 28,
          backgroundColor: "rgba(11, 20, 16, 0.85)",
          border: `2px solid ${active.accent}`,
          boxShadow: "0 20px 52px rgba(0,0,0,0.62)",
          transform: `perspective(1000px) rotateY(${interpolate(cardP, [0, 1], [-10, 0])}deg) translateY(${interpolate(cardP, [0, 1], [28, 0])}px)`,
          opacity: cardP,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 18 }}>
          <div
            style={{
              padding: "8px 18px",
              borderRadius: 14,
              backgroundColor: `${active.accent}26`,
              border: `1.5px solid ${active.accent}`,
              fontSize: 30,
              fontWeight: 900,
              color: active.accent,
            }}
          >
            {active.num} / 06
          </div>
          <span style={{ fontSize: 21, fontWeight: 700, color: COIR_COLORS.muted, letterSpacing: 1.4 }}>
            SCHEME PILLAR
          </span>
        </div>

        <div
          style={{
            fontFamily: COIR_FONTS.display,
            fontSize: 48,
            fontWeight: 900,
            color: COIR_COLORS.white,
            lineHeight: 1.12,
            marginBottom: 16,
          }}
        >
          {active.title}
        </div>

        <GoldDivider width={200} delay={2} color={active.accent} />

        <div style={{ fontSize: 30, fontWeight: 600, color: COIR_COLORS.offWhite, marginTop: 18, lineHeight: 1.35 }}>
          {active.desc}
        </div>

        {active.isDigital && (
          <div
            style={{
              marginTop: 22,
              display: "grid",
              gridTemplateColumns: "1fr 1fr 1fr",
              gap: 12,
            }}
          >
            {[
              { k: "MIS TRACKING", v: "LIVE" },
              { k: "SURVEYS", v: "PAN-INDIA" },
              { k: "MONITORING", v: "REAL-TIME" },
            ].map((m) => (
              <div
                key={m.k}
                style={{
                  padding: "12px 14px",
                  borderRadius: 14,
                  backgroundColor: "rgba(56,189,248,0.14)",
                  border: "1px solid rgba(56,189,248,0.4)",
                  textAlign: "center",
                }}
              >
                <div style={{ fontSize: 15, fontWeight: 700, color: COIR_COLORS.muted }}>{m.k}</div>
                <div style={{ fontSize: 22, fontWeight: 900, color: COIR_COLORS.cyan, marginTop: 4 }}>{m.v}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * SCENE 05 — KEY ACHIEVEMENTS (Prominent Export Chart + 6 Stats)
 * ============================================================================ */
const ACHIEVEMENT_STATS = [
  { label: "ARTISANS TRAINED", value: "Over 18,000", color: COIR_COLORS.gold },
  { label: "EXPORTERS REGISTERED", value: "Over 2,270", color: COIR_COLORS.cyan },
  { label: "GLOBAL EXHIBITIONS", value: "292 Exporters", color: COIR_COLORS.emerald },
  { label: "NEW MACHINES & TECH", value: "Over 80", color: COIR_COLORS.gold },
  { label: "FINANCIAL ASSISTANCE", value: "Rs. 33.89 Cr", color: COIR_COLORS.cyan },
  { label: "DOMESTIC EXHIBITIONS", value: "330", color: COIR_COLORS.emerald },
];

export const Scene5Achievements: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cross = interpolate(frame, [durationFrames * 0.45, durationFrames * 0.72], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: COIR_COLORS.achievementsBg }}>
      <KenBurnsPhoto
        src={coirAssets.export_containers}
        durationFrames={durationFrames}
        zoomFrom={1.0}
        zoomTo={1.12}
        filter="contrast(1.08) saturate(1.12) brightness(0.70)"
      />
      <KenBurnsPhoto
        src={coirAssets.coir_rope_mats}
        durationFrames={durationFrames}
        zoomFrom={1.08}
        zoomTo={1.0}
        opacity={cross * 0.52}
        particles={false}
      />

      <BroadcastTag label="KEY ACHIEVEMENTS" accent={COIR_COLORS.cyan} />

      <div
        style={{
          position: "absolute",
          top: 230,
          left: 88,
          right: 88,
          display: "flex",
          flexDirection: "column",
          gap: 20,
        }}
      >
        <ExportGrowthChart delay={6} />

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16 }}>
          {ACHIEVEMENT_STATS.map((st, idx) => {
            const p = spring({
              frame: Math.max(0, frame - (16 + idx * 5)),
              fps,
              config: { damping: 16, stiffness: 105 },
            });
            return (
              <div
                key={st.label}
                style={{
                  padding: "20px 14px",
                  borderRadius: 18,
                  backgroundColor: "rgba(12, 16, 20, 0.88)",
                  border: `1.5px solid ${st.color}44`,
                  textAlign: "center",
                  transform: `translateY(${interpolate(p, [0, 1], [20, 0])}px)`,
                  opacity: p,
                }}
              >
                <div style={{ fontSize: 19, fontWeight: 800, color: COIR_COLORS.muted, marginBottom: 8 }}>
                  {st.label}
                </div>
                <div style={{ fontSize: 32, fontWeight: 900, color: st.color }}>{st.value}</div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * SCENE 06 — INDIAN COIR INDUSTRY
 * ============================================================================ */
export const Scene6Industry: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cross = interpolate(frame, [durationFrames * 0.42, durationFrames * 0.72], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const p1 = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 15, stiffness: 100 } });
  const p2 = spring({ frame: Math.max(0, frame - 14), fps, config: { damping: 15, stiffness: 100 } });
  const p3 = spring({ frame: Math.max(0, frame - 24), fps, config: { damping: 15, stiffness: 100 } });

  return (
    <AbsoluteFill style={{ backgroundColor: COIR_COLORS.industryBg }}>
      <KenBurnsPhoto
        src={coirAssets.intro_coir_fibre}
        durationFrames={durationFrames}
        zoomFrom={1.02}
        zoomTo={1.12}
        filter="contrast(1.08) saturate(1.12) brightness(0.72)"
      />
      <KenBurnsPhoto
        src={coirAssets.coir_rope_mats}
        durationFrames={durationFrames}
        zoomFrom={1.1}
        zoomTo={1.02}
        opacity={cross * 0.65}
        particles={false}
      />

      <BroadcastTag label="INDIAN COIR INDUSTRY" accent={COIR_COLORS.gold} />

      <div
        style={{
          position: "absolute",
          top: 240,
          left: 88,
          right: 88,
          display: "flex",
          flexDirection: "column",
          gap: 22,
        }}
      >
        <div
          style={{
            padding: "24px 28px",
            borderRadius: 22,
            backgroundColor: "rgba(22, 19, 14, 0.85)",
            border: "1.5px solid rgba(252,211,77,0.35)",
            opacity: p1,
            transform: `translateY(${interpolate(p1, [0, 1], [24, 0])}px)`,
          }}
        >
          <div style={{ fontSize: 20, fontWeight: 800, color: COIR_COLORS.gold, letterSpacing: 1.5 }}>
            WHAT IS COIR?
          </div>
          <div style={{ fontSize: 32, fontWeight: 800, color: COIR_COLORS.white, marginTop: 8, lineHeight: 1.25 }}>
            Natural fibre extracted from coconut husk
          </div>
        </div>

        <div
          style={{
            padding: "24px 28px",
            borderRadius: 22,
            backgroundColor: "rgba(22, 19, 14, 0.85)",
            border: "1.5px solid rgba(52,211,153,0.45)",
            opacity: p2,
            transform: `translateY(${interpolate(p2, [0, 1], [24, 0])}px)`,
          }}
        >
          <div style={{ fontSize: 20, fontWeight: 800, color: COIR_COLORS.emerald, letterSpacing: 1.5 }}>
            GLOBAL LEADERSHIP
          </div>
          <div style={{ fontSize: 34, fontWeight: 900, color: COIR_COLORS.white, marginTop: 8, lineHeight: 1.22 }}>
            India is the World&apos;s Largest Producer & Exporter of Coir
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18, opacity: p3 }}>
          <div
            style={{
              padding: "26px 22px",
              borderRadius: 22,
              backgroundColor: "rgba(22, 19, 14, 0.88)",
              border: `2px solid ${COIR_COLORS.cyan}`,
              textAlign: "center",
            }}
          >
            <div style={{ fontSize: 18, fontWeight: 800, color: COIR_COLORS.muted, marginBottom: 10 }}>
              GLOBAL PRODUCTION SHARE
            </div>
            <div style={{ fontSize: 44, fontWeight: 900, color: COIR_COLORS.cyan, lineHeight: 1.1 }}>
              Nearly Two-Thirds
            </div>
          </div>

          <div
            style={{
              padding: "26px 22px",
              borderRadius: 22,
              backgroundColor: "rgba(22, 19, 14, 0.88)",
              border: `2px solid ${COIR_COLORS.gold}`,
              textAlign: "center",
            }}
          >
            <div style={{ fontSize: 18, fontWeight: 800, color: COIR_COLORS.muted, marginBottom: 10 }}>
              INDUSTRY TURNOVER
            </div>
            <AnimatedCounter
              to={16000}
              prefix="~Rs. "
              suffix=" Cr"
              delay={26}
              style={{ fontSize: 44, fontWeight: 900, color: COIR_COLORS.gold, lineHeight: 1.1 }}
            />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * SCENE 07 — ABOUT COIR BOARD (Kochi, Kerala)
 * ============================================================================ */
export const Scene7CoirBoard: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const items = [
    { k: "TYPE", v: "Statutory Body", c: COIR_COLORS.cyan },
    { k: "ESTABLISHED UNDER", v: "Coir Industry Act, 1953", c: COIR_COLORS.gold },
    { k: "CHAIRMAN", v: "Keshvendra Kumar", c: COIR_COLORS.emerald },
    { k: "HEADQUARTERS", v: "Kochi, Kerala", c: COIR_COLORS.white },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: COIR_COLORS.coirBoardBg }}>
      <KenBurnsPhoto
        src={coirAssets.govt_msme}
        durationFrames={durationFrames}
        zoomFrom={1.0}
        zoomTo={1.1}
        filter="contrast(1.06) saturate(1.05) brightness(0.68)"
      />

      <BroadcastTag label="STATIC GK • ABOUT COIR BOARD" accent={COIR_COLORS.cyan} />

      <div
        style={{
          position: "absolute",
          top: 240,
          left: 88,
          right: 88,
          padding: "36px 34px",
          borderRadius: 28,
          backgroundColor: "rgba(12, 24, 28, 0.88)",
          border: `2px solid ${COIR_COLORS.cyan}`,
          boxShadow: "0 20px 52px rgba(0,0,0,0.65)",
        }}
      >
        <div
          style={{
            fontFamily: COIR_FONTS.display,
            fontSize: 54,
            fontWeight: 900,
            color: COIR_COLORS.gold,
            marginBottom: 14,
          }}
        >
          COIR BOARD
        </div>
        <GoldDivider width={240} delay={6} />

        <div style={{ display: "flex", flexDirection: "column", gap: 20, marginTop: 28 }}>
          {items.map((it, idx) => {
            const p = spring({ frame: Math.max(0, frame - (8 + idx * 7)), fps, config: { damping: 16, stiffness: 105 } });
            return (
              <div
                key={it.k}
                style={{
                  padding: "22px 24px",
                  borderRadius: 18,
                  backgroundColor: "rgba(255,255,255,0.06)",
                  borderLeft: `6px solid ${it.c}`,
                  transform: `translateX(${interpolate(p, [0, 1], [-24, 0])}px)`,
                  opacity: p,
                }}
              >
                <div style={{ fontSize: 21, fontWeight: 800, color: COIR_COLORS.muted, letterSpacing: 1.4 }}>
                  {it.k}
                </div>
                <div style={{ fontSize: 38, fontWeight: 900, color: it.c, marginTop: 6 }}>{it.v}</div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * SCENE 08 — CAREERSCLOUD OUTRO
 * ============================================================================ */
export const Scene8Outro: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoP = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 14, stiffness: 90 } });
  const textP = spring({ frame: Math.max(0, frame - 14), fps, config: { damping: 16, stiffness: 100 } });

  return (
    <AbsoluteFill style={{ backgroundColor: COIR_COLORS.outroBg }}>
      <KenBurnsPhoto
        src={coirAssets.intro_plantation}
        durationFrames={durationFrames}
        zoomFrom={1.08}
        zoomTo={1.0}
        filter="contrast(1.08) saturate(1.14) brightness(0.68)"
      />

      {/* Indian Tricolour-inspired cinematic top accent bar */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 10, display: "flex", zIndex: 90 }}>
        <div style={{ flex: 1, backgroundColor: COIR_COLORS.saffron }} />
        <div style={{ flex: 1, backgroundColor: COIR_COLORS.white }} />
        <div style={{ flex: 1, backgroundColor: COIR_COLORS.indiaGreen }} />
      </div>

      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "0 60px",
          paddingBottom: 240,
          textAlign: "center",
        }}
      >
        <div
          style={{
            transform: `scale(${0.8 + 0.2 * logoP})`,
            opacity: logoP,
            marginBottom: 38,
            filter: "drop-shadow(0 12px 36px rgba(252,211,77,0.35))",
          }}
        >
          <BrandLogo variant="dark" height={124} width="auto" shadow={false} />
        </div>

        <GoldDivider width={300} delay={10} />

        <div
          style={{
            marginTop: 34,
            opacity: textP,
            transform: `translateY(${interpolate(textP, [0, 1], [26, 0])}px)`,
          }}
        >
          <div
            style={{
              fontFamily: COIR_FONTS.display,
              fontSize: 54,
              fontWeight: 900,
              color: COIR_COLORS.gold,
              letterSpacing: 2,
              textShadow: "0 8px 28px rgba(0,0,0,0.85)",
            }}
          >
            FOLLOW CAREERSCLOUD
          </div>
          <div
            style={{
              fontFamily: COIR_FONTS.display,
              fontSize: 38,
              fontWeight: 800,
              color: COIR_COLORS.white,
              letterSpacing: 1.8,
              marginTop: 12,
              textShadow: "0 6px 22px rgba(0,0,0,0.85)",
            }}
          >
            FOR MORE CURRENT AFFAIRS
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
