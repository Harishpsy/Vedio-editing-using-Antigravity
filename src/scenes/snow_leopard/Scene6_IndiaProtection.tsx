import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import {
  CountUpNumber,
  DocumentaryBadge,
  GlassStatCard,
  SnowBackdrop,
} from "../../components/SnowLeopardComponents";
import { SNOW_COLORS, SNOW_FONTS, SNOW_SAFE } from "../../theme/snowLeopardPalette";

const STATES = [
  { name: "Ladakh", count: 477, color: SNOW_COLORS.goldLight, delay: 62 },
  { name: "Uttarakhand", count: 124, color: SNOW_COLORS.iceCyan, delay: 84 },
  { name: "Himachal Pradesh", count: 51, color: SNOW_COLORS.emeraldLight, delay: 106 },
];

export const Scene6_IndiaProtection: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const mapEnter = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 16, stiffness: 120 },
  });

  const treatyEnter = spring({
    frame: Math.max(0, frame - 130),
    fps,
    config: { damping: 16, stiffness: 115 },
  });

  return (
    <AbsoluteFill>
      <SnowBackdrop
        imageSrc="assets/images/snow_leopard/ladakh_landscape.jpg"
        zoomFrom={1.05}
        zoomTo={1.15}
        panXFrom={-10}
        panXTo={10}
        overlayTop="rgba(8, 18, 30, 0.84)"
        overlayMid="rgba(14, 29, 47, 0.78)"
        overlayBottom="rgba(8, 18, 30, 0.94)"
        snowCount={16}
      />

      <AbsoluteFill
        style={{
          paddingTop: SNOW_SAFE.top + 8,
          paddingBottom: SNOW_SAFE.bottom,
          paddingLeft: SNOW_SAFE.left,
          paddingRight: SNOW_SAFE.right,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", justifyContent: "center" }}>
          <DocumentaryBadge label="INDIA & GLOBAL PROTECTION" accentColor={SNOW_COLORS.goldLight} delay={0} />
        </div>

        {/* Top Summary Row */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1.25fr", gap: 16 }}>
          <GlassStatCard delay={8} style={{ padding: "18px 20px", textAlign: "center" }}>
            <div
              style={{
                fontFamily: SNOW_FONTS.heading,
                fontSize: 20,
                fontWeight: 700,
                color: SNOW_COLORS.iceCyan,
                textTransform: "uppercase",
              }}
            >
              Global Range
            </div>
            <div
              style={{
                fontFamily: SNOW_FONTS.heading,
                fontSize: 56,
                fontWeight: 900,
                color: SNOW_COLORS.snowWhite,
                marginTop: 4,
              }}
            >
              <CountUpNumber to={12} delay={12} durationFrames={22} />
            </div>
            <div style={{ fontFamily: SNOW_FONTS.body, fontSize: 21, color: SNOW_COLORS.snowSoft }}>
              Countries
            </div>
          </GlassStatCard>

          <GlassStatCard
            delay={22}
            borderColor={SNOW_COLORS.borderGold}
            style={{ padding: "18px 20px", textAlign: "center" }}
          >
            <div
              style={{
                fontFamily: SNOW_FONTS.heading,
                fontSize: 20,
                fontWeight: 700,
                color: SNOW_COLORS.goldLight,
                textTransform: "uppercase",
              }}
            >
              Indian Population
            </div>
            <div
              style={{
                fontFamily: SNOW_FONTS.heading,
                fontSize: 56,
                fontWeight: 900,
                color: SNOW_COLORS.goldLight,
                marginTop: 4,
              }}
            >
              <CountUpNumber to={718} delay={26} durationFrames={28} />
            </div>
            <div style={{ fontFamily: SNOW_FONTS.body, fontSize: 21, color: SNOW_COLORS.snowSoft }}>
              Snow Leopards
            </div>
          </GlassStatCard>
        </div>

        {/* Stylized India Himalayan Map + State Breakdown */}
        <GlassStatCard
          delay={38}
          style={{
            padding: "20px 24px",
            display: "flex",
            alignItems: "center",
            gap: 22,
          }}
        >
          {/* Real India Map highlighting Himalayan States */}
          <div
            style={{
              position: "relative",
              width: 260,
              aspectRatio: "1486 / 1734",
              flexShrink: 0,
              opacity: mapEnter,
            }}
          >
            <Img
              src={staticFile("assets/images/snow_leopard/india_real_map.svg")}
              alt="India Map"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "contain",
                filter: "drop-shadow(0 6px 18px rgba(56, 189, 248, 0.25))",
              }}
            />
            <svg
              viewBox="0 0 1486 1734"
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                pointerEvents: "none",
              }}
            >
              {/* Ladakh Pin */}
              <circle cx="520" cy="250" r="64" fill="rgba(252, 211, 77, 0.25)" />
              <circle cx="520" cy="250" r="28" fill={SNOW_COLORS.goldLight} stroke="#08121E" strokeWidth="8" />
              {/* Himachal Pradesh Pin */}
              <circle cx="515" cy="395" r="52" fill="rgba(110, 231, 183, 0.25)" />
              <circle cx="515" cy="395" r="24" fill={SNOW_COLORS.emeraldLight} stroke="#08121E" strokeWidth="7" />
              {/* Uttarakhand Pin */}
              <circle cx="595" cy="485" r="52" fill="rgba(125, 211, 252, 0.25)" />
              <circle cx="595" cy="485" r="24" fill={SNOW_COLORS.iceCyan} stroke="#08121E" strokeWidth="7" />
            </svg>
          </div>

          {/* State Bars */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 18 }}>
            {STATES.map((st) => {
              const barPct = interpolate(frame, [st.delay, st.delay + 28], [0, st.count / 500], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.out(Easing.cubic),
              });
              return (
                <div key={st.name}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "baseline",
                      marginBottom: 6,
                    }}
                  >
                    <span
                      style={{
                        fontFamily: SNOW_FONTS.heading,
                        fontSize: 25,
                        fontWeight: 700,
                        color: SNOW_COLORS.snowWhite,
                      }}
                    >
                      {st.name}
                    </span>
                    <span
                      style={{
                        fontFamily: SNOW_FONTS.heading,
                        fontSize: 32,
                        fontWeight: 900,
                        color: st.color,
                      }}
                    >
                      <CountUpNumber to={st.count} delay={st.delay} durationFrames={26} />
                    </span>
                  </div>
                  <div
                    style={{
                      width: "100%",
                      height: 12,
                      borderRadius: 999,
                      backgroundColor: "rgba(255, 255, 255, 0.10)",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: `${Math.min(100, barPct * 100)}%`,
                        height: "100%",
                        borderRadius: 999,
                        backgroundColor: st.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </GlassStatCard>

        {/* CITES & CMS International Protection */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 16,
            transform: `translateY(${(1 - treatyEnter) * 24}px)`,
            opacity: treatyEnter,
          }}
        >
          <div
            style={{
              backgroundColor: "rgba(16, 185, 129, 0.14)",
              border: "1.5px solid rgba(110, 231, 183, 0.55)",
              borderRadius: 20,
              padding: "16px 18px",
            }}
          >
            <div
              style={{
                fontFamily: SNOW_FONTS.heading,
                fontSize: 28,
                fontWeight: 900,
                color: SNOW_COLORS.emeraldLight,
              }}
            >
              CITES
            </div>
            <div
              style={{
                fontFamily: SNOW_FONTS.body,
                fontSize: 18,
                fontWeight: 600,
                color: SNOW_COLORS.snowSoft,
                marginTop: 4,
                lineHeight: 1.3,
              }}
            >
              Convention on International Trade in Endangered Species
            </div>
          </div>

          <div
            style={{
              backgroundColor: "rgba(56, 189, 248, 0.14)",
              border: "1.5px solid rgba(125, 211, 252, 0.55)",
              borderRadius: 20,
              padding: "16px 18px",
            }}
          >
            <div
              style={{
                fontFamily: SNOW_FONTS.heading,
                fontSize: 28,
                fontWeight: 900,
                color: SNOW_COLORS.iceCyan,
              }}
            >
              CMS
            </div>
            <div
              style={{
                fontFamily: SNOW_FONTS.body,
                fontSize: 18,
                fontWeight: 600,
                color: SNOW_COLORS.snowSoft,
                marginTop: 4,
                lineHeight: 1.3,
              }}
            >
              Convention on the Conservation of Migratory Species of Wild Animals
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
