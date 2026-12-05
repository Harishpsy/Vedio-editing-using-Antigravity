import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import {
  AnimatedBackdrop,
  BRAND,
  GoldDivider,
  SwedishFlagSVG,
  TopBroadcastBar,
} from "../components/BrandIdentity";

export const IntroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const cameraScale = interpolate(frame, [0, durationInFrames], [1.0, 1.06], {
    extrapolateRight: "clamp",
  });

  const mapReveal = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 90 },
  });

  const flagReveal = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 14, stiffness: 110 },
  });

  const headlineReveal = spring({
    frame: Math.max(0, frame - 14),
    fps,
    config: { damping: 15, stiffness: 120 },
  });

  const subReveal = spring({
    frame: Math.max(0, frame - 26),
    fps,
    config: { damping: 16, stiffness: 110 },
  });

  const goldSweep = interpolate(frame, [20, 48], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const pulseRing = interpolate((frame % 45) / 45, [0, 1], [0.6, 2.2]);
  const pulseOpacity = interpolate((frame % 45) / 45, [0, 1], [0.85, 0]);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
      }}
    >
      <AnimatedBackdrop opacity={0.18} zoomFrom={1.0} zoomTo={1.06} />
      <TopBroadcastBar category="World Current Affairs" sceneLabel="BREAKING UPDATE" />

      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${cameraScale})`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          paddingTop: 190,
          paddingLeft: BRAND.safeZone.left,
          paddingRight: BRAND.safeZone.left,
        }}
      >
        {/* Stylized World Map with Sweden Spotlight */}
        <div
          style={{
            position: "relative",
            width: 920,
            height: 410,
            borderRadius: 28,
            background: "rgba(4, 24, 54, 0.72)",
            border: "1.5px solid rgba(214, 173, 67, 0.35)",
            boxShadow: "0 20px 50px rgba(0, 0, 0, 0.45)",
            overflow: "hidden",
            opacity: mapReveal,
            transform: `translateY(${(1 - mapReveal) * 24}px)`,
          }}
        >
          <svg
            viewBox="0 0 920 410"
            width="100%"
            height="100%"
            style={{ opacity: 0.9 }}
          >
            {/* Latitude / Longitude lines */}
            {[80, 160, 240, 320].map((y) => (
              <line
                key={`lat-${y}`}
                x1="0"
                y1={y}
                x2="920"
                y2={y}
                stroke="rgba(255,255,255,0.06)"
                strokeWidth="1"
              />
            ))}
            {[150, 300, 450, 600, 750].map((x) => (
              <line
                key={`lon-${x}`}
                x1={x}
                y1="0"
                x2={x}
                y2="410"
                stroke="rgba(255,255,255,0.06)"
                strokeWidth="1"
              />
            ))}

            {/* Stylized Continents */}
            {/* North America */}
            <path
              d="M90 95 L220 75 L260 135 L210 210 L145 205 L105 150 Z"
              fill="rgba(20, 86, 160, 0.42)"
              stroke="rgba(255,255,255,0.18)"
              strokeWidth="1.5"
            />
            {/* South America */}
            <path
              d="M210 230 L275 245 L290 325 L240 375 L205 315 Z"
              fill="rgba(20, 86, 160, 0.42)"
              stroke="rgba(255,255,255,0.18)"
              strokeWidth="1.5"
            />
            {/* Europe */}
            <path
              d="M415 115 L525 85 L545 155 L465 178 L410 155 Z"
              fill="rgba(20, 86, 160, 0.55)"
              stroke="rgba(255,255,255,0.28)"
              strokeWidth="1.5"
            />
            {/* Scandinavia / Sweden Highlight */}
            <path
              d="M465 48 L510 42 L518 92 L485 112 L462 95 Z"
              fill="rgba(214, 173, 67, 0.42)"
              stroke={BRAND.colors.gold}
              strokeWidth="2.5"
            />
            {/* Africa */}
            <path
              d="M420 190 L525 188 L555 265 L495 345 L445 295 Z"
              fill="rgba(20, 86, 160, 0.42)"
              stroke="rgba(255,255,255,0.18)"
              strokeWidth="1.5"
            />
            {/* Asia */}
            <path
              d="M540 78 L785 88 L815 190 L705 240 L575 210 L545 150 Z"
              fill="rgba(20, 86, 160, 0.42)"
              stroke="rgba(255,255,255,0.18)"
              strokeWidth="1.5"
            />
            {/* Australia */}
            <path
              d="M725 280 L815 278 L830 340 L745 352 Z"
              fill="rgba(20, 86, 160, 0.42)"
              stroke="rgba(255,255,255,0.18)"
              strokeWidth="1.5"
            />

            {/* Spotlight on Sweden */}
            <circle
              cx="492"
              cy="78"
              r={18 * pulseRing}
              fill="none"
              stroke={BRAND.colors.gold}
              strokeWidth="2.5"
              opacity={pulseOpacity}
            />
            <circle cx="492" cy="78" r="9" fill={BRAND.colors.goldLight} />
            <line
              x1="492"
              y1="78"
              x2="620"
              y2="52"
              stroke={BRAND.colors.gold}
              strokeWidth="2"
              strokeDasharray="5 4"
            />
            <rect
              x="620"
              y="30"
              width="175"
              height="42"
              rx="8"
              fill={BRAND.colors.navy}
              stroke={BRAND.colors.gold}
              strokeWidth="1.5"
            />
            <text
              x="707"
              y="57"
              textAnchor="middle"
              fill={BRAND.colors.goldLight}
              fontFamily={BRAND.fonts.heading}
              fontSize="20"
              fontWeight="700"
              letterSpacing="2"
            >
              SWEDEN
            </text>
          </svg>

          {/* Waving Swedish Flag Overlay */}
          <div
            style={{
              position: "absolute",
              bottom: 24,
              right: 28,
              transform: `scale(${flagReveal})`,
              transformOrigin: "bottom right",
            }}
          >
            <SwedishFlagSVG width={210} height={132} waving />
          </div>
        </div>

        {/* Main Kinetic Headline */}
        <div
          style={{
            marginTop: 52,
            width: "100%",
            textAlign: "center",
            opacity: headlineReveal,
            transform: `translateY(${(1 - headlineReveal) * 35}px)`,
          }}
        >
          <div
            style={{
              fontFamily: BRAND.fonts.heading,
              fontSize: 64,
              fontWeight: 900,
              lineHeight: 1.12,
              letterSpacing: 1.2,
              color: BRAND.colors.white,
              textTransform: "uppercase",
              textShadow: "0 6px 24px rgba(0,0,0,0.6)",
            }}
          >
            SWEDEN&apos;S PRIME
            <br />
            MINISTER{" "}
            <span
              style={{
                display: "inline-block",
                padding: "4px 20px",
                borderRadius: 12,
                background: `linear-gradient(90deg, ${BRAND.colors.gold} ${goldSweep}%, rgba(214,173,67,0.18) ${goldSweep}%)`,
                color: goldSweep > 55 ? BRAND.colors.navyDeep : BRAND.colors.goldLight,
                border: `2px solid ${BRAND.colors.gold}`,
                boxShadow: "0 8px 28px rgba(214, 173, 67, 0.35)",
              }}
            >
              RE-ELECTED!
            </span>
          </div>
        </div>

        <GoldDivider width={540} delay={22} style={{ marginTop: 34, marginBottom: 30 }} />

        {/* Supporting Text */}
        <div
          style={{
            opacity: subReveal,
            transform: `translateY(${(1 - subReveal) * 20}px)`,
            background: "rgba(8, 30, 66, 0.85)",
            border: "1.5px solid rgba(214, 173, 67, 0.5)",
            borderRadius: 18,
            padding: "20px 38px",
            boxShadow: "0 14px 36px rgba(0, 0, 0, 0.45)",
          }}
        >
          <div
            style={{
              fontFamily: BRAND.fonts.heading,
              fontSize: 34,
              fontWeight: 700,
              color: BRAND.colors.goldLight,
              letterSpacing: 0.6,
              textAlign: "center",
            }}
          >
            Ulf Kristersson{" "}
            <span style={{ color: BRAND.colors.white, opacity: 0.7 }}>|</span>{" "}
            <span style={{ color: BRAND.colors.white }}>
              Second Consecutive Term
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
