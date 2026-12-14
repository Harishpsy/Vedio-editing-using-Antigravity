import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BrandLogo } from "../../components/BrandLogo";
import {
  BroadcastTag,
  GoldDivider,
  KenBurnsPhoto,
  KnessetHemicycleSVG,
  NewsGridBackdrop,
} from "../../components/IsraelComponents";
import { ISRAEL_COLORS, ISRAEL_FONTS } from "../../theme/israelPalette";

const IMG = {
  jerusalem: "assets/images/israel/jerusalem_aerial.jpg",
  flag: "assets/images/israel/israel_flag_photo.jpg",
  knesset: "assets/images/israel/knesset_building.jpg",
  chamber: "assets/images/israel/knesset_chamber.jpg",
  eisenkot: "assets/images/israel/gadi_eisenkot_portrait.jpg",
  eisenkotMil: "assets/images/israel/gadi_eisenkot_military.jpg",
  netanyahu: "assets/images/israel/benjamin_netanyahu.jpg",
  herzog: "assets/images/israel/isaac_herzog.jpg",
  govt: "assets/images/israel/israel_govt_building.jpg",
  shekel: "assets/images/israel/israel_shekel.jpg",
} as const;

/* ============================================================
   SCENE 1: CAREERSCLOUD CINEMATIC INTRO (3.8s)
   ============================================================ */
export const Scene1Intro: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoSpring = spring({ frame: frame - 4, fps, config: { damping: 14, stiffness: 120 } });
  const textFade = interpolate(frame, [20, 36], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bgSwitch1 = interpolate(frame, [45, 62], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bgSwitch2 = interpolate(frame, [74, 92], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const outroFade = interpolate(frame, [durationFrames - 10, durationFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: ISRAEL_COLORS.navyDeep, opacity: outroFade }}>
      {/* Cinematic transition: Jerusalem -> Israeli Flag -> Knesset */}
      <KenBurnsPhoto
        src={IMG.jerusalem}
        durationFrames={durationFrames}
        zoomFrom={1.04}
        zoomTo={1.16}
        opacity={1 - bgSwitch1}
        overlayGradient="radial-gradient(circle at 50% 44%, rgba(0,56,184,0.22) 0%, rgba(3,11,26,0.88) 78%)"
      />
      <KenBurnsPhoto
        src={IMG.flag}
        durationFrames={durationFrames}
        zoomFrom={1.02}
        zoomTo={1.14}
        opacity={bgSwitch1 * (1 - bgSwitch2)}
        overlayGradient="linear-gradient(180deg, rgba(3,11,26,0.72) 0%, rgba(3,11,26,0.52) 50%, rgba(3,11,26,0.92) 100%)"
      />
      <KenBurnsPhoto
        src={IMG.knesset}
        durationFrames={durationFrames}
        zoomFrom={1.02}
        zoomTo={1.12}
        opacity={bgSwitch2}
        overlayGradient="linear-gradient(180deg, rgba(3,11,26,0.78) 0%, rgba(3,11,26,0.56) 50%, rgba(3,11,26,0.92) 100%)"
      />
      <NewsGridBackdrop accent="rgba(252, 211, 77, 0.14)" />

      {/* Center cinematic logo & brand reveal */}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 180 }}>
        {/* Glowing concentric broadcast rings */}
        <div
          style={{
            position: "absolute",
            width: 560,
            height: 560,
            borderRadius: "50%",
            border: "1.5px solid rgba(252,211,77,0.26)",
            transform: `scale(${interpolate(frame, [0, 80], [0.78, 1.18])})`,
            opacity: interpolate(frame, [0, 20, 95], [0, 0.7, 0.25]),
          }}
        />
        <div
          style={{
            transform: `scale(${interpolate(logoSpring, [0, 1], [0.72, 1])})`,
            opacity: logoSpring,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 28,
          }}
        >
          <BrandLogo variant="dark" height={116} shadow />
          <GoldDivider width={260} delay={16} />
          <div
            style={{
              opacity: textFade,
              transform: `translateY(${interpolate(textFade, [0, 1], [18, 0])}px)`,
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontFamily: ISRAEL_FONTS.heading,
                fontSize: 38,
                fontWeight: 900,
                letterSpacing: 4.5,
                color: ISRAEL_COLORS.gold,
                textShadow: "0 4px 18px rgba(0,0,0,0.85)",
              }}
            >
              CURRENT AFFAIRS
            </div>
            <div
              style={{
                fontFamily: ISRAEL_FONTS.heading,
                fontSize: 54,
                fontWeight: 900,
                letterSpacing: 6.5,
                color: ISRAEL_COLORS.white,
                marginTop: 4,
                textShadow: "0 6px 24px rgba(0,0,0,0.9)",
              }}
            >
              EXPLAINED
            </div>
          </div>
          <div
            style={{
              opacity: interpolate(frame, [38, 55], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
              padding: "8px 24px",
              borderRadius: 999,
              background: "rgba(0, 56, 184, 0.55)",
              border: "1px solid rgba(56,189,248,0.55)",
              fontFamily: ISRAEL_FONTS.heading,
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: 2.5,
              color: ISRAEL_COLORS.cyan,
            }}
          >
            INTERNATIONAL NEWS • 10 DEC 2026
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ============================================================
   SCENE 2: MAIN NEWS INTRODUCTION
   ============================================================ */
export const Scene2Headline: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const portraitIn = spring({ frame: frame - 4, fps, config: { damping: 17, stiffness: 110 } });
  const headIn = spring({ frame: frame - 14, fps, config: { damping: 18, stiffness: 120 } });
  const dateIn = spring({ frame: frame - 32, fps, config: { damping: 16, stiffness: 140 } });

  return (
    <AbsoluteFill style={{ backgroundColor: ISRAEL_COLORS.navyDeep }}>
      {/* Waving flag & Knesset layered background */}
      <KenBurnsPhoto
        src={IMG.knesset}
        durationFrames={durationFrames}
        zoomFrom={1.03}
        zoomTo={1.13}
        overlayGradient="linear-gradient(180deg, rgba(3,11,26,0.88) 0%, rgba(3,11,26,0.55) 42%, rgba(3,11,26,0.92) 100%)"
      />
      <div
        style={{
          position: "absolute",
          top: 120,
          right: -60,
          width: 460,
          height: 360,
          opacity: 0.24,
          borderRadius: 20,
          overflow: "hidden",
          transform: "rotate(6deg)",
        }}
      >
        <Img src={staticFile(IMG.flag)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      <NewsGridBackdrop accent="rgba(0, 56, 184, 0.28)" />

      <BroadcastTag label="BREAKING NEWS" accentColor={ISRAEL_COLORS.gold} />

      {/* Crisp framed portrait of Gadi Eisenkot */}
      <div
        style={{
          position: "absolute",
          top: 168,
          left: "50%",
          transform: `translateX(-50%) scale(${interpolate(portraitIn, [0, 1], [0.9, 1])})`,
          opacity: portraitIn,
          width: 560,
          height: 440,
          borderRadius: 28,
          overflow: "hidden",
          border: `3px solid ${ISRAEL_COLORS.gold}`,
          boxShadow: "0 20px 60px rgba(0,0,0,0.72), 0 0 38px rgba(252,211,77,0.22)",
        }}
      >
        <Img
          src={staticFile(IMG.eisenkot)}
          style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 18%" }}
        />
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            padding: "12px 22px",
            background: "linear-gradient(0deg, rgba(3,11,26,0.95), transparent)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span style={{ color: ISRAEL_COLORS.white, fontFamily: ISRAEL_FONTS.heading, fontSize: 24, fontWeight: 800 }}>
            Gadi Eisenkot
          </span>
          <span style={{ color: ISRAEL_COLORS.cyan, fontFamily: ISRAEL_FONTS.heading, fontSize: 18, fontWeight: 700, letterSpacing: 1.5 }}>
            ISRAEL • PM #15
          </span>
        </div>
      </div>

      {/* Main Headline Reveal */}
      <div
        style={{
          position: "absolute",
          top: 646,
          left: 56,
          right: 56,
          textAlign: "center",
          opacity: headIn,
          transform: `translateY(${interpolate(headIn, [0, 1], [28, 0])}px)`,
        }}
      >
        <div
          style={{
            fontFamily: ISRAEL_FONTS.heading,
            fontSize: 66,
            fontWeight: 900,
            color: ISRAEL_COLORS.gold,
            letterSpacing: 1.2,
            lineHeight: 1.05,
            textShadow: "0 6px 24px rgba(0,0,0,0.88)",
          }}
        >
          GADI EISENKOT
        </div>
        <div
          style={{
            fontFamily: ISRAEL_FONTS.heading,
            fontSize: 40,
            fontWeight: 800,
            color: ISRAEL_COLORS.white,
            letterSpacing: 1.6,
            marginTop: 10,
            lineHeight: 1.18,
            textShadow: "0 4px 16px rgba(0,0,0,0.85)",
          }}
        >
          SWORN IN AS ISRAEL&apos;S
        </div>
        <div
          style={{
            fontFamily: ISRAEL_FONTS.heading,
            fontSize: 56,
            fontWeight: 900,
            color: ISRAEL_COLORS.cyan,
            letterSpacing: 1.0,
            marginTop: 6,
            textShadow: "0 4px 20px rgba(0,0,0,0.88)",
          }}
        >
          15TH PRIME MINISTER
        </div>

        {/* Date pill */}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 12,
            marginTop: 26,
            padding: "12px 30px",
            borderRadius: 999,
            background: "rgba(0, 56, 184, 0.72)",
            border: `2px solid ${ISRAEL_COLORS.gold}`,
            boxShadow: "0 8px 26px rgba(0,0,0,0.6)",
            opacity: dateIn,
            transform: `scale(${interpolate(dateIn, [0, 1], [0.85, 1])})`,
          }}
        >
          <span style={{ color: ISRAEL_COLORS.gold, fontSize: 24, fontWeight: 900 }}>●</span>
          <span
            style={{
              fontFamily: ISRAEL_FONTS.heading,
              fontSize: 28,
              fontWeight: 900,
              letterSpacing: 2.4,
              color: ISRAEL_COLORS.white,
            }}
          >
            10 DECEMBER 2026
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================
   SCENE 3: APPOINTMENT OVERVIEW
   ============================================================ */
export const Scene3Appointment: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const items = [
    { label: "WHAT", value: "Appointment of Israel's new Prime Minister", color: ISRAEL_COLORS.cyan, delay: 8 },
    { label: "WHO", value: "Gadi Eisenkot", color: ISRAEL_COLORS.gold, delay: 24 },
    { label: "SWORN IN", value: "10 December 2026", color: ISRAEL_COLORS.gold, delay: 44 },
    { label: "POLITICAL PARTY", value: "Yashar Party", color: ISRAEL_COLORS.cyan, delay: 68 },
    { label: "SUCCESSOR OF", value: "Benjamin Netanyahu (longest-serving PM)", color: ISRAEL_COLORS.white, delay: 96 },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: ISRAEL_COLORS.navyDeep }}>
      <KenBurnsPhoto
        src={IMG.govt}
        durationFrames={durationFrames}
        zoomFrom={1.04}
        zoomTo={1.14}
        overlayGradient="linear-gradient(180deg, rgba(3,11,26,0.90) 0%, rgba(3,11,26,0.78) 55%, rgba(3,11,26,0.95) 100%)"
      />
      <NewsGridBackdrop />
      <BroadcastTag label="APPOINTMENT OVERVIEW" accentColor={ISRAEL_COLORS.cyan} />

      {/* Section Title */}
      <div style={{ position: "absolute", top: 158, left: 56, right: 56 }}>
        <div
          style={{
            fontFamily: ISRAEL_FONTS.heading,
            fontSize: 44,
            fontWeight: 900,
            color: ISRAEL_COLORS.white,
            letterSpacing: 0.8,
          }}
        >
          KEY <span style={{ color: ISRAEL_COLORS.gold }}>APPOINTMENT</span> DETAILS
        </div>
        <div style={{ marginTop: 10 }}>
          <GoldDivider width={220} delay={4} />
        </div>
      </div>

      {/* Progressive Timeline Rows */}
      <div
        style={{
          position: "absolute",
          top: 260,
          left: 56,
          right: 60,
          display: "flex",
          flexDirection: "column",
          gap: 18,
        }}
      >
        {items.map((it, i) => {
          const s = spring({ frame: frame - it.delay, fps, config: { damping: 17, stiffness: 130 } });
          return (
            <div
              key={it.label}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 20,
                background: "rgba(6, 20, 44, 0.84)",
                borderLeft: `6px solid ${it.color}`,
                borderRadius: 16,
                padding: "16px 24px",
                boxShadow: "0 10px 26px rgba(0,0,0,0.48)",
                opacity: s,
                transform: `translateX(${interpolate(s, [0, 1], [-36, 0])}px)`,
              }}
            >
              <div
                style={{
                  minWidth: 168,
                  fontFamily: ISRAEL_FONTS.heading,
                  fontSize: 19,
                  fontWeight: 800,
                  letterSpacing: 1.8,
                  color: ISRAEL_COLORS.slateMuted,
                }}
              >
                {it.label}
              </div>
              <div
                style={{
                  fontFamily: ISRAEL_FONTS.heading,
                  fontSize: 28,
                  fontWeight: 800,
                  color: it.color,
                  lineHeight: 1.25,
                }}
              >
                {it.value}
              </div>
            </div>
          );
        })}
      </div>

      {/* Leader Handover Comparison Strip */}
      <div
        style={{
          position: "absolute",
          top: 810,
          left: 56,
          right: 60,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 24,
          opacity: spring({ frame: frame - 110, fps, config: { damping: 16, stiffness: 120 } }),
        }}
      >
        {/* Netanyahu */}
        <div
          style={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            gap: 16,
            background: "rgba(6, 20, 44, 0.88)",
            border: "1.5px solid rgba(148,163,184,0.35)",
            borderRadius: 20,
            padding: 14,
          }}
        >
          <Img
            src={staticFile(IMG.netanyahu)}
            style={{ width: 112, height: 126, borderRadius: 14, objectFit: "cover", objectPosition: "top" }}
          />
          <div>
            <div style={{ color: ISRAEL_COLORS.slateMuted, fontSize: 16, fontWeight: 700, letterSpacing: 1.4 }}>
              OUTGOING
            </div>
            <div style={{ color: ISRAEL_COLORS.white, fontSize: 24, fontWeight: 800, marginTop: 4 }}>
              Benjamin Netanyahu
            </div>
            <div style={{ color: ISRAEL_COLORS.cyan, fontSize: 17, fontWeight: 600, marginTop: 4 }}>
              Longest-serving PM
            </div>
          </div>
        </div>

        {/* Arrow */}
        <div style={{ color: ISRAEL_COLORS.gold, fontSize: 44, fontWeight: 900 }}>→</div>

        {/* Eisenkot */}
        <div
          style={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            gap: 16,
            background: "rgba(0, 56, 184, 0.34)",
            border: `2px solid ${ISRAEL_COLORS.gold}`,
            borderRadius: 20,
            padding: 14,
          }}
        >
          <Img
            src={staticFile(IMG.eisenkot)}
            style={{ width: 112, height: 126, borderRadius: 14, objectFit: "cover", objectPosition: "center 18%" }}
          />
          <div>
            <div style={{ color: ISRAEL_COLORS.gold, fontSize: 16, fontWeight: 800, letterSpacing: 1.4 }}>
              INCOMING PM
            </div>
            <div style={{ color: ISRAEL_COLORS.white, fontSize: 24, fontWeight: 800, marginTop: 4 }}>
              Gadi Eisenkot
            </div>
            <div style={{ color: ISRAEL_COLORS.cyan, fontSize: 17, fontWeight: 700, marginTop: 4 }}>
              Yashar Party
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================
   SCENE 4: GOVERNMENT FORMATION (58 vs 50 VOTE)
   ============================================================ */
export const Scene4Government: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const favourCount = Math.round(
    interpolate(frame, [26, 78], [0, 58], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
  );
  const againstCount = Math.round(
    interpolate(frame, [26, 78], [0, 50], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
  );
  const coalitionIn = spring({ frame: frame - 88, fps, config: { damping: 16, stiffness: 120 } });

  return (
    <AbsoluteFill style={{ backgroundColor: ISRAEL_COLORS.navyDeep }}>
      <KenBurnsPhoto
        src={IMG.chamber}
        durationFrames={durationFrames}
        zoomFrom={1.03}
        zoomTo={1.12}
        overlayGradient="linear-gradient(180deg, rgba(3,11,26,0.90) 0%, rgba(3,11,26,0.78) 52%, rgba(3,11,26,0.95) 100%)"
      />
      <NewsGridBackdrop accent="rgba(16, 185, 129, 0.14)" />
      <BroadcastTag label="PARLIAMENTARY APPROVAL" accentColor={ISRAEL_COLORS.emerald} />

      {/* Title */}
      <div style={{ position: "absolute", top: 158, left: 56, right: 56, textAlign: "center" }}>
        <div
          style={{
            fontFamily: ISRAEL_FONTS.heading,
            fontSize: 48,
            fontWeight: 900,
            color: ISRAEL_COLORS.white,
          }}
        >
          ISRAEL&apos;S <span style={{ color: ISRAEL_COLORS.gold }}>38TH</span> GOVERNMENT
        </div>
        <div
          style={{
            fontFamily: ISRAEL_FONTS.heading,
            fontSize: 24,
            fontWeight: 600,
            color: ISRAEL_COLORS.slateLight,
            marginTop: 6,
            letterSpacing: 1.8,
          }}
        >
          KNESSET CONFIDENCE VOTE RESULTS
        </div>
      </div>

      {/* Animated Voting Counters */}
      <div
        style={{
          position: "absolute",
          top: 288,
          left: 60,
          right: 60,
          display: "flex",
          gap: 28,
        }}
      >
        <div
          style={{
            flex: 1,
            background: "rgba(6, 78, 59, 0.52)",
            border: `2.5px solid ${ISRAEL_COLORS.emerald}`,
            borderRadius: 24,
            padding: "24px 20px",
            textAlign: "center",
            boxShadow: "0 12px 32px rgba(16,185,129,0.22)",
          }}
        >
          <div style={{ color: ISRAEL_COLORS.emerald, fontSize: 96, fontWeight: 900, lineHeight: 1 }}>
            {favourCount}
          </div>
          <div style={{ color: ISRAEL_COLORS.white, fontSize: 24, fontWeight: 800, marginTop: 10, letterSpacing: 1.6 }}>
            VOTES IN FAVOUR
          </div>
        </div>
        <div
          style={{
            flex: 1,
            background: "rgba(127, 29, 29, 0.48)",
            border: `2.5px solid ${ISRAEL_COLORS.crimson}`,
            borderRadius: 24,
            padding: "24px 20px",
            textAlign: "center",
            boxShadow: "0 12px 32px rgba(239,68,68,0.20)",
          }}
        >
          <div style={{ color: ISRAEL_COLORS.crimson, fontSize: 96, fontWeight: 900, lineHeight: 1 }}>
            {againstCount}
          </div>
          <div style={{ color: ISRAEL_COLORS.white, fontSize: 24, fontWeight: 800, marginTop: 10, letterSpacing: 1.6 }}>
            VOTES AGAINST
          </div>
        </div>
      </div>

      {/* Hemicycle visualization */}
      <div
        style={{
          position: "absolute",
          top: 520,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <KnessetHemicycleSVG mode="vote" favour={58} against={50} width={720} delay={16} />
      </div>

      {/* Coalition & External Support Strip */}
      <div
        style={{
          position: "absolute",
          top: 930,
          left: 60,
          right: 60,
          background: "rgba(6, 20, 44, 0.90)",
          border: `2px solid ${ISRAEL_COLORS.gold}`,
          borderRadius: 20,
          padding: "22px 28px",
          opacity: coalitionIn,
          transform: `translateY(${interpolate(coalitionIn, [0, 1], [24, 0])}px)`,
        }}
      >
        <div style={{ color: ISRAEL_COLORS.gold, fontSize: 19, fontWeight: 800, letterSpacing: 2.2 }}>
          COALITION STRUCTURE
        </div>
        <div style={{ color: ISRAEL_COLORS.white, fontSize: 28, fontWeight: 800, marginTop: 8, lineHeight: 1.32 }}>
          Minority government with external support from the{" "}
          <span style={{ color: ISRAEL_COLORS.cyan }}>Arab Ra&apos;am Party</span>.
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================
   SCENE 5: ISRAEL'S ELECTION PROCESS
   ============================================================ */
export const Scene5Election: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cards = [
    {
      badge: "01",
      title: "PARLIAMENT",
      detail: "Knesset – 120 members",
      accent: ISRAEL_COLORS.gold,
      delay: 10,
    },
    {
      badge: "02",
      title: "ELECTIONS",
      detail: "Proportional representation, normally every 4 years",
      accent: ISRAEL_COLORS.cyan,
      delay: 38,
    },
    {
      badge: "03",
      title: "GOVERNMENT FORMATION",
      detail: "Presidential mandate and Knesset confidence",
      accent: ISRAEL_COLORS.emerald,
      delay: 72,
    },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: ISRAEL_COLORS.navyDeep }}>
      <KenBurnsPhoto
        src={IMG.knesset}
        durationFrames={durationFrames}
        zoomFrom={1.08}
        zoomTo={1.0}
        overlayGradient="linear-gradient(180deg, rgba(3,11,26,0.92) 0%, rgba(3,11,26,0.82) 55%, rgba(3,11,26,0.96) 100%)"
      />
      <NewsGridBackdrop accent="rgba(56, 189, 248, 0.16)" />
      <BroadcastTag label="ELECTION PROCESS" accentColor={ISRAEL_COLORS.cyan} />

      <div style={{ position: "absolute", top: 158, left: 56, right: 56, textAlign: "center" }}>
        <div style={{ fontFamily: ISRAEL_FONTS.heading, fontSize: 48, fontWeight: 900, color: ISRAEL_COLORS.white }}>
          HOW ISRAEL <span style={{ color: ISRAEL_COLORS.gold }}>ELECTS</span> ITS GOVERNMENT
        </div>
      </div>

      {/* 120-Seat Knesset Hemicycle */}
      <div style={{ position: "absolute", top: 248, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <KnessetHemicycleSVG mode="full" width={680} delay={6} />
      </div>

      {/* 3 Step Process Cards */}
      <div
        style={{
          position: "absolute",
          top: 638,
          left: 58,
          right: 60,
          display: "flex",
          flexDirection: "column",
          gap: 20,
        }}
      >
        {cards.map((c) => {
          const s = spring({ frame: frame - c.delay, fps, config: { damping: 16, stiffness: 130 } });
          return (
            <div
              key={c.badge}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 24,
                background: "rgba(6, 20, 44, 0.88)",
                border: `1.5px solid ${c.accent}88`,
                borderRadius: 20,
                padding: "22px 26px",
                boxShadow: "0 12px 28px rgba(0,0,0,0.48)",
                opacity: s,
                transform: `translateY(${interpolate(s, [0, 1], [22, 0])}px)`,
              }}
            >
              <div
                style={{
                  minWidth: 68,
                  height: 68,
                  borderRadius: 16,
                  background: `${c.accent}22`,
                  border: `2px solid ${c.accent}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: ISRAEL_FONTS.heading,
                  fontSize: 30,
                  fontWeight: 900,
                  color: c.accent,
                }}
              >
                {c.badge}
              </div>
              <div>
                <div style={{ color: c.accent, fontSize: 19, fontWeight: 800, letterSpacing: 2 }}>
                  {c.title}
                </div>
                <div style={{ color: ISRAEL_COLORS.white, fontSize: 28, fontWeight: 800, marginTop: 4, lineHeight: 1.25 }}>
                  {c.detail}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================
   SCENE 6: ABOUT GADI EISENKOT (CAREER TIMELINE)
   ============================================================ */
export const Scene6Biography: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const milestones = [
    { year: "1978", title: "MILITARY CAREER", desc: "Joined Israel Defense Forces (IDF)", delay: 12 },
    { year: "2015–19", title: "CHIEF OF GENERAL STAFF", desc: "Led Israel Defense Forces for 4 years", delay: 38 },
    { year: "41 YRS", title: "MILITARY SERVICE", desc: "Retired after 41 years of service", delay: 68 },
    { year: "2022", title: "POLITICAL CAREER", desc: "Knesset member; wartime emergency govt.", delay: 98 },
    { year: "2025", title: "PARTY FOUNDER", desc: "Founded and led the Yashar Party", delay: 128 },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: ISRAEL_COLORS.navyDeep }}>
      <KenBurnsPhoto
        src={IMG.eisenkotMil}
        durationFrames={durationFrames}
        zoomFrom={1.04}
        zoomTo={1.12}
        objectPosition="left top"
        overlayGradient="linear-gradient(180deg, rgba(3,11,26,0.90) 0%, rgba(3,11,26,0.82) 55%, rgba(3,11,26,0.96) 100%)"
      />
      <NewsGridBackdrop accent="rgba(252, 211, 77, 0.14)" />
      <BroadcastTag label="PROFILE • BIOGRAPHY" accentColor={ISRAEL_COLORS.gold} />

      {/* Header + Portrait */}
      <div
        style={{
          position: "absolute",
          top: 152,
          left: 56,
          right: 60,
          display: "flex",
          alignItems: "center",
          gap: 24,
        }}
      >
        <div
          style={{
            width: 156,
            height: 156,
            borderRadius: 24,
            overflow: "hidden",
            border: `3px solid ${ISRAEL_COLORS.gold}`,
            boxShadow: "0 12px 30px rgba(0,0,0,0.65)",
            flexShrink: 0,
          }}
        >
          <Img
            src={staticFile(IMG.eisenkot)}
            style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 18%" }}
          />
        </div>
        <div>
          <div style={{ color: ISRAEL_COLORS.gold, fontSize: 19, fontWeight: 800, letterSpacing: 2.4 }}>
            ABOUT ISRAEL&apos;S 15TH PM
          </div>
          <div style={{ color: ISRAEL_COLORS.white, fontSize: 48, fontWeight: 900, lineHeight: 1.08, marginTop: 4 }}>
            GADI EISENKOT
          </div>
          <div style={{ color: ISRAEL_COLORS.cyan, fontSize: 22, fontWeight: 700, marginTop: 6 }}>
            From IDF Chief to Prime Minister
          </div>
        </div>
      </div>

      {/* Vertical Biographical Timeline */}
      <div
        style={{
          position: "absolute",
          top: 348,
          left: 56,
          right: 64,
          display: "flex",
          flexDirection: "column",
          gap: 16,
        }}
      >
        {milestones.map((m, i) => {
          const s = spring({ frame: frame - m.delay, fps, config: { damping: 16, stiffness: 135 } });
          return (
            <div
              key={m.year}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 22,
                opacity: s,
                transform: `translateX(${interpolate(s, [0, 1], [30, 0])}px)`,
              }}
            >
              <div
                style={{
                  minWidth: 146,
                  padding: "14px 12px",
                  borderRadius: 14,
                  background: i === 4 ? ISRAEL_COLORS.gold : "rgba(0, 56, 184, 0.72)",
                  border: `1.5px solid ${i === 4 ? ISRAEL_COLORS.white : ISRAEL_COLORS.cyan}`,
                  textAlign: "center",
                  fontFamily: ISRAEL_FONTS.heading,
                  fontSize: 24,
                  fontWeight: 900,
                  color: i === 4 ? ISRAEL_COLORS.navyDeep : ISRAEL_COLORS.white,
                }}
              >
                {m.year}
              </div>
              <div
                style={{
                  flex: 1,
                  background: "rgba(6, 20, 44, 0.88)",
                  borderLeft: `4px solid ${ISRAEL_COLORS.gold}`,
                  borderRadius: 14,
                  padding: "14px 20px",
                }}
              >
                <div style={{ color: ISRAEL_COLORS.gold, fontSize: 17, fontWeight: 800, letterSpacing: 1.8 }}>
                  {m.title}
                </div>
                <div style={{ color: ISRAEL_COLORS.white, fontSize: 25, fontWeight: 700, marginTop: 3 }}>
                  {m.desc}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================
   SCENE 7: ABOUT ISRAEL – STATIC GK
   ============================================================ */
export const Scene7StaticGK: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const facts = [
    { label: "PRESIDENT", value: "Isaac Herzog", sub: "Head of State", img: IMG.herzog, delay: 10 },
    { label: "CAPITAL", value: "Jerusalem", sub: "Seat of Government", img: IMG.jerusalem, delay: 32 },
    { label: "CURRENCY", value: "New Israeli Shekel (ILS)", sub: "Official Currency", img: IMG.shekel, delay: 56 },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: ISRAEL_COLORS.navyDeep }}>
      <KenBurnsPhoto
        src={IMG.jerusalem}
        durationFrames={durationFrames}
        zoomFrom={1.03}
        zoomTo={1.12}
        overlayGradient="linear-gradient(180deg, rgba(3,11,26,0.90) 0%, rgba(3,11,26,0.72) 50%, rgba(3,11,26,0.95) 100%)"
      />
      <NewsGridBackdrop accent="rgba(0, 56, 184, 0.25)" />
      <BroadcastTag label="STATIC GK • ISRAEL" accentColor={ISRAEL_COLORS.cyan} />

      {/* Title + mini flag */}
      <div
        style={{
          position: "absolute",
          top: 162,
          left: 56,
          right: 60,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div>
          <div style={{ color: ISRAEL_COLORS.gold, fontSize: 22, fontWeight: 800, letterSpacing: 2.6 }}>
            EXAM ESSENTIALS
          </div>
          <div style={{ color: ISRAEL_COLORS.white, fontSize: 52, fontWeight: 900, marginTop: 4 }}>
            ABOUT ISRAEL
          </div>
        </div>
        <div
          style={{
            width: 148,
            height: 100,
            borderRadius: 14,
            overflow: "hidden",
            border: "2px solid rgba(255,255,255,0.65)",
            boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
          }}
        >
          <Img src={staticFile(IMG.flag)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
      </div>

      {/* 3 Readable Static GK Cards */}
      <div
        style={{
          position: "absolute",
          top: 326,
          left: 56,
          right: 60,
          display: "flex",
          flexDirection: "column",
          gap: 26,
        }}
      >
        {facts.map((f) => {
          const s = spring({ frame: frame - f.delay, fps, config: { damping: 16, stiffness: 120 } });
          return (
            <div
              key={f.label}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 24,
                background: "rgba(5, 18, 42, 0.90)",
                border: `2px solid ${ISRAEL_COLORS.gold}AA`,
                borderRadius: 24,
                padding: 20,
                boxShadow: "0 14px 36px rgba(0,0,0,0.55)",
                opacity: s,
                transform: `translateY(${interpolate(s, [0, 1], [28, 0])}px)`,
              }}
            >
              <Img
                src={staticFile(f.img)}
                style={{
                  width: 152,
                  height: 142,
                  borderRadius: 16,
                  objectFit: "cover",
                  objectPosition: f.label === "PRESIDENT" ? "top center" : "center center",
                  flexShrink: 0,
                  border: `1.5px solid ${ISRAEL_COLORS.cyan}`,
                }}
              />
              <div>
                <div
                  style={{
                    color: ISRAEL_COLORS.cyan,
                    fontSize: 20,
                    fontWeight: 800,
                    letterSpacing: 2.4,
                  }}
                >
                  {f.label}
                </div>
                <div
                  style={{
                    color: ISRAEL_COLORS.gold,
                    fontSize: 38,
                    fontWeight: 900,
                    marginTop: 6,
                    lineHeight: 1.15,
                  }}
                >
                  {f.value}
                </div>
                <div
                  style={{
                    color: ISRAEL_COLORS.slateLight,
                    fontSize: 20,
                    fontWeight: 600,
                    marginTop: 6,
                  }}
                >
                  {f.sub}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================
   SCENE 8: CAREERSCLOUD CLOSING CTA
   ============================================================ */
export const Scene8Closing: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoIn = spring({ frame: frame - 4, fps, config: { damping: 14, stiffness: 110 } });
  const msgIn = spring({ frame: frame - 16, fps, config: { damping: 16, stiffness: 120 } });
  const pulse = 1 + 0.035 * Math.sin((frame / fps) * Math.PI * 2.2);

  return (
    <AbsoluteFill style={{ backgroundColor: ISRAEL_COLORS.navyDeep }}>
      <KenBurnsPhoto
        src={IMG.jerusalem}
        durationFrames={durationFrames}
        zoomFrom={1.06}
        zoomTo={1.16}
        filter="contrast(1.1) saturate(0.75) brightness(0.45) hue-rotate(190deg)"
        overlayGradient="radial-gradient(circle at 50% 42%, rgba(0,56,184,0.34) 0%, rgba(3,11,26,0.92) 78%)"
      />
      <NewsGridBackdrop accent="rgba(252, 211, 77, 0.16)" />

      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          paddingBottom: 220,
          gap: 32,
        }}
      >
        <div
          style={{
            opacity: logoIn,
            transform: `scale(${interpolate(logoIn, [0, 1], [0.8, 1])})`,
          }}
        >
          <BrandLogo variant="dark" height={124} shadow />
        </div>

        <GoldDivider width={280} delay={12} />

        <div
          style={{
            opacity: msgIn,
            transform: `translateY(${interpolate(msgIn, [0, 1], [24, 0])}px)`,
            textAlign: "center",
            padding: "0 60px",
          }}
        >
          <div
            style={{
              fontFamily: ISRAEL_FONTS.heading,
              fontSize: 52,
              fontWeight: 900,
              color: ISRAEL_COLORS.white,
              letterSpacing: 1.5,
              lineHeight: 1.18,
              textShadow: "0 6px 24px rgba(0,0,0,0.9)",
            }}
          >
            FOLLOW <span style={{ color: ISRAEL_COLORS.gold }}>CAREERSCLOUD</span>
          </div>
          <div
            style={{
              fontFamily: ISRAEL_FONTS.heading,
              fontSize: 38,
              fontWeight: 800,
              color: ISRAEL_COLORS.cyan,
              letterSpacing: 2.2,
              marginTop: 10,
              textShadow: "0 4px 18px rgba(0,0,0,0.85)",
            }}
          >
            FOR MORE CURRENT AFFAIRS
          </div>
        </div>

        <div
          style={{
            marginTop: 12,
            padding: "16px 46px",
            borderRadius: 999,
            background: `linear-gradient(90deg, ${ISRAEL_COLORS.gold}, ${ISRAEL_COLORS.goldDeep})`,
            color: ISRAEL_COLORS.navyDeep,
            fontFamily: ISRAEL_FONTS.heading,
            fontSize: 28,
            fontWeight: 900,
            letterSpacing: 2.6,
            boxShadow: "0 12px 34px rgba(252,211,77,0.42)",
            transform: `scale(${pulse})`,
            opacity: msgIn,
          }}
        >
          SUBSCRIBE • LIKE • SHARE
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
