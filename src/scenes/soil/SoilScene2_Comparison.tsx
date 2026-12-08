import React from "react";
import { AbsoluteFill, Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SOIL_COLORS, SOIL_FONTS, SOIL_SAFE } from "../../theme/soilPalette";
import { OrganicRootAndPlant, ParticleField3D } from "../../components/SoilCinematic3D";

const FACTS = [
  { label: "Observed annually", value: "5 December" },
  { label: "Edition in 2026", value: "13th edition" },
  { label: "Proposed by", value: "IUSS with FAO" },
  { label: "First observed", value: "5 December 2014" },
  { label: "UN recognition", value: "20 December 2013" },
];

export const SoilScene2_Comparison: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 270 frames total (9.0s)
  const enterProg = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 100 },
  });
  const rootProg = interpolate(frame, [6, 82], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const sproutProg = interpolate(frame, [10, 86], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 132-168: 3D Orbital rotation morph from cross-section -> Info Card
  const flipRotY = interpolate(frame, [132, 152], [0, 90], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cardRotY = interpolate(frame, [150, 170], [-90, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const showCrossSection = frame < 151;

  // 252-270: Particle dissolve transition into Scene 3 Globe
  const dissolveProg = interpolate(frame, [252, 270], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: SOIL_COLORS.earthDark,
        perspective: 1400,
        overflow: "hidden",
      }}
    >
      {/* Photorealistic Underground Soil Texture Backdrop */}
      <AbsoluteFill style={{ opacity: 0.32 }}>
        <Img
          src={staticFile("assets/images/soil/macro_soil_roots.jpg")}
          style={{ width: "100%", height: "100%", objectFit: "cover", filter: "blur(6px)" }}
        />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 30%, rgba(139, 90, 60, 0.35), rgba(18, 11, 6, 0.88) 78%)`,
        }}
      />
      <ParticleField3D mode="ambient" count={22} />

      {/* PART A: Motion Graphics Soil Cross-Section */}
      {showCrossSection && (
        <AbsoluteFill
          style={{
            transform: `scale(${0.92 + enterProg * 0.08}) rotateY(${flipRotY}deg)`,
            transformStyle: "preserve-3d",
            paddingTop: SOIL_SAFE.top,
            paddingBottom: SOIL_SAFE.bottom,
            paddingLeft: 32,
            paddingRight: 32,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <div
            style={{
              fontFamily: SOIL_FONTS.heading,
              fontSize: 34,
              fontWeight: 900,
              letterSpacing: 3,
              color: SOIL_COLORS.goldLight,
              marginBottom: 24,
              textAlign: "center",
            }}
          >
            UNDERGROUND SOIL CROSS-SECTION
          </div>

          <div
            style={{
              display: "flex",
              width: "100%",
              height: 1080,
              borderRadius: 32,
              overflow: "hidden",
              border: `2px solid ${SOIL_COLORS.gold}`,
              boxShadow: "0 24px 60px rgba(0,0,0,0.65)",
              position: "relative",
            }}
          >
            {/* Photorealistic Split Soil Cross-Section */}
            <Img
              src={staticFile("assets/images/soil/soil_comparison_3d.jpg")}
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transform: `scale(${1.0 + enterProg * 0.04})`,
              }}
            />
            <AbsoluteFill
              style={{
                background:
                  "linear-gradient(180deg, rgba(16,12,8,0.62) 0%, rgba(16,12,8,0.12) 28%, rgba(16,12,8,0.18) 100%)",
              }}
            />

            {/* LEFT: HEALTHY SOIL + Water Infiltration */}
            <div
              style={{
                flex: 1,
                position: "relative",
                borderRight: `2px dashed ${SOIL_COLORS.goldLight}`,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <div
                style={{
                  marginTop: 28,
                  padding: "10px 22px",
                  borderRadius: 999,
                  background: SOIL_COLORS.greenRich,
                  border: `1.5px solid ${SOIL_COLORS.greenSprout}`,
                  color: SOIL_COLORS.cream,
                  fontFamily: SOIL_FONTS.heading,
                  fontSize: 24,
                  fontWeight: 800,
                  letterSpacing: 1.5,
                  boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
                }}
              >
                HEALTHY SOIL
              </div>
              <div
                style={{
                  marginTop: 12,
                  fontFamily: SOIL_FONTS.body,
                  fontSize: 21,
                  color: SOIL_COLORS.greenSprout,
                  fontWeight: 800,
                  textAlign: "center",
                  padding: "4px 14px",
                  borderRadius: 10,
                  background: "rgba(15, 32, 18, 0.72)",
                }}
              >
                Loose particles • Strong roots
              </div>

              {/* Animated water & oxygen infiltration droplets */}
              {Array.from({ length: 14 }).map((_, idx) => {
                const dropY = ((frame * (3.2 + (idx % 3)) + idx * 60) % 520) + 410;
                return (
                  <div
                    key={idx}
                    style={{
                      position: "absolute",
                      left: `${18 + random(`wd-x-${idx}`) * 64}%`,
                      top: dropY,
                      width: 9,
                      height: 13,
                      borderRadius: "50% 50% 50% 50% / 65% 65% 35% 35%",
                      background: "rgba(96, 165, 250, 0.85)",
                      boxShadow: "0 0 10px rgba(96, 165, 250, 0.65)",
                    }}
                  />
                );
              })}
            </div>

            {/* RIGHT: COMPACTED SOIL + Compaction Stress Arrows */}
            <div
              style={{
                flex: 1,
                position: "relative",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <div
                style={{
                  marginTop: 28,
                  padding: "10px 22px",
                  borderRadius: 999,
                  background: SOIL_COLORS.burgundyDark,
                  border: `1.5px solid #F87171`,
                  color: SOIL_COLORS.cream,
                  fontFamily: SOIL_FONTS.heading,
                  fontSize: 24,
                  fontWeight: 800,
                  letterSpacing: 1.5,
                  boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
                }}
              >
                COMPACTED SOIL
              </div>
              <div
                style={{
                  marginTop: 12,
                  fontFamily: SOIL_FONTS.body,
                  fontSize: 21,
                  color: "#FCA5A5",
                  fontWeight: 800,
                  textAlign: "center",
                  padding: "4px 14px",
                  borderRadius: 10,
                  background: "rgba(38, 14, 14, 0.72)",
                }}
              >
                Dense particles • Restricted roots
              </div>

              {/* Pulsing downward compaction pressure indicators */}
              {[0, 1, 2].map((a) => {
                const pressY = 392 + Math.sin(frame * 0.16 + a) * 8;
                return (
                  <div
                    key={a}
                    style={{
                      position: "absolute",
                      left: `${22 + a * 26}%`,
                      top: pressY,
                      fontSize: 32,
                      fontWeight: 900,
                      color: "#EF4444",
                      textShadow: "0 2px 10px rgba(0,0,0,0.8)",
                    }}
                  >
                    ▼
                  </div>
                );
              })}
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* PART B: Rotated Educational Information Card */}
      {!showCrossSection && (
        <AbsoluteFill
          style={{
            transform: `rotateY(${cardRotY}deg) scale(${1 - dissolveProg * 0.14})`,
            opacity: 1 - dissolveProg,
            filter: dissolveProg > 0 ? `blur(${dissolveProg * 10}px)` : undefined,
            paddingTop: SOIL_SAFE.top + 30,
            paddingBottom: SOIL_SAFE.bottom,
            paddingLeft: SOIL_SAFE.left,
            paddingRight: SOIL_SAFE.right,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              background: SOIL_COLORS.cardCream,
              borderRadius: 34,
              border: `3px solid ${SOIL_COLORS.gold}`,
              padding: "44px 40px",
              boxShadow: "0 30px 70px rgba(0,0,0,0.65)",
            }}
          >
            <div
              style={{
                fontFamily: SOIL_FONTS.heading,
                fontSize: 22,
                fontWeight: 800,
                letterSpacing: 4,
                color: SOIL_COLORS.greenRich,
                marginBottom: 10,
              }}
            >
              KEY FACTS • WORLD SOIL DAY
            </div>
            <div
              style={{
                fontFamily: SOIL_FONTS.heading,
                fontSize: 42,
                fontWeight: 900,
                color: SOIL_COLORS.earthDark,
                marginBottom: 28,
              }}
            >
              Global Soil Mandate
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              {FACTS.map((item, idx) => {
                const itemProg = spring({
                  frame: Math.max(0, frame - (154 + idx * 7)),
                  fps,
                  config: { damping: 16, stiffness: 140 },
                });
                return (
                  <div
                    key={item.label}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "18px 24px",
                      borderRadius: 18,
                      background: idx % 2 === 0 ? "#F4EAD5" : "#EAE0CA",
                      borderLeft: `6px solid ${SOIL_COLORS.greenRich}`,
                      transform: `translateX(${(1 - itemProg) * 32}px)`,
                      opacity: itemProg,
                    }}
                  >
                    <span
                      style={{
                        fontFamily: SOIL_FONTS.body,
                        fontSize: 25,
                        fontWeight: 700,
                        color: SOIL_COLORS.earthBrown,
                      }}
                    >
                      {item.label}
                    </span>
                    <span
                      style={{
                        fontFamily: SOIL_FONTS.heading,
                        fontSize: 27,
                        fontWeight: 900,
                        color: SOIL_COLORS.earthDark,
                      }}
                    >
                      {item.value}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </AbsoluteFill>
      )}

      {dissolveProg > 0.05 && (
        <ParticleField3D mode="goldenBurst" count={36} progress={dissolveProg} />
      )}
    </AbsoluteFill>
  );
};
