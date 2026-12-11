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
import { FOCUS_SECTORS, NE_COLORS, NE_STATES } from "../../data/northeastTimeline";
import { NorthEastMap } from "../../components/NorthEastMap";

const KenBurnsBg: React.FC<{
  src: string;
  zoomFrom?: number;
  zoomTo?: number;
  panX?: number;
  overlayOpacity?: number;
}> = ({ src, zoomFrom = 1.04, zoomTo = 1.16, panX = 18, overlayOpacity = 0.62 }) => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, 260], [zoomFrom, zoomTo], {
    extrapolateRight: "clamp",
  });
  const tx = interpolate(frame, [0, 260], [0, panX], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: NE_COLORS.navy }}>
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${scale}) translateX(${tx}px)`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, rgba(7,20,38,${overlayOpacity * 0.85}) 0%, rgba(7,20,38,${overlayOpacity}) 55%, rgba(7,20,38,0.92) 100%)`,
        }}
      />
    </AbsoluteFill>
  );
};

const PillBadge: React.FC<{ text: string; color?: string }> = ({
  text,
  color = NE_COLORS.gold,
}) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 8,
      padding: "8px 20px",
      borderRadius: 999,
      background: "rgba(13, 34, 64, 0.85)",
      border: `1.5px solid ${color}`,
      color,
      fontSize: 20,
      fontWeight: 800,
      letterSpacing: 1.5,
      textTransform: "uppercase",
      boxShadow: "0 6px 20px rgba(0,0,0,0.45)",
    }}
  >
    <span>●</span>
    <span>{text}</span>
  </div>
);

/* ============================================================================
 * SCENE 00 – DEDICATED CINEMATIC INTRO (0.0s – 3.5s)
 * ========================================================================== */
export const Scene00Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const reveal = spring({ frame, fps, config: { damping: 14, stiffness: 90 } });

  return (
    <AbsoluteFill>
      <KenBurnsBg
        src="assets/images/northeast/scene01/meghalaya_landscape.jpg"
        zoomFrom={1.02}
        zoomTo={1.14}
        overlayOpacity={0.52}
      />
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          padding: "0 60px",
          gap: 24,
          opacity: reveal,
          transform: `scale(${interpolate(reveal, [0, 1], [0.88, 1])})`,
        }}
      >
        <PillBadge text="CAREERSCLOUD CURRENT AFFAIRS" />
        <div
          style={{
            fontSize: 66,
            fontWeight: 900,
            color: NE_COLORS.white,
            lineHeight: 1.12,
            textShadow: "0 8px 32px rgba(0,0,0,0.85)",
          }}
        >
          NORTH EAST INDIA
          <span style={{ display: "block", color: NE_COLORS.gold, marginTop: 8 }}>
            DEVELOPMENT MISSION
          </span>
        </div>
        <div
          style={{
            fontSize: 26,
            fontWeight: 700,
            color: NE_COLORS.sky,
            letterSpacing: 2,
          }}
        >
          16th FINANCE COMMISSION CYCLE • FY27–FY31
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * SCENE 01 – CINEMATIC INTRODUCTION (3.5s – 10.5s)
 * ========================================================================== */
export const Scene01Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleSpring = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 14 } });
  const amountVal = Math.round(
    interpolate(frame, [15, 65], [0, 30000], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
  );

  // Crossfade from Meghalaya valley to Bogibeel Bridge halfway through
  const bridgeOpacity = interpolate(frame, [75, 105], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill>
      <KenBurnsBg src="assets/images/northeast/scene01/meghalaya_landscape.jpg" overlayOpacity={0.58} />
      <AbsoluteFill style={{ opacity: bridgeOpacity }}>
        <KenBurnsBg
          src="assets/images/northeast/scene01/bogibeel_bridge.jpg"
          zoomFrom={1.08}
          zoomTo={1.18}
          panX={-18}
          overlayOpacity={0.62}
        />
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          padding: "150px 56px 260px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "flex-start",
          gap: 36,
          textAlign: "center",
        }}
      >
        <PillBadge text="CURRENT AFFAIRS SPECIAL • 2026" />

        <div
          style={{
            transform: `translateY(${interpolate(titleSpring, [0, 1], [40, 0])}px) scale(${interpolate(titleSpring, [0, 1], [0.92, 1])})`,
            opacity: titleSpring,
          }}
        >
          <div
            style={{
              fontSize: 34,
              fontWeight: 800,
              color: NE_COLORS.sky,
              letterSpacing: 3,
              marginBottom: 8,
            }}
          >
            CABINET APPROVES
          </div>
          <div
            style={{
              fontSize: 94,
              fontWeight: 900,
              color: NE_COLORS.gold,
              lineHeight: 1.02,
              textShadow: "0 8px 32px rgba(245,197,66,0.35), 0 4px 14px rgba(0,0,0,0.9)",
            }}
          >
            Rs. {amountVal.toLocaleString("en-IN")} CRORE
          </div>
          <div
            style={{
              fontSize: 38,
              fontWeight: 800,
              color: NE_COLORS.white,
              marginTop: 14,
              lineHeight: 1.2,
            }}
          >
            NORTH EAST DEVELOPMENT SCHEMES
          </div>
          <div
            style={{
              marginTop: 18,
              display: "inline-flex",
              gap: 14,
              flexWrap: "wrap",
              justifyContent: "center",
            }}
          >
            <span
              style={{
                background: NE_COLORS.forest,
                border: `1.5px solid ${NE_COLORS.gold}`,
                color: NE_COLORS.white,
                padding: "8px 20px",
                borderRadius: 10,
                fontSize: 22,
                fontWeight: 800,
              }}
            >
              FY27 – FY31
            </span>
            <span
              style={{
                background: "rgba(13,34,64,0.9)",
                border: `1.5px solid ${NE_COLORS.sky}`,
                color: NE_COLORS.sky,
                padding: "8px 20px",
                borderRadius: 10,
                fontSize: 22,
                fontWeight: 800,
              }}
            >
              16th FINANCE COMMISSION CYCLE
            </span>
          </div>
        </div>

        <NorthEastMap compact highlightAll />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * SCENE 02 – CABINET APPROVAL & FUNDING STRUCTURE (6.5s – 14.5s)
 * ========================================================================== */
export const Scene02Funding: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const card1 = spring({ frame: Math.max(0, frame - 15), fps, config: { damping: 14 } });
  const card2 = spring({ frame: Math.max(0, frame - 45), fps, config: { damping: 14 } });
  const bar1Width = interpolate(frame, [25, 70], [0, 66.7], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bar2Width = interpolate(frame, [55, 100], [0, 33.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill>
      <KenBurnsBg src="assets/images/northeast/scene02/parliament_india.jpg" overlayOpacity={0.72} />

      <AbsoluteFill
        style={{
          padding: "150px 52px 260px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-start",
          gap: 34,
        }}
      >
        <div style={{ textAlign: "center" }}>
          <PillBadge text="CABINET APPROVAL & FUNDING" />
          <div style={{ marginTop: 18, fontSize: 25, color: NE_COLORS.muted, fontWeight: 700 }}>
            APPROVED BY: <span style={{ color: NE_COLORS.white }}>Union Cabinet chaired by PM Narendra Modi</span>
          </div>
          <div style={{ marginTop: 6, fontSize: 23, color: NE_COLORS.sky, fontWeight: 700 }}>
            MINISTRY: Ministry of Development of North Eastern Region (MDoNER)
          </div>
        </div>

        {/* Total Outlay Hero */}
        <div
          style={{
            background: "linear-gradient(135deg, rgba(13,34,64,0.92), rgba(13,79,60,0.88))",
            border: `2px solid ${NE_COLORS.gold}`,
            borderRadius: 24,
            padding: "24px 30px",
            textAlign: "center",
            boxShadow: "0 16px 40px rgba(0,0,0,0.55)",
          }}
        >
          <div style={{ fontSize: 22, color: NE_COLORS.gold, fontWeight: 800, letterSpacing: 2 }}>
            🪙 TOTAL OUTLAY
          </div>
          <div style={{ fontSize: 70, fontWeight: 900, color: NE_COLORS.white, marginTop: 4 }}>
            Rs. 30,000 CRORE
          </div>
        </div>

        {/* Two Funding Allocation Bars */}
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div
            style={{
              background: "rgba(7, 20, 38, 0.9)",
              border: `1.5px solid ${NE_COLORS.sky}`,
              borderRadius: 20,
              padding: "22px 26px",
              opacity: card1,
              transform: `translateX(${interpolate(card1, [0, 1], [-40, 0])}px)`,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <span style={{ fontSize: 40, fontWeight: 900, color: NE_COLORS.gold }}>Rs. 20,000 CRORE</span>
              <span style={{ fontSize: 20, fontWeight: 800, color: NE_COLORS.sky }}>66.7% INITIAL</span>
            </div>
            <div style={{ height: 12, background: "rgba(255,255,255,0.12)", borderRadius: 8, margin: "12px 0" }}>
              <div
                style={{
                  height: "100%",
                  width: `${bar1Width}%`,
                  background: `linear-gradient(90deg, ${NE_COLORS.gold}, ${NE_COLORS.saffron})`,
                  borderRadius: 8,
                }}
              />
            </div>
            <div style={{ fontSize: 22, color: NE_COLORS.white, lineHeight: 1.35 }}>
              Initial allocation, including <b>Rs. 10,000 crore</b> towards committed liabilities.
            </div>
          </div>

          <div
            style={{
              background: "rgba(7, 20, 38, 0.9)",
              border: `1.5px solid ${NE_COLORS.gold}`,
              borderRadius: 20,
              padding: "22px 26px",
              opacity: card2,
              transform: `translateX(${interpolate(card2, [0, 1], [40, 0])}px)`,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <span style={{ fontSize: 40, fontWeight: 900, color: NE_COLORS.gold }}>Rs. 10,000 CRORE</span>
              <span style={{ fontSize: 20, fontWeight: 800, color: NE_COLORS.gold }}>33.3% CONDITIONAL</span>
            </div>
            <div style={{ height: 12, background: "rgba(255,255,255,0.12)", borderRadius: 8, margin: "12px 0" }}>
              <div
                style={{
                  height: "100%",
                  width: `${bar2Width}%`,
                  background: `linear-gradient(90deg, ${NE_COLORS.sky}, #22C55E)`,
                  borderRadius: 8,
                }}
              />
            </div>
            <div style={{ fontSize: 22, color: NE_COLORS.white, lineHeight: 1.35 }}>
              May be sanctioned in the <b>third year</b>, subject to expenditure and fund utilisation.
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * SCENE 03 – THREE MAJOR DEVELOPMENT SCHEMES (14.5s – 23.0s)
 * ========================================================================== */
export const Scene03Schemes: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const schemes = [
    {
      title: "PM-DevINE 2.0",
      subtitle: "Prime Minister's Development Initiative for North East Region",
      details: "Modern Infrastructure • Hospitals • Roads & Bridges • Educational Facilities",
      img: "assets/images/northeast/scene03/ne_hospital_edu.jpg",
      accent: NE_COLORS.gold,
    },
    {
      title: "NESIDS",
      subtitle: "North East Special Infrastructure Development Scheme",
      details: "Road Infrastructure • Bridges • Other Than Roads Infrastructure (OTRI)",
      img: "assets/images/northeast/scene03/ne_highway.jpg",
      accent: NE_COLORS.sky,
    },
    {
      title: "SoNEC & SDPs",
      subtitle: "Schemes of North Eastern Council & Special Development Packages",
      details: "Community Development • Regional Infrastructure • Special Projects",
      img: "assets/images/northeast/scene03/ne_railway_bridge.jpg",
      accent: "#4ADE80",
    },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: NE_COLORS.navy }}>
      <AbsoluteFill
        style={{
          padding: "150px 48px 260px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-start",
          gap: 32,
        }}
      >
        <div style={{ textAlign: "center" }}>
          <PillBadge text="MAJOR DEVELOPMENT SCHEMES" />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          {schemes.map((sc, idx) => {
            const appear = spring({
              frame: Math.max(0, frame - idx * 22),
              fps,
              config: { damping: 14 },
            });
            return (
              <div
                key={sc.title}
                style={{
                  display: "flex",
                  height: 310,
                  borderRadius: 22,
                  overflow: "hidden",
                  border: `2px solid ${sc.accent}`,
                  background: "rgba(13, 34, 64, 0.92)",
                  opacity: appear,
                  transform: `translateY(${interpolate(appear, [0, 1], [36, 0])}px)`,
                  boxShadow: "0 14px 36px rgba(0,0,0,0.5)",
                }}
              >
                <div style={{ width: "40%", position: "relative", overflow: "hidden" }}>
                  <Img
                    src={staticFile(sc.img)}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      transform: `scale(${interpolate(frame, [0, 255], [1.05, 1.18])})`,
                    }}
                  />
                </div>
                <div
                  style={{
                    width: "60%",
                    padding: "24px 26px",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                  }}
                >
                  <div style={{ fontSize: 38, fontWeight: 900, color: sc.accent }}>{sc.title}</div>
                  <div style={{ fontSize: 20, fontWeight: 700, color: NE_COLORS.white, marginTop: 8, lineHeight: 1.3 }}>
                    {sc.subtitle}
                  </div>
                  <div style={{ fontSize: 19, color: NE_COLORS.muted, marginTop: 12, lineHeight: 1.35 }}>
                    {sc.details}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * SCENE 04 – ABOUT EXISTING SCHEMES (23.0s – 31.0s)
 * ========================================================================== */
export const Scene04Existing: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const items = [
    {
      name: "PM-DevINE",
      line1: "Approved: 12 October 2022",
      line2: "Outlay: Rs. 6,600 crore (FY23–FY26)",
      color: NE_COLORS.gold,
    },
    {
      name: "NESIDS",
      line1: "Launched: 2017–18 • Restructured: 1 April 2022",
      line2: "Focus: Roads & OTRI",
      color: NE_COLORS.sky,
    },
    {
      name: "SoNEC",
      line1: "Operational since 10th Finance Commission period",
      line2: "1995–2000",
      color: "#4ADE80",
    },
    {
      name: "SDPs",
      line1: "Four new components approved: August 2025",
      line2: "Outlay: Rs. 4,250 crore",
      color: NE_COLORS.saffron,
    },
  ];

  return (
    <AbsoluteFill>
      <KenBurnsBg src="assets/images/northeast/scene04/assam_river_infra.jpg" overlayOpacity={0.72} />

      <AbsoluteFill
        style={{
          padding: "150px 50px 260px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-start",
          gap: 32,
        }}
      >
        <div style={{ textAlign: "center" }}>
          <PillBadge text="EXISTING SCHEMES & TIMELINE" />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {items.map((it, idx) => {
            const appear = spring({
              frame: Math.max(0, frame - idx * 18),
              fps,
              config: { damping: 14 },
            });
            return (
              <div
                key={it.name}
                style={{
                  background: "rgba(7, 20, 38, 0.9)",
                  borderLeft: `8px solid ${it.color}`,
                  borderRadius: 18,
                  padding: "22px 26px",
                  opacity: appear,
                  transform: `translateX(${interpolate(appear, [0, 1], [-45, 0])}px)`,
                  boxShadow: "0 10px 28px rgba(0,0,0,0.45)",
                }}
              >
                <div style={{ fontSize: 34, fontWeight: 900, color: it.color }}>{it.name}</div>
                <div style={{ fontSize: 23, fontWeight: 700, color: NE_COLORS.white, marginTop: 6 }}>
                  {it.line1}
                </div>
                <div style={{ fontSize: 22, fontWeight: 700, color: NE_COLORS.muted, marginTop: 4 }}>
                  {it.line2}
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * SCENE 05 – EIGHT NORTH EASTERN STATES & FOCUS SECTORS (31.0s – 40.0s)
 * ========================================================================== */
export const Scene05StatesSectors: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill>
      <KenBurnsBg src="assets/images/northeast/scene05/ne_agriculture_tea.jpg" overlayOpacity={0.76} />

      <AbsoluteFill
        style={{
          padding: "150px 46px 260px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-start",
          gap: 24,
          alignItems: "center",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <PillBadge text="COVERAGE: 8 NORTH EASTERN STATES" />
        </div>

        <NorthEastMap compact={false} />

        {/* 8 States Chips */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 10,
            justifyContent: "center",
          }}
        >
          {NE_STATES.map((st, idx) => (
            <span
              key={st.id}
              style={{
                background: "rgba(13, 34, 64, 0.9)",
                border: `1.5px solid ${NE_COLORS.gold}`,
                color: NE_COLORS.white,
                padding: "6px 14px",
                borderRadius: 999,
                fontSize: 19,
                fontWeight: 700,
              }}
            >
              {idx + 1}. {st.name}
            </span>
          ))}
        </div>

        {/* 8 Focus Sectors */}
        <div style={{ width: "100%" }}>
          <div
            style={{
              textAlign: "center",
              fontSize: 22,
              fontWeight: 800,
              color: NE_COLORS.gold,
              letterSpacing: 1.5,
              marginBottom: 12,
            }}
          >
            8 FOCUS SECTORS
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: 10,
            }}
          >
            {FOCUS_SECTORS.map((sec, idx) => {
              const s = spring({ frame: Math.max(0, frame - idx * 5), fps, config: { damping: 14 } });
              return (
                <div
                  key={sec.label}
                  style={{
                    background: "rgba(7, 20, 38, 0.9)",
                    border: `1px solid ${NE_COLORS.sky}`,
                    borderRadius: 14,
                    padding: "12px 8px",
                    textAlign: "center",
                    transform: `scale(${s})`,
                  }}
                >
                  <div style={{ fontSize: 28 }}>{sec.icon}</div>
                  <div style={{ fontSize: 16, fontWeight: 800, color: NE_COLORS.white, marginTop: 4 }}>
                    {sec.label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div
          style={{
            fontSize: 20,
            fontWeight: 800,
            color: NE_COLORS.sky,
            textAlign: "center",
            background: "rgba(7,20,38,0.88)",
            padding: "10px 22px",
            borderRadius: 12,
            border: `1px solid ${NE_COLORS.sky}`,
          }}
        >
          IMPLEMENTATION: MDoNER + North Eastern Council (NEC) + State Governments
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * SCENE 06 – ABOUT MDoNER & MINISTERIAL LEADERSHIP (40.0s – 50.0s)
 * MANDATORY: Keep all 3 bottom information sections visible & uncovered!
 * ========================================================================== */
export const Scene06Leadership: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sec1 = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 14 } });
  const sec2 = spring({ frame: Math.max(0, frame - 24), fps, config: { damping: 14 } });
  const sec3 = spring({ frame: Math.max(0, frame - 40), fps, config: { damping: 14 } });

  return (
    <AbsoluteFill>
      <KenBurnsBg src="assets/images/northeast/scene04/sikkim_arunachal.jpg" overlayOpacity={0.78} />

      <AbsoluteFill
        style={{
          padding: "150px 44px 360px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-start",
          gap: 32,
        }}
      >
        {/* Top Headline */}
        <div style={{ textAlign: "center" }}>
          <PillBadge text="MDoNER & MINISTERIAL LEADERSHIP" />
          <div style={{ fontSize: 56, fontWeight: 900, color: NE_COLORS.gold, marginTop: 18 }}>
            Rs. 30,000 CRORE
          </div>
          <div style={{ fontSize: 30, fontWeight: 800, color: NE_COLORS.white, marginTop: 4 }}>
            NORTH EAST DEVELOPMENT
          </div>
          <div style={{ fontSize: 21, fontWeight: 700, color: NE_COLORS.sky, marginTop: 8, letterSpacing: 1 }}>
            8 STATES | INFRASTRUCTURE | ECONOMIC GROWTH
          </div>

          {/* Ending CTA */}
          <div
            style={{
              marginTop: 22,
              display: "inline-block",
              background: `linear-gradient(90deg, ${NE_COLORS.gold}, ${NE_COLORS.saffron})`,
              color: NE_COLORS.navy,
              padding: "12px 28px",
              borderRadius: 999,
              fontSize: 24,
              fontWeight: 900,
              boxShadow: "0 8px 24px rgba(245,197,66,0.4)",
            }}
          >
            Follow CareersCloud For More Current Affairs
          </div>
        </div>

        {/* MANDATORY 3-SECTION BOTTOM INFORMATION STRIP */}
        <div
          style={{
            background: "rgba(7, 20, 38, 0.96)",
            border: `2.5px solid ${NE_COLORS.gold}`,
            borderRadius: 22,
            padding: "22px 22px",
            display: "flex",
            flexDirection: "column",
            gap: 16,
            boxShadow: "0 16px 44px rgba(0,0,0,0.75)",
          }}
        >
          {/* SECTION 1 – ABOUT MDoNER */}
          <div
            style={{
              opacity: sec1,
              transform: `translateX(${interpolate(sec1, [0, 1], [-30, 0])}px)`,
              borderBottom: "1px solid rgba(245,197,66,0.3)",
              paddingBottom: 12,
            }}
          >
            <div style={{ fontSize: 17, fontWeight: 800, color: NE_COLORS.gold, letterSpacing: 1.5 }}>
              🏛️ ABOUT MDoNER
            </div>
            <div style={{ fontSize: 24, fontWeight: 800, color: NE_COLORS.white, marginTop: 4 }}>
              Ministry of Development of the North Eastern Region
            </div>
          </div>

          {/* SECTION 2 – UNION MINISTER */}
          <div
            style={{
              opacity: sec2,
              transform: `translateX(${interpolate(sec2, [0, 1], [-30, 0])}px)`,
              borderBottom: "1px solid rgba(245,197,66,0.3)",
              paddingBottom: 12,
            }}
          >
            <div style={{ fontSize: 17, fontWeight: 800, color: NE_COLORS.gold, letterSpacing: 1.5 }}>
              👤 UNION MINISTER
            </div>
            <div style={{ fontSize: 27, fontWeight: 900, color: NE_COLORS.white, marginTop: 4 }}>
              Jyotiraditya Scindia
            </div>
            <div style={{ fontSize: 20, fontWeight: 700, color: NE_COLORS.sky, marginTop: 2 }}>
              Guna, Madhya Pradesh
            </div>
          </div>

          {/* SECTION 3 – MINISTER OF STATE (MoS) */}
          <div
            style={{
              opacity: sec3,
              transform: `translateX(${interpolate(sec3, [0, 1], [-30, 0])}px)`,
            }}
          >
            <div style={{ fontSize: 17, fontWeight: 800, color: NE_COLORS.gold, letterSpacing: 1.5 }}>
              👤 MINISTER OF STATE (MoS)
            </div>
            <div style={{ fontSize: 27, fontWeight: 900, color: NE_COLORS.white, marginTop: 4 }}>
              Dr. Sukanta Majumdar
            </div>
            <div style={{ fontSize: 20, fontWeight: 700, color: NE_COLORS.sky, marginTop: 2 }}>
              Balurghat, West Bengal
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
