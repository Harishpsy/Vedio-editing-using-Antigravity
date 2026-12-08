import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SOIL_COLORS, SOIL_FONTS, SOIL_SAFE } from "../../theme/soilPalette";
import { OrganicRootAndPlant, ParticleField3D } from "../../components/SoilCinematic3D";

export const SoilScene6_Closing: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 345 frames total (11.5s): Seed fall -> rapid growth -> sunrise farmland -> CareersCloud
  const seedY = interpolate(frame, [0, 38], [420, 1220], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const seedOpacity = interpolate(frame, [32, 44], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 36-96: Plant grows rapidly
  const sproutProg = interpolate(frame, [36, 94], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const plantOpacity = interpolate(frame, [84, 114], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 80-345: Vast green agricultural landscape + golden sunrise + distant farmer
  const landscapeOpacity = interpolate(frame, [80, 118], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const landscapeScale = interpolate(frame, [80, 345], [1.10, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const sunRiseY = interpolate(frame, [80, 320], [1160, 950], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Bold animated typography: HEALTHY SOIL. HEALTHY FOOD. HEALTHY FUTURE.
  const line1 = spring({ frame: Math.max(0, frame - 114), fps, config: { damping: 15, stiffness: 120 } });
  const line2 = spring({ frame: Math.max(0, frame - 128), fps, config: { damping: 15, stiffness: 120 } });
  const line3 = spring({ frame: Math.max(0, frame - 142), fps, config: { damping: 15, stiffness: 120 } });

  const linesFadeOut = interpolate(frame, [196, 214], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 206-345: Final Brand Reveal (CAREERSCLOUD / Stay Updated. Stay Ahead.)
  const brandProg = spring({
    frame: Math.max(0, frame - 206),
    fps,
    config: { damping: 14, stiffness: 110 },
  });
  const endFade = interpolate(frame, [324, 345], [1, 0.08], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: SOIL_COLORS.earthDark, opacity: endFade, overflow: "hidden" }}>
      {/* Vast Green Agricultural Sunrise Landscape with Distant Farmer */}
      <AbsoluteFill
        style={{
          opacity: landscapeOpacity,
          transform: `scale(${landscapeScale})`,
        }}
      >
        {/* Golden Dawn Sky */}
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(180deg, #132219 0%, #2A4024 32%, #8A6228 54%, #E8B55B 66%, #1C4224 72%, #0B2112 100%)",
          }}
        />

        {/* Rising Sun & Volumetric Rays */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: sunRiseY,
            transform: "translate(-50%, -50%)",
            width: 520,
            height: 520,
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(255, 248, 214, 0.95) 0%, rgba(251, 230, 162, 0.52) 32%, transparent 72%)",
          }}
        />

        {/* Rolling Green Farmland Hills & Farmer Silhouette */}
        <svg
          width="1080"
          height="1920"
          viewBox="0 0 1080 1920"
          style={{ position: "absolute", inset: 0 }}
        >
          <defs>
            <linearGradient id="hillFar" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#265A32" />
              <stop offset="100%" stopColor="#14381E" />
            </linearGradient>
            <linearGradient id="hillMid" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1E4D29" />
              <stop offset="100%" stopColor="#0E2A15" />
            </linearGradient>
            <linearGradient id="hillNear" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#153B1E" />
              <stop offset="100%" stopColor="#1A110A" />
            </linearGradient>
          </defs>

          {/* Far misty hills */}
          <path d="M 0 1160 Q 280 1080 560 1140 T 1080 1120 L 1080 1920 L 0 1920 Z" fill="url(#hillFar)" />
          {/* Mid agricultural terraces */}
          <path d="M 0 1240 Q 340 1180 680 1240 T 1080 1210 L 1080 1920 L 0 1920 Z" fill="url(#hillMid)" />
          {/* Distant Farmer Silhouette on ridge */}
          <g transform="translate(715, 1138) scale(1.05)" fill="#0E2414">
            <circle cx="18" cy="12" r="8" />
            <ellipse cx="18" cy="7" rx="14" ry="3.5" />
            <path d="M 10 22 L 26 22 L 29 52 L 22 52 L 20 82 L 15 82 L 14 52 L 8 52 Z" />
            <path d="M 26 26 L 44 42 L 42 46 L 24 32 Z" />
            <line x1="44" y1="16" x2="42" y2="82" stroke="#0E2414" strokeWidth="3.5" strokeLinecap="round" />
          </g>
          {/* Foreground lush rows */}
          <path d="M 0 1350 Q 420 1290 820 1360 T 1080 1340 L 1080 1920 L 0 1920 Z" fill="url(#hillNear)" />
          {/* Subtle crop furrow lines */}
          {[0, 1, 2, 3, 4].map((row) => (
            <path
              key={row}
              d={`M ${-60 + row * 120} 1920 Q 540 ${1460 + row * 50} ${1140 - row * 90} 1920`}
              fill="none"
              stroke="rgba(107, 203, 95, 0.14)"
              strokeWidth="4"
            />
          ))}
        </svg>
      </AbsoluteFill>

      <ParticleField3D mode="ambient" count={26} />

      {/* Seed Falling Into Soil (0-42) */}
      {seedOpacity > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: seedY,
            transform: "translate(-50%, -50%)",
            width: 48,
            height: 68,
            borderRadius: "50% 50% 50% 50% / 65% 65% 35% 35%",
            background: `radial-gradient(circle at 35% 30%, #A7F3D0, ${SOIL_COLORS.greenSprout}, ${SOIL_COLORS.greenRich})`,
            boxShadow: `0 0 36px ${SOIL_COLORS.greenSprout}`,
            opacity: seedOpacity,
          }}
        />
      )}

      {/* Rapidly Growing Plant (36-114) */}
      {frame >= 34 && plantOpacity > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "56%",
            transform: "translate(-50%, -50%)",
            opacity: plantOpacity,
          }}
        >
          <OrganicRootAndPlant
            rootGrowth={sproutProg * 0.8}
            sproutGrowth={sproutProg}
            leafSpread={sproutProg * 0.5}
            width={560}
            height={780}
          />
        </div>
      )}

      {/* Bold Animated Typography: HEALTHY SOIL. HEALTHY FOOD. HEALTHY FUTURE. */}
      {frame >= 112 && linesFadeOut > 0.01 && (
        <div
          style={{
            position: "absolute",
            top: SOIL_SAFE.top + 140,
            left: SOIL_SAFE.left,
            right: SOIL_SAFE.right,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 24,
            opacity: linesFadeOut,
            textAlign: "center",
          }}
        >
          {[
            { text: "HEALTHY SOIL.", prog: line1, color: SOIL_COLORS.cream },
            { text: "HEALTHY FOOD.", prog: line2, color: SOIL_COLORS.greenSprout },
            { text: "HEALTHY FUTURE.", prog: line3, color: SOIL_COLORS.goldLight },
          ].map((item) => (
            <div
              key={item.text}
              style={{
                fontFamily: SOIL_FONTS.heading,
                fontSize: 66,
                fontWeight: 900,
                letterSpacing: 2,
                color: item.color,
                transform: `translateY(${(1 - item.prog) * 40}px) scale(${0.86 + item.prog * 0.14})`,
                opacity: item.prog,
                textShadow: "0 10px 32px rgba(0,0,0,0.75)",
              }}
            >
              {item.text}
            </div>
          ))}
        </div>
      )}

      {/* Final Brand Reveal: CAREERSCLOUD */}
      {frame >= 204 && (
        <div
          style={{
            position: "absolute",
            top: SOIL_SAFE.top + 120,
            left: SOIL_SAFE.left,
            right: SOIL_SAFE.right,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            transform: `scale(${0.85 + brandProg * 0.15})`,
            opacity: brandProg,
          }}
        >
          <div
            style={{
              background: "rgba(18, 12, 8, 0.84)",
              border: `2.5px solid ${SOIL_COLORS.goldLight}`,
              borderRadius: 34,
              padding: "46px 48px",
              boxShadow: "0 28px 70px rgba(0,0,0,0.75)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 22,
            }}
          >
            <Img
              src={staticFile("assets/images/Final Logo Svg white (1).svg")}
              style={{ width: 420, height: 110, objectFit: "contain" }}
            />
            <div
              style={{
                fontFamily: SOIL_FONTS.heading,
                fontSize: 42,
                fontWeight: 900,
                letterSpacing: 4,
                color: SOIL_COLORS.goldLight,
              }}
            >
              CAREERSCLOUD
            </div>
            <div
              style={{
                fontFamily: SOIL_FONTS.body,
                fontSize: 30,
                fontWeight: 700,
                color: SOIL_COLORS.cream,
                letterSpacing: 1.5,
              }}
            >
              Stay Updated. Stay Ahead.
            </div>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
