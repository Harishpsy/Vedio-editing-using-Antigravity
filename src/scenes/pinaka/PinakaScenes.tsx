import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import {
  Award,
  Bookmark,
  Building2,
  Calendar,
  CheckCircle2,
  Crosshair,
  Flame,
  FlaskConical,
  MapPin,
  Rocket,
  Shield,
  Target,
  User,
} from "lucide-react";
import { BrandLogo } from "../../components/BrandLogo";
import { GoldDivider, KenBurnsPhoto, SceneShell } from "../../components/PinakaComponents";
import { PinakaOdishaMap } from "../../components/PinakaOdishaMap";
import { PinakaRocket3D } from "../../components/three/PinakaRocket3D";
import { PINAKA_COLORS, PINAKA_FONTS, PINAKA_SAFE } from "../../theme/pinakaPalette";

const IMG = (name: string) => `assets/images/pinaka/${name}`;

// Strictly equal Instagram-safe left & right margins (116px each => centered 848px column)
const COL_STYLE: React.CSSProperties = {
  position: "absolute",
  left: PINAKA_SAFE.left,
  right: PINAKA_SAFE.right,
  zIndex: 24,
};

const GLASS_CARD: React.CSSProperties = {
  background: "rgba(12, 16, 22, 0.80)",
  backdropFilter: "blur(8px)",
  borderRadius: 24,
  border: `1.5px solid ${PINAKA_COLORS.borderSoft}`,
  boxShadow: "0 18px 42px rgba(0, 0, 0, 0.56)",
};

const TricolourTopBar: React.FC = () => (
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
);

/**
 * SCENE 01 – INTRO (0–3s) — Enlarged full-canvas hero reveal
 */
export const Scene1Intro: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoP = spring({ frame, fps, config: { damping: 14, stiffness: 95 } });
  const crestP = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 15, stiffness: 90 } });
  const titleP = spring({ frame: Math.max(0, frame - 11), fps, config: { damping: 15, stiffness: 100 } });
  const statP = spring({ frame: Math.max(0, frame - 16), fps, config: { damping: 13, stiffness: 85 } });
  const fadeOut = interpolate(frame, [durationFrames - 10, durationFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <SceneShell bg={PINAKA_COLORS.introBg}>
      <KenBurnsPhoto
        src={IMG("pinaka_lrgr_july2026.jpg")}
        durationFrames={durationFrames}
        zoomFrom={1.04}
        zoomTo={1.16}
        panYFrom={16}
        panYTo={-16}
        objectPosition="55% 42%"
        filter="contrast(1.18) saturate(1.26) brightness(0.88)"
        overlayGradient="linear-gradient(180deg, rgba(16,12,9,0.78) 0%, rgba(16,12,9,0.34) 40%, rgba(16,12,9,0.52) 72%, rgba(10,12,15,0.86) 100%)"
        particleColorA={PINAKA_COLORS.gold}
        particleColorB={PINAKA_COLORS.saffron}
      />
      <TricolourTopBar />

      <div
        style={{
          ...COL_STYLE,
          top: 118,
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
          }}
        >
          <BrandLogo variant="dark" height={148} width="auto" shadow={false} />
        </div>

        <GoldDivider width={420} delay={4} colorA={PINAKA_COLORS.saffron} colorB={PINAKA_COLORS.gold} />

        {/* CURRENT AFFAIRS EXPLAINED pill */}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 12,
            padding: "12px 32px",
            borderRadius: 999,
            backgroundColor: "rgba(245, 158, 11, 0.24)",
            border: `2.5px solid ${PINAKA_COLORS.gold}`,
            marginTop: 10,
            opacity: crestP,
          }}
        >
          <Flame size={26} color={PINAKA_COLORS.gold} />
          <span
            style={{
              fontFamily: PINAKA_FONTS.display,
              fontSize: 28,
              fontWeight: 900,
              letterSpacing: 3.0,
              color: PINAKA_COLORS.gold,
            }}
          >
            CURRENT AFFAIRS EXPLAINED
          </span>
        </div>

        {/* Centered Official DRDO Emblem (flag removed for cleaner, sleeker intro!) */}
        <div
          style={{
            marginTop: 34,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            opacity: crestP,
            transform: `scale(${interpolate(crestP, [0, 1], [0.85, 1])})`,
          }}
        >
          <div
            style={{
              width: 196,
              height: 196,
              borderRadius: "50%",
              padding: 12,
              backgroundColor: "rgba(255, 255, 255, 0.96)",
              border: `4.5px solid ${PINAKA_COLORS.gold}`,
              boxShadow: "0 20px 46px rgba(0,0,0,0.80), 0 0 36px rgba(252,211,77,0.42)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Img
              src={staticFile(IMG("drdo_emblem.png"))}
              style={{ width: "100%", height: "100%", objectFit: "contain" }}
            />
          </div>
        </div>

        {/* Enlarged Exact Topic Headline */}
        <div
          style={{
            marginTop: 46,
            opacity: titleP,
            transform: `translateY(${interpolate(titleP, [0, 1], [24, 0])}px)`,
          }}
        >
          <div
            style={{
              fontFamily: PINAKA_FONTS.display,
              fontSize: 32,
              fontWeight: 900,
              letterSpacing: 3.4,
              color: PINAKA_COLORS.cyan,
              marginBottom: 10,
              textShadow: "0 4px 16px rgba(0,0,0,0.95)",
            }}
          >
            DEFENCE SPECIAL • ODISHA
          </div>
          <div
            style={{
              fontFamily: PINAKA_FONTS.display,
              fontSize: 70,
              fontWeight: 900,
              lineHeight: 1.05,
              color: PINAKA_COLORS.white,
              textShadow: "0 10px 34px rgba(0,0,0,0.95)",
            }}
          >
            DRDO FLIGHT-TESTS
          </div>
          <div
            style={{
              fontFamily: PINAKA_FONTS.display,
              fontSize: 54,
              fontWeight: 900,
              lineHeight: 1.12,
              color: PINAKA_COLORS.gold,
              marginTop: 8,
              textShadow: "0 8px 30px rgba(0,0,0,0.95)",
            }}
          >
            PINAKA LONG RANGE
            <br />
            GUIDED ROCKET
          </div>
        </div>

        {/* Expanded Hero Quick-Stat Strip */}
        <div
          style={{
            marginTop: 280,
            width: "100%",
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            gap: 18,
            opacity: statP,
            transform: `scale(${interpolate(statP, [0, 1], [0.92, 1])})`,
          }}
        >
          {[
            { num: "120+ KM", lbl: "RANGE", color: PINAKA_COLORS.cyan },
            { num: "300 MM", lbl: "CALIBRE", color: PINAKA_COLORS.gold },
            { num: "< 30 M", lbl: "CEP ACCURACY", color: PINAKA_COLORS.saffron },
          ].map((it) => (
            <div
              key={it.lbl}
              style={{
                ...GLASS_CARD,
                padding: "28px 14px",
                border: `2.5px solid ${it.color}`,
                background: "rgba(10, 12, 16, 0.88)",
              }}
            >
              <div style={{ fontFamily: PINAKA_FONTS.display, fontSize: 44, fontWeight: 900, color: it.color, lineHeight: 1 }}>
                {it.num}
              </div>
              <div style={{ fontSize: 20, fontWeight: 800, letterSpacing: 1.6, color: PINAKA_COLORS.muted, marginTop: 10 }}>
                {it.lbl}
              </div>
            </div>
          ))}
        </div>
      </div>
    </SceneShell>
  );
};

/**
 * SCENE 02 – MAIN ANNOUNCEMENT (3–11s) — Expanded full-canvas layout & bolder type
 */
export const Scene2Announcement: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const headP = spring({ frame, fps, config: { damping: 16, stiffness: 95 } });
  const imgP = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 16, stiffness: 85 } });
  const chipsP = spring({ frame: Math.max(0, frame - 16), fps, config: { damping: 15, stiffness: 90 } });

  return (
    <SceneShell bg={PINAKA_COLORS.announceBg}>
      <KenBurnsPhoto
        src={IMG("pinaka_lrgr_dec2025.jpg")}
        durationFrames={durationFrames}
        zoomFrom={1.03}
        zoomTo={1.14}
        objectPosition="58% 40%"
        filter="contrast(1.12) saturate(1.18) brightness(0.68)"
        overlayGradient="linear-gradient(180deg, rgba(20,16,12,0.88) 0%, rgba(20,16,12,0.34) 40%, rgba(20,16,12,0.74) 78%, rgba(12,12,14,0.94) 100%)"
      />
      <TricolourTopBar />

      <div style={{ ...COL_STYLE, top: 112 }}>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 12,
            padding: "10px 24px",
            borderRadius: 999,
            backgroundColor: "rgba(245, 158, 11, 0.24)",
            border: `2px solid ${PINAKA_COLORS.amber}`,
            marginBottom: 16,
            opacity: headP,
          }}
        >
          <Rocket size={24} color={PINAKA_COLORS.gold} />
          <span style={{ fontSize: 24, fontWeight: 900, letterSpacing: 2.4, color: PINAKA_COLORS.gold }}>
            BREAKING DEFENCE UPDATE
          </span>
        </div>

        <div
          style={{
            fontFamily: PINAKA_FONTS.display,
            fontSize: 55,
            fontWeight: 900,
            lineHeight: 1.09,
            color: PINAKA_COLORS.white,
            textShadow: "0 8px 28px rgba(0,0,0,0.94)",
            opacity: headP,
            transform: `translateY(${interpolate(headP, [0, 1], [18, 0])}px)`,
          }}
        >
          <span style={{ color: PINAKA_COLORS.gold }}>DRDO</span> SUCCESSFULLY
          <br />
          FLIGHT-TESTS <span style={{ color: PINAKA_COLORS.gold }}>PINAKA</span>
          <br />
          LONG RANGE GUIDED
          <br />
          ROCKET IN <span style={{ color: PINAKA_COLORS.cyan }}>ODISHA</span>
        </div>

        <GoldDivider width={300} delay={6} align="left" colorA={PINAKA_COLORS.gold} colorB={PINAKA_COLORS.cyan} />

        {/* Expanded authentic Pinaka launch action band */}
        <div
          style={{
            marginTop: 22,
            borderRadius: 28,
            overflow: "hidden",
            border: `3px solid ${PINAKA_COLORS.borderGold}`,
            boxShadow: "0 26px 60px rgba(0,0,0,0.75)",
            height: 600,
            position: "relative",
            opacity: imgP,
            transform: `perspective(1200px) rotateX(${interpolate(imgP, [0, 1], [8, 0])}deg)`,
          }}
        >
          <Img
            src={staticFile(IMG("pinaka_guided_2019.jpg"))}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "52% 46%",
              transform: `scale(${interpolate(frame, [0, durationFrames], [1.0, 1.09])})`,
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "linear-gradient(180deg, transparent 58%, rgba(10,12,16,0.92) 100%)",
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: 22,
              left: 26,
              right: 26,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div>
              <div style={{ fontSize: 21, fontWeight: 900, color: PINAKA_COLORS.cyan, letterSpacing: 2 }}>
                OFFICIAL MoD / DRDO ARCHIVE
              </div>
              <div style={{ fontSize: 34, fontWeight: 900, color: PINAKA_COLORS.white, marginTop: 4 }}>
                Pinaka Guided Rocket Launch
              </div>
            </div>
            <div
              style={{
                width: 82,
                height: 82,
                borderRadius: "50%",
                padding: 6,
                backgroundColor: "rgba(255,255,255,0.96)",
                border: `2.5px solid ${PINAKA_COLORS.gold}`,
              }}
            >
              <Img
                src={staticFile(IMG("drdo_emblem.png"))}
                style={{ width: "100%", height: "100%", objectFit: "contain" }}
              />
            </div>
          </div>
        </div>

        {/* Enlarged 3 highlight metric cards */}
        <div
          style={{
            marginTop: 28,
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            gap: 18,
            opacity: chipsP,
            transform: `translateY(${interpolate(chipsP, [0, 1], [16, 0])}px)`,
          }}
        >
          {[
            { icon: Target, val: "> 120 km", lbl: "LONG RANGE", color: PINAKA_COLORS.cyan },
            { icon: MapPin, val: "Chandipur", lbl: "ITR ODISHA", color: PINAKA_COLORS.gold },
            { icon: Shield, val: "PSQR Met", lbl: "INDIAN ARMY", color: PINAKA_COLORS.saffron },
          ].map((c) => {
            const Icon = c.icon;
            return (
              <div
                key={c.lbl}
                style={{
                  ...GLASS_CARD,
                  padding: "28px 14px",
                  textAlign: "center",
                  border: `2.5px solid ${c.color}AA`,
                }}
              >
                <Icon size={34} color={c.color} style={{ margin: "0 auto 10px" }} />
                <div style={{ fontSize: 35, fontWeight: 900, color: c.color, lineHeight: 1.05 }}>{c.val}</div>
                <div style={{ fontSize: 19, fontWeight: 800, letterSpacing: 1.6, color: PINAKA_COLORS.muted, marginTop: 8 }}>
                  {c.lbl}
                </div>
              </div>
            );
          })}
        </div>

        <div
          style={{
            marginTop: 22,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 12,
            fontSize: 24,
            fontWeight: 700,
            color: PINAKA_COLORS.ivory,
          }}
        >
          <CheckCircle2 size={24} color={PINAKA_COLORS.teal} />
          <span>Indigenous DRDO Guidance &amp; Control • Dec 29, 2026 (PIB)</span>
        </div>
      </div>
    </SceneShell>
  );
};

/**
 * SCENE 03 – FLIGHT TEST OVERVIEW (11–21s) — Expanded Odisha map, coast strip & bold facts
 */
export const Scene3Overview: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: { damping: 16, stiffness: 90 } });
  const listP = spring({ frame: Math.max(0, frame - 10), fps, config: { damping: 16, stiffness: 88 } });

  const facts = [
    { label: "CONDUCTED BY", value: "DRDO", color: PINAKA_COLORS.orgGold },
    { label: "VENUE", value: "ITR, Chandipur, Odisha", color: PINAKA_COLORS.cyan },
    { label: "COORDINATED BY", value: "ITR & Proof & Exp. Estt. (PXE)", color: PINAKA_COLORS.white },
    { label: "RANGE", value: "Exceeding 120 km", color: PINAKA_COLORS.gold },
    { label: "LAUNCHER", value: "In-service Pinaka launcher", color: PINAKA_COLORS.white },
    { label: "RESULT", value: "Met Indian Army's PSQR", color: PINAKA_COLORS.teal },
  ];

  return (
    <SceneShell bg={PINAKA_COLORS.overviewBg}>
      <KenBurnsPhoto
        src={IMG("pinaka_enhanced_2020.jpg")}
        durationFrames={durationFrames}
        zoomFrom={1.02}
        zoomTo={1.12}
        objectPosition="50% 60%"
        filter="contrast(1.08) saturate(1.1) brightness(0.42)"
        overlayGradient="linear-gradient(180deg, rgba(10,23,27,0.88) 0%, rgba(10,23,27,0.72) 50%, rgba(7,16,20,0.94) 100%)"
        particleColorA={PINAKA_COLORS.teal}
        particleColorB={PINAKA_COLORS.cyan}
      />
      <TricolourTopBar />

      <div style={{ ...COL_STYLE, top: 112 }}>
        <div style={{ fontSize: 25, fontWeight: 900, letterSpacing: 3, color: PINAKA_COLORS.teal }}>
          TRIAL LOCATION &amp; PARAMETERS
        </div>
        <div
          style={{
            fontFamily: PINAKA_FONTS.display,
            fontSize: 55,
            fontWeight: 900,
            color: PINAKA_COLORS.white,
            lineHeight: 1.06,
            marginTop: 6,
          }}
        >
          FLIGHT TEST <span style={{ color: PINAKA_COLORS.gold }}>OVERVIEW</span>
        </div>
        <GoldDivider width={260} delay={4} align="left" colorA={PINAKA_COLORS.teal} colorB={PINAKA_COLORS.cyan} />

        {/* Expanded Topographic Odisha Map */}
        <div
          style={{
            marginTop: 14,
            borderRadius: 26,
            overflow: "hidden",
            border: `3px solid ${PINAKA_COLORS.borderCyan}`,
            boxShadow: "0 22px 50px rgba(0,0,0,0.72)",
            opacity: p,
            transform: `scale(${interpolate(p, [0, 1], [0.95, 1])})`,
            position: "relative",
          }}
        >
          <PinakaOdishaMap width={848} height={448} mode="odisha-zoom" showTrajectory />
          <div
            style={{
              position: "absolute",
              top: 16,
              left: 16,
              width: 126,
              height: 138,
              borderRadius: 16,
              border: "2px solid rgba(56,189,248,0.6)",
              overflow: "hidden",
              backgroundColor: "rgba(7,19,26,0.92)",
            }}
          >
            <PinakaOdishaMap width={126} height={138} mode="india-locator" showTrajectory={false} />
          </div>
        </div>

        {/* Expanded Coastal Chandipur Launch Strip */}
        <div
          style={{
            marginTop: 18,
            height: 244,
            borderRadius: 22,
            overflow: "hidden",
            position: "relative",
            border: `2px solid ${PINAKA_COLORS.borderGold}`,
          }}
        >
          <Img
            src={staticFile(IMG("pinaka_salvo_2019.jpg"))}
            style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "52% 62%" }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "linear-gradient(90deg, rgba(8,18,22,0.90) 0%, rgba(8,18,22,0.22) 60%, rgba(8,18,22,0.52) 100%)",
            }}
          />
          <div style={{ position: "absolute", left: 24, bottom: 18 }}>
            <div style={{ fontSize: 19, fontWeight: 900, color: PINAKA_COLORS.cyan, letterSpacing: 2.2 }}>
              BAY OF BENGAL COASTLINE
            </div>
            <div style={{ fontSize: 32, fontWeight: 900, color: PINAKA_COLORS.white, marginTop: 2 }}>
              ITR Chandipur Test Facility, Odisha
            </div>
          </div>
        </div>

        {/* Expanded 6 Fact Cards */}
        <div
          style={{
            marginTop: 18,
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 14,
            opacity: listP,
          }}
        >
          {facts.map((f, idx) => {
            const activePop = spring({ frame: Math.max(0, frame - 12 - idx * 5), fps, config: { damping: 16, stiffness: 110 } });
            return (
              <div
                key={f.label}
                style={{
                  ...GLASS_CARD,
                  padding: "20px 20px",
                  borderRadius: 20,
                  borderLeft: `6px solid ${f.color}`,
                  backgroundColor: "rgba(9, 19, 24, 0.90)",
                  transform: `translateY(${interpolate(activePop, [0, 1], [14, 0])}px)`,
                }}
              >
                <div style={{ fontSize: 18, fontWeight: 800, letterSpacing: 1.6, color: PINAKA_COLORS.muted }}>
                  {f.label}
                </div>
                <div style={{ fontSize: 27, fontWeight: 900, color: f.color, lineHeight: 1.16, marginTop: 6 }}>
                  {f.value}
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ marginTop: 14, fontSize: 21, fontWeight: 700, color: "rgba(226,232,240,0.88)", textAlign: "center" }}>
          PSQR: Provisional Staff Qualitative Requirements
        </div>
      </div>
    </SceneShell>
  );
};

/**
 * SCENE 04 – DEVELOPMENT AND TESTING (21–31s) — Expanded dual photos & larger lab typography
 */
export const Scene4Labs: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const photoP = spring({ frame, fps, config: { damping: 16, stiffness: 90 } });
  const leadP = spring({ frame: Math.max(0, frame - 10), fps, config: { damping: 15, stiffness: 95 } });
  const supP = spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 15, stiffness: 95 } });

  return (
    <SceneShell bg={PINAKA_COLORS.labsBg}>
      <KenBurnsPhoto
        src={IMG("rci_main_gate.jpg")}
        durationFrames={durationFrames}
        zoomFrom={1.03}
        zoomTo={1.12}
        filter="contrast(1.06) saturate(1.05) brightness(0.36)"
        overlayGradient="linear-gradient(180deg, rgba(12,22,29,0.88) 0%, rgba(12,22,29,0.74) 50%, rgba(10,16,22,0.94) 100%)"
      />
      <TricolourTopBar />

      <div style={{ ...COL_STYLE, top: 112 }}>
        <div style={{ fontSize: 25, fontWeight: 900, letterSpacing: 3, color: PINAKA_COLORS.cyan }}>
          INDIGENOUS R&amp;D NETWORK
        </div>
        <div
          style={{
            fontFamily: PINAKA_FONTS.display,
            fontSize: 55,
            fontWeight: 900,
            color: PINAKA_COLORS.white,
            lineHeight: 1.06,
            marginTop: 6,
          }}
        >
          DEVELOPMENT &amp; <span style={{ color: PINAKA_COLORS.gold }}>TESTING</span>
        </div>
        <GoldDivider width={280} delay={4} align="left" />

        {/* Expanded Dual Authentic Photo Strip */}
        <div
          style={{
            marginTop: 18,
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 18,
            opacity: photoP,
          }}
        >
          {[
            { src: "rci_main_gate.jpg", tag: "RCI MAIN GATE", sub: "Hyderabad", pos: "50% 45%" },
            { src: "drdo_lab_display.jpg", tag: "DRDO SCIENTISTS", sub: "Guidance Tech Review", pos: "38% 30%" },
          ].map((im) => (
            <div
              key={im.src}
              style={{
                height: 458,
                borderRadius: 24,
                overflow: "hidden",
                position: "relative",
                border: `2.5px solid ${PINAKA_COLORS.borderCyan}`,
                boxShadow: "0 20px 46px rgba(0,0,0,0.68)",
              }}
            >
              <Img
                src={staticFile(IMG(im.src))}
                style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: im.pos }}
              />
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background: "linear-gradient(180deg, transparent 50%, rgba(8,14,20,0.94) 100%)",
                }}
              />
              <div style={{ position: "absolute", left: 18, bottom: 16, right: 18 }}>
                <div style={{ fontSize: 19, fontWeight: 900, letterSpacing: 1.8, color: PINAKA_COLORS.gold }}>
                  {im.tag}
                </div>
                <div style={{ fontSize: 27, fontWeight: 900, color: PINAKA_COLORS.white, marginTop: 2 }}>{im.sub}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Expanded Lead Design Agency Hero Card — ARDE Pune */}
        <div
          style={{
            ...GLASS_CARD,
            marginTop: 24,
            padding: "28px 28px",
            border: `3px solid ${PINAKA_COLORS.gold}`,
            background: "linear-gradient(135deg, rgba(24,20,14,0.92), rgba(12,24,32,0.90))",
            opacity: leadP,
            transform: `translateY(${interpolate(leadP, [0, 1], [18, 0])}px)`,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 12 }}>
              <FlaskConical size={30} color={PINAKA_COLORS.gold} />
              <span style={{ fontSize: 22, fontWeight: 900, letterSpacing: 2.4, color: PINAKA_COLORS.gold }}>
                LEAD DESIGN AGENCY
              </span>
            </div>
            <span
              style={{
                padding: "8px 20px",
                borderRadius: 999,
                backgroundColor: "rgba(56,189,248,0.22)",
                border: `2px solid ${PINAKA_COLORS.cyan}`,
                fontSize: 20,
                fontWeight: 900,
                color: PINAKA_COLORS.cyan,
              }}
            >
              PUNE
            </span>
          </div>
          <div style={{ fontSize: 48, fontWeight: 900, color: PINAKA_COLORS.white, marginTop: 10, lineHeight: 1.06 }}>
            ARDE, Pune
          </div>
          <div style={{ fontSize: 26, fontWeight: 700, color: PINAKA_COLORS.muted, marginTop: 6 }}>
            Armament Research &amp; Development Establishment
          </div>
        </div>

        {/* Expanded 3 Supporting Laboratories */}
        <div style={{ marginTop: 24, opacity: supP }}>
          <div style={{ fontSize: 22, fontWeight: 900, letterSpacing: 2.4, color: PINAKA_COLORS.cyan, marginBottom: 14 }}>
            SUPPORTING DRDO LABORATORIES
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            {[
              { code: "HEMRL", city: "PUNE", full: "High Energy Materials Research Laboratory", color: PINAKA_COLORS.amber },
              { code: "DRDL", city: "HYDERABAD", full: "Defence Research & Development Laboratory", color: PINAKA_COLORS.cyan },
              { code: "RCI", city: "HYDERABAD", full: "Research Centre Imarat — Guidance & Avionics", color: PINAKA_COLORS.teal },
            ].map((lab, i) => {
              const rp = spring({ frame: Math.max(0, frame - 20 - i * 6), fps, config: { damping: 16, stiffness: 100 } });
              return (
                <div
                  key={lab.code}
                  style={{
                    ...GLASS_CARD,
                    padding: "30px 26px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 14,
                    borderLeft: `7px solid ${lab.color}`,
                    backgroundColor: "rgba(10, 18, 25, 0.90)",
                    transform: `translateX(${interpolate(rp, [0, 1], [-20, 0])}px)`,
                  }}
                >
                  <div>
                    <div style={{ fontSize: 36, fontWeight: 900, color: lab.color, lineHeight: 1.04 }}>{lab.code}</div>
                    <div style={{ fontSize: 24, fontWeight: 700, color: PINAKA_COLORS.ivory, marginTop: 6 }}>{lab.full}</div>
                  </div>
                  <div
                    style={{
                      padding: "9px 18px",
                      borderRadius: 12,
                      backgroundColor: "rgba(255,255,255,0.09)",
                      border: `2px solid ${lab.color}99`,
                      fontSize: 19,
                      fontWeight: 900,
                      letterSpacing: 1.4,
                      color: PINAKA_COLORS.white,
                      flexShrink: 0,
                    }}
                  >
                    {lab.city}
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

/**
 * SCENE 05 – 3D ROCKET SPECIFICATIONS (31–43s) — Expanded 676px 3D stage & bold callouts
 */
export const Scene5Specs3D: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: { damping: 15, stiffness: 85 } });
  const whP = spring({ frame: Math.max(0, frame - 22), fps, config: { damping: 15, stiffness: 90 } });
  const highlightSection = frame > durationFrames * 0.56 ? "warhead" : frame > durationFrames * 0.30 ? "motor" : "all";

  const specs = [
    { x: 18, y: 74, label: "LENGTH", value: "4.8 m", color: PINAKA_COLORS.cyan, lx: 300, ly: 146 },
    { x: 590, y: 58, label: "CALIBRE", value: "300 mm", color: PINAKA_COLORS.gold, lx: 432, ly: 292 },
    { x: 18, y: 374, label: "TOTAL WEIGHT", value: "535 kg", color: PINAKA_COLORS.white, lx: 462, ly: 406 },
    { x: 590, y: 324, label: "WARHEAD", value: "110 kg", color: PINAKA_COLORS.amber, lx: 398, ly: 228 },
  ];

  const warheads = [
    { name: "High-Explosive", sub: "Pre-Fragmented (HEPF)", color: PINAKA_COLORS.gold },
    { name: "Penetration-Blast", sub: "Hardened Targets (PCB)", color: PINAKA_COLORS.cyan },
    { name: "Thermobaric", sub: "Enhanced Blast (TB)", color: PINAKA_COLORS.saffron },
    { name: "Cluster", sub: "Area Suppression", color: PINAKA_COLORS.teal },
  ];

  return (
    <SceneShell bg={PINAKA_COLORS.specsBg}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `
            radial-gradient(ellipse 80% 45% at 50% 42%, rgba(56,189,248,0.16), transparent 70%),
            linear-gradient(rgba(56,189,248,0.045) 1px, transparent 1px),
            linear-gradient(90deg, rgba(56,189,248,0.045) 1px, transparent 1px)
          `,
          backgroundSize: "100% 100%, 56px 56px, 56px 56px",
        }}
      />
      <TricolourTopBar />

      <div style={{ ...COL_STYLE, top: 112 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontSize: 24, fontWeight: 900, letterSpacing: 2.8, color: PINAKA_COLORS.cyan }}>
              TECHNICAL SPECIFICATIONS
            </div>
            <div style={{ fontFamily: PINAKA_FONTS.display, fontSize: 54, fontWeight: 900, color: PINAKA_COLORS.white, lineHeight: 1.04, marginTop: 4 }}>
              PINAKA <span style={{ color: PINAKA_COLORS.gold }}>LRGR-120</span>
            </div>
          </div>
          <div
            style={{
              padding: "8px 16px",
              borderRadius: 12,
              backgroundColor: "rgba(56,189,248,0.16)",
              border: `2px solid ${PINAKA_COLORS.borderCyan}`,
              fontSize: 16,
              fontWeight: 900,
              letterSpacing: 1.2,
              color: PINAKA_COLORS.cyan,
              textAlign: "center",
            }}
          >
            ILLUSTRATIVE
            <br />
            3D MODEL
          </div>
        </div>

        {/* Expanded 3D Rotating Pinaka Rocket Stage — eliminates dead bottom gap! */}
        <div
          style={{
            marginTop: 14,
            width: 848,
            height: 782,
            borderRadius: 28,
            position: "relative",
            overflow: "hidden",
            background: "radial-gradient(circle at 50% 42%, rgba(22,36,48,0.92), rgba(8,12,18,0.96))",
            border: `2.5px solid ${PINAKA_COLORS.borderCyan}`,
            boxShadow: "0 24px 60px rgba(0,0,0,0.78)",
          }}
        >
          <PinakaRocket3D width={848} height={782} highlightSection={highlightSection} />

          {/* Crisp SVG Callout Leader Lines */}
          <svg width={848} height={782} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {specs.map((sp, i) => {
              const bx = sp.x < 300 ? sp.x + 210 : sp.x;
              const by = sp.y + 46;
              return (
                <g
                  key={sp.label}
                  opacity={interpolate(frame, [6 + i * 5, 16 + i * 5], [0, 1], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  })}
                >
                  <line x1={bx} y1={by} x2={sp.lx} y2={sp.ly} stroke={sp.color} strokeWidth={2.5} strokeDasharray="6 4" />
                  <circle cx={sp.lx} cy={sp.ly} r={7} fill={sp.color} />
                </g>
              );
            })}
          </svg>

          {/* Enlarged Animated Measurement Badges */}
          {specs.map((sp, i) => {
            const spP = spring({ frame: Math.max(0, frame - 5 - i * 5), fps, config: { damping: 15, stiffness: 110 } });
            return (
              <div
                key={sp.label}
                style={{
                  position: "absolute",
                  left: sp.x,
                  top: sp.y,
                  width: 240,
                  padding: "14px 20px",
                  borderRadius: 18,
                  backgroundColor: "rgba(9, 14, 20, 0.90)",
                  border: `2.5px solid ${sp.color}`,
                  boxShadow: `0 12px 28px rgba(0,0,0,0.65), 0 0 18px ${sp.color}33`,
                  opacity: spP,
                  transform: `scale(${interpolate(spP, [0, 1], [0.86, 1])})`,
                }}
              >
                <div style={{ fontSize: 18, fontWeight: 800, letterSpacing: 1.8, color: PINAKA_COLORS.muted }}>
                  {sp.label}
                </div>
                <div style={{ fontFamily: PINAKA_FONTS.display, fontSize: 44, fontWeight: 900, color: sp.color, lineHeight: 1.05, marginTop: 2 }}>
                  {sp.value}
                </div>
              </div>
            );
          })}

          {/* Expected Accuracy CEP Highlight Banner */}
          <div
            style={{
              position: "absolute",
              bottom: 18,
              left: 22,
              right: 22,
              padding: "18px 24px",
              borderRadius: 20,
              background: "linear-gradient(90deg, rgba(16,24,34,0.94), rgba(32,24,10,0.94))",
              border: `2.5px solid ${PINAKA_COLORS.gold}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              opacity: p,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <Crosshair size={40} color={PINAKA_COLORS.gold} />
              <div>
                <div style={{ fontSize: 18, fontWeight: 900, letterSpacing: 2, color: PINAKA_COLORS.muted }}>
                  EXPECTED ACCURACY (CEP)
                </div>
                <div style={{ fontSize: 23, fontWeight: 700, color: PINAKA_COLORS.ivory, marginTop: 2 }}>
                  Circular Error Probable across all ranges
                </div>
              </div>
            </div>
            <div style={{ fontFamily: PINAKA_FONTS.display, fontSize: 52, fontWeight: 900, color: PINAKA_COLORS.gold }}>
              &lt; 30 m
            </div>
          </div>
        </div>

        {/* Expanded 4 Warhead Categories (2×2 Grid) */}
        <div style={{ marginTop: 26, opacity: whP }}>
          <div style={{ fontSize: 25, fontWeight: 900, letterSpacing: 2.4, color: PINAKA_COLORS.gold, marginBottom: 16 }}>
            4 COMPATIBLE WARHEAD CATEGORIES
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
            {warheads.map((w, idx) => {
              const wp = spring({ frame: Math.max(0, frame - 24 - idx * 5), fps, config: { damping: 16, stiffness: 105 } });
              return (
                <div
                  key={w.name}
                  style={{
                    ...GLASS_CARD,
                    padding: "34px 26px",
                    borderLeft: `7px solid ${w.color}`,
                    backgroundColor: "rgba(11, 16, 22, 0.92)",
                    transform: `translateY(${interpolate(wp, [0, 1], [14, 0])}px)`,
                  }}
                >
                  <div style={{ fontSize: 34, fontWeight: 900, color: w.color, lineHeight: 1.08 }}>{w.name}</div>
                  <div style={{ fontSize: 24, fontWeight: 700, color: PINAKA_COLORS.muted, marginTop: 8 }}>{w.sub}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </SceneShell>
  );
};

/**
 * SCENE 06 – LAUNCHER & PREVIOUS TRIALS (43–54s) — Expanded hero photo & timeline
 */
export const Scene6Trials: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imgP = spring({ frame, fps, config: { damping: 16, stiffness: 90 } });
  const tlP = spring({ frame: Math.max(0, frame - 12), fps, config: { damping: 16, stiffness: 88 } });

  return (
    <SceneShell bg={PINAKA_COLORS.trialsBg}>
      <KenBurnsPhoto
        src={IMG("pinaka_enhanced_2021.jpg")}
        durationFrames={durationFrames}
        zoomFrom={1.02}
        zoomTo={1.12}
        filter="contrast(1.08) saturate(1.1) brightness(0.38)"
        overlayGradient="linear-gradient(180deg, rgba(20,23,17,0.88) 0%, rgba(20,23,17,0.68) 46%, rgba(12,14,10,0.94) 100%)"
        particleColorA={PINAKA_COLORS.khaki}
        particleColorB={PINAKA_COLORS.gold}
      />
      <TricolourTopBar />

      <div style={{ ...COL_STYLE, top: 112 }}>
        <div style={{ fontSize: 25, fontWeight: 900, letterSpacing: 2.8, color: PINAKA_COLORS.khaki }}>
          WEAPON SYSTEM &amp; MILESTONES
        </div>
        <div
          style={{
            fontFamily: PINAKA_FONTS.display,
            fontSize: 54,
            fontWeight: 900,
            color: PINAKA_COLORS.white,
            lineHeight: 1.06,
            marginTop: 4,
          }}
        >
          LAUNCHER &amp; <span style={{ color: PINAKA_COLORS.gold }}>PREVIOUS TRIALS</span>
        </div>
        <GoldDivider width={290} delay={4} align="left" colorA={PINAKA_COLORS.khaki} colorB={PINAKA_COLORS.gold} />

        {/* Expanded Pinaka MBRL Launcher Photo */}
        <div
          style={{
            marginTop: 14,
            height: 492,
            borderRadius: 26,
            overflow: "hidden",
            position: "relative",
            border: `3px solid ${PINAKA_COLORS.borderGold}`,
            boxShadow: "0 24px 56px rgba(0,0,0,0.74)",
            opacity: imgP,
          }}
        >
          <Img
            src={staticFile(IMG("pinaka_launcher_2024.jpg"))}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "45% 42%",
              transform: `scale(${interpolate(frame, [0, durationFrames], [1.0, 1.08])})`,
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "linear-gradient(180deg, transparent 48%, rgba(14,16,12,0.94) 100%)",
            }}
          />
          <div style={{ position: "absolute", left: 26, right: 26, bottom: 20 }}>
            <div style={{ fontSize: 20, fontWeight: 900, letterSpacing: 2.2, color: PINAKA_COLORS.gold }}>
              INDIAN ARMY • IN-SERVICE SYSTEM
            </div>
            <div style={{ fontSize: 38, fontWeight: 900, color: PINAKA_COLORS.white, marginTop: 4 }}>
              Pinaka Multi-Barrel Rocket Launcher
            </div>
          </div>
        </div>

        {/* Naming Heritage Callout */}
        <div
          style={{
            ...GLASS_CARD,
            marginTop: 20,
            padding: "20px 26px",
            border: `2px solid ${PINAKA_COLORS.borderKhaki}`,
            backgroundColor: "rgba(22, 24, 16, 0.90)",
            display: "flex",
            alignItems: "center",
            gap: 18,
          }}
        >
          <Award size={44} color={PINAKA_COLORS.gold} style={{ flexShrink: 0 }} />
          <div>
            <div style={{ fontSize: 18, fontWeight: 800, letterSpacing: 2.2, color: PINAKA_COLORS.khaki }}>
              NAMED AFTER
            </div>
            <div style={{ fontSize: 32, fontWeight: 900, color: PINAKA_COLORS.white, marginTop: 2 }}>
              Lord Shiva&apos;s <span style={{ color: PINAKA_COLORS.gold }}>Divine Bow — Pinaka</span>
            </div>
          </div>
        </div>

        {/* Expanded Trials Timeline */}
        <div style={{ marginTop: 22, opacity: tlP }}>
          <div style={{ fontSize: 22, fontWeight: 900, letterSpacing: 2.6, color: PINAKA_COLORS.cyan, marginBottom: 14 }}>
            LRGR-120 FLIGHT-TRIAL TIMELINE
          </div>

          <div style={{ position: "relative", paddingLeft: 44, display: "flex", flexDirection: "column", gap: 18 }}>
            <div
              style={{
                position: "absolute",
                left: 14,
                top: 20,
                bottom: 20,
                width: 4,
                borderRadius: 2,
                background: `linear-gradient(180deg, ${PINAKA_COLORS.cyan}, ${PINAKA_COLORS.gold}, ${PINAKA_COLORS.saffron})`,
              }}
            />

            {[
              {
                date: "DEC 29, 2025",
                title: "First Flight Test — 120 km",
                desc: "Maiden LRGR-120 precision strike trial (PIB PRID 2209588)",
                color: PINAKA_COLORS.cyan,
                img: "pinaka_lrgr_dec2025.jpg",
              },
              {
                date: "JULY 2026",
                title: "Validated 60 km Min Range",
                desc: "User-defined minimum range trial at ITR Chandipur (July 8, 2026)",
                color: PINAKA_COLORS.gold,
                img: "pinaka_lrgr_july2026.jpg",
              },
              {
                date: "DEC 29, 2026",
                title: "Advanced LRGR Flight-Test",
                desc: "Met Indian Army's PSQR for desired max range (PIB PRID 2356769)",
                color: PINAKA_COLORS.saffron,
                img: "pinaka_guided_2019.jpg",
              },
            ].map((item, i) => {
              const rp = spring({ frame: Math.max(0, frame - 14 - i * 8), fps, config: { damping: 16, stiffness: 105 } });
              return (
                <div
                  key={item.date}
                  style={{
                    ...GLASS_CARD,
                    padding: "24px 22px",
                    display: "flex",
                    alignItems: "center",
                    gap: 18,
                    position: "relative",
                    borderLeft: `6px solid ${item.color}`,
                    backgroundColor: "rgba(16, 18, 14, 0.92)",
                    transform: `translateX(${interpolate(rp, [0, 1], [18, 0])}px)`,
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      left: -41,
                      top: "50%",
                      transform: "translateY(-50%)",
                      width: 22,
                      height: 22,
                      borderRadius: "50%",
                      backgroundColor: item.color,
                      border: "3px solid #141711",
                      boxShadow: `0 0 14px ${item.color}`,
                    }}
                  />
                  <Img
                    src={staticFile(IMG(item.img))}
                    style={{ width: 132, height: 96, borderRadius: 14, objectFit: "cover", flexShrink: 0, border: `2px solid ${item.color}99` }}
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 20, fontWeight: 900, letterSpacing: 1.8, color: item.color }}>
                      {item.date}
                    </div>
                    <div style={{ fontSize: 29, fontWeight: 900, color: PINAKA_COLORS.white, lineHeight: 1.1, marginTop: 2 }}>
                      {item.title}
                    </div>
                    <div style={{ fontSize: 19, fontWeight: 600, color: PINAKA_COLORS.muted, marginTop: 5, lineHeight: 1.24 }}>
                      {item.desc}
                    </div>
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

/**
 * SCENE 07 – ABOUT DRDO (54–61s) — Expanded emblem, HQ, scientist strip & larger GK typography
 */
export const Scene7AboutDRDO: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: { damping: 16, stiffness: 92 } });
  const cardP = spring({ frame: Math.max(0, frame - 10), fps, config: { damping: 15, stiffness: 95 } });

  const info = [
    { icon: Calendar, label: "ESTABLISHED", value: "1958", color: PINAKA_COLORS.cyan },
    { icon: Building2, label: "HEADQUARTERS", value: "DRDO Bhawan, New Delhi", color: PINAKA_COLORS.gold },
    { icon: User, label: "CHAIRMAN, DRDO", value: "Dr. Jagannath Nayak", color: PINAKA_COLORS.white },
  ];

  return (
    <SceneShell bg={PINAKA_COLORS.drdoBg}>
      <KenBurnsPhoto
        src={IMG("drdo_bhavan_hq.jpg")}
        durationFrames={durationFrames}
        zoomFrom={1.02}
        zoomTo={1.11}
        objectPosition="52% 48%"
        filter="contrast(1.06) saturate(1.12) brightness(0.46)"
        overlayGradient="linear-gradient(180deg, rgba(24,19,14,0.88) 0%, rgba(24,19,14,0.58) 46%, rgba(16,12,9,0.94) 100%)"
        particleColorA={PINAKA_COLORS.orgGold}
        particleColorB={PINAKA_COLORS.gold}
      />
      <TricolourTopBar />

      <div style={{ ...COL_STYLE, top: 112 }}>
        <div style={{ fontSize: 25, fontWeight: 900, letterSpacing: 2.8, color: PINAKA_COLORS.orgGold }}>
          STATIC GK • INSTITUTION PROFILE
        </div>
        <div
          style={{
            fontFamily: PINAKA_FONTS.display,
            fontSize: 58,
            fontWeight: 900,
            color: PINAKA_COLORS.white,
            lineHeight: 1.04,
            marginTop: 4,
          }}
        >
          ABOUT <span style={{ color: PINAKA_COLORS.gold }}>DRDO</span>
        </div>
        <GoldDivider width={260} delay={4} align="left" colorA={PINAKA_COLORS.orgGold} colorB={PINAKA_COLORS.gold} />

        {/* Expanded Official Emblem + DRDO Bhawan HQ */}
        <div style={{ marginTop: 18, display: "flex", alignItems: "center", gap: 22, opacity: p }}>
          <div
            style={{
              width: 248,
              height: 248,
              borderRadius: "50%",
              padding: 12,
              backgroundColor: "rgba(255, 255, 255, 0.96)",
              border: `4.5px solid ${PINAKA_COLORS.gold}`,
              boxShadow: "0 20px 44px rgba(0,0,0,0.74), 0 0 30px rgba(252,211,77,0.34)",
              flexShrink: 0,
            }}
          >
            <Img src={staticFile(IMG("drdo_emblem.png"))} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
          </div>

          <div
            style={{
              flex: 1,
              height: 248,
              borderRadius: 26,
              overflow: "hidden",
              position: "relative",
              border: `2.5px solid ${PINAKA_COLORS.borderGold}`,
              boxShadow: "0 20px 44px rgba(0,0,0,0.68)",
            }}
          >
            <Img
              src={staticFile(IMG("drdo_bhavan_hq.jpg"))}
              style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "55% 58%" }}
            />
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, transparent 52%, rgba(16,12,8,0.94) 100%)" }} />
            <div style={{ position: "absolute", left: 18, bottom: 16, fontSize: 23, fontWeight: 900, color: PINAKA_COLORS.gold }}>
              DRDO Bhawan, New Delhi
            </div>
          </div>
        </div>

        {/* Expanded Scientists Strip */}
        <div
          style={{
            marginTop: 20,
            height: 274,
            borderRadius: 24,
            overflow: "hidden",
            position: "relative",
            border: `2px solid ${PINAKA_COLORS.borderCyan}`,
          }}
        >
          <Img
            src={staticFile(IMG("drdo_rajnath_armour.jpg"))}
            style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 24%" }}
          />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(16,12,8,0.10) 0%, rgba(16,12,8,0.32) 48%, rgba(12,9,6,0.94) 100%)" }} />
          <div style={{ position: "absolute", left: 24, bottom: 18, right: 24 }}>
            <div style={{ fontSize: 19, fontWeight: 900, letterSpacing: 2.2, color: PINAKA_COLORS.cyan, textShadow: "0 2px 8px rgba(0,0,0,0.9)" }}>
              MINISTRY OF DEFENCE
            </div>
            <div style={{ fontSize: 32, fontWeight: 900, color: PINAKA_COLORS.white, textShadow: "0 3px 12px rgba(0,0,0,0.95)" }}>
              India&apos;s Premier Defence R&amp;D Agency
            </div>
          </div>
        </div>

        {/* Expanded 3 Profile Cards */}
        <div style={{ marginTop: 20, display: "flex", flexDirection: "column", gap: 16, opacity: cardP }}>
          {info.map((row) => {
            const Icon = row.icon;
            return (
              <div
                key={row.label}
                style={{
                  ...GLASS_CARD,
                  padding: "22px 24px",
                  display: "flex",
                  alignItems: "center",
                  gap: 20,
                  borderLeft: `7px solid ${row.color}`,
                  backgroundColor: "rgba(18, 14, 10, 0.92)",
                }}
              >
                <div
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: 16,
                    backgroundColor: `${row.color}22`,
                    border: `2px solid ${row.color}99`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <Icon size={32} color={row.color} />
                </div>
                <div>
                  <div style={{ fontSize: 19, fontWeight: 800, letterSpacing: 1.8, color: PINAKA_COLORS.muted }}>
                    {row.label}
                  </div>
                  <div style={{ fontSize: 35, fontWeight: 900, color: row.color, marginTop: 2 }}>
                    {row.value}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Expanded Motto Banner */}
        <div
          style={{
            marginTop: 20,
            padding: "24px 28px",
            borderRadius: 24,
            textAlign: "center",
            background: "linear-gradient(135deg, rgba(44,30,12,0.94), rgba(20,16,12,0.94))",
            border: `3px solid ${PINAKA_COLORS.gold}`,
            boxShadow: "0 18px 42px rgba(0,0,0,0.7)",
          }}
        >
          <div style={{ fontSize: 19, fontWeight: 900, letterSpacing: 3.2, color: PINAKA_COLORS.orgGold }}>
            MOTTO
          </div>
          <div style={{ fontFamily: PINAKA_FONTS.display, fontSize: 44, fontWeight: 900, color: PINAKA_COLORS.gold, marginTop: 6 }}>
            Balasya Mulam Vigyanam
          </div>
          <div style={{ fontSize: 25, fontWeight: 700, color: PINAKA_COLORS.ivory, marginTop: 6 }}>
            &ldquo;Strength&apos;s Origin is in Science&rdquo;
          </div>
        </div>
      </div>
    </SceneShell>
  );
};

/**
 * SCENE 08 – OUTRO (61–70s) — Expanded full-canvas closing CTA
 */
export const Scene8Outro: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const logoP = spring({ frame, fps, config: { damping: 14, stiffness: 92 } });
  const cardP = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 15, stiffness: 95 } });
  const ctaP = spring({ frame: Math.max(0, frame - 14), fps, config: { damping: 14, stiffness: 90 } });

  return (
    <SceneShell bg={PINAKA_COLORS.outroBg}>
      <KenBurnsPhoto
        src={IMG("chandipur_coast.jpg")}
        durationFrames={durationFrames}
        zoomFrom={1.03}
        zoomTo={1.13}
        filter="contrast(1.12) saturate(1.24) brightness(0.72)"
        overlayGradient="linear-gradient(180deg, rgba(20,12,16,0.76) 0%, rgba(20,12,16,0.38) 44%, rgba(12,10,14,0.88) 82%, rgba(10,8,12,0.96) 100%)"
        particleColorA={PINAKA_COLORS.gold}
        particleColorB={PINAKA_COLORS.saffron}
      />
      <TricolourTopBar />

      <div
        style={{
          ...COL_STYLE,
          top: 132,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
        }}
      >
        <div
          style={{
            transform: `scale(${interpolate(logoP, [0, 1], [0.84, 1])})`,
            opacity: logoP,
            filter: "drop-shadow(0 16px 40px rgba(0,0,0,0.92))",
          }}
        >
          <BrandLogo variant="dark" height={186} width="auto" shadow={false} />
        </div>

        <GoldDivider width={440} delay={6} colorA={PINAKA_COLORS.saffron} colorB={PINAKA_COLORS.gold} />

        {/* Expanded Pinaka MBRL + Flag Hero Card */}
        <div
          style={{
            marginTop: 34,
            width: "100%",
            height: 560,
            borderRadius: 30,
            overflow: "hidden",
            position: "relative",
            border: `3.5px solid ${PINAKA_COLORS.gold}`,
            boxShadow: "0 26px 64px rgba(0,0,0,0.78)",
            opacity: cardP,
            transform: `perspective(1200px) rotateX(${interpolate(cardP, [0, 1], [7, 0])}deg)`,
          }}
        >
          <Img
            src={staticFile(IMG("pinaka_launcher_2025.jpg"))}
            style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 42%" }}
          />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, transparent 42%, rgba(12,10,14,0.95) 100%)" }} />
          <div
            style={{
              position: "absolute",
              top: 20,
              left: 20,
              padding: 7,
              borderRadius: 14,
              backgroundColor: "rgba(10,12,16,0.80)",
              border: "2px solid rgba(255,255,255,0.48)",
            }}
          >
            <Img
              src={staticFile(IMG("india_flag.png"))}
              style={{ width: 112, height: 74, objectFit: "cover", borderRadius: 6, display: "block" }}
            />
          </div>
          <div style={{ position: "absolute", left: 26, right: 26, bottom: 22, textAlign: "left" }}>
            <div style={{ fontSize: 22, fontWeight: 900, letterSpacing: 2.2, color: PINAKA_COLORS.gold }}>
              PINAKA LRGR-120 • ITR CHANDIPUR
            </div>
            <div style={{ fontSize: 34, fontWeight: 900, color: PINAKA_COLORS.white, marginTop: 4 }}>
              120+ km Range • 300 mm • &lt; 30 m CEP
            </div>
          </div>
        </div>

        {/* Enlarged Bold Closing CTA Card */}
        <div
          style={{
            marginTop: 40,
            width: "100%",
            padding: "50px 30px",
            borderRadius: 32,
            background: "linear-gradient(135deg, rgba(24,18,12,0.94), rgba(14,12,16,0.94))",
            border: `3.5px solid ${PINAKA_COLORS.gold}`,
            boxShadow: "0 26px 64px rgba(0,0,0,0.78), 0 0 42px rgba(252,211,77,0.20)",
            opacity: ctaP,
            transform: `scale(${interpolate(ctaP, [0, 1], [0.92, 1])})`,
          }}
        >
          <div
            style={{
              fontFamily: PINAKA_FONTS.display,
              fontSize: 60,
              fontWeight: 900,
              color: PINAKA_COLORS.gold,
              letterSpacing: 1.0,
              lineHeight: 1.06,
              textShadow: "0 0 30px rgba(252,211,77,0.38)",
            }}
          >
            FOLLOW CAREERSCLOUD
          </div>
          <div
            style={{
              fontFamily: PINAKA_FONTS.display,
              fontSize: 40,
              fontWeight: 800,
              color: PINAKA_COLORS.white,
              letterSpacing: 1.8,
              marginTop: 14,
            }}
          >
            FOR MORE CURRENT AFFAIRS
          </div>
        </div>

        {/* Compact Save Bookmark Cue */}
        <div
          style={{
            marginTop: 28,
            display: "inline-flex",
            alignItems: "center",
            gap: 14,
            padding: "16px 32px",
            borderRadius: 999,
            backgroundColor: "rgba(56,189,248,0.18)",
            border: `2.5px solid ${PINAKA_COLORS.cyan}`,
            opacity: ctaP,
          }}
        >
          <Bookmark size={26} color={PINAKA_COLORS.cyan} />
          <span style={{ fontSize: 26, fontWeight: 900, letterSpacing: 2, color: PINAKA_COLORS.cyan }}>
            SAVE FOR EXAM REVISION
          </span>
        </div>
      </div>
    </SceneShell>
  );
};
