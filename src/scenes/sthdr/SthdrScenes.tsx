import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Award, Bookmark, BookOpen, Building2, Calendar, CheckCircle2, HeartPulse, MapPin, Sprout, TrendingDown, User, Users } from "lucide-react";
import { BrandLogo } from "../../components/BrandLogo";
import { GoldDivider, KenBurnsPhoto, RadialGauge, SceneShell } from "../../components/SthdrComponents";
import { SthdrIndiaMap } from "../../components/SthdrIndiaMap";
import { STHDR_COLORS, STHDR_FONTS, STHDR_SAFE } from "../../theme/sthdrPalette";

const IMG = (name: string) => `assets/images/sthdr/${name}`;

// Strictly equal Insta-safe left & right margins (116px each => centered 848px column inside 1080px)
const COL_STYLE: React.CSSProperties = {
  position: "absolute",
  left: STHDR_SAFE.left,
  right: STHDR_SAFE.right,
  zIndex: 24,
};

/** SCENE 01 – CAREERSCLOUD INTRO (00:00–00:03) — Full-canvas expanded layout */
export const Scene1Intro: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoP = spring({ frame, fps, config: { damping: 14, stiffness: 95 } });
  const scoreP = spring({ frame: Math.max(0, frame - 10), fps, config: { damping: 13, stiffness: 85 } });
  const titleP = spring({ frame: Math.max(0, frame - 16), fps, config: { damping: 15, stiffness: 100 } });
  const mapP = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 16, stiffness: 90 } });
  const fadeOut = interpolate(frame, [durationFrames - 10, durationFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const countVal = interpolate(scoreP, [0, 1], [0.5, 0.89]).toFixed(2);

  return (
    <SceneShell bg={STHDR_COLORS.introBg}>
      <KenBurnsPhoto
        src={IMG("sikkim_himalaya_hero.jpg")}
        durationFrames={durationFrames}
        zoomFrom={1.04}
        zoomTo={1.16}
        panYFrom={14}
        panYTo={-18}
        filter="contrast(1.10) saturate(1.20) brightness(0.76)"
        overlayGradient="linear-gradient(180deg, rgba(20,16,11,0.66) 0%, rgba(20,16,11,0.22) 42%, rgba(20,16,11,0.66) 78%, rgba(20,16,11,0.88) 100%)"
        particleColorA={STHDR_COLORS.gold}
        particleColorB={STHDR_COLORS.saffron}
      />

      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 8,
          background: "linear-gradient(90deg, #FF9933 0%, #FFFFFF 50%, #138808 100%)",
          zIndex: 60,
        }}
      />

      <div
        style={{
          ...COL_STYLE,
          top: 130,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          opacity: fadeOut,
        }}
      >
        <div
          style={{
            transform: `scale(${interpolate(logoP, [0, 1], [0.82, 1])})`,
            opacity: logoP,
            filter: "drop-shadow(0 14px 36px rgba(0,0,0,0.9))",
            marginBottom: 14,
          }}
        >
          <BrandLogo variant="dark" height={156} width="auto" shadow={false} />
        </div>

        <GoldDivider width={380} delay={6} colorA={STHDR_COLORS.gold} colorB={STHDR_COLORS.saffron} />

        <div
          style={{
            fontFamily: STHDR_FONTS.display,
            fontSize: 32,
            fontWeight: 900,
            letterSpacing: 3.8,
            color: STHDR_COLORS.cyan,
            marginTop: 14,
            marginBottom: 10,
            opacity: titleP,
          }}
        >
          MoTA RELEASES
        </div>

        <div
          style={{
            fontFamily: STHDR_FONTS.display,
            fontSize: 66,
            fontWeight: 900,
            letterSpacing: 1.4,
            lineHeight: 1.12,
            color: STHDR_COLORS.white,
            textShadow: "0 8px 28px rgba(0,0,0,0.9)",
            opacity: titleP,
            transform: `translateY(${interpolate(titleP, [0, 1], [22, 0])}px)`,
          }}
        >
          SCHEDULED TRIBE
          <br />
          <span style={{ color: STHDR_COLORS.gold, fontSize: 44, letterSpacing: 0.3 }}>
            HUMAN DEVELOPMENT INDEX 2025
          </span>
        </div>

        {/* Expanded Hero Card: India Map + Giant Golden 0.89 */}
        <div
          style={{
            marginTop: 44,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 20,
            width: "100%",
            padding: "44px 28px",
            borderRadius: 34,
            background: "linear-gradient(135deg, rgba(24,18,12,0.86), rgba(14,12,10,0.78))",
            border: `2.5px solid ${STHDR_COLORS.borderGold}`,
            boxShadow: "0 20px 52px rgba(0,0,0,0.62)",
            opacity: mapP,
            transform: `perspective(1100px) rotateX(${interpolate(mapP, [0, 1], [14, 0])}deg)`,
          }}
        >
          <div style={{ width: 298, height: 390, flexShrink: 0 }}>
            <SthdrIndiaMap
              width={298}
              height={390}
              mode="india"
              defaultFill="rgba(48, 40, 32, 0.82)"
              highlights={[{ name: "Sikkim", fill: STHDR_COLORS.gold, stroke: STHDR_COLORS.white, appearFrame: 4 }]}
              pulseState="Sikkim"
            />
          </div>
          <div style={{ textAlign: "left", flex: 1 }}>
            <div style={{ fontSize: 25, fontWeight: 800, color: STHDR_COLORS.cyan, letterSpacing: 1.6, textTransform: "uppercase" }}>
              ST-HDR 2025 • Rank #1
            </div>
            <div
              style={{
                fontFamily: STHDR_FONTS.display,
                fontSize: 162,
                fontWeight: 900,
                lineHeight: 0.94,
                color: STHDR_COLORS.gold,
                textShadow: "0 0 40px rgba(252,211,77,0.58), 0 8px 24px rgba(0,0,0,0.85)",
                marginTop: 10,
              }}
            >
              {countVal}
            </div>
            <div style={{ fontSize: 40, fontWeight: 900, color: STHDR_COLORS.white, letterSpacing: 1.1, marginTop: 12 }}>
              SIKKIM TOPS INDIA
            </div>
            <div style={{ fontSize: 25, fontWeight: 600, color: STHDR_COLORS.muted, marginTop: 8, lineHeight: 1.25 }}>
              Scheduled Tribe Human Development Index
            </div>
          </div>
        </div>

        {/* Taller Cultural Photo Strip */}
        <div
          style={{
            marginTop: 42,
            width: "100%",
            display: "flex",
            gap: 20,
            opacity: interpolate(mapP, [0, 1], [0, 0.98]),
          }}
        >
          {[
            { src: "sikkim_chukey_dance.jpg", label: "Sikkim Cultural Dance" },
            { src: "sikkim_bhutia_festival.jpg", label: "Rumtek • Sikkim Heritage" },
          ].map((item) => (
            <div
              key={item.label}
              style={{
                flex: 1,
                height: 350,
                borderRadius: 26,
                overflow: "hidden",
                position: "relative",
                border: `2.5px solid ${STHDR_COLORS.borderGold}`,
                boxShadow: "0 16px 38px rgba(0,0,0,0.68)",
              }}
            >
              <Img
                src={staticFile(IMG(item.src))}
                style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 25%" }}
              />
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background: "linear-gradient(180deg, transparent 52%, rgba(12,10,8,0.90) 100%)",
                  display: "flex",
                  alignItems: "flex-end",
                  padding: "16px 18px",
                }}
              >
                <span style={{ fontSize: 24, fontWeight: 800, color: STHDR_COLORS.gold, letterSpacing: 0.4 }}>
                  {item.label}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </SceneShell>
  );
};

/** SCENE 02 – MAJOR REPORT ANNOUNCEMENT (Expanded y: 112..1390) */
export const Scene2Announcement: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const hP = spring({ frame: Math.max(0, frame - 3), fps, config: { damping: 14, stiffness: 100 } });
  const cP = spring({ frame: Math.max(0, frame - 10), fps, config: { damping: 15, stiffness: 95 } });
  const scoreP = spring({ frame: Math.max(0, frame - 14), fps, config: { damping: 13, stiffness: 80 } });
  const num = interpolate(scoreP, [0, 1], [0.45, 0.89]).toFixed(2);

  return (
    <SceneShell bg={STHDR_COLORS.announceBg}>
      <KenBurnsPhoto
        src={IMG("shastri_bhawan_delhi.jpg")}
        durationFrames={durationFrames}
        zoomFrom={1.0}
        zoomTo={1.11}
        panXFrom={-10}
        panXTo={10}
        filter="contrast(1.08) saturate(1.10) brightness(0.68)"
        overlayGradient="linear-gradient(180deg, rgba(23,19,15,0.66) 0%, rgba(23,19,15,0.30) 44%, rgba(23,19,15,0.66) 76%, rgba(23,19,15,0.88) 100%)"
        particleColorA={STHDR_COLORS.gold}
        particleColorB={STHDR_COLORS.cyan}
      />

      <div style={{ ...COL_STYLE, top: 112 }}>
        <div style={{ opacity: hP, transform: `translateY(${interpolate(hP, [0, 1], [24, 0])}px)` }}>
          <h1
            style={{
              margin: 0,
              fontFamily: STHDR_FONTS.display,
              fontSize: 68,
              fontWeight: 900,
              lineHeight: 1.04,
              color: STHDR_COLORS.white,
              textShadow: "0 8px 28px rgba(0,0,0,0.88)",
            }}
          >
            ST-HDR 2025 <span style={{ color: STHDR_COLORS.gold }}>RELEASED</span>
          </h1>
          <div
            style={{
              fontFamily: STHDR_FONTS.display,
              fontSize: 40,
              fontWeight: 800,
              color: STHDR_COLORS.cyan,
              letterSpacing: 0.6,
              marginTop: 12,
              textShadow: "0 4px 16px rgba(0,0,0,0.85)",
            }}
          >
            SIKKIM TOPS WITH 0.89 SCORE
          </div>
          <GoldDivider width={280} align="left" delay={8} />
        </div>

        {/* Expanded Report Dossier + Tall Animated India Map */}
        <div
          style={{
            marginTop: 34,
            display: "flex",
            gap: 20,
            height: 625,
            alignItems: "stretch",
            opacity: cP,
            transform: `perspective(1200px) rotateX(${interpolate(cP, [0, 1], [10, 0])}deg) translateY(${interpolate(cP, [0, 1], [28, 0])}px)`,
          }}
        >
          <div
            style={{
              flex: 1.08,
              borderRadius: 28,
              padding: "38px 28px",
              background: "linear-gradient(155deg, rgba(28,22,16,0.78), rgba(14,13,12,0.72))",
              backdropFilter: "blur(6px)",
              border: `1.5px solid rgba(252,211,77,0.52)`,
              boxShadow: "0 24px 56px rgba(0,0,0,0.62), inset 0 1px 0 rgba(255,255,255,0.14)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div>
              <div
                style={{
                  display: "inline-block",
                  padding: "9px 16px",
                  borderRadius: 10,
                  backgroundColor: "rgba(252,211,77,0.18)",
                  border: `1.8px solid ${STHDR_COLORS.gold}`,
                  fontSize: 19,
                  fontWeight: 800,
                  color: STHDR_COLORS.gold,
                  letterSpacing: 1.4,
                }}
              >
                INAUGURAL EDITION
              </div>
              <div
                style={{
                  fontFamily: STHDR_FONTS.display,
                  fontSize: 40,
                  fontWeight: 900,
                  color: STHDR_COLORS.white,
                  lineHeight: 1.18,
                  marginTop: 28,
                }}
              >
                Scheduled Tribe Human Development Report
              </div>
              <div style={{ fontSize: 26, fontWeight: 600, color: STHDR_COLORS.muted, marginTop: 18, lineHeight: 1.32 }}>
                Ministry of Tribal Affairs (MoTA) &amp; IHD
              </div>
            </div>

            <div
              style={{
                padding: "26px 22px",
                borderRadius: 22,
                backgroundColor: "rgba(252, 211, 77, 0.16)",
                border: `2px solid ${STHDR_COLORS.borderGold}`,
              }}
            >
              <div style={{ fontSize: 22, fontWeight: 800, color: STHDR_COLORS.stateGold, letterSpacing: 1.6 }}>
                RANK #1 • SIKKIM
              </div>
              <div
                style={{
                  fontFamily: STHDR_FONTS.display,
                  fontSize: 122,
                  fontWeight: 900,
                  color: STHDR_COLORS.gold,
                  lineHeight: 1.0,
                  textShadow: "0 0 28px rgba(252,211,77,0.48)",
                }}
              >
                {num}
              </div>
            </div>
          </div>

          <div
            style={{
              flex: 0.92,
              borderRadius: 28,
              padding: "24px 8px 22px",
              background: "rgba(12, 16, 20, 0.84)",
              border: `2.5px solid ${STHDR_COLORS.borderCyan}`,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "space-between",
              boxShadow: "0 20px 48px rgba(0,0,0,0.62)",
            }}
          >
            <SthdrIndiaMap
              width={352}
              height={525}
              mode="india"
              defaultFill="rgba(42, 38, 34, 0.86)"
              highlights={[{ name: "Sikkim", fill: STHDR_COLORS.gold, stroke: STHDR_COLORS.white, appearFrame: 8 }]}
              pulseState="Sikkim"
            />
            <div style={{ fontSize: 22, fontWeight: 800, color: STHDR_COLORS.gold, letterSpacing: 1.3 }}>
              SIKKIM HIGHLIGHTED
            </div>
          </div>
        </div>

        {/* Taller Authentic Photo Strip */}
        <div style={{ marginTop: 34, display: "flex", gap: 20 }}>
          <div
            style={{
              flex: 1,
              height: 365,
              borderRadius: 26,
              overflow: "hidden",
              position: "relative",
              border: "2px solid rgba(255,255,255,0.26)",
              boxShadow: "0 16px 38px rgba(0,0,0,0.6)",
            }}
          >
            <Img src={staticFile(IMG("sikkim_himalaya_hero.jpg"))} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, transparent 52%, rgba(12,10,8,0.90) 100%)", display: "flex", alignItems: "flex-end", padding: 18 }}>
              <span style={{ fontSize: 23, fontWeight: 800, color: STHDR_COLORS.white }}>Sikkim • Eastern Himalayas</span>
            </div>
          </div>
          <div
            style={{
              flex: 1,
              height: 365,
              borderRadius: 26,
              overflow: "hidden",
              position: "relative",
              border: "2px solid rgba(255,255,255,0.26)",
              boxShadow: "0 16px 38px rgba(0,0,0,0.6)",
            }}
          >
            <Img src={staticFile(IMG("sikkim_chukey_dance.jpg"))} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 20%" }} />
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, transparent 52%, rgba(12,10,8,0.90) 100%)", display: "flex", alignItems: "flex-end", padding: 18 }}>
              <span style={{ fontSize: 23, fontWeight: 800, color: STHDR_COLORS.gold }}>Scheduled Tribe Communities</span>
            </div>
          </div>
        </div>
      </div>
    </SceneShell>
  );
};

/** SCENE 03 – ST-HDR 2025 OVERVIEW (Expanded y: 112..1400) */
export const Scene3Overview: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const facts = [
    { icon: Award, label: "EDITION", val: "Inaugural (1st)", color: STHDR_COLORS.gold },
    { icon: Building2, label: "PREPARED BY", val: "Ministry of Tribal Affairs (MoTA) & Institute for Human Development (IHD)", color: STHDR_COLORS.cyan },
    { icon: Users, label: "ASSESSMENT", val: "Human development status of Scheduled Tribe communities", color: STHDR_COLORS.teal },
    { icon: Calendar, label: "DATA PERIOD", val: "2019–21", color: STHDR_COLORS.gold },
    { icon: MapPin, label: "COVERAGE", val: "22 States", color: STHDR_COLORS.emerald },
  ];

  const overviewHighlight = ["Sikkim", "Mizoram", "Manipur", "Himachal Pradesh", "Assam", "Madhya Pradesh", "Bihar", "Odisha", "Rajasthan", "Jharkhand"];

  return (
    <SceneShell bg={STHDR_COLORS.overviewBg}>
      <KenBurnsPhoto
        src={IMG("sikkim_village.jpg")}
        durationFrames={durationFrames}
        zoomFrom={1.03}
        zoomTo={1.13}
        panXFrom={12}
        panXTo={-10}
        filter="contrast(1.08) saturate(1.16) brightness(0.66)"
        overlayGradient="linear-gradient(180deg, rgba(11,24,26,0.66) 0%, rgba(11,24,26,0.34) 44%, rgba(11,24,26,0.68) 76%, rgba(11,24,26,0.88) 100%)"
        particleColorA={STHDR_COLORS.teal}
        particleColorB={STHDR_COLORS.gold}
      />

      <div style={{ ...COL_STYLE, top: 112 }}>
        <h2
          style={{
            margin: 0,
            fontFamily: STHDR_FONTS.display,
            fontSize: 64,
            fontWeight: 900,
            color: STHDR_COLORS.white,
            letterSpacing: 0.6,
            textShadow: "0 6px 24px rgba(0,0,0,0.85)",
          }}
        >
          REPORT <span style={{ color: STHDR_COLORS.teal }}>AT A GLANCE</span>
        </h2>

        {/* Expanded 2019–21 Timeline Bar + 22 States Mini Map */}
        <div
          style={{
            marginTop: 28,
            display: "flex",
            gap: 18,
            alignItems: "center",
            padding: "28px 26px",
            borderRadius: 28,
            background: "rgba(9, 24, 26, 0.88)",
            border: `2.5px solid ${STHDR_COLORS.teal}`,
            boxShadow: "0 16px 40px rgba(0,0,0,0.58)",
          }}
        >
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 21, fontWeight: 800, color: STHDR_COLORS.teal, letterSpacing: 1.8 }}>
              ASSESSMENT TIMELINE
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 14 }}>
              <span style={{ fontFamily: STHDR_FONTS.display, fontSize: 48, fontWeight: 900, color: STHDR_COLORS.gold }}>2019</span>
              <div style={{ flex: 1, height: 14, borderRadius: 99, backgroundColor: "rgba(255,255,255,0.16)", overflow: "hidden" }}>
                <div
                  style={{
                    width: `${interpolate(frame, [4, 34], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}%`,
                    height: "100%",
                    background: `linear-gradient(90deg, ${STHDR_COLORS.gold}, ${STHDR_COLORS.cyan})`,
                    borderRadius: 99,
                  }}
                />
              </div>
              <span style={{ fontFamily: STHDR_FONTS.display, fontSize: 48, fontWeight: 900, color: STHDR_COLORS.cyan }}>2021</span>
            </div>
            <div style={{ marginTop: 18, display: "flex", gap: 14 }}>
              <div style={{ padding: "12px 20px", borderRadius: 16, backgroundColor: "rgba(34,197,94,0.22)", border: `2px solid ${STHDR_COLORS.emerald}` }}>
                <span style={{ fontSize: 36, fontWeight: 900, color: STHDR_COLORS.emerald }}>22</span>{" "}
                <span style={{ fontSize: 22, fontWeight: 800, color: STHDR_COLORS.white }}>STATES</span>
              </div>
              <div style={{ padding: "12px 20px", borderRadius: 16, backgroundColor: "rgba(252,211,77,0.20)", border: `2px solid ${STHDR_COLORS.gold}` }}>
                <span style={{ fontSize: 36, fontWeight: 900, color: STHDR_COLORS.gold }}>1st</span>{" "}
                <span style={{ fontSize: 22, fontWeight: 800, color: STHDR_COLORS.white }}>EDITION</span>
              </div>
            </div>
          </div>
          <div style={{ width: 225, height: 260, flexShrink: 0 }}>
            <SthdrIndiaMap
              width={225}
              height={260}
              mode="india"
              defaultFill="rgba(32, 66, 68, 0.72)"
              coverageFill="rgba(45, 212, 191, 0.78)"
              coverageStates={overviewHighlight}
            />
          </div>
        </div>

        {/* All 5 Official Overview Facts — Expanded Tall Rows */}
        <div style={{ marginTop: 28, display: "flex", flexDirection: "column", gap: 20 }}>
          {facts.map((item, i) => {
            const p = spring({ frame: Math.max(0, frame - 6 - i * 5), fps, config: { damping: 16, stiffness: 120 } });
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 22,
                  padding: "28px 26px",
                  borderRadius: 24,
                  backgroundColor: "rgba(10, 22, 24, 0.88)",
                  border: `2px solid ${item.color}75`,
                  boxShadow: "0 12px 28px rgba(0,0,0,0.48)",
                  opacity: p,
                  transform: `translateX(${interpolate(p, [0, 1], [-26, 0])}px)`,
                }}
              >
                <div
                  style={{
                    width: 70,
                    height: 70,
                    borderRadius: 20,
                    backgroundColor: `${item.color}24`,
                    border: `2.5px solid ${item.color}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <Icon size={36} color={item.color} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 20, fontWeight: 900, letterSpacing: 1.8, color: item.color }}>
                    {item.label}
                  </div>
                  <div
                    style={{
                      fontFamily: STHDR_FONTS.display,
                      fontSize: 33,
                      fontWeight: 800,
                      color: STHDR_COLORS.white,
                      lineHeight: 1.22,
                      marginTop: 4,
                    }}
                  >
                    {item.val}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </SceneShell>
  );
};

/** SCENE 04 – TOP-PERFORMING STATES (Expanded y: 108..1410) */
export const Scene4TopStates: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const states = [
    { rank: 1, name: "Sikkim", score: 0.89, color: STHDR_COLORS.gold, appear: 8 },
    { rank: 2, name: "Mizoram", score: 0.88, color: STHDR_COLORS.cyan, appear: 26 },
    { rank: 3, name: "Manipur", score: 0.87, color: STHDR_COLORS.teal, appear: 44 },
    { rank: 4, name: "Himachal Pradesh", score: 0.85, color: STHDR_COLORS.emerald, appear: 62 },
    { rank: 5, name: "Assam", score: 0.84, color: STHDR_COLORS.stateGold, appear: 80 },
  ];

  return (
    <SceneShell bg={STHDR_COLORS.topStatesBg}>
      <KenBurnsPhoto
        src={IMG("gangtok_aerial.jpg")}
        durationFrames={durationFrames}
        zoomFrom={1.02}
        zoomTo={1.12}
        panYFrom={6}
        panYTo={-14}
        filter="contrast(1.06) saturate(1.12) brightness(0.48)"
        overlayGradient="linear-gradient(180deg, rgba(18,16,14,0.68) 0%, rgba(18,16,14,0.44) 45%, rgba(18,16,14,0.84) 100%)"
        particleColorA={STHDR_COLORS.gold}
        particleColorB={STHDR_COLORS.cyan}
      />

      <div style={{ ...COL_STYLE, top: 108 }}>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 14 }}>
          <h2
            style={{
              margin: 0,
              fontFamily: STHDR_FONTS.display,
              fontSize: 58,
              fontWeight: 900,
              color: STHDR_COLORS.white,
              textShadow: "0 6px 24px rgba(0,0,0,0.85)",
            }}
          >
            TOP 5 <span style={{ color: STHDR_COLORS.gold }}>STATES</span>
          </h2>
          <span style={{ fontSize: 21, fontWeight: 800, color: STHDR_COLORS.cyan, letterSpacing: 1.4, marginBottom: 6 }}>
            ST-HDR SCORE
          </span>
        </div>

        {/* Crisp Animated India Map — Sized so Row #5 clears 1490px subtitles by >120px! */}
        <div
          style={{
            width: "100%",
            height: 490,
            borderRadius: 28,
            background: "rgba(12, 13, 18, 0.68)",
            backdropFilter: "blur(6px)",
            border: `1.5px solid rgba(252,211,77,0.40)`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 18px 46px rgba(0,0,0,0.58)",
            marginBottom: 20,
            transform: `perspective(1200px) rotateX(${interpolate(spring({ frame, fps, config: { damping: 16, stiffness: 85 } }), [0, 1], [8, 0])}deg)`,
          }}
        >
          <SthdrIndiaMap
            width={500}
            height={468}
            mode="india"
            defaultFill="rgba(38, 36, 36, 0.88)"
            pulseState="Sikkim"
            showTop5Pins={true}
            labelFontSize={17}
            highlights={states.map((s) => ({
              name: s.name,
              fill: s.color,
              stroke: STHDR_COLORS.white,
              rank: s.rank,
              appearFrame: s.appear,
            }))}
          />
        </div>

        {/* Expanded 5-Row Leaderboard — Whisper-Synced Active-Speaker Spotlighting */}
        <div style={{ display: "flex", flexDirection: "column", gap: 13 }}>
          {states.map((st, idx) => {
            const p = spring({
              frame: Math.max(0, frame - st.appear),
              fps,
              config: { damping: 15, stiffness: 115 },
            });
            // Exact Whisper spoken windows relative to Scene 04 start (28.30s)
            const localSec = frame / fps;
            const activeBeat =
              localSec < 3.65 ? 0 :
              localSec < 5.75 ? 1 :
              localSec < 8.25 ? 2 :
              localSec < 12.05 ? 3 :
              localSec < 14.95 ? 4 : -1;
            const isSpeakingThis = activeBeat === idx;
            const settleAll = activeBeat === -1;
            const barPct = ((st.score - 0.70) / 0.22) * 100 * p;
            const isFirst = st.rank === 1;
            const spotScale = isSpeakingThis ? 1.018 : 1.0;
            const rowOpacity = settleAll
              ? interpolate(p, [0, 1], [0.25, 1])
              : isSpeakingThis
                ? 1
                : interpolate(p, [0, 1], [0.25, 0.72]);
            return (
              <div
                key={st.name}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 18,
                  padding: isFirst ? "19px 22px" : "15px 22px",
                  borderRadius: 20,
                  background: isFirst
                    ? "linear-gradient(90deg, rgba(252,211,77,0.34), rgba(24,18,12,0.92))"
                    : isSpeakingThis
                      ? `linear-gradient(90deg, ${st.color}2e, rgba(14,16,20,0.94))`
                      : "rgba(14, 16, 20, 0.88)",
                  border: `${isFirst || isSpeakingThis ? 3 : 2}px solid ${isFirst ? STHDR_COLORS.gold : isSpeakingThis ? st.color : `${st.color}70`}`,
                  boxShadow: isSpeakingThis
                    ? `0 12px 34px ${st.color}44`
                    : isFirst
                      ? "0 12px 32px rgba(252,211,77,0.24)"
                      : "0 8px 20px rgba(0,0,0,0.45)",
                  opacity: rowOpacity,
                  transform: `translateX(${interpolate(p, [0, 1], [-28, 0])}px) scale(${spotScale})`,
                }}
              >
                <div
                  style={{
                    width: 54,
                    height: 54,
                    borderRadius: 15,
                    backgroundColor: isFirst ? STHDR_COLORS.gold : `${st.color}25`,
                    border: `2.5px solid ${st.color}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: STHDR_FONTS.display,
                    fontSize: 31,
                    fontWeight: 900,
                    color: isFirst ? "#14100B" : st.color,
                    flexShrink: 0,
                  }}
                >
                  {st.rank}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 8 }}>
                    <span
                      style={{
                        fontFamily: STHDR_FONTS.display,
                        fontSize: isFirst ? 34 : 30,
                        fontWeight: 900,
                        color: isFirst ? STHDR_COLORS.gold : STHDR_COLORS.white,
                        letterSpacing: 0.4,
                      }}
                    >
                      {st.name.toUpperCase()}
                    </span>
                    <span
                      style={{
                        fontFamily: STHDR_FONTS.display,
                        fontSize: isFirst ? 40 : 35,
                        fontWeight: 900,
                        color: st.color,
                      }}
                    >
                      {st.score.toFixed(2)}
                    </span>
                  </div>
                  <div style={{ height: 14, borderRadius: 99, backgroundColor: "rgba(255,255,255,0.12)", overflow: "hidden" }}>
                    <div
                      style={{
                        width: `${Math.min(100, Math.max(8, barPct))}%`,
                        height: "100%",
                        borderRadius: 99,
                        backgroundColor: st.color,
                        boxShadow: isFirst ? `0 0 12px ${st.color}` : undefined,
                      }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </SceneShell>
  );
};

/** SCENE 05 – KEY DEVELOPMENT PARAMETERS (3 Massive Full-Width Bands y: 108..1430) */
export const Scene5Parameters: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const bands = [
    {
      num: "01",
      title: "HEALTH",
      desc: "Health and life-related indicators",
      img: "health_northeast_india.jpg",
      accent: STHDR_COLORS.emerald,
      icon: HeartPulse,
      panDir: 1,
      delay: 4,
    },
    {
      num: "02",
      title: "EDUCATION",
      desc: "Educational attainment and schooling access",
      img: "education_sikkim_classroom.jpg",
      accent: STHDR_COLORS.cyan,
      icon: BookOpen,
      panDir: -1,
      delay: 24,
    },
    {
      num: "03",
      title: "LIVELIHOOD",
      desc: "Economic conditions and living standards",
      img: "livelihood_sikkim_farming.jpg",
      accent: STHDR_COLORS.gold,
      icon: Sprout,
      panDir: 1,
      delay: 44,
    },
  ];

  return (
    <SceneShell bg={STHDR_COLORS.paramsBg}>
      <div style={{ ...COL_STYLE, top: 108 }}>
        <h2
          style={{
            margin: 0,
            fontFamily: STHDR_FONTS.display,
            fontSize: 64,
            fontWeight: 900,
            color: STHDR_COLORS.white,
            textShadow: "0 6px 24px rgba(0,0,0,0.85)",
          }}
        >
          3 CORE <span style={{ color: STHDR_COLORS.gold }}>PILLARS</span>
        </h2>
      </div>

      {/* Three Huge Full-Width Edge-to-Edge Bands (395px each -> 205..1430px) */}
      <div
        style={{
          position: "absolute",
          top: 205,
          left: 0,
          right: 0,
          display: "flex",
          flexDirection: "column",
          gap: 20,
          zIndex: 20,
        }}
      >
        {bands.map((b, bIdx) => {
          const p = spring({ frame: Math.max(0, frame - b.delay), fps, config: { damping: 16, stiffness: 110 } });
          const panX = interpolate(frame, [0, durationFrames], [-18 * b.panDir, 18 * b.panDir]);
          const zoom = interpolate(frame, [0, durationFrames], [1.03, 1.12]);
          const Icon = b.icon;
          // Exact Whisper-synced active-speaker spotlight across Health / Education / Livelihood (Scene 5 starts 44.16s)
          const localSec = frame / fps;
          const activeBand =
            localSec < 3.0 ? -1 :
            localSec < 3.75 ? 0 :
            localSec < 4.55 ? 1 :
            localSec < 5.45 ? 2 :
            localSec < 7.20 ? 0 :
            localSec < 9.75 ? 1 :
            localSec < 11.40 ? 2 : -1;
          const isSpot = activeBand === bIdx;
          const isDim = activeBand !== -1 && activeBand !== bIdx;

          return (
            <div
              key={b.title}
              style={{
                position: "relative",
                width: "100%",
                height: 395,
                overflow: "hidden",
                borderTop: `${isSpot ? 4 : 3}px solid ${b.accent}`,
                borderBottom: `${isSpot ? 4 : 3}px solid ${b.accent}`,
                opacity: p * (isDim ? 0.50 : 1.0),
                transform: `translateY(${interpolate(p, [0, 1], [32, 0])}px) scale(${isSpot ? 1.015 : 1})`,
                boxShadow: isSpot ? `0 0 42px ${b.accent}66, 0 18px 40px rgba(0,0,0,0.7)` : "0 18px 40px rgba(0,0,0,0.65)",
              }}
            >
              <Img
                src={staticFile(IMG(b.img))}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: b.num === "02" ? "center 46%" : "center 36%",
                  transform: `scale(${zoom}) translateX(${panX}px)`,
                  filter:
                    b.num === "02"
                      ? "contrast(1.12) saturate(1.18) brightness(0.95)"
                      : "contrast(1.08) saturate(1.16) brightness(0.84)",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background: `linear-gradient(90deg, rgba(10,16,14,0.88) 0%, rgba(10,16,14,0.56) 48%, rgba(10,16,14,0.12) 100%)`,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  padding: `0 ${STHDR_SAFE.right}px 0 ${STHDR_SAFE.left}px`,
                  display: "flex",
                  alignItems: "center",
                  gap: 28,
                }}
              >
                <div
                  style={{
                    width: 118,
                    height: 118,
                    borderRadius: 28,
                    backgroundColor: "rgba(10, 16, 16, 0.88)",
                    border: `3.5px solid ${b.accent}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: `0 0 28px ${b.accent}55`,
                    flexShrink: 0,
                  }}
                >
                  <Icon size={60} color={b.accent} />
                </div>
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      fontFamily: STHDR_FONTS.mono,
                      fontSize: 24,
                      fontWeight: 900,
                      color: b.accent,
                      letterSpacing: 2.2,
                    }}
                  >
                    PARAMETER {b.num}
                  </div>
                  <div
                    style={{
                      fontFamily: STHDR_FONTS.display,
                      fontSize: 66,
                      fontWeight: 900,
                      color: STHDR_COLORS.white,
                      lineHeight: 1.05,
                      textShadow: "0 4px 16px rgba(0,0,0,0.85)",
                    }}
                  >
                    {b.title}
                  </div>
                  <div
                    style={{
                      fontFamily: STHDR_FONTS.body,
                      fontSize: 32,
                      fontWeight: 700,
                      color: STHDR_COLORS.ivory,
                      marginTop: 10,
                      lineHeight: 1.25,
                      textShadow: "0 2px 10px rgba(0,0,0,0.9)",
                    }}
                  >
                    {b.desc}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Atmospheric mountain backdrop beneath subtitle zone */}
      <Img
        src={staticFile(IMG("sikkim_himalaya_hero.jpg"))}
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          width: "100%",
          height: 540,
          objectFit: "cover",
          opacity: 0.36,
          zIndex: 5,
        }}
      />
    </SceneShell>
  );
};

/** SCENE 06 – SIKKIM PERFORMANCE (Expanded y: 120..1360) */
export const Scene6Sikkim: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardP = spring({ frame: Math.max(0, frame - 14), fps, config: { damping: 15, stiffness: 105 } });
  const rankAnim = Math.max(1, Math.round(interpolate(cardP, [0, 1], [31, 9])));

  return (
    <SceneShell bg={STHDR_COLORS.sikkimBg}>
      <KenBurnsPhoto
        src={IMG("sikkim_himalaya_hero.jpg")}
        durationFrames={durationFrames}
        zoomFrom={1.03}
        zoomTo={1.14}
        panXFrom={-10}
        panXTo={12}
        filter="contrast(1.08) saturate(1.16) brightness(0.62)"
        overlayGradient="linear-gradient(180deg, rgba(12,22,29,0.68) 0%, rgba(12,22,29,0.30) 44%, rgba(12,22,29,0.70) 76%, rgba(12,22,29,0.90) 100%)"
        particleColorA={STHDR_COLORS.cyan}
        particleColorB={STHDR_COLORS.gold}
      />

      <div style={{ ...COL_STYLE, top: 118 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 18 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 27, fontWeight: 800, color: STHDR_COLORS.gold, letterSpacing: 2.0 }}>
              OVERALL SCORE: 0.89
            </div>
            <h2
              style={{
                margin: "6px 0 0",
                fontFamily: STHDR_FONTS.display,
                fontSize: 66,
                fontWeight: 900,
                lineHeight: 1.04,
                color: STHDR_COLORS.white,
                textShadow: "0 8px 28px rgba(0,0,0,0.88)",
              }}
            >
              SIKKIM
              <br />
              <span style={{ color: STHDR_COLORS.cyan }}>PROFILE</span>
            </h2>
          </div>
          <div
            style={{
              width: 240,
              height: 256,
              borderRadius: 28,
              padding: "12px 10px 10px",
              backgroundColor: "rgba(12, 22, 29, 0.88)",
              border: `2.5px solid ${STHDR_COLORS.borderGold}`,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "space-between",
              boxShadow: "0 14px 36px rgba(0,0,0,0.58)",
              flexShrink: 0,
            }}
          >
            <SthdrIndiaMap
              width={220}
              height={210}
              mode="sikkim-zoom"
            />
            <span style={{ fontSize: 16, fontWeight: 900, color: STHDR_COLORS.cyan, letterSpacing: 1.8 }}>
              SIKKIM MAP
            </span>
          </div>
        </div>

        <GoldDivider width={290} align="left" delay={6} colorA={STHDR_COLORS.cyan} colorB={STHDR_COLORS.gold} />

        {/* Twin Giant Radial Gauges */}
        <div
          style={{
            marginTop: 32,
            display: "flex",
            justifyContent: "space-around",
            alignItems: "center",
            padding: "56px 16px",
            borderRadius: 32,
            background: "rgba(10, 19, 26, 0.72)",
            backdropFilter: "blur(6px)",
            border: `1.5px solid rgba(56,189,248,0.38)`,
            boxShadow: "0 20px 50px rgba(0,0,0,0.58)",
            transform: `perspective(1200px) rotateX(${interpolate(cardP, [0, 1], [6, 0])}deg)`,
          }}
        >
          <RadialGauge
            value={79.2}
            label="HEALTH SCORE"
            sublabel="Life & Healthcare"
            color={STHDR_COLORS.emerald}
            size={294}
            delay={6}
          />
          <div style={{ width: 2, height: 280, backgroundColor: "rgba(255,255,255,0.16)" }} />
          <RadialGauge
            value={79.8}
            label="LIVELIHOOD SCORE"
            sublabel="Income & Standards"
            color={STHDR_COLORS.gold}
            size={294}
            delay={12}
          />
        </div>

        {/* Expanded Education Rank Card */}
        <div
          style={{
            marginTop: 36,
            padding: "48px 30px",
            borderRadius: 32,
            background: "linear-gradient(135deg, rgba(16,32,44,0.80), rgba(10,18,26,0.78))",
            backdropFilter: "blur(6px)",
            border: `1.8px solid rgba(252,211,77,0.55)`,
            boxShadow: "0 20px 52px rgba(0,0,0,0.60)",
            opacity: cardP,
            transform: `perspective(1200px) rotateX(${interpolate(cardP, [0, 1], [10, 0])}deg) translateY(${interpolate(cardP, [0, 1], [26, 0])}px)`,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
            <div
              style={{
                width: 192,
                height: 210,
                borderRadius: 26,
                backgroundColor: "rgba(252,211,77,0.18)",
                border: `3px solid ${STHDR_COLORS.gold}`,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <span style={{ fontSize: 22, fontWeight: 800, color: STHDR_COLORS.muted, letterSpacing: 1.4 }}>
                RANK
              </span>
              <span
                style={{
                  fontFamily: STHDR_FONTS.display,
                  fontSize: 102,
                  fontWeight: 900,
                  color: STHDR_COLORS.rankYellow,
                  lineHeight: 0.95,
                }}
              >
                {rankAnim}
                <sup style={{ fontSize: 38, fontWeight: 800 }}>th</sup>
              </span>
            </div>

            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <BookOpen size={30} color={STHDR_COLORS.cyan} />
                <span style={{ fontSize: 24, fontWeight: 900, color: STHDR_COLORS.cyan, letterSpacing: 1.6 }}>
                  EDUCATION RANK
                </span>
              </div>
              <div style={{ fontFamily: STHDR_FONTS.display, fontSize: 42, fontWeight: 900, color: STHDR_COLORS.white, marginTop: 12, lineHeight: 1.15 }}>
                9th among <span style={{ color: STHDR_COLORS.gold }}>31 States and UTs</span>
              </div>
              <div style={{ marginTop: 28 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 19, fontWeight: 800, color: STHDR_COLORS.muted, marginBottom: 10 }}>
                  <span>#31</span>
                  <span style={{ color: STHDR_COLORS.gold }}>#9 Sikkim (Top 29%)</span>
                  <span>#1</span>
                </div>
                <div style={{ height: 20, borderRadius: 99, backgroundColor: "rgba(255,255,255,0.14)", position: "relative" }}>
                  <div
                    style={{
                      position: "absolute",
                      left: 0,
                      top: 0,
                      bottom: 0,
                      width: `${((31 - 9 + 1) / 31) * 100 * cardP}%`,
                      borderRadius: 99,
                      background: `linear-gradient(90deg, ${STHDR_COLORS.cyan}, ${STHDR_COLORS.gold})`,
                    }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      left: `${((31 - 9 + 1) / 31) * 100 * cardP}%`,
                      top: -6,
                      width: 32,
                      height: 32,
                      borderRadius: "50%",
                      backgroundColor: STHDR_COLORS.gold,
                      border: "3px solid #111",
                      transform: "translateX(-50%)",
                      boxShadow: `0 0 14px ${STHDR_COLORS.gold}`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SceneShell>
  );
};

/** SCENE 07 – REGIONAL & DEVELOPMENT FINDINGS (Expanded y: 112..1395) */
export const Scene7Regional: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const chartP = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 16, stiffness: 90 } });
  const lowP = spring({ frame: Math.max(0, frame - 20), fps, config: { damping: 15, stiffness: 100 } });

  const lowestStates = [
    { name: "Madhya Pradesh", score: 0.66 },
    { name: "Bihar", score: 0.67 },
    { name: "Odisha", score: 0.69 },
    { name: "Rajasthan", score: 0.70 },
    { name: "Jharkhand", score: 0.70 },
  ];

  const mpiDecline = (66.4 * chartP).toFixed(1);
  const ratioDecline = (52.5 * chartP).toFixed(1);

  return (
    <SceneShell bg={STHDR_COLORS.regionalBg}>
      <KenBurnsPhoto
        src={IMG("northeast_community.jpg")}
        durationFrames={durationFrames}
        zoomFrom={1.02}
        zoomTo={1.12}
        panXFrom={-10}
        panXTo={10}
        filter="contrast(1.08) saturate(1.14) brightness(0.52)"
        overlayGradient="linear-gradient(180deg, rgba(17,22,18,0.68) 0%, rgba(17,22,18,0.44) 45%, rgba(17,22,18,0.82) 80%, rgba(17,22,18,0.92) 100%)"
        particleColorA={STHDR_COLORS.emerald}
        particleColorB={STHDR_COLORS.gold}
      />

      <div style={{ ...COL_STYLE, top: 112 }}>
        {/* Top Row: Expanded Northeast Map + Tall MPI Poverty Chart */}
        <div style={{ display: "flex", gap: 18, height: 690, alignItems: "stretch" }}>
          <div
            style={{
              flex: 1.04,
              borderRadius: 28,
              padding: "26px 14px 24px",
              backgroundColor: "rgba(10, 22, 16, 0.88)",
              border: `2.5px solid ${STHDR_COLORS.emerald}`,
              boxShadow: "0 16px 40px rgba(0,0,0,0.58)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div style={{ fontSize: 22, fontWeight: 900, color: STHDR_COLORS.gold, letterSpacing: 1.6, textAlign: "center" }}>
              NORTHEAST INDIA
            </div>
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", margin: "10px 0" }}>
              <SthdrIndiaMap width={396} height={460} mode="northeast" />
            </div>
            <div
              style={{
                padding: "16px 14px",
                borderRadius: 18,
                backgroundColor: "rgba(252,211,77,0.18)",
                border: `2px solid ${STHDR_COLORS.gold}`,
                textAlign: "center",
              }}
            >
              <span style={{ fontSize: 38, fontWeight: 900, color: STHDR_COLORS.gold }}>7</span>{" "}
              <span style={{ fontSize: 23, fontWeight: 800, color: STHDR_COLORS.white }}>OF 8 NE STATES</span>
              <div style={{ fontSize: 19, fontWeight: 800, color: STHDR_COLORS.emerald, letterSpacing: 1 }}>
                FEATURED IN TOP 10
              </div>
            </div>
          </div>

          <div
            style={{
              flex: 0.96,
              borderRadius: 28,
              padding: "28px 22px 26px",
              backgroundColor: "rgba(14, 18, 16, 0.90)",
              border: `2.5px solid ${STHDR_COLORS.cyan}`,
              boxShadow: "0 16px 40px rgba(0,0,0,0.58)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <TrendingDown size={28} color={STHDR_COLORS.emerald} />
              <span style={{ fontSize: 19, fontWeight: 900, color: STHDR_COLORS.cyan, letterSpacing: 1.0 }}>
                2005–06 TO 2019–21
              </span>
            </div>

            <div>
              <div style={{ fontSize: 21, fontWeight: 800, color: STHDR_COLORS.ivory, lineHeight: 1.2 }}>
                MULTIDIMENSIONAL POVERTY
              </div>
              <div style={{ fontFamily: STHDR_FONTS.display, fontSize: 66, fontWeight: 900, color: STHDR_COLORS.emerald, lineHeight: 1.05, marginTop: 8 }}>
                -{mpiDecline}%
              </div>
              <svg width="100%" height="180" viewBox="0 0 320 180" style={{ marginTop: 12 }}>
                <defs>
                  <linearGradient id="mpi-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={STHDR_COLORS.emerald} stopOpacity="0.38" />
                    <stop offset="100%" stopColor={STHDR_COLORS.emerald} stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                <path d="M 18 20 Q 115 44, 180 88 T 302 128 L 302 146 L 18 146 Z" fill="url(#mpi-fill)" opacity={chartP} />
                <path d="M 18 20 Q 115 44, 180 88 T 302 128" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth={6} />
                <path
                  d="M 18 20 Q 115 44, 180 88 T 302 128"
                  fill="none"
                  stroke={STHDR_COLORS.emerald}
                  strokeWidth={8}
                  strokeLinecap="round"
                  strokeDasharray="360"
                  strokeDashoffset={360 * (1 - chartP)}
                />
                <circle cx={18} cy={20} r={8} fill={STHDR_COLORS.white} />
                <circle cx={302} cy={128} r={9} fill={STHDR_COLORS.emerald} opacity={chartP} />
                <text x={18} y={170} fontSize={18} fontWeight={800} fill={STHDR_COLORS.muted}>2005–06</text>
                <text x={302} y={170} textAnchor="end" fontSize={18} fontWeight={800} fill={STHDR_COLORS.emerald}>2019–21</text>
              </svg>
            </div>

            <div style={{ borderTop: "1.8px solid rgba(255,255,255,0.14)", paddingTop: 20 }}>
              <div style={{ fontSize: 21, fontWeight: 800, color: STHDR_COLORS.ivory }}>POVERTY RATIO DECLINE</div>
              <div style={{ fontFamily: STHDR_FONTS.display, fontSize: 64, fontWeight: 900, color: STHDR_COLORS.cyan, lineHeight: 1.05, marginTop: 6 }}>
                -{ratioDecline}%
              </div>
              <div style={{ height: 20, borderRadius: 99, backgroundColor: "rgba(255,255,255,0.14)", marginTop: 14, overflow: "hidden" }}>
                <div style={{ width: `${52.5 * chartP}%`, height: "100%", borderRadius: 99, backgroundColor: STHDR_COLORS.cyan }} />
              </div>
            </div>
          </div>
        </div>

        {/* Expanded Bottom Panel: Lowest-Ranked States */}
        <div
          style={{
            marginTop: 34,
            padding: "40px 28px",
            borderRadius: 30,
            backgroundColor: "rgba(20, 15, 16, 0.90)",
            border: `2.5px solid ${STHDR_COLORS.coral}99`,
            boxShadow: "0 18px 44px rgba(0,0,0,0.62)",
            opacity: lowP,
            transform: `translateY(${interpolate(lowP, [0, 1], [24, 0])}px)`,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
            <span style={{ fontFamily: STHDR_FONTS.display, fontSize: 32, fontWeight: 900, color: STHDR_COLORS.coral, letterSpacing: 1.4 }}>
              LOWEST-RANKED STATES
            </span>
            <span style={{ fontSize: 20, fontWeight: 800, color: STHDR_COLORS.muted }}>ST-HDR SCORE</span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            {lowestStates.map((st, idx) => {
              const barW = ((st.score - 0.55) / 0.35) * 100 * lowP;
              return (
                <div key={st.name} style={{ display: "flex", alignItems: "center", gap: 18 }}>
                  <div style={{ width: 260, fontFamily: STHDR_FONTS.display, fontSize: 30, fontWeight: 800, color: STHDR_COLORS.white }}>
                    {st.name}
                  </div>
                  <div style={{ flex: 1, height: 28, borderRadius: 99, backgroundColor: "rgba(255,255,255,0.10)", overflow: "hidden" }}>
                    <div
                      style={{
                        width: `${Math.max(12, barW)}%`,
                        height: "100%",
                        borderRadius: 99,
                        background: idx === 0 ? STHDR_COLORS.coral : "rgba(248, 113, 113, 0.80)",
                      }}
                    />
                  </div>
                  <div style={{ width: 84, textAlign: "right", fontFamily: STHDR_FONTS.display, fontSize: 34, fontWeight: 900, color: STHDR_COLORS.coral }}>
                    {st.score.toFixed(2)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </SceneShell>
  );
};

/** SCENE 08 – ABOUT IHD (Expanded y: 120..1290) */
export const Scene8IHD: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const p1 = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 14, stiffness: 100 } });
  const p2 = spring({ frame: Math.max(0, frame - 12), fps, config: { damping: 15, stiffness: 105 } });

  return (
    <SceneShell bg={STHDR_COLORS.ihdBg}>
      <KenBurnsPhoto
        src={IMG("ihd_new_delhi.jpg")}
        durationFrames={durationFrames}
        zoomFrom={1.0}
        zoomTo={1.12}
        panXFrom={10}
        panXTo={-10}
        filter="contrast(1.08) saturate(1.10) brightness(0.68)"
        overlayGradient="linear-gradient(180deg, rgba(24,19,14,0.66) 0%, rgba(24,19,14,0.32) 44%, rgba(24,19,14,0.72) 78%, rgba(24,19,14,0.92) 100%)"
        particleColorA={STHDR_COLORS.stateGold}
        particleColorB={STHDR_COLORS.cyan}
      />

      <div style={{ ...COL_STYLE, top: 120 }}>
        <div style={{ opacity: p1, transform: `translateY(${interpolate(p1, [0, 1], [24, 0])}px)` }}>
          <div style={{ fontSize: 26, fontWeight: 800, color: STHDR_COLORS.stateGold, letterSpacing: 2.2 }}>
            CO-AUTHOR OF ST-HDR 2025
          </div>
          <h2
            style={{
              margin: "12px 0 0",
              fontFamily: STHDR_FONTS.display,
              fontSize: 66,
              fontWeight: 900,
              color: STHDR_COLORS.white,
              lineHeight: 1.08,
              textShadow: "0 8px 28px rgba(0,0,0,0.88)",
            }}
          >
            INSTITUTE FOR <span style={{ color: STHDR_COLORS.gold }}>HUMAN DEVELOPMENT</span>
          </h2>
          <GoldDivider width={310} align="left" delay={6} />
        </div>

        {/* Taller Info Stack + Tall India Map Delhi HQ Pin */}
        <div
          style={{
            marginTop: 46,
            display: "flex",
            gap: 20,
            height: 820,
            alignItems: "stretch",
            opacity: p2,
            transform: `perspective(1200px) rotateX(${interpolate(p2, [0, 1], [9, 0])}deg) translateY(${interpolate(p2, [0, 1], [26, 0])}px)`,
          }}
        >
          <div style={{ flex: 1.12, display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 26 }}>
            <div
              style={{
                flex: 1,
                padding: "36px 30px",
                borderRadius: 28,
                backgroundColor: "rgba(22, 17, 12, 0.90)",
                border: `2.5px solid ${STHDR_COLORS.gold}`,
                boxShadow: "0 18px 42px rgba(0,0,0,0.6)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12, color: STHDR_COLORS.cyan, fontSize: 22, fontWeight: 900, letterSpacing: 1.8 }}>
                <Calendar size={28} /> ESTABLISHED
              </div>
              <div style={{ fontFamily: STHDR_FONTS.display, fontSize: 112, fontWeight: 900, color: STHDR_COLORS.gold, lineHeight: 1.0, marginTop: 10 }}>
                1996
              </div>
            </div>

            <div
              style={{
                flex: 1,
                padding: "36px 30px",
                borderRadius: 28,
                backgroundColor: "rgba(22, 17, 12, 0.90)",
                border: `2.5px solid ${STHDR_COLORS.cyan}`,
                boxShadow: "0 18px 42px rgba(0,0,0,0.6)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12, color: STHDR_COLORS.cyan, fontSize: 22, fontWeight: 900, letterSpacing: 1.8 }}>
                <User size={28} /> CHAIRMAN
              </div>
              <div style={{ fontFamily: STHDR_FONTS.display, fontSize: 48, fontWeight: 900, color: STHDR_COLORS.white, marginTop: 12 }}>
                Deepak Nayyar
              </div>
            </div>

            <div
              style={{
                flex: 1,
                padding: "36px 30px",
                borderRadius: 28,
                backgroundColor: "rgba(22, 17, 12, 0.90)",
                border: `2.5px solid ${STHDR_COLORS.stateGold}`,
                boxShadow: "0 18px 42px rgba(0,0,0,0.6)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12, color: STHDR_COLORS.stateGold, fontSize: 22, fontWeight: 900, letterSpacing: 1.8 }}>
                <MapPin size={28} /> HEADQUARTERS
              </div>
              <div style={{ fontFamily: STHDR_FONTS.display, fontSize: 44, fontWeight: 900, color: STHDR_COLORS.white, marginTop: 12 }}>
                New Delhi, Delhi
              </div>
            </div>
          </div>

          <div
            style={{
              flex: 0.88,
              borderRadius: 28,
              padding: "28px 10px",
              backgroundColor: "rgba(14, 14, 16, 0.84)",
              border: `2.5px solid ${STHDR_COLORS.borderGold}`,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "space-between",
              boxShadow: "0 18px 42px rgba(0,0,0,0.6)",
            }}
          >
            <div style={{ fontSize: 20, fontWeight: 900, color: STHDR_COLORS.cyan, letterSpacing: 1.6 }}>
              HEADQUARTERS
            </div>
            <SthdrIndiaMap
              width={340}
              height={590}
              mode="india"
              defaultFill="rgba(48, 38, 28, 0.86)"
              showPinName="Delhi"
              showPinLabel="NEW DELHI"
            />
            <div style={{ fontSize: 21, fontWeight: 800, color: STHDR_COLORS.gold, letterSpacing: 1.3 }}>
              NATIONAL CAPITAL • HQ
            </div>
          </div>
        </div>
      </div>
    </SceneShell>
  );
};

/** SCENE 09 – CAREERSCLOUD OUTRO (Expanded centered y: 240..1120) */
export const Scene9Outro: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const p = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 14, stiffness: 92 } });
  const pulse = 1 + Math.sin(frame * 0.14) * 0.03;

  return (
    <SceneShell bg={STHDR_COLORS.outroBg}>
      <KenBurnsPhoto
        src={IMG("sikkim_twilight_outro.jpg")}
        durationFrames={durationFrames}
        zoomFrom={1.08}
        zoomTo={1.0}
        filter="contrast(1.08) saturate(1.16) brightness(0.62)"
        overlayGradient="linear-gradient(180deg, rgba(21,15,18,0.70) 0%, rgba(21,15,18,0.38) 45%, rgba(21,15,18,0.86) 100%)"
        particleColorA={STHDR_COLORS.gold}
        particleColorB={STHDR_COLORS.saffron}
      />

      <div
        style={{
          ...COL_STYLE,
          top: 290,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          opacity: p,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 14,
            padding: "18px 36px",
            borderRadius: 999,
            backgroundColor: "rgba(252, 211, 77, 0.20)",
            border: `2.5px solid ${STHDR_COLORS.gold}`,
            marginBottom: 56,
            boxShadow: "0 12px 32px rgba(0,0,0,0.5)",
          }}
        >
          <CheckCircle2 size={34} color={STHDR_COLORS.gold} />
          <span style={{ fontFamily: STHDR_FONTS.display, fontSize: 32, fontWeight: 900, color: STHDR_COLORS.gold, letterSpacing: 1.4 }}>
            ST-HDR 2025 • SIKKIM 0.89
          </span>
        </div>

        <BrandLogo variant="dark" height={172} width="auto" shadow={true} />

        <GoldDivider width={380} delay={6} colorA={STHDR_COLORS.gold} colorB={STHDR_COLORS.cyan} />

        <div
          style={{
            marginTop: 48,
            width: "100%",
            padding: "54px 28px",
            borderRadius: 34,
            backgroundColor: "rgba(12, 14, 18, 0.90)",
            border: `3.5px solid ${STHDR_COLORS.gold}`,
            boxShadow: "0 24px 62px rgba(0,0,0,0.72)",
            transform: `scale(${pulse})`,
          }}
        >
          <div
            style={{
              fontFamily: STHDR_FONTS.display,
              fontSize: 54,
              fontWeight: 900,
              letterSpacing: 1.6,
              color: STHDR_COLORS.gold,
              lineHeight: 1.18,
            }}
          >
            FOLLOW CAREERSCLOUD
          </div>
          <div
            style={{
              fontFamily: STHDR_FONTS.display,
              fontSize: 40,
              fontWeight: 800,
              letterSpacing: 1.2,
              color: STHDR_COLORS.white,
              marginTop: 18,
            }}
          >
            FOR MORE CURRENT AFFAIRS
          </div>
        </div>

        {/* Save-for-Exam-Revision Reach Cue */}
        <div
          style={{
            marginTop: 34,
            display: "inline-flex",
            alignItems: "center",
            gap: 12,
            padding: "14px 30px",
            borderRadius: 999,
            backgroundColor: "rgba(56, 189, 248, 0.16)",
            border: `2px solid ${STHDR_COLORS.cyan}`,
            boxShadow: "0 10px 28px rgba(0,0,0,0.45)",
          }}
        >
          <Bookmark size={26} color={STHDR_COLORS.cyan} />
          <span style={{ fontFamily: STHDR_FONTS.display, fontSize: 25, fontWeight: 900, color: STHDR_COLORS.cyan, letterSpacing: 1.8 }}>
            SAVE FOR EXAM REVISION
          </span>
        </div>
      </div>
    </SceneShell>
  );
};
