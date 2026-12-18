import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BrandLogo } from "../../components/BrandLogo";
import {
  AnimatedProgressBar,
  AnimatedRing,
  BroadcastTag,
  GoldDivider,
  KenBurnsPhoto,
  NewsGridBackdrop,
} from "../../components/PLFSComponents";
import { PLFS_COLORS, PLFS_FONTS } from "../../theme/plfsPalette";

const SAFE_CONTAINER: React.CSSProperties = {
  position: "absolute",
  top: 290,
  left: 60,
  width: 960,
  display: "flex",
  flexDirection: "column",
  gap: 22,
  zIndex: 15,
};

export const Scene1Intro: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const logoSpring = spring({ frame, fps, config: { damping: 14, stiffness: 90 } });
  const subSpring = spring({ frame: Math.max(0, frame - 12), fps, config: { damping: 16, stiffness: 100 } });

  return (
    <AbsoluteFill style={{ backgroundColor: PLFS_COLORS.introBg }}>
      <KenBurnsPhoto
        src="assets/images/plfs/mospi_building.jpg"
        durationFrames={durationFrames}
        zoomFrom={1.04}
        zoomTo={1.14}
        filter="contrast(1.08) saturate(0.9) brightness(0.55) sepia(0.22)"
        overlayGradient="linear-gradient(180deg, rgba(20,16,11,0.72) 0%, rgba(20,16,11,0.45) 45%, rgba(20,16,11,0.88) 100%)"
      />
      <NewsGridBackdrop accent="rgba(252, 211, 77, 0.2)" />

      <div
        style={{
          position: "absolute",
          top: 380,
          left: 60,
          width: 960,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          gap: 28,
          zIndex: 15,
        }}
      >
        <div
          style={{
            transform: `scale(${interpolate(logoSpring, [0, 1], [0.84, 1])})`,
            opacity: logoSpring,
            filter: "drop-shadow(0 12px 32px rgba(0,0,0,0.85))",
          }}
        >
          <BrandLogo variant="dark" height={145} width="auto" shadow={false} />
        </div>

        <GoldDivider width={260} color={PLFS_COLORS.gold} delay={8} />

        <div
          style={{
            opacity: subSpring,
            transform: `translateY(${interpolate(subSpring, [0, 1], [20, 0])}px)`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 14,
          }}
        >
          <div
            style={{
              fontFamily: PLFS_FONTS.display,
              fontSize: 46,
              fontWeight: 900,
              letterSpacing: 3.5,
              color: PLFS_COLORS.gold,
              textShadow: "0 4px 18px rgba(0,0,0,0.8)",
            }}
          >
            CURRENT AFFAIRS EXPLAINED
          </div>
          <div
            style={{
              fontSize: 30,
              fontWeight: 700,
              color: PLFS_COLORS.ivory,
              backgroundColor: "rgba(20, 16, 11, 0.78)",
              border: "1px solid rgba(252, 211, 77, 0.4)",
              padding: "10px 26px",
              borderRadius: 999,
            }}
          >
            NSO&apos;s PLFS • NOVEMBER 2026
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Scene2Headline: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const titleIn = spring({ frame, fps, config: { damping: 16, stiffness: 100 } });
  const numSpring = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 14, stiffness: 80 } });
  const shownRate = interpolate(numSpring, [0, 1], [5.5, 4.7]).toFixed(1);

  return (
    <AbsoluteFill style={{ backgroundColor: PLFS_COLORS.headlineBg }}>
      <KenBurnsPhoto
        src="assets/images/plfs/construction_workers.jpg"
        durationFrames={durationFrames}
        zoomFrom={1.0}
        zoomTo={1.12}
        filter="contrast(1.08) saturate(1.02) brightness(0.66)"
        overlayGradient="linear-gradient(180deg, rgba(17,19,24,0.74) 0%, rgba(17,19,24,0.42) 44%, rgba(17,19,24,0.88) 100%)"
      />
      <NewsGridBackdrop accent="rgba(16, 185, 129, 0.18)" />
      <BroadcastTag label="BREAKING DATA • NSO PLFS" accentColor={PLFS_COLORS.emerald} />

      <div style={SAFE_CONTAINER}>
        <div
          style={{
            opacity: titleIn,
            transform: `translateY(${interpolate(titleIn, [0, 1], [22, 0])}px)`,
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          <div style={{ fontSize: 34, fontWeight: 800, letterSpacing: 2, color: PLFS_COLORS.gold }}>
            NSO&apos;s PLFS – NOVEMBER 2026
          </div>
          <div
            style={{
              fontFamily: PLFS_FONTS.display,
              fontSize: 64,
              fontWeight: 900,
              lineHeight: 1.08,
              color: PLFS_COLORS.white,
              textShadow: "0 6px 24px rgba(0,0,0,0.85)",
            }}
          >
            INDIA&apos;S UNEMPLOYMENT RATE
          </div>
        </div>

        <GoldDivider width={210} color={PLFS_COLORS.emerald} delay={6} />

        {/* Dominant Hero 4.7% Card with SVG Trend Arc */}
        <div
          style={{
            marginTop: 10,
            padding: "42px 36px",
            borderRadius: 30,
            backgroundColor: "rgba(12, 16, 20, 0.84)",
            border: `2.5px solid ${PLFS_COLORS.emerald}`,
            boxShadow: "0 20px 50px rgba(0,0,0,0.65)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            gap: 16,
            transform: `scale(${interpolate(numSpring, [0, 1], [0.9, 1])})`,
            opacity: numSpring,
          }}
        >
          <svg width="340" height="58" viewBox="0 0 340 58" style={{ overflow: "visible" }}>
            <path
              d="M 20 12 Q 160 12 315 44"
              fill="none"
              stroke={PLFS_COLORS.emerald}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray="340"
              strokeDashoffset={340 * (1 - numSpring)}
            />
            <circle cx="315" cy="44" r="9" fill={PLFS_COLORS.gold} opacity={numSpring} />
          </svg>
          <div
            style={{
              fontFamily: PLFS_FONTS.display,
              fontSize: 196,
              fontWeight: 900,
              lineHeight: 0.92,
              color: PLFS_COLORS.emerald,
              textShadow: "0 0 36px rgba(16, 185, 129, 0.45)",
            }}
          >
            {shownRate}%
          </div>
          <div
            style={{
              fontSize: 36,
              fontWeight: 900,
              letterSpacing: 2.2,
              color: "#111318",
              backgroundColor: PLFS_COLORS.gold,
              padding: "10px 30px",
              borderRadius: 999,
            }}
          >
            12-MONTH LOW
          </div>
          <div style={{ fontSize: 32, fontWeight: 700, color: PLFS_COLORS.muted, marginTop: 4 }}>
            Down from <span style={{ color: PLFS_COLORS.cyan }}>4.9%</span> in October 2026
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Scene3Highlights: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cardIn = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 16, stiffness: 100 } });

  const items = [
    { label: "REPORT", value: "Periodic Labour Force Survey (PLFS), Nov 2026", accent: PLFS_COLORS.gold },
    { label: "RELEASED BY", value: "National Statistical Office (NSO), Dec 2026", accent: PLFS_COLORS.teal },
    { label: "MINISTRY & SERIES", value: "MoSPI • 20th Monthly Bulletin", accent: PLFS_COLORS.cyan },
    { label: "AGE & METHOD", value: "15 Years & Above • Current Weekly Status (CWS)", accent: PLFS_COLORS.white },
    { label: "SAMPLE SIZE", value: "3,70,889 Individuals", accent: PLFS_COLORS.cyan },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: PLFS_COLORS.highlightsBg }}>
      <KenBurnsPhoto
        src="assets/images/plfs/india_skyline_work.jpg"
        durationFrames={durationFrames}
        zoomFrom={1.02}
        zoomTo={1.12}
        filter="contrast(1.06) saturate(0.95) brightness(0.62)"
        overlayGradient="linear-gradient(180deg, rgba(12,26,28,0.78) 0%, rgba(12,26,28,0.48) 45%, rgba(12,26,28,0.9) 100%)"
      />
      <NewsGridBackdrop accent="rgba(45, 212, 191, 0.16)" />
      <BroadcastTag label="KEY HIGHLIGHTS" accentColor={PLFS_COLORS.teal} />

      <div style={SAFE_CONTAINER}>
        <div
          style={{
            fontFamily: PLFS_FONTS.display,
            fontSize: 48,
            fontWeight: 900,
            color: PLFS_COLORS.white,
          }}
        >
          SURVEY OVERVIEW
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {items.map((item, idx) => {
            const p = spring({
              frame: Math.max(0, frame - 6 - idx * 5),
              fps,
              config: { damping: 17, stiffness: 110 },
            });
            return (
              <div
                key={item.label}
                style={{
                  padding: "14px 22px",
                  borderRadius: 18,
                  backgroundColor: "rgba(10, 20, 22, 0.84)",
                  borderLeft: `6px solid ${item.accent}`,
                  borderTop: "1px solid rgba(255,255,255,0.12)",
                  borderRight: "1px solid rgba(255,255,255,0.12)",
                  borderBottom: "1px solid rgba(255,255,255,0.12)",
                  opacity: p,
                  transform: `translateX(${interpolate(p, [0, 1], [-24, 0])}px)`,
                }}
              >
                <div style={{ fontSize: 24, fontWeight: 800, letterSpacing: 1.4, color: PLFS_COLORS.gold }}>
                  {item.label}
                </div>
                <div style={{ fontSize: 33, fontWeight: 700, color: item.accent, marginTop: 4 }}>
                  {item.value}
                </div>
              </div>
            );
          })}
        </div>

        {/* Timeline Strip */}
        <div
          style={{
            display: "flex",
            gap: 14,
            opacity: cardIn,
            transform: `translateY(${interpolate(cardIn, [0, 1], [16, 0])}px)`,
          }}
        >
          <div
            style={{
              flex: 1,
              padding: "14px 18px",
              borderRadius: 16,
              backgroundColor: "rgba(12, 26, 28, 0.86)",
              border: `1.5px solid ${PLFS_COLORS.teal}`,
            }}
          >
            <div style={{ fontSize: 24, fontWeight: 900, color: PLFS_COLORS.teal }}>JAN 2025</div>
            <div style={{ fontSize: 26, fontWeight: 700, color: PLFS_COLORS.white, marginTop: 4 }}>
              Revised Methodology Introduced
            </div>
          </div>
          <div
            style={{
              flex: 1,
              padding: "14px 18px",
              borderRadius: 16,
              backgroundColor: "rgba(12, 26, 28, 0.86)",
              border: `1.5px solid ${PLFS_COLORS.gold}`,
            }}
          >
            <div style={{ fontSize: 24, fontWeight: 900, color: PLFS_COLORS.gold }}>APR 2025</div>
            <div style={{ fontSize: 26, fontWeight: 700, color: PLFS_COLORS.white, marginTop: 4 }}>
              Monthly Bulletin Series Started
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Scene4Unemployment: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const heroIn = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 16, stiffness: 100 } });
  const gridIn = spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 16, stiffness: 100 } });

  return (
    <AbsoluteFill style={{ backgroundColor: PLFS_COLORS.unemploymentBg }}>
      <KenBurnsPhoto
        src="assets/images/plfs/rural_agriculture.jpg"
        durationFrames={durationFrames}
        zoomFrom={1.0}
        zoomTo={1.12}
        filter="contrast(1.06) saturate(1.05) brightness(0.68)"
        overlayGradient="linear-gradient(180deg, rgba(14,16,16,0.76) 0%, rgba(14,16,16,0.42) 45%, rgba(14,16,16,0.9) 100%)"
      />
      <NewsGridBackdrop accent="rgba(16, 185, 129, 0.16)" />
      <BroadcastTag label="UNEMPLOYMENT RATE (UR)" accentColor={PLFS_COLORS.emerald} />

      <div style={SAFE_CONTAINER}>
        {/* Oct -> Nov Green Downward Transition */}
        <div
          style={{
            padding: "26px 28px",
            borderRadius: 24,
            backgroundColor: "rgba(12, 16, 18, 0.86)",
            border: `2px solid ${PLFS_COLORS.emerald}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            opacity: heroIn,
            transform: `scale(${interpolate(heroIn, [0, 1], [0.94, 1])})`,
          }}
        >
          <div>
            <div style={{ fontSize: 26, fontWeight: 800, color: PLFS_COLORS.muted }}>OCTOBER 2026</div>
            <div style={{ fontSize: 70, fontWeight: 900, color: PLFS_COLORS.coral }}>4.9%</div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div style={{ fontSize: 52, fontWeight: 900, color: PLFS_COLORS.emerald }}>↓</div>
            <div style={{ fontSize: 25, fontWeight: 800, color: PLFS_COLORS.emerald }}>-0.2 pp</div>
          </div>

          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 26, fontWeight: 800, color: PLFS_COLORS.gold }}>NOVEMBER 2026</div>
            <div style={{ fontSize: 76, fontWeight: 900, color: PLFS_COLORS.emerald }}>4.7%</div>
            <div
              style={{
                display: "inline-block",
                fontSize: 22,
                fontWeight: 900,
                color: "#111318",
                backgroundColor: PLFS_COLORS.gold,
                padding: "4px 14px",
                borderRadius: 999,
              }}
            >
              12-MONTH LOW
            </div>
          </div>
        </div>

        {/* Gender Comparison */}
        <div
          style={{
            display: "flex",
            gap: 16,
            opacity: gridIn,
            transform: `translateY(${interpolate(gridIn, [0, 1], [18, 0])}px)`,
          }}
        >
          <div
            style={{
              flex: 1,
              padding: "22px 24px",
              borderRadius: 20,
              backgroundColor: "rgba(12, 16, 18, 0.85)",
              border: "1.5px solid rgba(56, 189, 248, 0.5)",
            }}
          >
            <div style={{ fontSize: 28, fontWeight: 800, color: PLFS_COLORS.muted }}>MALE</div>
            <div style={{ fontSize: 68, fontWeight: 900, color: PLFS_COLORS.cyan, marginTop: 4 }}>4.6%</div>
          </div>
          <div
            style={{
              flex: 1,
              padding: "22px 24px",
              borderRadius: 20,
              backgroundColor: "rgba(12, 16, 18, 0.85)",
              border: "1.5px solid rgba(252, 211, 77, 0.5)",
            }}
          >
            <div style={{ fontSize: 28, fontWeight: 800, color: PLFS_COLORS.muted }}>FEMALE</div>
            <div style={{ fontSize: 68, fontWeight: 900, color: PLFS_COLORS.gold, marginTop: 4 }}>4.7%</div>
          </div>
        </div>

        {/* Rural vs Urban Comparison */}
        <div
          style={{
            display: "flex",
            gap: 16,
            opacity: gridIn,
            transform: `translateY(${interpolate(gridIn, [0, 1], [22, 0])}px)`,
          }}
        >
          <div
            style={{
              flex: 1,
              padding: "22px 24px",
              borderRadius: 20,
              backgroundColor: "rgba(12, 16, 18, 0.85)",
              border: `1.5px solid ${PLFS_COLORS.emerald}`,
            }}
          >
            <div style={{ fontSize: 28, fontWeight: 800, color: PLFS_COLORS.emerald }}>RURAL INDIA</div>
            <div style={{ fontSize: 68, fontWeight: 900, color: PLFS_COLORS.white, marginTop: 4 }}>3.9%</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: PLFS_COLORS.muted }}>Previously 4.2%</div>
          </div>
          <div
            style={{
              flex: 1,
              padding: "22px 24px",
              borderRadius: 20,
              backgroundColor: "rgba(12, 16, 18, 0.85)",
              border: `1.5px solid ${PLFS_COLORS.cyan}`,
            }}
          >
            <div style={{ fontSize: 28, fontWeight: 800, color: PLFS_COLORS.cyan }}>URBAN INDIA</div>
            <div style={{ fontSize: 68, fontWeight: 900, color: PLFS_COLORS.white, marginTop: 4 }}>6.3%</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: PLFS_COLORS.muted }}>Previously 6.7%</div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Scene5LFPR: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p1 = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 16, stiffness: 100 } });
  const p2 = spring({ frame: Math.max(0, frame - 16), fps, config: { damping: 16, stiffness: 100 } });

  return (
    <AbsoluteFill style={{ backgroundColor: PLFS_COLORS.lfprBg }}>
      <KenBurnsPhoto
        src="assets/images/plfs/women_workforce_rural.jpg"
        durationFrames={durationFrames}
        zoomFrom={1.0}
        zoomTo={1.1}
        objectPosition="center 20%"
        filter="contrast(1.06) saturate(1.06) brightness(0.72)"
        overlayGradient="linear-gradient(180deg, rgba(16,22,20,0.74) 0%, rgba(16,22,20,0.34) 40%, rgba(16,22,20,0.88) 100%)"
      />
      <NewsGridBackdrop accent="rgba(52, 211, 153, 0.16)" />
      <BroadcastTag label="LABOUR FORCE PARTICIPATION (LFPR)" accentColor={PLFS_COLORS.mint} />

      <div style={SAFE_CONTAINER}>
        {/* Dual Circular Progress Rings for LFPR */}
        <div
          style={{
            padding: "30px 26px",
            borderRadius: 26,
            backgroundColor: "rgba(12, 18, 16, 0.86)",
            border: `2px solid ${PLFS_COLORS.mint}`,
            display: "flex",
            justifyContent: "space-around",
            alignItems: "flex-start",
            opacity: p1,
            transform: `translateY(${interpolate(p1, [0, 1], [18, 0])}px)`,
          }}
        >
          <AnimatedRing
            value={56.3}
            label="OVERALL LFPR"
            sublabel="+0.6 pp Monthly • +0.5 pp Annual"
            color={PLFS_COLORS.mint}
            size={230}
            delay={6}
          />
          <AnimatedRing
            value={36.1}
            label="FEMALE LFPR"
            sublabel="12-MONTH HIGH"
            color={PLFS_COLORS.gold}
            size={230}
            delay={12}
          />
        </div>

        {/* Rural & Urban Female Split */}
        <div style={{ display: "flex", gap: 18, opacity: p2 }}>
          <div
            style={{
              flex: 1,
              padding: "26px 28px",
              borderRadius: 22,
              backgroundColor: "rgba(12, 18, 16, 0.88)",
              border: "2px solid rgba(52, 211, 153, 0.6)",
            }}
          >
            <div style={{ fontSize: 26, fontWeight: 800, color: PLFS_COLORS.muted }}>RURAL FEMALE</div>
            <div style={{ fontSize: 66, fontWeight: 900, color: PLFS_COLORS.mint, marginTop: 6 }}>40.8%</div>
          </div>
          <div
            style={{
              flex: 1,
              padding: "26px 28px",
              borderRadius: 22,
              backgroundColor: "rgba(12, 18, 16, 0.88)",
              border: "2px solid rgba(56, 189, 248, 0.6)",
            }}
          >
            <div style={{ fontSize: 26, fontWeight: 800, color: PLFS_COLORS.muted }}>URBAN FEMALE</div>
            <div style={{ fontSize: 66, fontWeight: 900, color: PLFS_COLORS.cyan, marginTop: 6 }}>26.4%</div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Scene6WPR: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const topIn = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 16, stiffness: 100 } });

  return (
    <AbsoluteFill style={{ backgroundColor: PLFS_COLORS.wprBg }}>
      <KenBurnsPhoto
        src="assets/images/plfs/construction_workers.jpg"
        durationFrames={durationFrames}
        zoomFrom={1.02}
        zoomTo={1.12}
        filter="contrast(1.06) saturate(0.95) brightness(0.64) sepia(0.14)"
        overlayGradient="linear-gradient(180deg, rgba(26,21,16,0.78) 0%, rgba(26,21,16,0.44) 45%, rgba(26,21,16,0.9) 100%)"
      />
      <NewsGridBackdrop accent="rgba(252, 211, 77, 0.16)" />
      <BroadcastTag label="WORKER POPULATION RATIO (WPR)" accentColor={PLFS_COLORS.gold} />

      <div style={SAFE_CONTAINER}>
        {/* Overall WPR Header */}
        <div
          style={{
            padding: "22px 28px",
            borderRadius: 22,
            backgroundColor: "rgba(16, 14, 12, 0.86)",
            border: `2px solid ${PLFS_COLORS.gold}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            opacity: topIn,
          }}
        >
          <div>
            <div style={{ fontSize: 26, fontWeight: 800, color: PLFS_COLORS.muted }}>PREVIOUS</div>
            <div style={{ fontSize: 54, fontWeight: 900, color: PLFS_COLORS.muted }}>53%</div>
          </div>
          <div style={{ fontSize: 50, fontWeight: 900, color: PLFS_COLORS.gold }}>→</div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 26, fontWeight: 800, color: PLFS_COLORS.gold }}>OVERALL WPR</div>
            <div style={{ fontSize: 72, fontWeight: 900, color: PLFS_COLORS.gold }}>53.7%</div>
          </div>
        </div>

        {/* Animated Bars */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <AnimatedProgressBar label="Rural WPR" value={56.7} color={PLFS_COLORS.emerald} delay={8} />
          <AnimatedProgressBar label="Urban WPR" value={47.7} color={PLFS_COLORS.cyan} delay={13} />
          <AnimatedProgressBar label="Male WPR" value={74.1} color={PLFS_COLORS.mint} delay={18} />
          <AnimatedProgressBar
            label="Female WPR"
            value={34.4}
            color={PLFS_COLORS.gold}
            badge="12-MONTH HIGH"
            delay={23}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Scene7TermsAndMospi: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const termsIn = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 16, stiffness: 100 } });
  const mospiIn = spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 16, stiffness: 100 } });

  const terms = [
    { code: "UR", desc: "% of unemployed persons in the labour force.", color: PLFS_COLORS.emerald },
    { code: "LFPR", desc: "% of persons in the labour force to total population.", color: PLFS_COLORS.cyan },
    { code: "WPR", desc: "% of employed persons in the population.", color: PLFS_COLORS.gold },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: PLFS_COLORS.mospiBg }}>
      <KenBurnsPhoto
        src="assets/images/plfs/mospi_building.jpg"
        durationFrames={durationFrames}
        zoomFrom={1.0}
        zoomTo={1.1}
        filter="contrast(1.06) saturate(0.95) brightness(0.64)"
        overlayGradient="linear-gradient(180deg, rgba(26,22,18,0.8) 0%, rgba(26,22,18,0.48) 45%, rgba(26,22,18,0.92) 100%)"
      />
      <NewsGridBackdrop accent="rgba(217, 154, 27, 0.18)" />
      <BroadcastTag label="IMPORTANT TERMS & MoSPI" accentColor={PLFS_COLORS.amber} />

      <div style={{ ...SAFE_CONTAINER, gap: 28 }}>
        {/* Glossary */}
        <div
          style={{
            padding: "28px 30px",
            borderRadius: 24,
            backgroundColor: "rgba(18, 15, 12, 0.88)",
            border: "1.5px solid rgba(255,255,255,0.16)",
            display: "flex",
            flexDirection: "column",
            gap: 20,
            opacity: termsIn,
          }}
        >
          <div style={{ fontSize: 34, fontWeight: 900, letterSpacing: 1.6, color: PLFS_COLORS.gold }}>
            IMPORTANT TERMS
          </div>
          {terms.map((t) => (
            <div key={t.code} style={{ display: "flex", alignItems: "flex-start", gap: 18 }}>
              <span
                style={{
                  minWidth: 122,
                  textAlign: "center",
                  fontSize: 32,
                  fontWeight: 900,
                  color: "#111318",
                  backgroundColor: t.color,
                  padding: "7px 14px",
                  borderRadius: 12,
                }}
              >
                {t.code}
              </span>
              <span style={{ fontSize: 36, fontWeight: 700, color: PLFS_COLORS.ivory, lineHeight: 1.28 }}>
                {t.desc}
              </span>
            </div>
          ))}
        </div>

        {/* About MoSPI */}
        <div
          style={{
            padding: "30px 30px",
            borderRadius: 24,
            backgroundColor: "rgba(18, 15, 12, 0.9)",
            border: `2.5px solid ${PLFS_COLORS.amber}`,
            display: "flex",
            alignItems: "center",
            gap: 26,
            opacity: mospiIn,
            transform: `translateY(${interpolate(mospiIn, [0, 1], [18, 0])}px)`,
          }}
        >
          <div
            style={{
              width: 215,
              height: 235,
              borderRadius: 22,
              overflow: "hidden",
              flexShrink: 0,
              border: `3px solid ${PLFS_COLORS.gold}`,
            }}
          >
            <Img
              src={staticFile("assets/images/plfs/rao_inderjit_singh.jpg")}
              style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center top" }}
            />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ fontSize: 32, fontWeight: 900, letterSpacing: 1.4, color: PLFS_COLORS.amber }}>
              ABOUT MoSPI
            </div>
            <div style={{ fontSize: 30, fontWeight: 700, color: PLFS_COLORS.muted, lineHeight: 1.25 }}>
              Minister of State (Independent Charge)
            </div>
            <div style={{ fontSize: 50, fontWeight: 900, color: PLFS_COLORS.white, lineHeight: 1.08 }}>
              Rao Inderjit Singh
            </div>
            <div style={{ fontSize: 32, fontWeight: 800, color: PLFS_COLORS.cyan }}>
              Gurugram, Haryana
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Scene8Closing: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const logoIn = spring({ frame, fps, config: { damping: 14, stiffness: 90 } });
  const textIn = spring({ frame: Math.max(0, frame - 10), fps, config: { damping: 16, stiffness: 100 } });

  return (
    <AbsoluteFill style={{ backgroundColor: PLFS_COLORS.closingBg }}>
      <KenBurnsPhoto
        src="assets/images/plfs/india_skyline_work.jpg"
        durationFrames={durationFrames}
        zoomFrom={1.06}
        zoomTo={1.0}
        filter="contrast(1.08) saturate(0.95) brightness(0.55)"
        overlayGradient="linear-gradient(180deg, rgba(21,15,18,0.78) 0%, rgba(21,15,18,0.48) 45%, rgba(21,15,18,0.92) 100%)"
      />
      <NewsGridBackdrop accent="rgba(252, 211, 77, 0.18)" />

      <div
        style={{
          position: "absolute",
          top: 380,
          left: 60,
          width: 960,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          gap: 26,
          zIndex: 15,
        }}
      >
        <div
          style={{
            transform: `scale(${interpolate(logoIn, [0, 1], [0.85, 1])})`,
            opacity: logoIn,
            filter: "drop-shadow(0 12px 32px rgba(0,0,0,0.85))",
          }}
        >
          <BrandLogo variant="dark" height={145} width="auto" shadow={false} />
        </div>

        <GoldDivider width={240} color={PLFS_COLORS.gold} delay={6} />

        <div
          style={{
            opacity: textIn,
            transform: `translateY(${interpolate(textIn, [0, 1], [18, 0])}px)`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 12,
          }}
        >
          <div
            style={{
              fontFamily: PLFS_FONTS.display,
              fontSize: 54,
              fontWeight: 900,
              letterSpacing: 1.5,
              color: PLFS_COLORS.white,
            }}
          >
            FOLLOW CAREERSCLOUD
          </div>
          <div
            style={{
              fontSize: 34,
              fontWeight: 800,
              letterSpacing: 2,
              color: PLFS_COLORS.gold,
            }}
          >
            FOR MORE CURRENT AFFAIRS
          </div>
          <div
            style={{
              marginTop: 12,
              fontSize: 26,
              fontWeight: 800,
              letterSpacing: 2,
              color: "#111318",
              backgroundColor: PLFS_COLORS.gold,
              padding: "10px 28px",
              borderRadius: 999,
              boxShadow: "0 8px 24px rgba(252, 211, 77, 0.35)",
            }}
          >
            LIKE • SHARE • SAVE
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
