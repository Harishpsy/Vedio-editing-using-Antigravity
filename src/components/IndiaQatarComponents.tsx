import React from "react";
import {
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { DIPLO_COLORS, DIPLO_FONTS, DIPLO_SAFE } from "../theme/diplomacyPalette";
import { INDIA_QATAR_TIMELINE } from "../data/indiaQatarTimeline";
import { BrandLogo } from "./BrandLogo";

export const QATAR_ACCENTS = {
  maroon: "#8A1538",
  maroonGlow: "rgba(138, 21, 56, 0.45)",
  cyan: "#38BDF8",
  cyanBright: "#22D3EE",
} as const;

/**
 * Continuous CareersCloud Official Logo in the TOP-RIGHT CORNER
 * + subtle left-side diplomatic briefing pill.
 */
export const QatarBroadcastHeader: React.FC = () => {
  const frame = useCurrentFrame();
  const pulse = 0.55 + 0.45 * Math.sin(frame * 0.12);

  return (
    <div
      style={{
        position: "absolute",
        top: 50,
        left: DIPLO_SAFE.left,
        right: 52,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        zIndex: 80,
        pointerEvents: "none",
      }}
    >
      {/* Left: Diplomatic Briefing Indicator */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "9px 18px",
          borderRadius: 999,
          background: "rgba(4, 10, 26, 0.78)",
          border: `1px solid ${DIPLO_COLORS.gold}66`,
          backdropFilter: "blur(8px)",
        }}
      >
        <div
          style={{
            width: 9,
            height: 9,
            borderRadius: "50%",
            backgroundColor: DIPLO_COLORS.saffron,
            opacity: pulse,
            boxShadow: `0 0 10px ${DIPLO_COLORS.saffron}`,
          }}
        />
        <span
          style={{
            fontFamily: DIPLO_FONTS.heading,
            fontSize: 15,
            fontWeight: 800,
            letterSpacing: 1.4,
            color: DIPLO_COLORS.goldLight,
          }}
        >
          INDIA – QATAR • 2ND JTFI
        </span>
      </div>

      {/* Top-Right: Mandatory Official CareersCloud Logo */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          padding: "10px 16px",
          borderRadius: 14,
          background: "rgba(4, 10, 26, 0.76)",
          border: `1px solid ${DIPLO_COLORS.gold}55`,
          backdropFilter: "blur(8px)",
          boxShadow: "0 8px 24px rgba(0,0,0,0.45)",
        }}
      >
        <BrandLogo variant="dark" height={46} shadow={false} />
      </div>
    </div>
  );
};

/**
 * Progressive word-by-word voiceover subtitles in the CENTRAL Instagram-safe zone
 * (well above the bottom 25% = 480px, and clear of right-side IG UI icons).
 */
export const QatarSubtitleLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const active = INDIA_QATAR_TIMELINE.subtitles.find(
    (s) => frame >= s.startFrame && frame <= s.endFrame
  );
  if (!active) return null;

  const localF = frame - active.startFrame;
  const containerOpacity = interpolate(localF, [0, 4], [0, 1], {
    extrapolateRight: "clamp",
  });

  const isHighlighted = (word: string, list: readonly string[]): boolean => {
    const clean = word.replace(/[^a-zA-Z0-9-]/g, "").toLowerCase();
    if (!clean) return false;
    return list.some((phrase) =>
      phrase
        .toLowerCase()
        .split(/\s+/)
        .some((pw) => pw.replace(/[^a-zA-Z0-9-]/g, "") === clean)
    );
  };

  return (
    <div
      style={{
        position: "absolute",
        bottom: 515, // Above bottom 25% (480px) for Instagram Reels / YT Shorts safe area
        left: 54,
        right: 112, // Safe margin from right-side Like/Comment/Share buttons
        display: "flex",
        justifyContent: "center",
        zIndex: 75,
        opacity: containerOpacity,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          padding: "14px 24px",
          borderRadius: 16,
          background: "rgba(4, 10, 26, 0.88)",
          border: `1.5px solid ${DIPLO_COLORS.gold}66`,
          boxShadow: "0 14px 36px rgba(0,0,0,0.68)",
          textAlign: "center",
          maxWidth: 910,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "6px 9px",
        }}
      >
        {active.words.map((w, idx) => {
          const wordVisible = frame >= w.startFrame;
          if (!wordVisible) return null;
          const wf = frame - w.startFrame;
          const wOpacity = interpolate(wf, [0, 4], [0.15, 1], {
            extrapolateRight: "clamp",
          });
          const wY = interpolate(wf, [0, 4], [6, 0], {
            extrapolateRight: "clamp",
          });

          const isGold = isHighlighted(w.word, active.goldHighlights);
          const isCyan = !isGold && isHighlighted(w.word, active.cyanHighlights);

          return (
            <span
              key={idx}
              style={{
                fontFamily: DIPLO_FONTS.body,
                fontSize: 30,
                fontWeight: isGold || isCyan ? 900 : 700,
                lineHeight: 1.3,
                color: isGold
                  ? DIPLO_COLORS.goldBright
                  : isCyan
                  ? QATAR_ACCENTS.cyan
                  : DIPLO_COLORS.white,
                opacity: wOpacity,
                transform: `translateY(${wY}px)`,
                display: "inline-block",
                textShadow: isGold
                  ? "0 0 14px rgba(245, 197, 66, 0.45)"
                  : isCyan
                  ? "0 0 12px rgba(56, 189, 248, 0.4)"
                  : "0 2px 6px rgba(0,0,0,0.6)",
              }}
            >
              {w.word}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/**
 * 3D-styled Geopolitical Map between New Delhi (India) & Doha (Qatar)
 */
export const IndiaQatarMap3D: React.FC<{
  width?: number;
  height?: number;
  delay?: number;
  focusMode?: "both" | "qatar" | "india";
}> = ({ width = 940, height = 460, delay = 0, focusMode = "both" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const reveal = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: { damping: 20, stiffness: 90 },
  });

  const routeProg = interpolate(frame, [delay + 12, delay + 75], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Viewport bounds covering Arabian Peninsula & India (lon 38..88, lat 6..38)
  const lonMin = focusMode === "qatar" ? 44 : 40;
  const lonMax = focusMode === "qatar" ? 60 : 88;
  const latMin = focusMode === "qatar" ? 21 : 6;
  const latMax = focusMode === "qatar" ? 29 : 37;

  const project = (lon: number, lat: number): [number, number] => {
    const x = ((lon - lonMin) / (lonMax - lonMin)) * width;
    const y = ((latMax - lat) / (latMax - latMin)) * height;
    return [x, y];
  };

  const doha = project(51.53, 25.29);
  const delhi = project(77.21, 28.61);

  const midX = (doha[0] + delhi[0]) / 2;
  const midY = Math.min(doha[1], delhi[1]) - 75;
  const arcPath = `M ${delhi[0].toFixed(1)} ${delhi[1].toFixed(1)} Q ${midX.toFixed(1)} ${midY.toFixed(1)} ${doha[0].toFixed(1)} ${doha[1].toFixed(1)}`;

  const pulse = 0.6 + 0.4 * Math.sin(frame * 0.14);

  return (
    <div
      style={{
        width,
        height,
        borderRadius: 24,
        overflow: "hidden",
        position: "relative",
        background: "radial-gradient(circle at 50% 45%, #0F2958 0%, #06122B 70%, #030816 100%)",
        border: `1.5px solid ${DIPLO_COLORS.gold}55`,
        boxShadow: "0 20px 50px rgba(0,0,0,0.65), inset 0 0 40px rgba(56,189,248,0.12)",
        transform: `perspective(1000px) rotateX(6deg) scale(${0.94 + 0.06 * reveal})`,
        opacity: reveal,
      }}
    >
      <Img
        src={staticFile(
          focusMode === "qatar"
            ? "assets/images/india_qatar/map_qatar.jpg"
            : "assets/images/india_qatar/map_india_qatar.jpg"
        )}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "fill",
          filter: "brightness(0.86) contrast(1.12) saturate(1.1)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 50%, rgba(4,10,26,0.12) 45%, rgba(4,10,26,0.55) 100%)",
        }}
      />
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{ position: "relative", zIndex: 2 }}
      >
        <defs>
          <linearGradient id="iqRouteGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={DIPLO_COLORS.saffron} />
            <stop offset="50%" stopColor={DIPLO_COLORS.goldBright} />
            <stop offset="100%" stopColor={QATAR_ACCENTS.cyan} />
          </linearGradient>
        </defs>

        {/* Subtle latitude/longitude grid */}
        {[0.2, 0.4, 0.6, 0.8].map((t, i) => (
          <g key={i} opacity={0.18}>
            <line x1={0} y1={height * t} x2={width} y2={height * t} stroke="#E2E8F0" strokeWidth={1} />
            <line x1={width * t} y1={0} x2={width * t} y2={height} stroke="#E2E8F0" strokeWidth={1} />
          </g>
        ))}

        {/* Bilateral Strategic / Trade Arc */}
        {focusMode === "both" && (
          <>
            <path
              d={arcPath}
              fill="none"
              stroke="url(#iqRouteGrad)"
              strokeWidth={4}
              strokeDasharray="900"
              strokeDashoffset={900 * (1 - routeProg)}
              strokeLinecap="round"
            />
            <path
              d={arcPath}
              fill="none"
              stroke={DIPLO_COLORS.goldBright}
              strokeWidth={10}
              opacity={0.18 * routeProg}
              strokeLinecap="round"
            />
          </>
        )}

        {/* New Delhi Marker */}
        {focusMode !== "qatar" && (
          <g transform={`translate(${delhi[0]}, ${delhi[1]})`}>
            <circle r={18 * pulse} fill={DIPLO_COLORS.saffron} opacity={0.35} />
            <circle r={7.5} fill={DIPLO_COLORS.saffron} stroke="#FFF" strokeWidth={2.5} />
            <rect
              x={11}
              y={-15}
              width={185}
              height={28}
              rx={6}
              fill="rgba(4, 10, 26, 0.82)"
              stroke={DIPLO_COLORS.saffron}
              strokeWidth={1}
            />
            <text
              x={20}
              y={5}
              fill="#FFFFFF"
              fontSize={18}
              fontWeight={900}
              fontFamily={DIPLO_FONTS.heading}
            >
              NEW DELHI, INDIA
            </text>
          </g>
        )}

        {/* Doha, Qatar Marker */}
        {focusMode !== "india" && (
          <g transform={`translate(${doha[0]}, ${doha[1]})`}>
            <circle r={20 * pulse} fill={QATAR_ACCENTS.cyan} opacity={0.38} />
            <circle r={8} fill={QATAR_ACCENTS.cyan} stroke="#FFF" strokeWidth={2.5} />
            <rect
              x={focusMode === "qatar" ? 13 : -156}
              y={focusMode === "qatar" ? -14 : -34}
              width={145}
              height={28}
              rx={6}
              fill="rgba(4, 10, 26, 0.84)"
              stroke={DIPLO_COLORS.goldBright}
              strokeWidth={1}
            />
            <text
              x={focusMode === "qatar" ? 21 : -148}
              y={focusMode === "qatar" ? 6 : -14}
              textAnchor="start"
              fill={DIPLO_COLORS.goldBright}
              fontSize={18}
              fontWeight={900}
              fontFamily={DIPLO_FONTS.heading}
            >
              DOHA, QATAR
            </text>
          </g>
        )}
      </svg>
    </div>
  );
};

export const FlagPairBadge: React.FC<{ size?: number; delay?: number }> = ({
  size = 64,
  delay = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: { damping: 16, stiffness: 120 },
  });

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 18,
        transform: `scale(${pop})`,
        opacity: pop,
      }}
    >
      <div
        style={{
          borderRadius: 10,
          overflow: "hidden",
          border: `2px solid ${DIPLO_COLORS.gold}`,
          boxShadow: "0 8px 22px rgba(0,0,0,0.5)",
          height: size,
          width: size * 1.5,
        }}
      >
        <Img
          src={staticFile("assets/images/india_qatar/flags/india.png")}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </div>

      <div
        style={{
          width: 34,
          height: 2,
          background: `linear-gradient(90deg, ${DIPLO_COLORS.saffron}, ${DIPLO_COLORS.goldBright}, ${QATAR_ACCENTS.maroon})`,
        }}
      />

      <div
        style={{
          borderRadius: 10,
          overflow: "hidden",
          border: `2px solid ${DIPLO_COLORS.gold}`,
          boxShadow: "0 8px 22px rgba(0,0,0,0.5)",
          height: size,
          width: size * 1.6,
        }}
      >
        <Img
          src={staticFile("assets/images/india_qatar/flags/qatar.png")}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </div>
    </div>
  );
};
