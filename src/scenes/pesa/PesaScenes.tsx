import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BrandLogo } from "../../components/BrandLogo";
import {
  AccentDivider,
  BroadcastTag,
  FifthScheduleStatesGrid,
  KenBurnsPhoto,
  SceneShell,
} from "../../components/PesaComponents";
import { PESA_COLORS, PESA_FONTS } from "../../theme/pesaPalette";

const IMG = (name: string) => `assets/images/pesa/${name}`;

// Shared symmetric Instagram-safe horizontal margins (left: 96, right: 96 => 888px center column)
const SAFE_LEFT = 96;
const SAFE_RIGHT = 96;

/** SCENE 01 – CAREERSCLOUD INTRO (3s) */
export const Scene1Intro: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoP = spring({ frame, fps, config: { damping: 14, stiffness: 90 } });
  const titleP = spring({ frame: Math.max(0, frame - 10), fps, config: { damping: 16, stiffness: 100 } });
  const fadeOut = interpolate(frame, [durationFrames - 12, durationFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <SceneShell bg={PESA_COLORS.introBg}>
      <KenBurnsPhoto
        src={IMG("tribal_village_landscape.jpg")}
        durationFrames={durationFrames}
        zoomFrom={1.04}
        zoomTo={1.16}
        panYFrom={10}
        panYTo={-18}
        filter="contrast(1.08) saturate(1.18) brightness(0.70)"
        overlayGradient="linear-gradient(180deg, rgba(20,16,11,0.72) 0%, rgba(20,16,11,0.34) 45%, rgba(20,16,11,0.86) 100%)"
        particleColorA={PESA_COLORS.gold}
        particleColorB={PESA_COLORS.saffron}
      />

      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 10,
          background: "linear-gradient(90deg, #FF9933 0%, #FFFFFF 50%, #138808 100%)",
          zIndex: 60,
        }}
      />

      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: `0 ${SAFE_LEFT}px`,
          opacity: fadeOut,
          zIndex: 20,
          transform: "translateY(-60px)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            padding: "12px 28px",
            borderRadius: 999,
            backgroundColor: "rgba(20, 16, 11, 0.80)",
            border: `1.5px solid ${PESA_COLORS.borderGold}`,
            marginBottom: 44,
            opacity: logoP,
          }}
        >
          <div style={{ display: "flex", width: 38, height: 24, borderRadius: 4, overflow: "hidden" }}>
            <div style={{ flex: 1, backgroundColor: "#FF9933" }} />
            <div style={{ flex: 1, backgroundColor: "#FFFFFF" }} />
            <div style={{ flex: 1, backgroundColor: "#138808" }} />
          </div>
          <span
            style={{
              fontFamily: PESA_FONTS.display,
              fontSize: 24,
              fontWeight: 800,
              letterSpacing: 3,
              color: PESA_COLORS.gold,
            }}
          >
            INDIA • 2026
          </span>
        </div>

        <div
          style={{
            transform: `scale(${interpolate(logoP, [0, 1], [0.84, 1])})`,
            opacity: logoP,
            filter: "drop-shadow(0 16px 40px rgba(0,0,0,0.85))",
          }}
        >
          <BrandLogo variant="dark" height={134} width="auto" shadow={false} />
        </div>

        <AccentDivider width={320} delay={8} color={PESA_COLORS.gold} />

        <div
          style={{
            fontFamily: PESA_FONTS.display,
            fontSize: 50,
            fontWeight: 900,
            letterSpacing: 5,
            color: PESA_COLORS.white,
            textAlign: "center",
            textShadow: "0 8px 28px rgba(0,0,0,0.85)",
            opacity: titleP,
            transform: `translateY(${interpolate(titleP, [0, 1], [24, 0])}px)`,
          }}
        >
          CURRENT AFFAIRS
          <br />
          <span style={{ color: PESA_COLORS.gold }}>EXPLAINED</span>
        </div>
      </div>
    </SceneShell>
  );
};

/** SCENE 02 – NATIONAL PESA DAY 2026 ANNOUNCEMENT */
export const Scene2Announcement: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const heroP = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 14, stiffness: 100 } });
  const badgeP = spring({ frame: Math.max(0, frame - 14), fps, config: { damping: 16, stiffness: 110 } });
  const dateP = spring({ frame: Math.max(0, frame - 22), fps, config: { damping: 16, stiffness: 110 } });

  return (
    <SceneShell bg={PESA_COLORS.announceBg}>
      <KenBurnsPhoto
        src={IMG("tribal_community_gathering.jpg")}
        durationFrames={durationFrames}
        zoomFrom={1.0}
        zoomTo={1.12}
        panXFrom={-12}
        panXTo={12}
        filter="contrast(1.08) saturate(1.12) brightness(0.66)"
        overlayGradient="linear-gradient(180deg, rgba(16,24,18,0.74) 0%, rgba(16,24,18,0.34) 40%, rgba(16,24,18,0.72) 72%, rgba(16,24,18,0.92) 100%)"
        particleColorA={PESA_COLORS.gold}
        particleColorB={PESA_COLORS.emerald}
      />

      <BroadcastTag label="30 Years Milestone" accent={PESA_COLORS.gold} />

      <div
        style={{
          position: "absolute",
          top: 280,
          left: SAFE_LEFT,
          right: SAFE_RIGHT,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          zIndex: 20,
        }}
      >
        <div
          style={{
            padding: "24px 48px",
            borderRadius: 30,
            background: "linear-gradient(135deg, rgba(217,154,27,0.30), rgba(252,211,77,0.16))",
            border: `2.5px solid ${PESA_COLORS.gold}`,
            boxShadow: "0 18px 48px rgba(0,0,0,0.55), inset 0 0 28px rgba(252,211,77,0.18)",
            transform: `scale(${interpolate(badgeP, [0, 1], [0.85, 1])})`,
            opacity: badgeP,
            marginBottom: 40,
            width: "100%",
          }}
        >
          <div
            style={{
              fontFamily: PESA_FONTS.display,
              fontSize: 120,
              fontWeight: 900,
              lineHeight: 0.95,
              color: PESA_COLORS.gold,
              textShadow: "0 8px 30px rgba(0,0,0,0.7)",
            }}
          >
            30 YEARS
          </div>
          <div
            style={{
              fontFamily: PESA_FONTS.display,
              fontSize: 27,
              fontWeight: 800,
              letterSpacing: 4,
              color: PESA_COLORS.ivory,
              marginTop: 12,
            }}
          >
            OF PESA ACT • 1996 – 2026
          </div>
        </div>

        <h1
          style={{
            margin: 0,
            fontFamily: PESA_FONTS.display,
            fontSize: 78,
            fontWeight: 900,
            lineHeight: 1.05,
            color: PESA_COLORS.white,
            textShadow: "0 10px 30px rgba(0,0,0,0.85)",
            transform: `translateY(${interpolate(heroP, [0, 1], [28, 0])}px)`,
            opacity: heroP,
          }}
        >
          NATIONAL
          <br />
          <span style={{ color: PESA_COLORS.gold }}>PESA DAY</span> 2026
        </h1>

        <AccentDivider width={280} delay={16} color={PESA_COLORS.gold} />

        <div
          style={{
            marginTop: 26,
            padding: "20px 44px",
            borderRadius: 20,
            backgroundColor: "rgba(10, 18, 14, 0.88)",
            border: `2.5px solid ${PESA_COLORS.cyan}`,
            boxShadow: "0 12px 32px rgba(0,0,0,0.5)",
            opacity: dateP,
            transform: `translateY(${interpolate(dateP, [0, 1], [20, 0])}px)`,
          }}
        >
          <span
            style={{
              fontFamily: PESA_FONTS.display,
              fontSize: 44,
              fontWeight: 900,
              letterSpacing: 2,
              color: PESA_COLORS.cyan,
            }}
          >
            24 DECEMBER 2026
          </span>
        </div>

        <p
          style={{
            marginTop: 34,
            fontFamily: PESA_FONTS.body,
            fontSize: 34,
            fontWeight: 650,
            lineHeight: 1.38,
            color: PESA_COLORS.ivory,
            textShadow: "0 4px 18px rgba(0,0,0,0.8)",
            opacity: dateP,
          }}
        >
          Panchayats (Extension to Scheduled Areas) Act, 1996
          <br />
          <span style={{ color: PESA_COLORS.emerald, fontWeight: 800 }}>
            Strengthening Tribal Self-Governance
          </span>
        </p>
      </div>
    </SceneShell>
  );
};

/** SCENE 03 – OVERVIEW & CELEBRATION (Enlarged to fill y: 240 -> 1330px) */
export const Scene3Overview: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const card1 = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 16, stiffness: 120 } });
  const card2 = spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 16, stiffness: 120 } });
  const minP = spring({ frame: Math.max(0, frame - 34), fps, config: { damping: 15, stiffness: 110 } });

  return (
    <SceneShell bg={PESA_COLORS.overviewBg}>
      <KenBurnsPhoto
        src={IMG("mopr_building.jpg")}
        durationFrames={durationFrames}
        zoomFrom={1.0}
        zoomTo={1.09}
        panYFrom={0}
        panYTo={-16}
        filter="contrast(1.06) saturate(1.05) brightness(0.58)"
        overlayGradient="linear-gradient(180deg, rgba(26,21,16,0.80) 0%, rgba(26,21,16,0.52) 45%, rgba(26,21,16,0.90) 100%)"
        particleColorA={PESA_COLORS.warmGold}
        particleColorB={PESA_COLORS.saffron}
      />

      <BroadcastTag label="Overview & Celebration" accent={PESA_COLORS.warmGold} />

      <div
        style={{
          position: "absolute",
          top: 248,
          left: SAFE_LEFT,
          right: SAFE_RIGHT,
          display: "flex",
          flexDirection: "column",
          gap: 24,
          zIndex: 20,
        }}
      >
        <div
          style={{
            fontFamily: PESA_FONTS.display,
            fontSize: 58,
            fontWeight: 900,
            color: PESA_COLORS.white,
            textShadow: "0 6px 24px rgba(0,0,0,0.8)",
          }}
        >
          NATIONAL <span style={{ color: PESA_COLORS.gold }}>PESA DAY</span>
        </div>

        {/* Date + Organiser row */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "0.95fr 1.35fr",
            gap: 20,
            opacity: card1,
            transform: `translateY(${interpolate(card1, [0, 1], [18, 0])}px)`,
          }}
        >
          <div
            style={{
              padding: "28px 26px",
              borderRadius: 24,
              backgroundColor: PESA_COLORS.cardWarm,
              border: `2px solid ${PESA_COLORS.borderCyan}`,
            }}
          >
            <div style={{ fontSize: 20, fontWeight: 800, color: PESA_COLORS.cyan, letterSpacing: 1.6 }}>
              DATE
            </div>
            <div style={{ fontSize: 36, fontWeight: 900, color: PESA_COLORS.white, marginTop: 10 }}>
              24 Dec 2026
            </div>
          </div>

          <div
            style={{
              padding: "28px 26px",
              borderRadius: 24,
              backgroundColor: PESA_COLORS.cardWarm,
              border: `2px solid ${PESA_COLORS.borderGold}`,
            }}
          >
            <div style={{ fontSize: 20, fontWeight: 800, color: PESA_COLORS.warmGold, letterSpacing: 1.6 }}>
              ORGANISED BY
            </div>
            <div style={{ fontSize: 32, fontWeight: 800, color: PESA_COLORS.white, marginTop: 10, lineHeight: 1.22 }}>
              Ministry of Panchayati Raj (MoPR)
            </div>
          </div>
        </div>

        {/* Significance Card */}
        <div
          style={{
            padding: "30px 28px",
            borderRadius: 24,
            backgroundColor: PESA_COLORS.cardWarm,
            border: `2px solid ${PESA_COLORS.borderSoft}`,
            opacity: card2,
            transform: `translateY(${interpolate(card2, [0, 1], [18, 0])}px)`,
          }}
        >
          <div style={{ fontSize: 20, fontWeight: 800, color: PESA_COLORS.gold, letterSpacing: 1.6 }}>
            SIGNIFICANCE
          </div>
          <div style={{ fontSize: 31, fontWeight: 650, color: PESA_COLORS.ivory, marginTop: 12, lineHeight: 1.38 }}>
            30 years of Provisions of Panchayats (Extension to the Scheduled Areas) Act, 1996 (PESA Act, 1996).
          </div>
        </div>

        {/* Event Attended By — tall vertical minister cards for maximum readability */}
        <div
          style={{
            opacity: minP,
            transform: `translateY(${interpolate(minP, [0, 1], [20, 0])}px)`,
          }}
        >
          <div
            style={{
              fontSize: 22,
              fontWeight: 900,
              color: PESA_COLORS.gold,
              letterSpacing: 2,
              marginBottom: 16,
              textTransform: "uppercase",
            }}
          >
            Event Attended By
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                textAlign: "center",
                gap: 16,
                padding: "26px 20px",
                borderRadius: 24,
                backgroundColor: "rgba(18, 15, 12, 0.90)",
                border: `2px solid ${PESA_COLORS.borderGold}`,
              }}
            >
              <Img
                src={staticFile(IMG("rajiv_ranjan_singh.jpg"))}
                style={{
                  width: 170,
                  height: 196,
                  borderRadius: 18,
                  objectFit: "cover",
                  objectPosition: "top center",
                  border: `2.5px solid ${PESA_COLORS.gold}`,
                }}
              />
              <div>
                <div style={{ fontSize: 18, fontWeight: 800, color: PESA_COLORS.warmGold, letterSpacing: 1.2 }}>
                  UNION MINISTER
                </div>
                <div style={{ fontSize: 28, fontWeight: 900, color: PESA_COLORS.white, marginTop: 6, lineHeight: 1.2 }}>
                  Rajiv Ranjan Singh
                </div>
                <div style={{ fontSize: 21, color: PESA_COLORS.muted, marginTop: 4 }}>alias Lalan Singh</div>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                textAlign: "center",
                gap: 16,
                padding: "26px 20px",
                borderRadius: 24,
                backgroundColor: "rgba(18, 15, 12, 0.90)",
                border: `2px solid ${PESA_COLORS.borderCyan}`,
              }}
            >
              <Img
                src={staticFile(IMG("sp_singh_baghel.jpg"))}
                style={{
                  width: 170,
                  height: 196,
                  borderRadius: 18,
                  objectFit: "cover",
                  objectPosition: "top center",
                  border: `2.5px solid ${PESA_COLORS.cyan}`,
                }}
              />
              <div>
                <div style={{ fontSize: 18, fontWeight: 800, color: PESA_COLORS.cyan, letterSpacing: 1.2 }}>
                  MINISTER OF STATE
                </div>
                <div style={{ fontSize: 28, fontWeight: 900, color: PESA_COLORS.white, marginTop: 6, lineHeight: 1.2 }}>
                  Prof. S. P. Singh Baghel
                </div>
                <div style={{ fontSize: 21, color: PESA_COLORS.muted, marginTop: 4 }}>MoPR</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SceneShell>
  );
};

/** SCENE 04 – FOUR KEY LAUNCHES (Enlarged 2×2 grid filling y: 248 -> 1330px) */
export const Scene4Launches: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const launches = [
    {
      num: "01",
      title: "COMMEMORATIVE STAMP",
      desc: "30 Years of PESA – Empowering Tribal Self-Governance.",
      accent: PESA_COLORS.gold,
      img: "tribal_architecture.jpg",
    },
    {
      num: "02",
      title: "PESA APP",
      desc: "Monitors PESA staff activities and implementation.",
      accent: PESA_COLORS.cyan,
      img: "gram_sabha_meeting.jpg",
    },
    {
      num: "03",
      title: "COMPENDIUM",
      desc: "Gram Swaraj to Gram Samriddhi: Success Stories of Own Source Revenue (OSR) in PESA Areas.",
      accent: PESA_COLORS.emerald,
      img: "rural_market.jpg",
    },
    {
      num: "04",
      title: "30 YEARS VIDEO",
      desc: "Documentary celebrating 30 Years of PESA implementation.",
      accent: PESA_COLORS.warmGold,
      img: "tribal_community_gathering.jpg",
    },
  ];

  const activeIdx = Math.min(3, Math.floor((frame / Math.max(1, durationFrames)) * 4));

  return (
    <SceneShell bg={PESA_COLORS.launchesBg}>
      <KenBurnsPhoto
        src={IMG(launches[activeIdx].img)}
        durationFrames={durationFrames}
        zoomFrom={1.02}
        zoomTo={1.12}
        filter="contrast(1.06) saturate(1.06) brightness(0.42)"
        overlayGradient="linear-gradient(180deg, rgba(14,17,22,0.84) 0%, rgba(14,17,22,0.58) 45%, rgba(14,17,22,0.92) 100%)"
        particleColorA={PESA_COLORS.cyan}
        particleColorB={PESA_COLORS.gold}
      />

      <BroadcastTag label="Four Key Launches" accent={PESA_COLORS.cyan} />

      <div
        style={{
          position: "absolute",
          top: 248,
          left: SAFE_LEFT,
          right: SAFE_RIGHT,
          display: "flex",
          flexDirection: "column",
          gap: 24,
          zIndex: 20,
        }}
      >
        <div
          style={{
            fontFamily: PESA_FONTS.display,
            fontSize: 56,
            fontWeight: 900,
            color: PESA_COLORS.white,
          }}
        >
          FOUR MAJOR <span style={{ color: PESA_COLORS.gold }}>INITIATIVES</span>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          {launches.map((item, i) => {
            const p = spring({
              frame: Math.max(0, frame - 6 - i * 8),
              fps,
              config: { damping: 15, stiffness: 120 },
            });
            const isActive = i === activeIdx;
            return (
              <div
                key={item.num}
                style={{
                  position: "relative",
                  padding: "22px 20px",
                  borderRadius: 24,
                  backgroundColor: isActive ? "rgba(18, 24, 30, 0.95)" : "rgba(14, 18, 22, 0.80)",
                  border: `2.5px solid ${isActive ? item.accent : "rgba(255,255,255,0.16)"}`,
                  boxShadow: isActive
                    ? `0 18px 40px rgba(0,0,0,0.65), 0 0 26px ${item.accent}38`
                    : "0 8px 24px rgba(0,0,0,0.4)",
                  transform: `scale(${isActive ? 1.03 : 0.98}) translateY(${interpolate(p, [0, 1], [24, 0])}px)`,
                  opacity: p,
                  minHeight: 440,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "flex-start",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    position: "relative",
                    width: "100%",
                    height: 190,
                    borderRadius: 16,
                    overflow: "hidden",
                    marginBottom: 20,
                    border: `1.5px solid ${item.accent}77`,
                  }}
                >
                  <Img
                    src={staticFile(IMG(item.img))}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      top: 10,
                      left: 10,
                      padding: "5px 12px",
                      borderRadius: 9,
                      backgroundColor: item.accent,
                      color: "#0C0E12",
                      fontSize: 19,
                      fontWeight: 900,
                      fontFamily: PESA_FONTS.mono,
                    }}
                  >
                    {item.num}
                  </div>
                </div>

                <div>
                  <div
                    style={{
                      fontFamily: PESA_FONTS.display,
                      fontSize: 27,
                      fontWeight: 900,
                      color: item.accent,
                      letterSpacing: 0.6,
                      marginBottom: 12,
                      lineHeight: 1.2,
                    }}
                  >
                    {item.title}
                  </div>
                  <div
                    style={{
                      fontFamily: PESA_FONTS.body,
                      fontSize: 23,
                      fontWeight: 600,
                      color: PESA_COLORS.ivory,
                      lineHeight: 1.36,
                    }}
                  >
                    {item.desc}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 6 }}>
          {launches.map((l, i) => (
            <div
              key={l.num}
              style={{
                height: 8,
                width: i === activeIdx ? 72 : 26,
                borderRadius: 4,
                backgroundColor: i === activeIdx ? l.accent : "rgba(255,255,255,0.22)",
              }}
            />
          ))}
        </div>
      </div>
    </SceneShell>
  );
};

/** SCENE 05 – PESA ACT BACKGROUND (Enlarged filling y: 248 -> 1330px) */
export const Scene5Background: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerP = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 16, stiffness: 120 } });
  const statsP = spring({ frame: Math.max(0, frame - 16), fps, config: { damping: 15, stiffness: 115 } });

  return (
    <SceneShell bg={PESA_COLORS.backgroundBg}>
      <KenBurnsPhoto
        src={IMG("constitution_india.jpg")}
        durationFrames={durationFrames}
        zoomFrom={1.0}
        zoomTo={1.08}
        filter="contrast(1.06) saturate(0.95) brightness(0.42)"
        overlayGradient="linear-gradient(180deg, rgba(12,25,26,0.86) 0%, rgba(12,25,26,0.62) 45%, rgba(12,25,26,0.92) 100%)"
        particleColorA={PESA_COLORS.teal}
        particleColorB={PESA_COLORS.gold}
      />

      <BroadcastTag label="Constitutional Background" accent={PESA_COLORS.teal} />

      <div
        style={{
          position: "absolute",
          top: 244,
          left: SAFE_LEFT,
          right: SAFE_RIGHT,
          display: "flex",
          flexDirection: "column",
          gap: 20,
          zIndex: 20,
        }}
      >
        <div
          style={{
            fontFamily: PESA_FONTS.display,
            fontSize: 56,
            fontWeight: 900,
            color: PESA_COLORS.white,
            opacity: headerP,
          }}
        >
          PESA ACT, <span style={{ color: PESA_COLORS.gold }}>1996</span>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 16,
            opacity: headerP,
          }}
        >
          <div style={{ padding: "22px 22px", borderRadius: 20, backgroundColor: PESA_COLORS.cardTeal, border: `2px solid ${PESA_COLORS.borderGold}` }}>
            <div style={{ fontSize: 18, fontWeight: 800, color: PESA_COLORS.gold, letterSpacing: 1.4 }}>ENACTMENT</div>
            <div style={{ fontSize: 28, fontWeight: 900, color: PESA_COLORS.white, marginTop: 6 }}>24 Dec 1996</div>
            <div style={{ fontSize: 20, color: PESA_COLORS.cyan, marginTop: 2 }}>Article 243M(4)(b)</div>
          </div>
          <div style={{ padding: "22px 22px", borderRadius: 20, backgroundColor: PESA_COLORS.cardTeal, border: `2px solid ${PESA_COLORS.borderCyan}` }}>
            <div style={{ fontSize: 18, fontWeight: 800, color: PESA_COLORS.cyan, letterSpacing: 1.4 }}>BASIS</div>
            <div style={{ fontSize: 26, fontWeight: 900, color: PESA_COLORS.white, marginTop: 6 }}>73rd Amendment, 1992</div>
            <div style={{ fontSize: 20, color: PESA_COLORS.muted, marginTop: 2 }}>Eff: 24 April 1993</div>
          </div>
        </div>

        <div
          style={{
            padding: "20px 24px",
            borderRadius: 20,
            backgroundColor: PESA_COLORS.cardTeal,
            border: `1.5px solid ${PESA_COLORS.borderSoft}`,
            fontSize: 25,
            fontWeight: 650,
            color: PESA_COLORS.ivory,
            lineHeight: 1.36,
          }}
        >
          Extends <span style={{ color: PESA_COLORS.gold, fontWeight: 800 }}>Part IX</span> of the Constitution to{" "}
          <span style={{ color: PESA_COLORS.cyan, fontWeight: 800 }}>Fifth Schedule Areas</span> under{" "}
          <span style={{ color: PESA_COLORS.warmGold, fontWeight: 800 }}>Article 244(1)</span> with certain exceptions &amp; modifications.
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            gap: 16,
            opacity: statsP,
            transform: `translateY(${interpolate(statsP, [0, 1], [14, 0])}px)`,
          }}
        >
          <div style={{ padding: "20px 14px", borderRadius: 20, backgroundColor: "rgba(10,30,36,0.92)", border: `2px solid ${PESA_COLORS.cyan}`, textAlign: "center" }}>
            <div style={{ fontSize: 54, fontWeight: 900, color: PESA_COLORS.cyan, lineHeight: 1 }}>10</div>
            <div style={{ fontSize: 18, fontWeight: 800, color: PESA_COLORS.white, marginTop: 6 }}>STATES COVERED</div>
          </div>
          <div style={{ padding: "20px 14px", borderRadius: 20, backgroundColor: "rgba(12,38,24,0.92)", border: `2px solid ${PESA_COLORS.emerald}`, textAlign: "center" }}>
            <div style={{ fontSize: 54, fontWeight: 900, color: PESA_COLORS.emerald, lineHeight: 1 }}>9</div>
            <div style={{ fontSize: 18, fontWeight: 800, color: PESA_COLORS.white, marginTop: 6 }}>RULES NOTIFIED</div>
          </div>
          <div style={{ padding: "20px 14px", borderRadius: 20, backgroundColor: "rgba(56,20,20,0.92)", border: `2px solid ${PESA_COLORS.crimson}`, textAlign: "center" }}>
            <div style={{ fontSize: 38, fontWeight: 900, color: PESA_COLORS.crimson, lineHeight: 1.38 }}>ODISHA</div>
            <div style={{ fontSize: 18, fontWeight: 800, color: PESA_COLORS.white, marginTop: 2 }}>PENDING</div>
          </div>
        </div>

        <FifthScheduleStatesGrid delay={20} />
      </div>
    </SceneShell>
  );
};

/** SCENE 06 – KEY FEATURES OF PESA (Enlarged filling y: 248 -> 1330px) */
export const Scene6Features: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const p1 = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 16, stiffness: 120 } });
  const p2 = spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 16, stiffness: 120 } });
  const p3 = spring({ frame: Math.max(0, frame - 30), fps, config: { damping: 13, stiffness: 100 } });

  const powers = [
    { label: "FORESTS", color: PESA_COLORS.emerald, img: "forest_resources.jpg" },
    { label: "WATER", color: PESA_COLORS.cyan, img: "water_river_resources.jpg" },
    { label: "MINERALS", color: PESA_COLORS.warmGold, img: "tribal_village_landscape.jpg" },
    { label: "MARKETS", color: PESA_COLORS.gold, img: "rural_market.jpg" },
  ];

  return (
    <SceneShell bg={PESA_COLORS.featuresBg}>
      <KenBurnsPhoto
        src={IMG("forest_resources.jpg")}
        durationFrames={durationFrames}
        zoomFrom={1.0}
        zoomTo={1.12}
        filter="contrast(1.08) saturate(1.18) brightness(0.56)"
        overlayGradient="linear-gradient(180deg, rgba(11,27,19,0.80) 0%, rgba(11,27,19,0.44) 45%, rgba(11,27,19,0.92) 100%)"
        particleColorA={PESA_COLORS.emerald}
        particleColorB={PESA_COLORS.gold}
      />

      <BroadcastTag label="Key Features of PESA" accent={PESA_COLORS.emerald} />

      <div
        style={{
          position: "absolute",
          top: 248,
          left: SAFE_LEFT,
          right: SAFE_RIGHT,
          display: "flex",
          flexDirection: "column",
          gap: 24,
          zIndex: 20,
        }}
      >
        <div style={{ fontFamily: PESA_FONTS.display, fontSize: 56, fontWeight: 900, color: PESA_COLORS.white }}>
          EMPOWERING <span style={{ color: PESA_COLORS.emerald }}>GRAM SABHA</span>
        </div>

        <div
          style={{
            padding: "28px 28px",
            borderRadius: 24,
            backgroundColor: PESA_COLORS.cardForest,
            border: `2px solid ${PESA_COLORS.emerald}`,
            opacity: p1,
            transform: `translateY(${interpolate(p1, [0, 1], [18, 0])}px)`,
          }}
        >
          <div style={{ fontSize: 20, fontWeight: 800, color: PESA_COLORS.gold, letterSpacing: 1.6 }}>
            GRAM SABHA MANDATE
          </div>
          <div style={{ fontSize: 33, fontWeight: 750, color: PESA_COLORS.white, marginTop: 10, lineHeight: 1.32 }}>
            Protects tribal rights and approves village development plans.
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 18,
            opacity: p2,
          }}
        >
          {powers.map((pw, i) => (
            <div
              key={pw.label}
              style={{
                position: "relative",
                height: 200,
                borderRadius: 22,
                overflow: "hidden",
                border: `2.5px solid ${pw.color}`,
                transform: `translateY(${interpolate(
                  spring({ frame: Math.max(0, frame - 14 - i * 4), fps, config: { damping: 16, stiffness: 130 } }),
                  [0, 1],
                  [18, 0]
                )}px)`,
              }}
            >
              <Img
                src={staticFile(IMG(pw.img))}
                style={{ width: "100%", height: "100%", objectFit: "cover", filter: "brightness(0.62)" }}
              />
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background: "linear-gradient(180deg, rgba(0,0,0,0.18) 0%, rgba(0,0,0,0.74) 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <span
                  style={{
                    fontFamily: PESA_FONTS.display,
                    fontSize: 38,
                    fontWeight: 900,
                    letterSpacing: 3,
                    color: pw.color,
                    textShadow: "0 4px 18px rgba(0,0,0,0.92)",
                  }}
                >
                  {pw.label}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div
          style={{
            padding: "34px 32px",
            borderRadius: 28,
            background: "linear-gradient(135deg, rgba(16, 46, 56, 0.94), rgba(12, 34, 24, 0.94))",
            border: `2.5px solid ${PESA_COLORS.cyan}`,
            boxShadow: "0 18px 46px rgba(0,0,0,0.6), 0 0 32px rgba(56,189,248,0.22)",
            display: "flex",
            alignItems: "center",
            gap: 28,
            opacity: p3,
            transform: `scale(${interpolate(p3, [0, 1], [0.88, 1])})`,
          }}
        >
          <div
            style={{
              fontFamily: PESA_FONTS.display,
              fontSize: 100,
              fontWeight: 900,
              color: PESA_COLORS.cyan,
              lineHeight: 1,
              textShadow: "0 6px 24px rgba(56,189,248,0.45)",
              minWidth: 260,
            }}
          >
            50%+
          </div>
          <div>
            <div style={{ fontSize: 20, fontWeight: 800, color: PESA_COLORS.gold, letterSpacing: 1.5 }}>
              ST RESERVATION
            </div>
            <div style={{ fontSize: 29, fontWeight: 750, color: PESA_COLORS.white, marginTop: 8, lineHeight: 1.32 }}>
              Panchayat seats &amp; <span style={{ color: PESA_COLORS.gold }}>all chairperson posts</span> reserved for STs in Scheduled Areas.
            </div>
          </div>
        </div>
      </div>
    </SceneShell>
  );
};

/** SCENE 07 – ABOUT MINISTRY OF PANCHAYATI RAJ (Enlarged filling y: 248 -> 1330px) */
export const Scene7MoPR: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerP = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 16, stiffness: 120 } });
  const m1 = spring({ frame: Math.max(0, frame - 14), fps, config: { damping: 15, stiffness: 115 } });
  const m2 = spring({ frame: Math.max(0, frame - 26), fps, config: { damping: 15, stiffness: 115 } });

  return (
    <SceneShell bg={PESA_COLORS.moprBg}>
      <KenBurnsPhoto
        src={IMG("parliament_delhi.jpg")}
        durationFrames={durationFrames}
        zoomFrom={1.0}
        zoomTo={1.09}
        filter="contrast(1.06) saturate(1.08) brightness(0.50)"
        overlayGradient="linear-gradient(180deg, rgba(24,19,14,0.82) 0%, rgba(24,19,14,0.52) 45%, rgba(24,19,14,0.92) 100%)"
        particleColorA={PESA_COLORS.gold}
        particleColorB={PESA_COLORS.warmGold}
      />

      <BroadcastTag label="About MoPR" accent={PESA_COLORS.warmGold} />

      <div
        style={{
          position: "absolute",
          top: 256,
          left: SAFE_LEFT,
          right: SAFE_RIGHT,
          display: "flex",
          flexDirection: "column",
          gap: 32,
          zIndex: 20,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24, opacity: headerP }}>
          <Img
            src={staticFile(IMG("ashoka_lion_capital.jpg"))}
            style={{
              width: 108,
              height: 134,
              borderRadius: 16,
              objectFit: "cover",
              border: `2.5px solid ${PESA_COLORS.gold}`,
              boxShadow: "0 8px 24px rgba(0,0,0,0.6)",
            }}
          />
          <div>
            <div style={{ fontSize: 22, fontWeight: 800, color: PESA_COLORS.gold, letterSpacing: 2.2 }}>
              GOVERNMENT OF INDIA
            </div>
            <div style={{ fontFamily: PESA_FONTS.display, fontSize: 48, fontWeight: 900, color: PESA_COLORS.white, lineHeight: 1.12, marginTop: 4 }}>
              Ministry of <span style={{ color: PESA_COLORS.warmGold }}>Panchayati Raj</span>
            </div>
          </div>
        </div>

        {/* Union Minister Card */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 32,
            padding: "36px 32px",
            borderRadius: 28,
            backgroundColor: "rgba(22, 17, 12, 0.92)",
            border: `2.5px solid ${PESA_COLORS.gold}`,
            boxShadow: "0 18px 42px rgba(0,0,0,0.58)",
            opacity: m1,
            transform: `translateX(${interpolate(m1, [0, 1], [-28, 0])}px)`,
          }}
        >
          <Img
            src={staticFile(IMG("rajiv_ranjan_singh.jpg"))}
            style={{
              width: 230,
              height: 278,
              borderRadius: 22,
              objectFit: "cover",
              objectPosition: "top center",
              border: `3px solid ${PESA_COLORS.gold}`,
            }}
          />
          <div style={{ flex: 1 }}>
            <div
              style={{
                display: "inline-block",
                padding: "8px 18px",
                borderRadius: 10,
                backgroundColor: "rgba(252,211,77,0.20)",
                color: PESA_COLORS.gold,
                fontSize: 20,
                fontWeight: 900,
                letterSpacing: 1.6,
                marginBottom: 14,
              }}
            >
              UNION MINISTER
            </div>
            <div style={{ fontFamily: PESA_FONTS.display, fontSize: 42, fontWeight: 900, color: PESA_COLORS.white, lineHeight: 1.15 }}>
              Rajiv Ranjan Singh
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, color: PESA_COLORS.warmGold, marginTop: 8 }}>
              alias Lalan Singh
            </div>
            <div style={{ fontSize: 26, color: PESA_COLORS.muted, marginTop: 18 }}>
              Constituency: <span style={{ color: PESA_COLORS.white, fontWeight: 800 }}>Munger, Bihar</span>
            </div>
          </div>
        </div>

        {/* Minister of State Card */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 32,
            padding: "36px 32px",
            borderRadius: 28,
            backgroundColor: "rgba(22, 17, 12, 0.92)",
            border: `2.5px solid ${PESA_COLORS.cyan}`,
            boxShadow: "0 18px 42px rgba(0,0,0,0.58)",
            opacity: m2,
            transform: `translateX(${interpolate(m2, [0, 1], [28, 0])}px)`,
          }}
        >
          <Img
            src={staticFile(IMG("sp_singh_baghel.jpg"))}
            style={{
              width: 230,
              height: 278,
              borderRadius: 22,
              objectFit: "cover",
              objectPosition: "top center",
              border: `3px solid ${PESA_COLORS.cyan}`,
            }}
          />
          <div style={{ flex: 1 }}>
            <div
              style={{
                display: "inline-block",
                padding: "8px 18px",
                borderRadius: 10,
                backgroundColor: "rgba(56,189,248,0.20)",
                color: PESA_COLORS.cyan,
                fontSize: 20,
                fontWeight: 900,
                letterSpacing: 1.6,
                marginBottom: 14,
              }}
            >
              MINISTER OF STATE
            </div>
            <div style={{ fontFamily: PESA_FONTS.display, fontSize: 42, fontWeight: 900, color: PESA_COLORS.white, lineHeight: 1.15 }}>
              S. P. Singh Baghel
            </div>
            <div style={{ fontSize: 26, color: PESA_COLORS.muted, marginTop: 22 }}>
              Constituency: <span style={{ color: PESA_COLORS.white, fontWeight: 800 }}>Agra, Uttar Pradesh</span>
            </div>
          </div>
        </div>
      </div>
    </SceneShell>
  );
};

/** SCENE 08 – CAREERSCLOUD OUTRO */
export const Scene8Outro: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const p = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 14, stiffness: 95 } });
  const pulse = 1 + Math.sin(frame * 0.12) * 0.03;

  return (
    <SceneShell bg={PESA_COLORS.outroBg}>
      <KenBurnsPhoto
        src={IMG("tribal_women_leaders.jpg")}
        durationFrames={durationFrames}
        zoomFrom={1.0}
        zoomTo={1.12}
        filter="contrast(1.08) saturate(1.12) brightness(0.56)"
        overlayGradient="linear-gradient(180deg, rgba(21,15,18,0.78) 0%, rgba(21,15,18,0.52) 45%, rgba(21,15,18,0.88) 100%)"
        particleColorA={PESA_COLORS.gold}
        particleColorB={PESA_COLORS.saffron}
      />

      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: `0 ${SAFE_LEFT}px`,
          transform: "translateY(-60px)",
          zIndex: 20,
          opacity: p,
        }}
      >
        <div
          style={{
            padding: "12px 32px",
            borderRadius: 999,
            backgroundColor: "rgba(252, 211, 77, 0.18)",
            border: `2px solid ${PESA_COLORS.gold}`,
            fontFamily: PESA_FONTS.display,
            fontSize: 25,
            fontWeight: 800,
            letterSpacing: 3,
            color: PESA_COLORS.gold,
            marginBottom: 44,
          }}
        >
          30 YEARS OF PESA ACT
        </div>

        <BrandLogo variant="dark" height={128} width="auto" shadow={true} />

        <AccentDivider width={300} delay={6} color={PESA_COLORS.gold} />

        <div
          style={{
            marginTop: 26,
            padding: "32px 46px",
            borderRadius: 28,
            backgroundColor: "rgba(12, 14, 18, 0.88)",
            border: `2.5px solid ${PESA_COLORS.gold}`,
            boxShadow: "0 20px 56px rgba(0,0,0,0.65)",
            textAlign: "center",
            transform: `scale(${pulse})`,
          }}
        >
          <div
            style={{
              fontFamily: PESA_FONTS.display,
              fontSize: 44,
              fontWeight: 900,
              letterSpacing: 2.5,
              color: PESA_COLORS.gold,
              lineHeight: 1.2,
            }}
          >
            FOLLOW CAREERSCLOUD
          </div>
          <div
            style={{
              fontFamily: PESA_FONTS.display,
              fontSize: 33,
              fontWeight: 800,
              letterSpacing: 2,
              color: PESA_COLORS.white,
              marginTop: 10,
            }}
          >
            FOR MORE CURRENT AFFAIRS
          </div>
        </div>
      </div>
    </SceneShell>
  );
};
