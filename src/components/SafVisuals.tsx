import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SAF_COLORS } from "../theme/safPalette";

/**
 * Animated SVG Great-Circle Route Map: New Delhi (DEL) -> London (LHR)
 */
export const DelLondonRouteMap: React.FC<{ startFrame?: number; durationFrames?: number }> = ({
  startFrame = 10,
  durationFrames = 75,
}) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [startFrame, startFrame + durationFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const eased = 1 - Math.pow(1 - progress, 2.2);

  // Path from DEL (705, 195) curving over Middle East/Europe to LHR (140, 115)
  const pathLen = 630;
  const dashOffset = pathLen * (1 - eased);

  // Plane position along quadratic bezier
  const p0 = { x: 705, y: 195 };
  const p1 = { x: 430, y: 18 };
  const p2 = { x: 140, y: 115 };
  const t = eased;
  const px = (1 - t) * (1 - t) * p0.x + 2 * (1 - t) * t * p1.x + t * t * p2.x;
  const py = (1 - t) * (1 - t) * p0.y + 2 * (1 - t) * t * p1.y + t * t * p2.y;

  // Tangent angle
  const dx = 2 * (1 - t) * (p1.x - p0.x) + 2 * t * (p2.x - p1.x);
  const dy = 2 * (1 - t) * (p1.y - p0.y) + 2 * t * (p2.y - p1.y);
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI;

  return (
    <div
      style={{
        width: "100%",
        padding: "18px 22px",
        borderRadius: 24,
        backgroundColor: "rgba(6, 15, 30, 0.72)",
        border: "1.5px solid rgba(56, 189, 248, 0.35)",
        backdropFilter: "blur(8px)",
        boxShadow: "0 14px 40px rgba(0,0,0,0.45)",
      }}
    >
      <svg viewBox="0 0 845 250" width="100%" height="205">
        <defs>
          <linearGradient id="routeGrad" x1="1" y1="0.5" x2="0" y2="0.5">
            <stop offset="0%" stopColor={SAF_COLORS.gold} />
            <stop offset="50%" stopColor={SAF_COLORS.ecoGreen} />
            <stop offset="100%" stopColor={SAF_COLORS.cyan} />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Subtle latitude/longitude radar grid */}
        {[60, 120, 180].map((y) => (
          <line key={y} x1="20" y1={y} x2="825" y2={y} stroke="rgba(148,163,184,0.14)" strokeDasharray="4 6" />
        ))}
        {[140, 325, 510, 705].map((x) => (
          <line key={x} x1={x} y1="15" x2={x} y2="235" stroke="rgba(148,163,184,0.14)" strokeDasharray="4 6" />
        ))}

        {/* Faint base trajectory */}
        <path
          d="M 705 195 Q 430 18 140 115"
          fill="none"
          stroke="rgba(255,255,255,0.18)"
          strokeWidth="3"
          strokeDasharray="8 8"
        />

        {/* Animated glowing great-circle route */}
        <path
          d="M 705 195 Q 430 18 140 115"
          fill="none"
          stroke="url(#routeGrad)"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={pathLen}
          strokeDashoffset={dashOffset}
          filter="url(#glow)"
        />

        {/* Origin: New Delhi (DEL) */}
        <circle cx="705" cy="195" r="14" fill="rgba(252,211,77,0.22)" />
        <circle cx="705" cy="195" r="7" fill={SAF_COLORS.gold} />
        <text x="705" y="232" textAnchor="middle" fill="#FFFFFF" fontSize="22" fontWeight="800" letterSpacing="1.2">
          NEW DELHI (DEL)
        </text>

        {/* Destination: London (LHR) */}
        <circle cx="140" cy="115" r="14" fill="rgba(56,189,248,0.22)" />
        <circle cx="140" cy="115" r="7" fill={SAF_COLORS.cyan} />
        <text x="140" y="156" textAnchor="middle" fill="#FFFFFF" fontSize="22" fontWeight="800" letterSpacing="1.2">
          LONDON (LHR)
        </text>

        {/* Mid-route flight badge */}
        <g transform="translate(425, 52)">
          <rect x="-86" y="-22" width="172" height="36" rx="18" fill="rgba(16,185,129,0.22)" stroke="#34D399" strokeWidth="1.5" />
          <text x="0" y="2" textAnchor="middle" fill="#A7F3D0" fontSize="18" fontWeight="800" letterSpacing="1">
            AI2015 · 1% SAF
          </text>
        </g>

        {/* Flying plane silhouette */}
        <g transform={`translate(${px}, ${py}) rotate(${angle})`} filter="url(#glow)">
          <path
            d="M 18 0 L -8 -14 L -4 -2 L -14 -7 L -14 7 L -4 2 L -8 14 Z"
            fill="#FFFFFF"
          />
        </g>
      </svg>
    </div>
  );
};

/**
 * Animated SAF Co-Processing Flow Pill Strip (UCO -> Panipat Refinery -> SAF -> ATF Blend)
 */
export const SafProcessFlow: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const steps = [
    { label: "UCO", sub: "Used Cooking Oil", color: "#F59E0B" },
    { label: "PANIPAT", sub: "IOCL Refinery", color: "#38BDF8" },
    { label: "SAF", sub: "Renewable Fuel", color: "#22C55E" },
    { label: "-80%", sub: "Lifecycle GHG", color: "#34D399" },
  ];

  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, width: "100%" }}>
      {steps.map((st, idx) => {
        const p = spring({ frame: frame - (8 + idx * 8), fps, config: { damping: 14, stiffness: 150 } });
        const pulse = 0.8 + 0.2 * Math.sin((frame - idx * 8) * 0.14);
        return (
          <React.Fragment key={st.label}>
            <div
              style={{
                flex: 1,
                padding: "20px 10px",
                borderRadius: 20,
                backgroundColor: "rgba(6, 20, 18, 0.86)",
                border: `2px solid ${st.color}99`,
                textAlign: "center",
                opacity: Math.min(1, p),
                transform: `scale(${0.86 + 0.14 * p})`,
                boxShadow: `0 8px 24px rgba(0,0,0,0.4), inset 0 0 18px ${st.color}18`,
              }}
            >
              <div style={{ fontSize: 38, fontWeight: 900, color: st.color, letterSpacing: 0.6 }}>{st.label}</div>
              <div style={{ fontSize: 23, fontWeight: 800, color: "#FFFFFF", marginTop: 6 }}>{st.sub}</div>
            </div>
            {idx < steps.length - 1 && (
              <div
                style={{
                  fontSize: 24,
                  fontWeight: 900,
                  color: st.color,
                  opacity: Math.min(1, p) * pulse,
                }}
              >
                →
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

/**
 * Animated Radial Gauge for Emission Reduction or Blending Meter
 */
export const RadialMeter: React.FC<{
  percent: number;
  maxPercent?: number;
  color: string;
  label: string;
  valueText: string;
  size?: number;
  delay?: number;
}> = ({ percent, maxPercent = 100, color, label, valueText, size = 186, delay = 8 }) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [delay, delay + 36], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const eased = 1 - Math.pow(1 - progress, 3);
  const r = size * 0.4;
  const c = 2 * Math.PI * r;
  const fill = (percent / maxPercent) * eased;

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
      <div style={{ position: "relative", width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="rgba(8,14,22,0.68)"
            stroke="rgba(255,255,255,0.14)"
            strokeWidth="12"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={c * (1 - fill)}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
            style={{ filter: `drop-shadow(0 0 10px ${color}88)` }}
          />
        </svg>
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <span style={{ fontSize: 48, fontWeight: 900, color: "#FFFFFF", lineHeight: 1 }}>
            {valueText}
          </span>
        </div>
      </div>
      <span style={{ fontSize: 24, fontWeight: 900, color, letterSpacing: 1, textTransform: "uppercase" }}>
        {label}
      </span>
    </div>
  );
};
