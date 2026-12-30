import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BrandLogo } from "../../components/BrandLogo";
import {
  AccentRule,
  AnimatedCounter,
  AviationHudGrid,
  BroadcastTag,
  ContrailParticles,
  KenBurnsPhoto,
} from "../../components/SafComponents";
import { SafAircraft3D } from "../../components/SafAircraft3D";
import {
  DelLondonRouteMap,
  RadialMeter,
  SafProcessFlow,
} from "../../components/SafVisuals";
import { SAF_COLORS, SAF_SAFE } from "../../theme/safPalette";

const img = (name: string) => `assets/images/saf/${name}`;

// ---------------------------------------------------------------------------
// SCENE 01 – BRANDED INTRO (00:00–00:02)
// ---------------------------------------------------------------------------
export const Scene01Intro: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const logoSpring = spring({ frame: frame - 3, fps, config: { damping: 14, stiffness: 150 } });
  const textSpring = spring({ frame: frame - 12, fps, config: { damping: 15, stiffness: 130 } });
  const fadeOut = interpolate(frame, [durationFrames - 10, durationFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: SAF_COLORS.scene1Bg, opacity: fadeOut }}>
      <KenBurnsPhoto
        src={img("hero_takeoff.jpg")}
        durationFrames={durationFrames}
        startScale={1.08}
        endScale={1.2}
        panY={[14, -18]}
        overlayGradient="linear-gradient(180deg, rgba(6,16,32,0.52) 0%, rgba(6,16,32,0.22) 48%, rgba(6,16,32,0.72) 100%)"
      />
      <AviationHudGrid color={SAF_COLORS.cyan} opacity={0.1} />
      <ContrailParticles count={22} color="#FDE68A" />

      {/* Center branded intro lockup */}
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          paddingBottom: 140,
        }}
      >
        <div
          style={{
            transform: `scale(${0.8 + 0.2 * logoSpring}) translateY(${(1 - logoSpring) * 28}px)`,
            opacity: Math.min(1, logoSpring),
            filter: "drop-shadow(0 12px 36px rgba(0,0,0,0.8))",
          }}
        >
          <BrandLogo variant="dark" height={128} shadow={false} />
        </div>

        <div style={{ height: 26 }} />
        <AccentRule color={SAF_COLORS.gold} width={220} delay={10} />
        <div style={{ height: 22 }} />

        <div
          style={{
            fontSize: 46,
            fontWeight: 900,
            letterSpacing: 5,
            color: SAF_COLORS.white,
            textAlign: "center",
            opacity: Math.min(1, textSpring),
            transform: `translateY(${(1 - textSpring) * 18}px)`,
            textShadow: "0 4px 24px rgba(0,0,0,0.85)",
            padding: "0 48px",
          }}
        >
          CURRENT AFFAIRS
          <span style={{ color: SAF_COLORS.gold, display: "block", marginTop: 6 }}>
            EXPLAINED
          </span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// SCENE 02 – HISTORIC AVIATION ANNOUNCEMENT
// ---------------------------------------------------------------------------
export const Scene02Announcement: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const hSpring = spring({ frame: frame - 4, fps, config: { damping: 14, stiffness: 140 } });
  const badgeSpring = spring({ frame: frame - 16, fps, config: { damping: 13, stiffness: 150 } });
  const fadeOut = interpolate(frame, [durationFrames - 8, durationFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: SAF_COLORS.scene2Bg, opacity: fadeOut }}>
      <KenBurnsPhoto
        src={img("hero_takeoff.jpg")}
        durationFrames={durationFrames}
        startScale={1.03}
        endScale={1.15}
        panX={[0, -24]}
        panY={[8, -14]}
        filter="contrast(1.08) saturate(1.12) brightness(0.92)"
        overlayGradient="linear-gradient(180deg, rgba(6,16,38,0.68) 0%, rgba(6,16,38,0.24) 44%, rgba(6,16,38,0.74) 100%)"
      />
      <AviationHudGrid color={SAF_COLORS.cyan} opacity={0.07} />
      <ContrailParticles count={16} color="#BAE6FD" />

      {/* BroadcastTag safely aligned opposite BrandLogo below Instagram top bar */}
      <div style={{ position: "absolute", top: SAF_SAFE.topTag, left: SAF_SAFE.left }}>
        <BroadcastTag text="AIR INDIA & INDIANOIL" accent={SAF_COLORS.gold} />
      </div>

      {/* Main Content inside Instagram safe area */}
      <div
        style={{
          position: "absolute",
          top: SAF_SAFE.topContent,
          left: SAF_SAFE.left,
          width: SAF_SAFE.contentMaxWidth,
          display: "flex",
          flexDirection: "column",
          gap: 20,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <Img
            src={staticFile(img("flag_india.png"))}
            style={{
              height: 40,
              borderRadius: 5,
              boxShadow: "0 4px 12px rgba(0,0,0,0.5)",
              border: "1px solid rgba(255,255,255,0.45)",
            }}
          />
          <span style={{ color: SAF_COLORS.gold, fontWeight: 900, fontSize: 26 }}>✈</span>
          <Img
            src={staticFile(img("flag_uk.png"))}
            style={{
              height: 40,
              borderRadius: 5,
              boxShadow: "0 4px 12px rgba(0,0,0,0.5)",
              border: "1px solid rgba(255,255,255,0.45)",
            }}
          />
          <span style={{ fontSize: 24, fontWeight: 800, color: SAF_COLORS.white, marginLeft: 8, letterSpacing: 1 }}>
            NEW DELHI → LONDON
          </span>
        </div>

        <div
          style={{
            transform: `translateY(${(1 - hSpring) * 26}px)`,
            opacity: Math.min(1, hSpring),
          }}
        >
          <div
            style={{
              fontSize: 60,
              fontWeight: 900,
              lineHeight: 1.07,
              color: SAF_COLORS.white,
              textShadow: "0 6px 26px rgba(0,0,0,0.8)",
            }}
          >
            INDIA&apos;S FIRST
            <span style={{ display: "block", color: SAF_COLORS.gold }}>
              INTERNATIONAL
            </span>
            <span style={{ display: "block" }}>COMMERCIAL FLIGHT</span>
          </div>
          <div
            style={{
              marginTop: 12,
              fontSize: 33,
              fontWeight: 800,
              color: SAF_COLORS.cyan,
              letterSpacing: 1,
              textShadow: "0 4px 16px rgba(0,0,0,0.85)",
            }}
          >
            USING INDIGENOUS SAF BLEND
          </div>
        </div>

        {/* Prominent 1% SAF highlight badge */}
        <div
          style={{
            display: "flex",
            gap: 16,
            opacity: Math.min(1, badgeSpring),
            transform: `scale(${0.92 + 0.08 * badgeSpring})`,
          }}
        >
          <div
            style={{
              flex: 1.25,
              padding: "20px 24px",
              borderRadius: 20,
              background: "linear-gradient(135deg, rgba(16,185,129,0.28), rgba(6,28,24,0.88))",
              border: "2px solid rgba(52,211,153,0.7)",
              boxShadow: "0 12px 32px rgba(0,0,0,0.45)",
            }}
          >
            <div style={{ fontSize: 64, fontWeight: 900, color: SAF_COLORS.mint, lineHeight: 1 }}>
              1% SAF
            </div>
            <div style={{ fontSize: 22, fontWeight: 800, color: "#FFFFFF", marginTop: 6, lineHeight: 1.2 }}>
              INDIGENOUS SUSTAINABLE AVIATION FUEL
            </div>
          </div>

          <div
            style={{
              flex: 1,
              padding: "20px 22px",
              borderRadius: 20,
              background: "linear-gradient(135deg, rgba(225,29,72,0.26), rgba(16,10,20,0.88))",
              border: "2px solid rgba(251,113,133,0.65)",
              boxShadow: "0 12px 32px rgba(0,0,0,0.45)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
            }}
          >
            <div style={{ fontSize: 19, fontWeight: 800, color: SAF_COLORS.gold, letterSpacing: 1.5 }}>
              FLIGHT NO.
            </div>
            <div style={{ fontSize: 48, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.05 }}>
              AI2015
            </div>
            <div style={{ fontSize: 22, fontWeight: 700, color: "#E2E8F0", marginTop: 4 }}>
              DEL → LHR (UK)
            </div>
          </div>
        </div>

        {/* Animated Route Map */}
        <DelLondonRouteMap startFrame={10} durationFrames={Math.max(45, durationFrames - 30)} />
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// SCENE 03 – AT A GLANCE & SAF PRODUCTION
// ---------------------------------------------------------------------------
export const Scene03Production: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cardIn = spring({ frame: frame - 6, fps, config: { damping: 14, stiffness: 140 } });
  const fadeOut = interpolate(frame, [durationFrames - 8, durationFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: SAF_COLORS.scene3Bg, opacity: fadeOut }}>
      <KenBurnsPhoto
        src={img("saf_lab_fuel.jpg")}
        durationFrames={durationFrames}
        startScale={1.03}
        endScale={1.14}
        panX={[-10, 14]}
        panY={[6, -12]}
        filter="contrast(1.06) saturate(1.14) brightness(0.86)"
        overlayGradient="linear-gradient(180deg, rgba(4,22,18,0.68) 0%, rgba(4,22,18,0.34) 44%, rgba(4,22,18,0.8) 100%)"
      />
      <AviationHudGrid color={SAF_COLORS.emerald} opacity={0.08} />

      <div style={{ position: "absolute", top: SAF_SAFE.topTag, left: SAF_SAFE.left }}>
        <BroadcastTag text="AT A GLANCE & SAF" accent={SAF_COLORS.mint} />
      </div>

      <div
        style={{
          position: "absolute",
          top: SAF_SAFE.topContent,
          left: SAF_SAFE.left,
          width: 992,
          display: "flex",
          flexDirection: "column",
          gap: 18,
        }}
      >
        {/* At a Glance Strip */}
        <div
          style={{
            padding: "22px 26px",
            borderRadius: 24,
            backgroundColor: "rgba(5, 20, 18, 0.9)",
            border: "2px solid rgba(52, 211, 153, 0.6)",
            backdropFilter: "blur(8px)",
            opacity: Math.min(1, cardIn),
            transform: `translateY(${(1 - cardIn) * 20}px)`,
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          {[
            { k: "FLIGHT", v: "Air India – AI2015", c: SAF_COLORS.gold },
            { k: "ROUTE", v: "New Delhi – London, UK", c: SAF_COLORS.cyan },
            { k: "SUPPLIER", v: "Indian Oil Corp. Ltd (IOCL)", c: "#FFFFFF" },
          ].map((row) => (
            <div key={row.k} style={{ display: "flex", gap: 16, alignItems: "baseline" }}>
              <span style={{ fontSize: 25, fontWeight: 900, color: SAF_COLORS.mint, minWidth: 158, letterSpacing: 1 }}>
                {row.k}
              </span>
              <span style={{ fontSize: 36, fontWeight: 900, color: row.c }}>{row.v}</span>
            </div>
          ))}
        </div>

        {/* SAF Flow Diagram */}
        <SafProcessFlow />

        {/* Big 80% Emission Reduction + Production Details */}
        <div style={{ display: "flex", gap: 18, alignItems: "stretch" }}>
          <div
            style={{
              padding: "18px 20px",
              borderRadius: 24,
              backgroundColor: "rgba(4, 24, 20, 0.92)",
              border: "2px solid rgba(34, 197, 94, 0.72)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              minWidth: 278,
              boxShadow: "0 14px 36px rgba(0,0,0,0.45)",
            }}
          >
            <RadialMeter
              percent={80}
              color={SAF_COLORS.ecoGreen}
              label="GHG REDUCTION"
              valueText="80%"
              size={196}
              delay={12}
            />
            <div style={{ fontSize: 21, fontWeight: 900, color: "#A7F3D0", marginTop: 6, textAlign: "center" }}>
              UP TO 80% LIFECYCLE
            </div>
          </div>

          <div
            style={{
              flex: 1,
              padding: "22px 26px",
              borderRadius: 24,
              backgroundColor: "rgba(6, 18, 22, 0.9)",
              border: "2px solid rgba(252, 211, 77, 0.6)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 14,
            }}
          >
            <div>
              <div style={{ fontSize: 23, fontWeight: 900, color: SAF_COLORS.gold, letterSpacing: 1.4 }}>
                PRODUCTION
              </div>
              <div style={{ fontSize: 31, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.22, marginTop: 4 }}>
                Co-processing of Used Cooking Oil at{" "}
                <span style={{ color: SAF_COLORS.gold }}>IOCL Panipat Refinery, Haryana.</span>
              </div>
            </div>
            <div>
              <div style={{ fontSize: 23, fontWeight: 900, color: SAF_COLORS.cyan, letterSpacing: 1.4 }}>
                ALTERNATIVE
              </div>
              <div style={{ fontSize: 30, fontWeight: 800, color: "#E2E8F0", lineHeight: 1.2, marginTop: 4 }}>
                Renewable, drop-in substitute for Aviation Turbine Fuel (ATF).
              </div>
            </div>
          </div>
        </div>

        {/* Feedstocks strip */}
        <div
          style={{
            padding: "18px 26px",
            borderRadius: 20,
            backgroundColor: "rgba(6, 20, 18, 0.9)",
            border: "2px solid rgba(245, 158, 11, 0.6)",
            width: 872,
          }}
        >
          <span style={{ fontSize: 24, fontWeight: 900, color: SAF_COLORS.amber, letterSpacing: 1.2, marginRight: 10 }}>
            FEEDSTOCKS:
          </span>
          <span style={{ fontSize: 29, fontWeight: 800, color: "#FFFFFF", lineHeight: 1.25 }}>
            Used cooking oil · Agricultural residues · Biomass · Ethanol
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// SCENE 04 – INDIA'S SAF MILESTONES
// ---------------------------------------------------------------------------
export const Scene04Milestones: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fadeOut = interpolate(frame, [durationFrames - 8, durationFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const milestones = [
    {
      date: "AUGUST 2018",
      title: "First Biofuel Demonstration Flight",
      desc: "Dehradun to New Delhi (25:75 biofuel–ATF blend in one engine).",
      color: "#F59E0B",
      delay: 6,
    },
    {
      date: "MAY 2023",
      title: "AirAsia India Commercial Flight",
      desc: "First commercial passenger flight using indigenous SAF blend – Pune to Delhi.",
      color: "#38BDF8",
      delay: 26,
    },
    {
      date: "AUGUST 2025",
      title: "Air India – IOCL MoU Signed",
      desc: "Memorandum of Understanding (MoU) for CORSIA-certified SAF supply.",
      color: "#22C55E",
      delay: 46,
    },
  ];

  const lineGrowth = interpolate(frame, [6, 70], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: SAF_COLORS.scene4Bg, opacity: fadeOut }}>
      <KenBurnsPhoto
        src={img("london_skyline.jpg")}
        durationFrames={durationFrames}
        startScale={1.04}
        endScale={1.15}
        panX={[10, -14]}
        filter="sepia(0.14) contrast(1.06) brightness(0.84)"
        overlayGradient="linear-gradient(180deg, rgba(22,16,10,0.68) 0%, rgba(22,16,10,0.42) 46%, rgba(22,16,10,0.8) 100%)"
      />
      <AviationHudGrid color={SAF_COLORS.gold} opacity={0.07} />

      <div style={{ position: "absolute", top: SAF_SAFE.topTag, left: SAF_SAFE.left }}>
        <BroadcastTag text="INDIA'S SAF JOURNEY" accent={SAF_COLORS.gold} />
      </div>

      <div
        style={{
          position: "absolute",
          top: SAF_SAFE.topContent,
          left: SAF_SAFE.left,
          width: 992,
          display: "flex",
          flexDirection: "column",
          gap: 20,
        }}
      >
        <div
          style={{
            fontSize: 64,
            fontWeight: 900,
            color: "#FFFFFF",
            lineHeight: 1.05,
            textShadow: "0 6px 24px rgba(0,0,0,0.85)",
          }}
        >
          INDIA&apos;S SAF <span style={{ color: SAF_COLORS.gold }}>MILESTONES</span>
        </div>

        {/* Vertical Timeline */}
        <div style={{ position: "relative", paddingLeft: 48, display: "flex", flexDirection: "column", gap: 26, marginTop: 6 }}>
          {/* Animated spine line */}
          <div
            style={{
              position: "absolute",
              left: 14,
              top: 12,
              width: 6,
              height: `${lineGrowth * 0.88}%`,
              borderRadius: 6,
              background: "linear-gradient(180deg, #F59E0B, #38BDF8, #22C55E)",
              boxShadow: "0 0 18px rgba(252,211,77,0.55)",
            }}
          />

          {milestones.map((m) => {
            const p = spring({ frame: frame - m.delay, fps, config: { damping: 14, stiffness: 135 } });
            return (
              <div
                key={m.date}
                style={{
                  position: "relative",
                  padding: "24px 28px",
                  borderRadius: 24,
                  backgroundColor: "rgba(18, 14, 10, 0.9)",
                  border: `2.5px solid ${m.color}99`,
                  backdropFilter: "blur(8px)",
                  opacity: Math.min(1, p),
                  transform: `translateX(${(1 - p) * 34}px)`,
                  boxShadow: "0 14px 36px rgba(0,0,0,0.5)",
                }}
              >
                {/* Node dot */}
                <div
                  style={{
                    position: "absolute",
                    left: -44,
                    top: 38,
                    width: 24,
                    height: 24,
                    borderRadius: "50%",
                    backgroundColor: m.color,
                    border: "4px solid #16120C",
                    boxShadow: `0 0 18px ${m.color}`,
                  }}
                />
                <div style={{ fontSize: 28, fontWeight: 900, color: m.color, letterSpacing: 1.8 }}>
                  {m.date}
                </div>
                <div style={{ fontSize: 40, fontWeight: 900, color: "#FFFFFF", marginTop: 6, lineHeight: 1.12 }}>
                  {m.title}
                </div>
                <div style={{ fontSize: 31, fontWeight: 700, color: "#F1F5F9", marginTop: 8, lineHeight: 1.26 }}>
                  {m.desc}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// SCENE 05 – CERTIFICATION & PRODUCTION POTENTIAL
// ---------------------------------------------------------------------------
export const Scene05Potential: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const c1 = spring({ frame: frame - 4, fps, config: { damping: 14, stiffness: 140 } });
  const c2 = spring({ frame: frame - 18, fps, config: { damping: 14, stiffness: 140 } });
  const fadeOut = interpolate(frame, [durationFrames - 8, durationFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: SAF_COLORS.scene5Bg, opacity: fadeOut }}>
      <KenBurnsPhoto
        src={img("refinery_aerial.jpg")}
        durationFrames={durationFrames}
        startScale={1.04}
        endScale={1.16}
        panY={[8, -16]}
        filter="contrast(1.08) saturate(1.12) brightness(0.84)"
        overlayGradient="linear-gradient(180deg, rgba(5,20,18,0.66) 0%, rgba(5,20,18,0.34) 45%, rgba(5,20,18,0.82) 100%)"
      />
      <AviationHudGrid color={SAF_COLORS.mint} opacity={0.07} />

      <div style={{ position: "absolute", top: SAF_SAFE.topTag, left: SAF_SAFE.left }}>
        <BroadcastTag text="CERTIFICATION & POTENTIAL" accent={SAF_COLORS.mint} />
      </div>

      <div
        style={{
          position: "absolute",
          top: SAF_SAFE.topContent,
          left: SAF_SAFE.left,
          width: 992,
          display: "flex",
          flexDirection: "column",
          gap: 20,
        }}
      >
        {/* Certification Card */}
        <div
          style={{
            padding: "24px 28px",
            borderRadius: 24,
            backgroundColor: "rgba(6, 20, 22, 0.9)",
            border: "2.5px solid rgba(56, 189, 248, 0.65)",
            opacity: Math.min(1, c1),
            transform: `translateY(${(1 - c1) * 18}px)`,
            display: "flex",
            flexDirection: "column",
            gap: 16,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: "50%",
                backgroundColor: "rgba(34,197,94,0.28)",
                border: "2.5px solid #22C55E",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 28,
                color: "#22C55E",
                fontWeight: 900,
                flexShrink: 0,
              }}
            >
              ✓
            </div>
            <div>
              <div style={{ fontSize: 22, fontWeight: 900, color: SAF_COLORS.cyan, letterSpacing: 1.5 }}>
                CERTIFICATION
              </div>
              <div style={{ fontSize: 31, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.18 }}>
                ISCC – CORSIA (International Sustainability &amp; Carbon Certification)
              </div>
            </div>
          </div>

          <div style={{ display: "flex", gap: 14 }}>
            <div
              style={{
                flex: 1,
                padding: "18px 20px",
                borderRadius: 18,
                backgroundColor: "rgba(16, 185, 129, 0.2)",
                border: "2px solid rgba(52, 211, 153, 0.6)",
              }}
            >
              <div style={{ fontSize: 22, fontWeight: 900, color: SAF_COLORS.mint }}>1ST CERTIFIED</div>
              <div style={{ fontSize: 29, fontWeight: 900, color: "#FFFFFF", marginTop: 4, lineHeight: 1.15 }}>
                IOCL&apos;s Panipat Refinery
              </div>
              <div style={{ fontSize: 25, fontWeight: 800, color: SAF_COLORS.gold, marginTop: 4 }}>
                August 2025
              </div>
            </div>

            <div
              style={{
                flex: 1,
                padding: "18px 20px",
                borderRadius: 18,
                backgroundColor: "rgba(56, 189, 248, 0.18)",
                border: "2px solid rgba(56, 189, 248, 0.55)",
              }}
            >
              <div style={{ fontSize: 22, fontWeight: 900, color: SAF_COLORS.cyan }}>2ND FACILITY</div>
              <div style={{ fontSize: 29, fontWeight: 900, color: "#FFFFFF", marginTop: 4, lineHeight: 1.15 }}>
                BPCL&apos;s Mumbai Refinery
              </div>
              <div style={{ fontSize: 25, fontWeight: 800, color: SAF_COLORS.gold, marginTop: 4 }}>
                May 2026
              </div>
            </div>
          </div>
        </div>

        {/* Big Animated Production Stats */}
        <div
          style={{
            padding: "28px 30px",
            borderRadius: 24,
            background: "linear-gradient(135deg, rgba(252,211,77,0.22), rgba(8,22,20,0.92))",
            border: "2.5px solid rgba(252, 211, 77, 0.78)",
            opacity: Math.min(1, c2),
            transform: `scale(${0.93 + 0.07 * c2})`,
            boxShadow: "0 18px 46px rgba(0,0,0,0.52)",
          }}
        >
          <div style={{ fontSize: 24, fontWeight: 900, color: SAF_COLORS.gold, letterSpacing: 1.6 }}>
            ANNUAL SAF PRODUCTION POTENTIAL
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 16, marginTop: 8 }}>
            <AnimatedCounter
              target={84.76}
              decimals={2}
              startFrame={18}
              durationFrames={36}
              style={{ fontSize: 96, fontWeight: 900, color: "#FFFFFF", lineHeight: 1 }}
            />
            <span style={{ fontSize: 38, fontWeight: 900, color: SAF_COLORS.gold }}>
              CRORE LITRES
            </span>
          </div>
        </div>

        <div
          style={{
            padding: "26px 30px",
            borderRadius: 24,
            background: "linear-gradient(135deg, rgba(34,197,94,0.24), rgba(6,24,18,0.92))",
            border: "2.5px solid rgba(52, 211, 153, 0.78)",
            opacity: Math.min(1, c2),
            transform: `scale(${0.93 + 0.07 * c2})`,
            boxShadow: "0 18px 46px rgba(0,0,0,0.52)",
            width: 872,
          }}
        >
          <div style={{ fontSize: 24, fontWeight: 900, color: SAF_COLORS.mint, letterSpacing: 1.6 }}>
            BIOMASS AVAILABILITY
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 16, marginTop: 8 }}>
            <AnimatedCounter
              target={750}
              decimals={0}
              suffix="+"
              startFrame={26}
              durationFrames={34}
              style={{ fontSize: 96, fontWeight: 900, color: "#FFFFFF", lineHeight: 1 }}
            />
            <span style={{ fontSize: 38, fontWeight: 900, color: SAF_COLORS.mint }}>
              MILLION TONNES
            </span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// SCENE 06 – SAF BLENDING TARGETS (INDIA, EU, ICAO–CORSIA)
// ---------------------------------------------------------------------------
export const Scene06Targets: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fadeOut = interpolate(frame, [durationFrames - 8, durationFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const barGrowth = (start: number) =>
    interpolate(frame, [start, start + 28], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

  return (
    <AbsoluteFill style={{ backgroundColor: SAF_COLORS.scene6Bg, opacity: fadeOut }}>
      <KenBurnsPhoto
        src={img("green_aviation.jpg")}
        durationFrames={durationFrames}
        startScale={1.03}
        endScale={1.15}
        panX={[-12, 16]}
        filter="contrast(1.06) saturate(1.16) brightness(0.76)"
        overlayGradient="linear-gradient(180deg, rgba(6,18,36,0.72) 0%, rgba(6,18,36,0.44) 46%, rgba(6,18,36,0.84) 100%)"
      />
      <AviationHudGrid color={SAF_COLORS.cyan} opacity={0.08} />

      <div style={{ position: "absolute", top: SAF_SAFE.topTag, left: SAF_SAFE.left }}>
        <BroadcastTag text="SAF BLENDING TARGETS" accent={SAF_COLORS.cyan} />
      </div>

      <div
        style={{
          position: "absolute",
          top: SAF_SAFE.topContent,
          left: SAF_SAFE.left,
          width: 992,
          display: "flex",
          flexDirection: "column",
          gap: 20,
        }}
      >
        {/* India's Indicative Targets */}
        <div
          style={{
            padding: "24px 28px",
            borderRadius: 24,
            backgroundColor: "rgba(6, 18, 34, 0.9)",
            border: "2.5px solid rgba(252, 211, 77, 0.65)",
            display: "flex",
            flexDirection: "column",
            gap: 16,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <Img src={staticFile(img("flag_india.png"))} style={{ height: 42, borderRadius: 5 }} />
            <span style={{ fontSize: 33, fontWeight: 900, color: SAF_COLORS.gold, letterSpacing: 0.6 }}>
              INDIA&apos;S INDICATIVE TARGETS (INTL)
            </span>
          </div>

          {[
            { yr: "2027", pct: 1, w: 18, col: "#38BDF8", d: 8 },
            { yr: "2028", pct: 2, w: 34, col: "#22C55E", d: 18 },
            { yr: "2030", pct: 5, w: 72, col: "#FCD34D", d: 28 },
          ].map((b) => {
            const p = barGrowth(b.d);
            return (
              <div key={b.yr} style={{ display: "flex", alignItems: "center", gap: 18 }}>
                <span style={{ fontSize: 42, fontWeight: 900, color: "#FFFFFF", width: 118 }}>{b.yr}</span>
                <div style={{ flex: 1, height: 48, borderRadius: 14, backgroundColor: "rgba(255,255,255,0.12)", overflow: "hidden" }}>
                  <div
                    style={{
                      height: "100%",
                      width: `${b.w * p}%`,
                      borderRadius: 14,
                      background: `linear-gradient(90deg, ${b.col}AA, ${b.col})`,
                      boxShadow: `0 0 18px ${b.col}66`,
                    }}
                  />
                </div>
                <span style={{ fontSize: 52, fontWeight: 900, color: b.col, width: 118, textAlign: "right" }}>
                  {b.pct}%
                </span>
              </div>
            );
          })}
        </div>

        {/* European Union ReFuelEU */}
        <div
          style={{
            padding: "24px 28px",
            borderRadius: 24,
            backgroundColor: "rgba(8, 18, 42, 0.9)",
            border: "2.5px solid rgba(59, 130, 246, 0.7)",
            display: "flex",
            flexDirection: "column",
            gap: 16,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <Img src={staticFile(img("flag_eu.png"))} style={{ height: 42, borderRadius: 5 }} />
            <span style={{ fontSize: 33, fontWeight: 900, color: "#60A5FA", letterSpacing: 0.6 }}>
              EU – ReFuelEU AVIATION
            </span>
          </div>

          {[
            { yr: "2030", pct: 6, w: 22, col: "#38BDF8", d: 34 },
            { yr: "2050", pct: 70, w: 100, col: "#34D399", d: 44 },
          ].map((b) => {
            const p = barGrowth(b.d);
            return (
              <div key={b.yr} style={{ display: "flex", alignItems: "center", gap: 18 }}>
                <span style={{ fontSize: 42, fontWeight: 900, color: "#FFFFFF", width: 118 }}>{b.yr}</span>
                <div style={{ flex: 1, height: 48, borderRadius: 14, backgroundColor: "rgba(255,255,255,0.12)", overflow: "hidden" }}>
                  <div
                    style={{
                      height: "100%",
                      width: `${b.w * p}%`,
                      borderRadius: 14,
                      background: `linear-gradient(90deg, ${b.col}AA, ${b.col})`,
                      boxShadow: `0 0 18px ${b.col}66`,
                    }}
                  />
                </div>
                <span style={{ fontSize: 52, fontWeight: 900, color: b.col, width: 118, textAlign: "right" }}>
                  {b.pct}%
                </span>
              </div>
            );
          })}
        </div>

        {/* ICAO–CORSIA (kept left of right-side Instagram buttons) */}
        <div
          style={{
            padding: "22px 28px",
            borderRadius: 22,
            background: "linear-gradient(135deg, rgba(16,185,129,0.28), rgba(6,18,32,0.92))",
            border: "2.5px solid rgba(52,211,153,0.7)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: 872,
            opacity: Math.min(1, spring({ frame: frame - 30, fps, config: { damping: 14 } })),
          }}
        >
          <div>
            <div style={{ fontSize: 26, fontWeight: 900, color: SAF_COLORS.mint, letterSpacing: 1.4 }}>
              ICAO – CORSIA
            </div>
            <div style={{ fontSize: 32, fontWeight: 800, color: "#FFFFFF", marginTop: 2 }}>
              Mandatory phase begins in
            </div>
          </div>
          <div style={{ fontSize: 64, fontWeight: 900, color: SAF_COLORS.gold, letterSpacing: 1 }}>
            2027
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// SCENE 07 – ABOUT INDIANOIL
// ---------------------------------------------------------------------------
export const Scene07IndianOil: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const logoIn = spring({ frame: frame - 4, fps, config: { damping: 13, stiffness: 145 } });
  const fadeOut = interpolate(frame, [durationFrames - 8, durationFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const infoRows = [
    { label: "STATUS", value: "Maharatna Central Public Sector Enterprise", color: SAF_COLORS.gold },
    { label: "CHAIRMAN", value: "Arvinder Singh Sahney", color: "#FFFFFF" },
    { label: "HEADQUARTERS", value: "New Delhi", color: SAF_COLORS.cyan },
    { label: "ESTABLISHED", value: "1 September 1964", color: SAF_COLORS.mint },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: SAF_COLORS.scene7Bg, opacity: fadeOut }}>
      <KenBurnsPhoto
        src={img("refinery_aerial.jpg")}
        durationFrames={durationFrames}
        startScale={1.06}
        endScale={1.16}
        panX={[-14, 10]}
        filter="contrast(1.06) brightness(0.72)"
        overlayGradient="linear-gradient(180deg, rgba(22,16,12,0.74) 0%, rgba(22,16,12,0.52) 45%, rgba(22,16,12,0.86) 100%)"
      />
      <AviationHudGrid color={SAF_COLORS.ioclOrange} opacity={0.08} />

      <div style={{ position: "absolute", top: SAF_SAFE.topTag, left: SAF_SAFE.left }}>
        <BroadcastTag text="FUEL SUPPLIER PROFILE" accent={SAF_COLORS.ioclOrange} />
      </div>

      <div
        style={{
          position: "absolute",
          top: SAF_SAFE.topContent,
          left: SAF_SAFE.left,
          width: SAF_SAFE.contentMaxWidth,
          display: "flex",
          flexDirection: "column",
          gap: 18,
        }}
      >
        {/* Official IndianOil Logo Lockup */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 24,
            padding: "22px 26px",
            borderRadius: 24,
            backgroundColor: "rgba(255, 255, 255, 0.96)",
            boxShadow: "0 18px 46px rgba(0,0,0,0.55)",
            opacity: Math.min(1, logoIn),
            transform: `scale(${0.9 + 0.1 * logoIn})`,
          }}
        >
          <Img
            src={staticFile(img("iocl_logo.png"))}
            style={{ width: 132, height: 152, objectFit: "contain" }}
          />
          <div>
            <div style={{ fontSize: 18, fontWeight: 900, color: "#EA580C", letterSpacing: 2 }}>
              ABOUT
            </div>
            <div style={{ fontSize: 38, fontWeight: 900, color: "#0F172A", lineHeight: 1.08, marginTop: 4 }}>
              INDIAN OIL
              <span style={{ display: "block" }}>CORPORATION</span>
              <span style={{ display: "block", fontSize: 30, color: "#0284C7" }}>LIMITED (IOCL)</span>
            </div>
          </div>
        </div>

        {/* Complete Static GK Panel */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {infoRows.map((row, idx) => {
            const p = spring({ frame: frame - (10 + idx * 7), fps, config: { damping: 14, stiffness: 140 } });
            return (
              <div
                key={row.label}
                style={{
                  padding: "18px 24px",
                  borderRadius: 20,
                  backgroundColor: "rgba(18, 14, 10, 0.88)",
                  border: "1.5px solid rgba(249, 115, 22, 0.55)",
                  opacity: Math.min(1, p),
                  transform: `translateX(${(1 - p) * 28}px)`,
                  display: "flex",
                  flexDirection: "column",
                  gap: 4,
                }}
              >
                <div style={{ fontSize: 20, fontWeight: 900, color: SAF_COLORS.ioclOrange, letterSpacing: 1.6 }}>
                  {row.label}
                </div>
                <div style={{ fontSize: 34, fontWeight: 900, color: row.color, lineHeight: 1.15 }}>
                  {row.value}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// SCENE 08 – CAREERSCLOUD OUTRO
// ---------------------------------------------------------------------------
export const Scene08Outro: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - 4, fps, config: { damping: 13, stiffness: 135 } });
  const pulse = 1 + 0.03 * Math.sin(frame * 0.14);

  return (
    <AbsoluteFill style={{ backgroundColor: SAF_COLORS.scene8Bg }}>
      <KenBurnsPhoto
        src={img("sunset_outro.jpg")}
        durationFrames={durationFrames}
        startScale={1.04}
        endScale={1.14}
        panY={[6, -12]}
        overlayGradient="linear-gradient(180deg, rgba(16,10,20,0.52) 0%, rgba(16,10,20,0.22) 45%, rgba(10,16,16,0.74) 100%)"
      />
      <ContrailParticles count={18} color="#FDE68A" />

      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: "0 60px 190px 60px",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 24,
            opacity: Math.min(1, p),
            transform: `scale(${0.86 + 0.14 * p})`,
          }}
        >
          <div style={{ filter: "drop-shadow(0 12px 34px rgba(0,0,0,0.8))" }}>
            <BrandLogo variant="dark" height={116} shadow={false} />
          </div>

          <AccentRule color={SAF_COLORS.gold} width={210} delay={8} />

          <div
            style={{
              textAlign: "center",
              padding: "28px 36px",
              borderRadius: 28,
              backgroundColor: "rgba(10, 12, 18, 0.78)",
              border: "2px solid rgba(252, 211, 77, 0.65)",
              backdropFilter: "blur(10px)",
              boxShadow: "0 18px 50px rgba(0,0,0,0.65)",
              transform: `scale(${pulse})`,
            }}
          >
            <div
              style={{
                fontSize: 52,
                fontWeight: 900,
                color: SAF_COLORS.gold,
                letterSpacing: 1.5,
                lineHeight: 1.12,
              }}
            >
              FOLLOW CAREERSCLOUD
            </div>
            <div
              style={{
                fontSize: 33,
                fontWeight: 800,
                color: "#FFFFFF",
                letterSpacing: 2,
                marginTop: 10,
              }}
            >
              FOR MORE CURRENT AFFAIRS
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
