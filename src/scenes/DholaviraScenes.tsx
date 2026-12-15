import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BrandLogo } from "../components/BrandLogo";
import {
  AnimatedCounter,
  BroadcastTag,
  GlobalTourismGlobeSVG,
  GoldDivider,
  HeritageGridBackdrop,
  IndiaMapHighlightSVG,
  KenBurnsPhoto,
  PillarIconSVG,
} from "../components/DholaviraComponents";
import { DHOLAVIRA_COLORS, DHOLAVIRA_FONTS } from "../theme/dholaviraPalette";

const IMG = (name: string) => `assets/images/dholavira/${name}.jpg`;

/* ─────────────────────────────────────────────────────────────
 * SCENE 01 – CAREERSCLOUD INTRO
 * ───────────────────────────────────────────────────────────── */
export const DholaviraScene1Intro: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isShortIntro = durationFrames <= 45;
  const logoSpring = isShortIntro
    ? interpolate(frame, [0, 8], [0.92, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : spring({ frame: frame - 4, fps, config: { damping: 14, stiffness: 110 } });
  const logoOpacity = isShortIntro
    ? interpolate(frame, [0, 5], [0.4, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : logoSpring;
  const textOpacity = isShortIntro
    ? interpolate(frame, [2, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : interpolate(frame, [20, 38], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const textY = isShortIntro
    ? interpolate(frame, [2, 10], [10, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : interpolate(frame, [20, 38], [26, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: DHOLAVIRA_COLORS.introBg }}>
      <KenBurnsPhoto
        src={IMG("dholavira_aerial")}
        durationFrames={durationFrames}
        zoomFrom={1.04}
        zoomTo={1.18}
        filter="contrast(1.08) saturate(1.12) brightness(0.76) sepia(0.14)"
        overlayGradient="linear-gradient(180deg, rgba(20,16,11,0.58) 0%, rgba(20,16,11,0.34) 45%, rgba(20,16,11,0.82) 100%)"
      />
      <HeritageGridBackdrop accent="rgba(252, 211, 77, 0.22)" />

      {/* Center hero reveal */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          paddingBottom: 240,
        }}
      >
        <div
          style={{
            transform: `scale(${isShortIntro ? logoSpring : interpolate(logoSpring, [0, 1], [0.82, 1])})`,
            opacity: logoOpacity,
            marginBottom: 28,
            padding: "22px 44px",
            borderRadius: 24,
            background: "rgba(18, 14, 10, 0.72)",
            border: "1.5px solid rgba(252, 211, 77, 0.55)",
            boxShadow: "0 18px 50px rgba(0,0,0,0.55)",
          }}
        >
          <BrandLogo variant="dark" height={96} />
        </div>

        <GoldDivider width={260} delay={isShortIntro ? 1 : 16} color={DHOLAVIRA_COLORS.gold} />

        <div
          style={{
            marginTop: 28,
            opacity: textOpacity,
            transform: `translateY(${textY}px)`,
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontFamily: DHOLAVIRA_FONTS.heading,
              fontSize: 38,
              fontWeight: 900,
              letterSpacing: 4.5,
              color: DHOLAVIRA_COLORS.gold,
              textShadow: "0 4px 18px rgba(0,0,0,0.85)",
            }}
          >
            CURRENT AFFAIRS EXPLAINED
          </div>
          <div
            style={{
              marginTop: 14,
              fontFamily: DHOLAVIRA_FONTS.body,
              fontSize: 22,
              fontWeight: 600,
              letterSpacing: 2.8,
              color: DHOLAVIRA_COLORS.sand,
              opacity: 0.9,
            }}
          >
            GLOBAL HERITAGE &bull; TOURISM &bull; 2026
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ─────────────────────────────────────────────────────────────
 * SCENE 02 – MAIN NEWS INTRODUCTION
 * ───────────────────────────────────────────────────────────── */
export const DholaviraScene2Headline: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cardSpring = spring({ frame: frame - 6, fps, config: { damping: 16, stiffness: 130 } });

  return (
    <AbsoluteFill style={{ backgroundColor: DHOLAVIRA_COLORS.headlineBg }}>
      <KenBurnsPhoto
        src={IMG("dholavira_ruins")}
        durationFrames={durationFrames}
        zoomFrom={1.02}
        zoomTo={1.15}
        filter="contrast(1.08) saturate(1.08) brightness(0.75)"
        overlayGradient="linear-gradient(180deg, rgba(24,19,14,0.68) 0%, rgba(24,19,14,0.30) 40%, rgba(24,19,14,0.82) 100%)"
      />
      <HeritageGridBackdrop accent="rgba(245, 158, 11, 0.16)" />
      <BroadcastTag label="BREAKING HERITAGE NEWS" accentColor={DHOLAVIRA_COLORS.gold} />

      <div
        style={{
          position: "absolute",
          top: 296,
          left: 56,
          right: 64,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          opacity: cardSpring,
          transform: `translateY(${interpolate(cardSpring, [0, 1], [34, 0])}px) scale(0.90)`,
          transformOrigin: "top left",
          width: 1050,
        }}
      >
        <div
          style={{
            padding: "8px 20px",
            borderRadius: 10,
            background: "rgba(252, 211, 77, 0.18)",
            border: "1px solid rgba(252, 211, 77, 0.6)",
            color: DHOLAVIRA_COLORS.gold,
            fontFamily: DHOLAVIRA_FONTS.heading,
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: 2.2,
            marginBottom: 20,
          }}
        >
          UNESCO WORLD HERITAGE SITE &bull; GUJARAT
        </div>

        <h1
          style={{
            margin: 0,
            fontFamily: DHOLAVIRA_FONTS.heading,
            fontSize: 64,
            fontWeight: 900,
            lineHeight: 1.08,
            color: DHOLAVIRA_COLORS.white,
            textShadow: "0 6px 26px rgba(0,0,0,0.88)",
            letterSpacing: -0.5,
          }}
        >
          UN TOURISM
          <br />
          RECOGNISES
          <br />
          <span style={{ color: DHOLAVIRA_COLORS.gold }}>GUJARAT&rsquo;S DHOLAVIRA</span>
        </h1>

        <div style={{ marginTop: 18, marginBottom: 24 }}>
          <GoldDivider width={220} delay={12} color={DHOLAVIRA_COLORS.gold} />
        </div>

        <div
          style={{
            fontFamily: DHOLAVIRA_FONTS.heading,
            fontSize: 38,
            fontWeight: 900,
            color: DHOLAVIRA_COLORS.cyan,
            letterSpacing: 1.2,
            textShadow: "0 4px 18px rgba(0,0,0,0.85)",
          }}
        >
          BEST TOURISM VILLAGE 2026
        </div>

        {/* Lower featured strip with Gujarat map + reservoir preview */}
        <div
          style={{
            marginTop: 42,
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 24,
            background: DHOLAVIRA_COLORS.glassDark,
            border: `1.5px solid ${DHOLAVIRA_COLORS.glassBorderGold}`,
            borderRadius: 24,
            padding: "22px 28px",
            boxShadow: "0 18px 44px rgba(0,0,0,0.55)",
          }}
        >
          <div style={{ flex: 1 }}>
            <div
              style={{
                width: "100%",
                height: 220,
                borderRadius: 16,
                overflow: "hidden",
                border: "1px solid rgba(255,255,255,0.2)",
              }}
            >
              <Img
                src={staticFile(IMG("dholavira_reservoir"))}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>
            <div
              style={{
                marginTop: 12,
                fontFamily: DHOLAVIRA_FONTS.body,
                fontSize: 21,
                fontWeight: 700,
                color: DHOLAVIRA_COLORS.sand,
                letterSpacing: 0.6,
              }}
            >
              Ancient Harappan City &bull; Kutch, Gujarat
            </div>
          </div>

          <div style={{ width: 250, display: "flex", justifyContent: "center" }}>
            <IndiaMapHighlightSVG width={240} highlightGujarat={true} gujaratLabel="DHOLAVIRA" delay={14} />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ─────────────────────────────────────────────────────────────
 * SCENE 03 – OVERVIEW & GLOBAL RECOGNITION COUNTERS
 * ───────────────────────────────────────────────────────────── */
export const DholaviraScene3Overview: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame: frame - 4, fps, config: { damping: 16, stiffness: 125 } });

  const details = [
    { label: "RECOGNISED BY", value: "UN Tourism (formerly UNWTO)", color: DHOLAVIRA_COLORS.cyan },
    { label: "INITIATIVE", value: "Best Tourism Villages Initiative", color: DHOLAVIRA_COLORS.gold },
    {
      label: "EVENT",
      value: "2nd UN Tourism Conference on Tourism for Rural Development",
      color: DHOLAVIRA_COLORS.white,
    },
    {
      label: "DATE & VENUE",
      value: "1–3 December 2026  •  Buenos Aires, Argentina",
      color: DHOLAVIRA_COLORS.emerald,
    },
  ];

  const stats = [
    { num: 49, label: "VILLAGES\nRECOGNISED", color: DHOLAVIRA_COLORS.gold },
    { num: 26, label: "COUNTRIES\nPARTICIPATED", color: DHOLAVIRA_COLORS.cyan },
    { num: 20, label: "UPGRADE\nPROGRAMME", color: DHOLAVIRA_COLORS.emerald },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: DHOLAVIRA_COLORS.overviewBg }}>
      <KenBurnsPhoto
        src={IMG("buenos_aires")}
        durationFrames={durationFrames}
        zoomFrom={1.03}
        zoomTo={1.14}
        filter="contrast(1.06) saturate(0.95) brightness(0.64)"
        overlayGradient="linear-gradient(180deg, rgba(11,23,34,0.72) 0%, rgba(11,23,34,0.42) 45%, rgba(11,23,34,0.88) 100%)"
      />
      <HeritageGridBackdrop accent="rgba(56, 189, 248, 0.16)" />
      <BroadcastTag label="GLOBAL OVERVIEW" accentColor={DHOLAVIRA_COLORS.cyan} />

      <div
        style={{
          position: "absolute",
          top: 296,
          left: 56,
          right: 64,
          opacity: enter,
          transform: `translateY(${interpolate(enter, [0, 1], [28, 0])}px) scale(0.88)`,
          transformOrigin: "top left",
          width: 1060,
        }}
      >
        <h2
          style={{
            margin: 0,
            fontFamily: DHOLAVIRA_FONTS.heading,
            fontSize: 50,
            fontWeight: 900,
            color: DHOLAVIRA_COLORS.white,
            letterSpacing: 0.5,
          }}
        >
          BEST TOURISM <span style={{ color: DHOLAVIRA_COLORS.gold }}>VILLAGES 2026</span>
        </h2>
        <div style={{ marginTop: 14, marginBottom: 26 }}>
          <GoldDivider width={190} delay={10} color={DHOLAVIRA_COLORS.cyan} />
        </div>

        {/* Details panel */}
        <div
          style={{
            background: DHOLAVIRA_COLORS.glassDark,
            border: `1.5px solid ${DHOLAVIRA_COLORS.glassBorderCyan}`,
            borderRadius: 24,
            padding: "24px 28px",
            display: "flex",
            flexDirection: "column",
            gap: 18,
            boxShadow: "0 18px 46px rgba(0,0,0,0.52)",
          }}
        >
          {details.map((item, i) => {
            const s = spring({ frame: frame - (8 + i * 6), fps, config: { damping: 18, stiffness: 160 } });
            return (
              <div
                key={item.label}
                style={{
                  opacity: s,
                  transform: `translateX(${interpolate(s, [0, 1], [-18, 0])}px)`,
                  borderLeft: `4px solid ${item.color}`,
                  paddingLeft: 18,
                }}
              >
                <div
                  style={{
                    fontFamily: DHOLAVIRA_FONTS.heading,
                    fontSize: 18,
                    fontWeight: 800,
                    letterSpacing: 2.0,
                    color: DHOLAVIRA_COLORS.slateMuted,
                  }}
                >
                  {item.label}
                </div>
                <div
                  style={{
                    marginTop: 3,
                    fontFamily: DHOLAVIRA_FONTS.heading,
                    fontSize: 27,
                    fontWeight: 800,
                    lineHeight: 1.25,
                    color: item.color,
                  }}
                >
                  {item.value}
                </div>
              </div>
            );
          })}
        </div>

        {/* Animated Counters */}
        <div
          style={{
            marginTop: 28,
            fontFamily: DHOLAVIRA_FONTS.heading,
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: 2.4,
            color: DHOLAVIRA_COLORS.gold,
            marginBottom: 14,
          }}
        >
          GLOBAL RECOGNITION
        </div>

        <div style={{ display: "flex", gap: 18 }}>
          {stats.map((st, idx) => {
            const cardS = spring({ frame: frame - (20 + idx * 7), fps, config: { damping: 15, stiffness: 140 } });
            return (
              <div
                key={st.label}
                style={{
                  flex: 1,
                  background: "rgba(10, 18, 28, 0.86)",
                  border: `1.5px solid ${st.color}88`,
                  borderRadius: 20,
                  padding: "24px 16px",
                  textAlign: "center",
                  opacity: cardS,
                  transform: `scale(${interpolate(cardS, [0, 1], [0.88, 1])})`,
                  boxShadow: "0 14px 30px rgba(0,0,0,0.48)",
                }}
              >
                <AnimatedCounter
                  target={st.num}
                  delay={24 + idx * 6}
                  duration={32}
                  style={{
                    fontFamily: DHOLAVIRA_FONTS.heading,
                    fontSize: 72,
                    fontWeight: 900,
                    lineHeight: 1,
                    color: st.color,
                    textShadow: `0 0 22px ${st.color}44`,
                  }}
                />
                <div
                  style={{
                    marginTop: 12,
                    fontFamily: DHOLAVIRA_FONTS.heading,
                    fontSize: 18,
                    fontWeight: 800,
                    lineHeight: 1.25,
                    color: DHOLAVIRA_COLORS.slateLight,
                    whiteSpace: "pre-line",
                    letterSpacing: 1.2,
                  }}
                >
                  {st.label}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ─────────────────────────────────────────────────────────────
 * SCENE 04 – INDIA'S RECOGNISED VILLAGES
 * ───────────────────────────────────────────────────────────── */
export const DholaviraScene4IndiaVillages: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const c1 = spring({ frame: frame - 8, fps, config: { damping: 16, stiffness: 135 } });
  const c2 = spring({ frame: frame - 22, fps, config: { damping: 16, stiffness: 135 } });

  return (
    <AbsoluteFill style={{ backgroundColor: DHOLAVIRA_COLORS.indiaMapBg }}>
      <KenBurnsPhoto
        src={IMG("rann_of_kutch")}
        durationFrames={durationFrames}
        zoomFrom={1.02}
        zoomTo={1.14}
        filter="contrast(1.06) saturate(1.06) brightness(0.62)"
        overlayGradient="linear-gradient(180deg, rgba(13,27,30,0.72) 0%, rgba(13,27,30,0.44) 45%, rgba(13,27,30,0.88) 100%)"
      />
      <HeritageGridBackdrop accent="rgba(52, 211, 153, 0.14)" />
      <BroadcastTag label="INDIA'S RECOGNISED VILLAGES" accentColor={DHOLAVIRA_COLORS.emerald} />

      <div style={{ position: "absolute", top: 292, left: 52, width: 1060, transform: "scale(0.88)", transformOrigin: "top left" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 20 }}>
          <div style={{ flex: 1 }}>
            <h2
              style={{
                margin: 0,
                fontFamily: DHOLAVIRA_FONTS.heading,
                fontSize: 48,
                fontWeight: 900,
                lineHeight: 1.08,
                color: DHOLAVIRA_COLORS.white,
              }}
            >
              INDIA&rsquo;S <span style={{ color: DHOLAVIRA_COLORS.gold }}>2026</span>
              <br />
              HONOUREES
            </h2>
            <div style={{ marginTop: 14 }}>
              <GoldDivider width={170} delay={8} color={DHOLAVIRA_COLORS.gold} />
            </div>
          </div>

          <IndiaMapHighlightSVG
            width={235}
            highlightGujarat={true}
            highlightAndhra={true}
            gujaratLabel="DHOLAVIRA"
            andhraLabel="SHIBOT (AP)"
            delay={10}
          />
        </div>

        {/* Village 1: Dholavira – Gujarat */}
        <div
          style={{
            marginTop: 18,
            display: "flex",
            gap: 20,
            background: DHOLAVIRA_COLORS.glassDark,
            border: `1.8px solid ${DHOLAVIRA_COLORS.gold}`,
            borderRadius: 22,
            padding: 20,
            opacity: c1,
            transform: `translateY(${interpolate(c1, [0, 1], [24, 0])}px)`,
            boxShadow: "0 16px 40px rgba(0,0,0,0.55)",
          }}
        >
          <div style={{ width: 220, height: 220, borderRadius: 16, overflow: "hidden", flexShrink: 0 }}>
            <Img src={staticFile(IMG("dholavira_aerial"))} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: DHOLAVIRA_FONTS.heading, fontSize: 17, fontWeight: 800, color: DHOLAVIRA_COLORS.gold, letterSpacing: 2 }}>
              01 &bull; BEST TOURISM VILLAGE 2026
            </div>
            <div style={{ marginTop: 4, fontFamily: DHOLAVIRA_FONTS.heading, fontSize: 32, fontWeight: 900, color: DHOLAVIRA_COLORS.white }}>
              DHOLAVIRA – GUJARAT
            </div>
            <div style={{ marginTop: 10, fontFamily: DHOLAVIRA_FONTS.body, fontSize: 21, lineHeight: 1.42, color: DHOLAVIRA_COLORS.slateLight }}>
              <div><strong style={{ color: DHOLAVIRA_COLORS.cyan }}>Location:</strong> Khadir Bet Island, Kutch</div>
              <div><strong style={{ color: DHOLAVIRA_COLORS.cyan }}>Heritage:</strong> Harappan city, urban planning &amp; water management</div>
              <div><strong style={{ color: DHOLAVIRA_COLORS.gold }}>UNESCO:</strong> World Heritage Site (2021)</div>
            </div>
          </div>
        </div>

        {/* Village 2: Shibot – Andhra Pradesh */}
        <div
          style={{
            marginTop: 22,
            display: "flex",
            gap: 20,
            background: DHOLAVIRA_COLORS.glassDark,
            border: `1.8px solid ${DHOLAVIRA_COLORS.cyan}`,
            borderRadius: 22,
            padding: 20,
            opacity: c2,
            transform: `translateY(${interpolate(c2, [0, 1], [24, 0])}px)`,
            boxShadow: "0 16px 40px rgba(0,0,0,0.55)",
          }}
        >
          <div style={{ width: 220, height: 210, borderRadius: 16, overflow: "hidden", flexShrink: 0 }}>
            <Img src={staticFile(IMG("andhra_village"))} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: DHOLAVIRA_FONTS.heading, fontSize: 17, fontWeight: 800, color: DHOLAVIRA_COLORS.cyan, letterSpacing: 2 }}>
              02 &bull; UPGRADE PROGRAMME 2026
            </div>
            <div style={{ marginTop: 4, fontFamily: DHOLAVIRA_FONTS.heading, fontSize: 32, fontWeight: 900, color: DHOLAVIRA_COLORS.white }}>
              SHIBOT – ANDHRA PRADESH
            </div>
            <div style={{ marginTop: 10, fontFamily: DHOLAVIRA_FONTS.body, fontSize: 21, lineHeight: 1.42, color: DHOLAVIRA_COLORS.slateLight }}>
              <div><strong style={{ color: DHOLAVIRA_COLORS.emerald }}>Selected for:</strong> Upgrade Programme 2026</div>
              <div><strong style={{ color: DHOLAVIRA_COLORS.emerald }}>Basis:</strong> Cultural &amp; natural heritage</div>
              <div><strong style={{ color: DHOLAVIRA_COLORS.emerald }}>Support:</strong> Guidance &amp; capacity building</div>
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ─────────────────────────────────────────────────────────────
 * SCENE 05 – INDIA'S BEST TOURISM VILLAGES TIMELINE
 * ───────────────────────────────────────────────────────────── */
export const DholaviraScene5Timeline: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const items = [
    {
      year: "2021",
      title: "POCHAMPALLY",
      state: "TELANGANA",
      tag: "Silk Weaving Heritage",
      img: IMG("pochampally"),
      color: DHOLAVIRA_COLORS.cyan,
    },
    {
      year: "2023",
      title: "DHORDO",
      state: "GUJARAT",
      tag: "White Rann & Cultural Hub",
      img: IMG("dhordo"),
      color: DHOLAVIRA_COLORS.emerald,
    },
    {
      year: "2026",
      title: "DHOLAVIRA",
      state: "GUJARAT",
      tag: "Harappan UNESCO Site",
      img: IMG("harappan_heritage"),
      color: DHOLAVIRA_COLORS.gold,
    },
  ];

  const lineProgress = interpolate(frame, [10, 56], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: DHOLAVIRA_COLORS.timelineBg }}>
      <KenBurnsPhoto
        src={IMG("dholavira_sunset")}
        durationFrames={durationFrames}
        zoomFrom={1.03}
        zoomTo={1.14}
        filter="contrast(1.06) saturate(1.1) brightness(0.58) sepia(0.12)"
        overlayGradient="linear-gradient(180deg, rgba(26,18,14,0.72) 0%, rgba(26,18,14,0.45) 45%, rgba(26,18,14,0.88) 100%)"
      />
      <HeritageGridBackdrop accent="rgba(224, 122, 95, 0.16)" />
      <BroadcastTag label="INDIA'S TIMELINE" accentColor={DHOLAVIRA_COLORS.gold} />

      <div style={{ position: "absolute", top: 296, left: 56, width: 1060, transform: "scale(0.88)", transformOrigin: "top left" }}>
        <h2
          style={{
            margin: 0,
            fontFamily: DHOLAVIRA_FONTS.heading,
            fontSize: 48,
            fontWeight: 900,
            lineHeight: 1.1,
            color: DHOLAVIRA_COLORS.white,
          }}
        >
          INDIA&rsquo;S <span style={{ color: DHOLAVIRA_COLORS.gold }}>BEST TOURISM</span>
          <br />
          VILLAGES
        </h2>
        <div style={{ marginTop: 14, marginBottom: 38 }}>
          <GoldDivider width={200} delay={8} color={DHOLAVIRA_COLORS.gold} />
        </div>

        {/* Vertical Timeline */}
        <div style={{ position: "relative", paddingLeft: 56, display: "flex", flexDirection: "column", gap: 34 }}>
          {/* Connecting spine */}
          <div
            style={{
              position: "absolute",
              left: 18,
              top: 30,
              width: 5,
              height: `${lineProgress * 0.82}%`,
              background: `linear-gradient(180deg, ${DHOLAVIRA_COLORS.cyan}, ${DHOLAVIRA_COLORS.emerald}, ${DHOLAVIRA_COLORS.gold})`,
              borderRadius: 4,
              boxShadow: "0 0 14px rgba(252,211,77,0.45)",
            }}
          />

          {items.map((item, idx) => {
            const s = spring({ frame: frame - (10 + idx * 14), fps, config: { damping: 15, stiffness: 130 } });
            return (
              <div
                key={item.year}
                style={{
                  position: "relative",
                  display: "flex",
                  alignItems: "center",
                  gap: 22,
                  background: DHOLAVIRA_COLORS.glassDark,
                  border: `1.8px solid ${item.color}AA`,
                  borderRadius: 22,
                  padding: 18,
                  opacity: s,
                  transform: `translateX(${interpolate(s, [0, 1], [30, 0])}px)`,
                  boxShadow: "0 16px 38px rgba(0,0,0,0.52)",
                }}
              >
                {/* Node dot */}
                <div
                  style={{
                    position: "absolute",
                    left: -49,
                    width: 24,
                    height: 24,
                    borderRadius: "50%",
                    backgroundColor: item.color,
                    border: "4px solid #1A120E",
                    boxShadow: `0 0 16px ${item.color}`,
                  }}
                />

                <div style={{ width: 220, height: 170, borderRadius: 16, overflow: "hidden", flexShrink: 0 }}>
                  <Img src={staticFile(item.img)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                </div>

                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      display: "inline-block",
                      padding: "4px 16px",
                      borderRadius: 999,
                      background: `${item.color}26`,
                      border: `1.5px solid ${item.color}`,
                      fontFamily: DHOLAVIRA_FONTS.heading,
                      fontSize: 24,
                      fontWeight: 900,
                      color: item.color,
                      letterSpacing: 1.5,
                    }}
                  >
                    {item.year}
                  </div>
                  <div
                    style={{
                      marginTop: 10,
                      fontFamily: DHOLAVIRA_FONTS.heading,
                      fontSize: 34,
                      fontWeight: 900,
                      color: DHOLAVIRA_COLORS.white,
                      letterSpacing: 0.4,
                    }}
                  >
                    {item.title}
                  </div>
                  <div
                    style={{
                      marginTop: 2,
                      fontFamily: DHOLAVIRA_FONTS.heading,
                      fontSize: 22,
                      fontWeight: 800,
                      color: item.color,
                      letterSpacing: 1.6,
                    }}
                  >
                    {item.state}
                  </div>
                  <div style={{ marginTop: 6, fontFamily: DHOLAVIRA_FONTS.body, fontSize: 19, color: DHOLAVIRA_COLORS.slateLight }}>
                    {item.tag}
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

/* ─────────────────────────────────────────────────────────────
 * SCENE 06 – BEST TOURISM VILLAGES INITIATIVE
 * ───────────────────────────────────────────────────────────── */
export const DholaviraScene6Initiative: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const metrics = [
    { label: "LAUNCHED", value: "2021", numeric: 2021, comma: false, color: DHOLAVIRA_COLORS.gold },
    { label: "MAX NOMINATIONS / YEAR", value: "Up to 8", numeric: 8, comma: false, color: DHOLAVIRA_COLORS.cyan, prefix: "Up to " },
    { label: "POPULATION LIMIT", value: "15,000", numeric: 15000, comma: true, color: DHOLAVIRA_COLORS.emerald },
  ];

  const objectives = [
    "Rural Development",
    "Heritage Conservation",
    "Local Employment",
    "Social Inclusion",
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: DHOLAVIRA_COLORS.initiativeBg }}>
      <KenBurnsPhoto
        src={IMG("india_handicrafts")}
        durationFrames={durationFrames}
        zoomFrom={1.03}
        zoomTo={1.15}
        filter="contrast(1.06) saturate(1.06) brightness(0.62)"
        overlayGradient="linear-gradient(180deg, rgba(13,26,20,0.74) 0%, rgba(13,26,20,0.46) 44%, rgba(13,26,20,0.88) 100%)"
      />
      <HeritageGridBackdrop accent="rgba(52, 211, 153, 0.16)" />
      <BroadcastTag label="INITIATIVE OVERVIEW" accentColor={DHOLAVIRA_COLORS.emerald} />

      <div style={{ position: "absolute", top: 296, left: 56, width: 1060, transform: "scale(0.88)", transformOrigin: "top left" }}>
        <h2
          style={{
            margin: 0,
            fontFamily: DHOLAVIRA_FONTS.heading,
            fontSize: 48,
            fontWeight: 900,
            lineHeight: 1.08,
            color: DHOLAVIRA_COLORS.white,
          }}
        >
          BEST TOURISM VILLAGES
          <br />
          <span style={{ color: DHOLAVIRA_COLORS.emerald }}>INITIATIVE</span>
        </h2>
        <div style={{ marginTop: 14, marginBottom: 28 }}>
          <GoldDivider width={190} delay={8} color={DHOLAVIRA_COLORS.emerald} />
        </div>

        {/* Featured secondary photo */}
        <div
          style={{
            width: "100%",
            height: 280,
            borderRadius: 22,
            overflow: "hidden",
            border: "1.5px solid rgba(52,211,153,0.45)",
            boxShadow: "0 18px 40px rgba(0,0,0,0.52)",
            marginBottom: 26,
          }}
        >
          <Img src={staticFile(IMG("rural_village"))} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>

        {/* Key Numbers Row */}
        <div style={{ display: "flex", gap: 16, marginBottom: 26 }}>
          {metrics.map((m, i) => {
            const s = spring({ frame: frame - (10 + i * 7), fps, config: { damping: 16, stiffness: 135 } });
            return (
              <div
                key={m.label}
                style={{
                  flex: 1,
                  background: DHOLAVIRA_COLORS.glassDark,
                  border: `1.6px solid ${m.color}99`,
                  borderRadius: 20,
                  padding: "22px 14px",
                  textAlign: "center",
                  opacity: s,
                  transform: `translateY(${interpolate(s, [0, 1], [20, 0])}px)`,
                }}
              >
                <div
                  style={{
                    fontFamily: DHOLAVIRA_FONTS.heading,
                    fontSize: m.prefix ? 40 : 48,
                    fontWeight: 900,
                    color: m.color,
                    lineHeight: 1.05,
                  }}
                >
                  {m.prefix ?? ""}
                  <AnimatedCounter target={m.numeric} delay={16 + i * 6} duration={30} formatComma={m.comma} />
                </div>
                <div
                  style={{
                    marginTop: 10,
                    fontFamily: DHOLAVIRA_FONTS.heading,
                    fontSize: 16,
                    fontWeight: 800,
                    color: DHOLAVIRA_COLORS.slateLight,
                    letterSpacing: 1.2,
                  }}
                >
                  {m.label}
                </div>
              </div>
            );
          })}
        </div>

        {/* Objective Card */}
        <div
          style={{
            background: DHOLAVIRA_COLORS.glassDark,
            border: `1.5px solid ${DHOLAVIRA_COLORS.glassBorderGold}`,
            borderRadius: 22,
            padding: "22px 26px",
          }}
        >
          <div
            style={{
              fontFamily: DHOLAVIRA_FONTS.heading,
              fontSize: 19,
              fontWeight: 800,
              letterSpacing: 2.2,
              color: DHOLAVIRA_COLORS.gold,
              marginBottom: 14,
            }}
          >
            CORE OBJECTIVES
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            {objectives.map((obj, idx) => {
              const s = spring({ frame: frame - (24 + idx * 6), fps, config: { damping: 16, stiffness: 150 } });
              return (
                <div
                  key={obj}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    padding: "12px 16px",
                    borderRadius: 12,
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.14)",
                    opacity: s,
                  }}
                >
                  <div style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: DHOLAVIRA_COLORS.emerald }} />
                  <span style={{ fontFamily: DHOLAVIRA_FONTS.heading, fontSize: 22, fontWeight: 700, color: DHOLAVIRA_COLORS.white }}>
                    {obj}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ─────────────────────────────────────────────────────────────
 * SCENE 07 – THREE PILLARS OF THE INITIATIVE
 * ───────────────────────────────────────────────────────────── */
export const DholaviraScene7Pillars: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pillars = [
    {
      num: "PILLAR 1",
      title: "BEST TOURISM VILLAGES",
      desc: "Recognition of outstanding rural destinations",
      icon: "trophy" as const,
      color: DHOLAVIRA_COLORS.gold,
    },
    {
      num: "PILLAR 2",
      title: "UPGRADE PROGRAMME",
      desc: "Guidance and capacity building support",
      icon: "upgrade" as const,
      color: DHOLAVIRA_COLORS.emerald,
    },
    {
      num: "PILLAR 3",
      title: "BEST TOURISM VILLAGES NETWORK",
      desc: "Knowledge sharing and good practices",
      icon: "network" as const,
      color: DHOLAVIRA_COLORS.cyan,
    },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: DHOLAVIRA_COLORS.pillarsBg }}>
      <KenBurnsPhoto
        src={IMG("dholavira_aerial")}
        durationFrames={durationFrames}
        zoomFrom={1.06}
        zoomTo={1.16}
        filter="contrast(1.06) saturate(0.85) brightness(0.45)"
        overlayGradient="linear-gradient(180deg, rgba(16,18,34,0.82) 0%, rgba(16,18,34,0.62) 50%, rgba(16,18,34,0.92) 100%)"
      />
      <HeritageGridBackdrop accent="rgba(56, 189, 248, 0.18)" />
      <BroadcastTag label="THREE PILLARS" accentColor={DHOLAVIRA_COLORS.cyan} />

      <div style={{ position: "absolute", top: 296, left: 56, width: 1060, transform: "scale(0.88)", transformOrigin: "top left" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 20 }}>
          <div>
            <h2
              style={{
                margin: 0,
                fontFamily: DHOLAVIRA_FONTS.heading,
                fontSize: 48,
                fontWeight: 900,
                lineHeight: 1.08,
                color: DHOLAVIRA_COLORS.white,
              }}
            >
              THREE <span style={{ color: DHOLAVIRA_COLORS.gold }}>PILLARS</span>
              <br />
              OF THE INITIATIVE
            </h2>
            <div style={{ marginTop: 14 }}>
              <GoldDivider width={190} delay={8} color={DHOLAVIRA_COLORS.cyan} />
            </div>
          </div>

          <GlobalTourismGlobeSVG size={200} />
        </div>

        <div style={{ marginTop: 32, display: "flex", flexDirection: "column", gap: 24 }}>
          {pillars.map((p, idx) => {
            const s = spring({ frame: frame - (10 + idx * 12), fps, config: { damping: 15, stiffness: 135 } });
            return (
              <div
                key={p.num}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 24,
                  background: DHOLAVIRA_COLORS.glassDark,
                  border: `1.8px solid ${p.color}AA`,
                  borderRadius: 24,
                  padding: "26px 28px",
                  opacity: s,
                  transform: `translateY(${interpolate(s, [0, 1], [24, 0])}px)`,
                  boxShadow: "0 16px 40px rgba(0,0,0,0.52)",
                }}
              >
                <div
                  style={{
                    width: 84,
                    height: 84,
                    borderRadius: 20,
                    background: `${p.color}20`,
                    border: `1.8px solid ${p.color}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <PillarIconSVG type={p.icon} color={p.color} size={46} />
                </div>

                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      fontFamily: DHOLAVIRA_FONTS.heading,
                      fontSize: 18,
                      fontWeight: 800,
                      letterSpacing: 2.2,
                      color: p.color,
                    }}
                  >
                    {p.num}
                  </div>
                  <div
                    style={{
                      marginTop: 4,
                      fontFamily: DHOLAVIRA_FONTS.heading,
                      fontSize: 28,
                      fontWeight: 900,
                      color: DHOLAVIRA_COLORS.white,
                      lineHeight: 1.15,
                    }}
                  >
                    {p.title}
                  </div>
                  <div
                    style={{
                      marginTop: 6,
                      fontFamily: DHOLAVIRA_FONTS.body,
                      fontSize: 22,
                      color: DHOLAVIRA_COLORS.slateLight,
                    }}
                  >
                    {p.desc}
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

/* ─────────────────────────────────────────────────────────────
 * SCENE 08 – ABOUT UN TOURISM (BOTTOM INFORMATION STRIP)
 * ───────────────────────────────────────────────────────────── */
export const DholaviraScene8AboutUN: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const facts = [
    { label: "SECRETARY-GENERAL", value: "Shaikha Al Nuwais", color: DHOLAVIRA_COLORS.gold },
    { label: "HEADQUARTERS", value: "Madrid, Spain", color: DHOLAVIRA_COLORS.cyan },
    { label: "ESTABLISHED", value: "1975", color: DHOLAVIRA_COLORS.emerald },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: DHOLAVIRA_COLORS.aboutUnBg }}>
      <KenBurnsPhoto
        src={IMG("madrid_aerial")}
        durationFrames={durationFrames}
        zoomFrom={1.03}
        zoomTo={1.15}
        filter="contrast(1.06) saturate(1.02) brightness(0.68)"
        overlayGradient="linear-gradient(180deg, rgba(20,22,29,0.72) 0%, rgba(20,22,29,0.38) 44%, rgba(20,22,29,0.86) 100%)"
      />
      <HeritageGridBackdrop accent="rgba(56, 189, 248, 0.14)" />
      <BroadcastTag label="STATIC GK • ABOUT UN TOURISM" accentColor={DHOLAVIRA_COLORS.cyan} />

      <div style={{ position: "absolute", top: 306, left: 56, width: 1050, transform: "scale(0.88)", transformOrigin: "top left" }}>
        <div
          style={{
            display: "inline-block",
            padding: "8px 20px",
            borderRadius: 10,
            background: "rgba(56, 189, 248, 0.18)",
            border: "1px solid rgba(56, 189, 248, 0.6)",
            color: DHOLAVIRA_COLORS.cyan,
            fontFamily: DHOLAVIRA_FONTS.heading,
            fontSize: 20,
            fontWeight: 800,
            letterSpacing: 2.2,
            marginBottom: 16,
          }}
        >
          UNITED NATIONS TOURISM (FORMERLY UNWTO)
        </div>

        <h2
          style={{
            margin: 0,
            fontFamily: DHOLAVIRA_FONTS.heading,
            fontSize: 58,
            fontWeight: 900,
            lineHeight: 1.08,
            color: DHOLAVIRA_COLORS.white,
            textShadow: "0 4px 20px rgba(0,0,0,0.75)",
          }}
        >
          ABOUT <span style={{ color: DHOLAVIRA_COLORS.gold }}>UN TOURISM</span>
        </h2>

        <div style={{ marginTop: 16, marginBottom: 42 }}>
          <GoldDivider width={210} delay={8} color={DHOLAVIRA_COLORS.gold} />
        </div>

        {/* Complete Bottom Information Strip Card */}
        <div
          style={{
            background: "rgba(12, 14, 20, 0.86)",
            border: `2px solid ${DHOLAVIRA_COLORS.gold}`,
            borderRadius: 28,
            padding: "36px 34px",
            display: "flex",
            flexDirection: "column",
            gap: 28,
            boxShadow: "0 22px 54px rgba(0,0,0,0.62)",
          }}
        >
          {facts.map((f, idx) => {
            const s = spring({ frame: frame - (8 + idx * 10), fps, config: { damping: 16, stiffness: 135 } });
            return (
              <div
                key={f.label}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  paddingBottom: idx < facts.length - 1 ? 24 : 0,
                  borderBottom: idx < facts.length - 1 ? "1px solid rgba(255,255,255,0.14)" : "none",
                  opacity: s,
                  transform: `translateY(${interpolate(s, [0, 1], [18, 0])}px)`,
                }}
              >
                <div>
                  <div
                    style={{
                      fontFamily: DHOLAVIRA_FONTS.heading,
                      fontSize: 20,
                      fontWeight: 800,
                      letterSpacing: 2.2,
                      color: DHOLAVIRA_COLORS.slateMuted,
                    }}
                  >
                    {f.label}
                  </div>
                  <div
                    style={{
                      marginTop: 6,
                      fontFamily: DHOLAVIRA_FONTS.heading,
                      fontSize: 40,
                      fontWeight: 900,
                      color: f.color,
                    }}
                  >
                    {f.value}
                  </div>
                </div>
                <div
                  style={{
                    width: 14,
                    height: 54,
                    borderRadius: 99,
                    backgroundColor: f.color,
                    boxShadow: `0 0 18px ${f.color}88`,
                  }}
                />
              </div>
            );
          })}
        </div>

        <div
          style={{
            marginTop: 34,
            textAlign: "center",
            fontFamily: DHOLAVIRA_FONTS.heading,
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: 1.4,
            color: DHOLAVIRA_COLORS.sand,
            opacity: 0.9,
          }}
        >
          Madrid, Spain &bull; Global Tourism Agency of the United Nations
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ─────────────────────────────────────────────────────────────
 * SCENE 09 – CAREERSCLOUD CLOSING
 * ───────────────────────────────────────────────────────────── */
export const DholaviraScene9Closing: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - 4, fps, config: { damping: 14, stiffness: 115 } });
  const pulse = 1 + 0.03 * Math.sin(frame * 0.16);

  return (
    <AbsoluteFill style={{ backgroundColor: DHOLAVIRA_COLORS.closingBg }}>
      <KenBurnsPhoto
        src={IMG("dholavira_sunset")}
        durationFrames={durationFrames}
        zoomFrom={1.04}
        zoomTo={1.16}
        filter="contrast(1.08) saturate(1.16) brightness(0.76)"
        overlayGradient="linear-gradient(180deg, rgba(24,15,16,0.58) 0%, rgba(24,15,16,0.38) 45%, rgba(24,15,16,0.88) 100%)"
      />
      <HeritageGridBackdrop accent="rgba(252, 211, 77, 0.2)" />

      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          paddingBottom: 220,
          opacity: s,
          transform: `scale(${interpolate(s, [0, 1], [0.9, 1])})`,
        }}
      >
        <div
          style={{
            padding: "24px 48px",
            borderRadius: 24,
            background: "rgba(18, 12, 12, 0.74)",
            border: "1.8px solid rgba(252, 211, 77, 0.65)",
            boxShadow: "0 20px 54px rgba(0,0,0,0.58)",
            marginBottom: 34,
          }}
        >
          <BrandLogo variant="dark" height={100} />
        </div>

        <GoldDivider width={260} delay={10} color={DHOLAVIRA_COLORS.gold} />

        <div
          style={{
            marginTop: 32,
            textAlign: "center",
            transform: `scale(${pulse})`,
          }}
        >
          <div
            style={{
              fontFamily: DHOLAVIRA_FONTS.heading,
              fontSize: 52,
              fontWeight: 900,
              color: DHOLAVIRA_COLORS.white,
              letterSpacing: 1.5,
              textShadow: "0 6px 24px rgba(0,0,0,0.88)",
            }}
          >
            FOLLOW <span style={{ color: DHOLAVIRA_COLORS.gold }}>CAREERSCLOUD</span>
          </div>
          <div
            style={{
              marginTop: 12,
              fontFamily: DHOLAVIRA_FONTS.heading,
              fontSize: 34,
              fontWeight: 800,
              color: DHOLAVIRA_COLORS.cyan,
              letterSpacing: 2.8,
              textShadow: "0 4px 18px rgba(0,0,0,0.88)",
            }}
          >
            FOR MORE CURRENT AFFAIRS
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
