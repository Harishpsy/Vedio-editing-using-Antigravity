import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SOIL_COLORS, SOIL_FONTS, SOIL_SAFE } from "../../theme/soilPalette";
import { Globe3D, ParticleField3D } from "../../components/SoilCinematic3D";

const FAO_ITEMS = [
  { label: "Director-General", value: "QU Dongyu" },
  { label: "Headquarters", value: "Rome, Italy" },
  { label: "Established", value: "1945" },
];

export const SoilScene5_FAO: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 270 frames total (9.0s): Rotating globe gradually morphs into FAO Emblem
  const globeRot = interpolate(frame, [0, 86], [0, 160], { extrapolateRight: "clamp" });
  const globeOpacity = interpolate(frame, [0, 38, 84], [0.95, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const faoOpacity = interpolate(frame, [42, 86], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const faoScale = spring({
    frame: Math.max(0, frame - 42),
    fps,
    config: { damping: 14, stiffness: 100 },
  });

  // 238-270: FAO emblem contracts into a glowing green seed for Scene 6
  const seedMorph = interpolate(frame, [238, 270], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 24%, #10496B 0%, #092236 55%, ${SOIL_COLORS.earthDark} 100%)`,
        overflow: "hidden",
      }}
    >
      <ParticleField3D mode="ambient" count={24} />

      <div
        style={{
          position: "absolute",
          top: SOIL_SAFE.top,
          left: SOIL_SAFE.left,
          right: SOIL_SAFE.right,
          bottom: SOIL_SAFE.bottom,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 34,
        }}
      >
        {/* Globe -> FAO Emblem -> Seed Morph Container */}
        <div
          style={{
            position: "relative",
            width: 310,
            height: 310,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${1 - seedMorph * 0.72})`,
          }}
        >
          {globeOpacity > 0.01 && (
            <div style={{ position: "absolute", opacity: globeOpacity }}>
              <Globe3D size={290} rotationDeg={globeRot} />
            </div>
          )}

          <div
            style={{
              width: 280,
              height: 280,
              borderRadius: "50%",
              background: "rgba(253, 248, 238, 0.96)",
              border: `4px solid ${SOIL_COLORS.gold}`,
              padding: 26,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              opacity: faoOpacity * (1 - seedMorph),
              transform: `scale(${0.8 + faoScale * 0.2})`,
              boxShadow: "0 0 60px rgba(214, 173, 67, 0.45)",
            }}
          >
            <Img
              src={staticFile("assets/images/soil/fao_emblem.png")}
              style={{ width: "100%", height: "100%", objectFit: "contain" }}
            />
          </div>

          {/* Glowing Green Seed emerging at end of Scene 5 */}
          {seedMorph > 0.05 && (
            <div
              style={{
                position: "absolute",
                width: 84,
                height: 112,
                borderRadius: "50% 50% 50% 50% / 65% 65% 35% 35%",
                background: `radial-gradient(circle at 35% 30%, #A7F3D0, ${SOIL_COLORS.greenSprout}, ${SOIL_COLORS.greenRich})`,
                boxShadow: `0 0 40px ${SOIL_COLORS.greenSprout}`,
                opacity: seedMorph,
              }}
            />
          )}
        </div>

        {/* Title & 3 Animated Info Elements */}
        <div
          style={{
            width: "100%",
            textAlign: "center",
            opacity: faoOpacity * (1 - seedMorph),
          }}
        >
          <div
            style={{
              fontFamily: SOIL_FONTS.heading,
              fontSize: 34,
              fontWeight: 900,
              letterSpacing: 1.5,
              color: SOIL_COLORS.goldLight,
              marginBottom: 26,
            }}
          >
            FAO – FOOD AND AGRICULTURE ORGANIZATION
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            {FAO_ITEMS.map((item, idx) => {
              const itemProg = spring({
                frame: Math.max(0, frame - (74 + idx * 18)),
                fps,
                config: { damping: 15, stiffness: 120 },
              });
              return (
                <div
                  key={item.label}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "22px 28px",
                    borderRadius: 22,
                    background: "rgba(15, 42, 66, 0.82)",
                    border: `1.5px solid rgba(240, 206, 117, 0.5)`,
                    transform: `translateY(${(1 - itemProg) * 28}px)`,
                    opacity: itemProg,
                    boxShadow: "0 14px 34px rgba(0,0,0,0.45)",
                  }}
                >
                  <span
                    style={{
                      fontFamily: SOIL_FONTS.body,
                      fontSize: 26,
                      fontWeight: 700,
                      color: SOIL_COLORS.mutedLight,
                    }}
                  >
                    {item.label}
                  </span>
                  <span
                    style={{
                      fontFamily: SOIL_FONTS.heading,
                      fontSize: 32,
                      fontWeight: 900,
                      color: SOIL_COLORS.cream,
                    }}
                  >
                    {item.value}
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
