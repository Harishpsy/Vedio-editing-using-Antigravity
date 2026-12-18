import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { DIPLO_COLORS, DIPLO_FONTS, DIPLO_SAFE } from "../theme/diplomacyPalette";
import { PAVAN_KAPOOR_TIMELINE } from "../data/pavanKapoorTimeline";
import { WORLD_LAND_POLYGONS } from "../data/worldLandPolygons";
import { BrandLogo } from "./BrandLogo";

export const GoldDivider: React.FC<{
  width?: number | string;
  delay?: number;
  height?: number;
  style?: React.CSSProperties;
}> = ({ width = "100%", delay = 0, height = 3, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const prog = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: { damping: 18, stiffness: 120 },
  });

  return (
    <div
      style={{
        width,
        height,
        background: `linear-gradient(90deg, transparent 0%, ${DIPLO_COLORS.gold} 18%, ${DIPLO_COLORS.goldBright} 50%, ${DIPLO_COLORS.gold} 82%, transparent 100%)`,
        transform: `scaleX(${prog})`,
        transformOrigin: "center center",
        borderRadius: height,
        boxShadow: `0 0 14px ${DIPLO_COLORS.gold}66`,
        ...style,
      }}
    />
  );
};

export const TricolourAccentBar: React.FC<{
  width?: number | string;
  height?: number;
  delay?: number;
  style?: React.CSSProperties;
}> = ({ width = 180, height = 4, delay = 0, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const prog = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: { damping: 20, stiffness: 110 },
  });

  return (
    <div
      style={{
        width,
        height,
        display: "flex",
        borderRadius: height,
        overflow: "hidden",
        transform: `scaleX(${prog})`,
        transformOrigin: "left center",
        boxShadow: "0 2px 10px rgba(0,0,0,0.45)",
        ...style,
      }}
    >
      <div style={{ flex: 1, backgroundColor: DIPLO_COLORS.saffron }} />
      <div style={{ flex: 1, backgroundColor: DIPLO_COLORS.white }} />
      <div style={{ flex: 1, backgroundColor: DIPLO_COLORS.indiaGreen }} />
    </div>
  );
};

export const MetallicSweep: React.FC<{
  delay?: number;
  duration?: number;
  repeatEvery?: number;
  width?: number;
  color?: string;
  opacity?: number;
  skewDeg?: number;
  style?: React.CSSProperties;
}> = ({
  delay = 0,
  duration = 38,
  repeatEvery = 0,
  width = 200,
  color = "rgba(253, 230, 138, 0.22)",
  opacity = 1,
  skewDeg = -22,
  style,
}) => {
  const frame = useCurrentFrame();
  const localFrame = Math.max(0, frame - delay);
  const cycleFrame = repeatEvery > 0 ? localFrame % repeatEvery : localFrame;
  const x = interpolate(cycleFrame, [0, duration], [-width - 200, 1360], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
        opacity,
        ...style,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: "-15%",
          left: x,
          width,
          height: "130%",
          background: `linear-gradient(90deg, transparent 0%, ${color} 50%, transparent 100%)`,
          transform: `skewX(${skewDeg}deg)`,
        }}
      />
    </div>
  );
};

export const DiplomaticParticles: React.FC<{
  count?: number;
  opacityScale?: number;
}> = ({ count = 28, opacityScale = 1 }) => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      {Array.from({ length: count }).map((_, i) => {
        const seedX = random(`diplo-px-${i}`);
        const seedY = random(`diplo-py-${i}`);
        const seedS = random(`diplo-ps-${i}`);
        const seedD = random(`diplo-pd-${i}`);

        const size = 2.5 + seedS * 4.5;
        const speed = 0.45 + seedD * 0.95;
        const rawY = seedY * 1920 - frame * speed;
        const y = ((rawY % 2040) + 2040) % 2040 - 60;
        const x = seedX * 1080 + Math.sin(frame * 0.025 + i * 1.4) * 14;
        const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(frame * 0.045 + i));
        const isGold = i % 3 !== 0;

        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: size,
              height: size,
              borderRadius: "50%",
              backgroundColor: isGold ? DIPLO_COLORS.goldLight : DIPLO_COLORS.royalBright,
              opacity: twinkle * 0.45 * opacityScale,
              boxShadow: `0 0 ${size * 2.5}px ${isGold ? DIPLO_COLORS.goldBright : DIPLO_COLORS.royalBright}`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

export const CinematicPhotoBackdrop: React.FC<{
  src: string;
  startScale?: number;
  endScale?: number;
  panX?: [number, number];
  panY?: [number, number];
  overlayOpacity?: number;
  blurPx?: number;
  objectPosition?: string;
}> = ({
  src,
  startScale = 1.06,
  endScale = 1.16,
  panX = [0, -18],
  panY = [0, -10],
  overlayOpacity = 0.62,
  blurPx = 0,
  objectPosition = "center center",
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const scale = interpolate(frame, [0, durationInFrames], [startScale, endScale], {
    extrapolateRight: "clamp",
  });
  const tx = interpolate(frame, [0, durationInFrames], panX, {
    extrapolateRight: "clamp",
  });
  const ty = interpolate(frame, [0, durationInFrames], panY, {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition,
          transform: `scale(${scale}) translate(${tx}px, ${ty}px)`,
          filter: `contrast(1.06) saturate(0.92) brightness(0.86)${blurPx > 0 ? ` blur(${blurPx}px)` : ""}`,
        }}
      />
      {/* Deep Navy / Royal Blue Documentary Grade & Vignette */}
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, rgba(4,10,26,${overlayOpacity + 0.22}) 0%, rgba(7,19,46,${overlayOpacity * 0.68}) 42%, rgba(4,10,26,${overlayOpacity + 0.30}) 100%)`,
        }}
      />
      <AbsoluteFill
        style={{
          background: "radial-gradient(circle at 50% 42%, transparent 32%, rgba(2,6,18,0.72) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

export interface GlobeMarker {
  id: string;
  label: string;
  lat: number;
  lon: number;
  color?: string;
  isOrigin?: boolean;
  labelAnchor?: "right" | "left" | "top" | "bottom";
}

export interface GlobeRoute {
  from: GlobeMarker;
  to: GlobeMarker;
  startFrame: number;
  endFrame: number;
}

/**
 * True orthographic 3D globe projection with latitude/longitude graticule,
 * animated great-circle diplomatic routes, and pulsing country markers.
 */
export const AnimatedGlobeMap: React.FC<{
  centerLat: number;
  centerLon: number;
  size?: number;
  markers: GlobeMarker[];
  routes: GlobeRoute[];
}> = ({ centerLat, centerLon, size = 620, markers, routes }) => {
  const frame = useCurrentFrame();
  const r = size * 0.44;
  const cx = size / 2;
  const cy = size / 2;

  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const lat0 = toRad(centerLat);
  const lon0 = toRad(centerLon);

  const project = (latDeg: number, lonDeg: number) => {
    const lat = toRad(latDeg);
    const lon = toRad(lonDeg);
    const dLon = lon - lon0;

    const x = r * Math.cos(lat) * Math.sin(dLon);
    const y = -r * (Math.cos(lat0) * Math.sin(lat) - Math.sin(lat0) * Math.cos(lat) * Math.cos(dLon));
    const z = Math.sin(lat0) * Math.sin(lat) + Math.cos(lat0) * Math.cos(lat) * Math.cos(dLon);
    return { x: cx + x, y: cy + y, visible: z > -0.05, z };
  };

  // Project polygon onto visible hemisphere by clamping back-facing vertices to the limb
  const projectLandPolygon = (ring: readonly (readonly [number, number])[]) => {
    let anyVisible = false;
    const pts: string[] = [];
    for (const [lonDeg, latDeg] of ring) {
      const lat = toRad(latDeg);
      const lon = toRad(lonDeg);
      const dLon = lon - lon0;
      const vx = Math.cos(lat) * Math.sin(dLon);
      const vy = -(Math.cos(lat0) * Math.sin(lat) - Math.sin(lat0) * Math.cos(lat) * Math.cos(dLon));
      const vz = Math.sin(lat0) * Math.sin(lat) + Math.cos(lat0) * Math.cos(lat) * Math.cos(dLon);
      if (vz > 0) {
        anyVisible = true;
        pts.push(`${(cx + r * vx).toFixed(1)},${(cy + r * vy).toFixed(1)}`);
      } else {
        // Clamp to limb circle edge so continents wrap smoothly around the horizon
        const norm = Math.hypot(vx, vy) || 1;
        pts.push(`${(cx + r * (vx / norm)).toFixed(1)},${(cy + r * (vy / norm)).toFixed(1)}`);
      }
    }
    if (!anyVisible) return null;
    return `M ${pts.join(" L ")} Z`;
  };

  // Build graticule lines
  const latLines = [-60, -30, 0, 30, 60];
  const lonLines = [-150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150, 180];

  const buildCurvePath = (pts: { x: number; y: number; visible: boolean }[]) => {
    let d = "";
    let penDown = false;
    for (const pt of pts) {
      if (pt.visible) {
        d += `${penDown ? "L" : "M"} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)} `;
        penDown = true;
      } else {
        penDown = false;
      }
    }
    return d;
  };

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ overflow: "visible" }}>
      <defs>
        <clipPath id="globeClip">
          <circle cx={cx} cy={cy} r={r} />
        </clipPath>
        <radialGradient id="globeSphere" cx="38%" cy="34%" r="65%">
          <stop offset="0%" stopColor="#163270" stopOpacity="0.96" />
          <stop offset="55%" stopColor="#091738" stopOpacity="0.98" />
          <stop offset="100%" stopColor="#030816" stopOpacity="1" />
        </radialGradient>
        <linearGradient id="landFill" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#1E3A8A" stopOpacity="0.82" />
        </linearGradient>
        <radialGradient id="globeGlow" cx="50%" cy="50%" r="50%">
          <stop offset="76%" stopColor={DIPLO_COLORS.royalBright} stopOpacity="0.0" />
          <stop offset="95%" stopColor={DIPLO_COLORS.goldBright} stopOpacity="0.22" />
          <stop offset="100%" stopColor={DIPLO_COLORS.royalBright} stopOpacity="0.0" />
        </radialGradient>
        <filter id="arcGlow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Outer Atmosphere Halo */}
      <circle cx={cx} cy={cy} r={r * 1.12} fill="url(#globeGlow)" />

      {/* Sphere Body */}
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="url(#globeSphere)"
        stroke={DIPLO_COLORS.gold}
        strokeWidth={2.2}
        strokeOpacity={0.72}
      />

      {/* Real-World Continents & Coastlines clipped to sphere */}
      <g clipPath="url(#globeClip)">
        {WORLD_LAND_POLYGONS.map((ring, idx) => {
          const d = projectLandPolygon(ring);
          if (!d) return null;
          return (
            <path
              key={`land-${idx}`}
              d={d}
              fill="url(#landFill)"
              stroke={DIPLO_COLORS.goldLight}
              strokeWidth={1.1}
              strokeOpacity={0.55}
              strokeLinejoin="round"
            />
          );
        })}
      </g>

      {/* Latitude Graticules */}
      {latLines.map((lat) => {
        const pts = Array.from({ length: 73 }, (_, i) => project(lat, -180 + i * 5));
        return (
          <path
            key={`lat-${lat}`}
            d={buildCurvePath(pts)}
            fill="none"
            stroke={lat === 0 ? DIPLO_COLORS.gold : "rgba(147, 197, 253, 0.22)"}
            strokeWidth={lat === 0 ? 1.3 : 0.9}
            strokeDasharray={lat === 0 ? undefined : "4 4"}
          />
        );
      })}

      {/* Longitude Graticules */}
      {lonLines.map((lon) => {
        const pts = Array.from({ length: 37 }, (_, i) => project(-90 + i * 5, lon));
        return (
          <path
            key={`lon-${lon}`}
            d={buildCurvePath(pts)}
            fill="none"
            stroke="rgba(147, 197, 253, 0.20)"
            strokeWidth={0.9}
            strokeDasharray="4 4"
          />
        );
      })}

      {/* Diplomatic Great-Circle Routes */}
      {routes.map((rt, idx) => {
        const prog = interpolate(frame, [rt.startFrame, rt.endFrame], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        if (prog <= 0) return null;

        const steps = 40;
        const maxStep = Math.max(1, Math.floor(prog * steps));
        const arcPts: { x: number; y: number; visible: boolean }[] = [];
        for (let s = 0; s <= maxStep; s++) {
          const t = s / steps;
          const lat = rt.from.lat + (rt.to.lat - rt.from.lat) * t + Math.sin(Math.PI * t) * 8;
          const lon = rt.from.lon + (rt.to.lon - rt.from.lon) * t;
          arcPts.push(project(lat, lon));
        }

        const head = arcPts[arcPts.length - 1];
        return (
          <g key={`route-${idx}`} filter="url(#arcGlow)">
            <path
              d={buildCurvePath(arcPts)}
              fill="none"
              stroke={DIPLO_COLORS.goldBright}
              strokeWidth={3.2}
              strokeLinecap="round"
            />
            {head && head.visible && prog < 0.99 && (
              <circle cx={head.x} cy={head.y} r={5.5} fill={DIPLO_COLORS.white} />
            )}
          </g>
        );
      })}

      {/* Country Markers */}
      {markers.map((m) => {
        const pt = project(m.lat, m.lon);
        if (!pt.visible) return null;
        const pulse = 1 + 0.35 * Math.sin(frame * 0.14);
        const col = m.isOrigin ? DIPLO_COLORS.saffron : m.color || DIPLO_COLORS.goldBright;
        const boxW = m.label.length * 9.8 + 18;
        const anchor = m.labelAnchor || "right";
        const boxX =
          anchor === "left"
            ? pt.x - boxW - 10
            : anchor === "top" || anchor === "bottom"
              ? pt.x - boxW / 2
              : pt.x + 10;
        const boxY =
          anchor === "top"
            ? pt.y - 38
            : anchor === "bottom"
              ? pt.y + 12
              : pt.y - 13;

        return (
          <g key={m.id}>
            <circle cx={pt.x} cy={pt.y} r={12 * pulse} fill={col} opacity={0.22} />
            <circle cx={pt.x} cy={pt.y} r={6} fill={col} stroke={DIPLO_COLORS.white} strokeWidth={2} />
            <rect
              x={boxX}
              y={boxY}
              width={boxW}
              height={26}
              rx={6}
              fill="rgba(4, 10, 26, 0.90)"
              stroke={col}
              strokeWidth={1.3}
            />
            <text
              x={boxX + 9}
              y={boxY + 18}
              fill={DIPLO_COLORS.white}
              fontSize={14}
              fontWeight={800}
              fontFamily={DIPLO_FONTS.heading}
              letterSpacing={0.6}
            >
              {m.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

export const DiplomacyBroadcastHeader: React.FC = () => {
  const frame = useCurrentFrame();
  const pulse = 0.55 + 0.45 * Math.sin(frame * 0.12);

  return (
    <div
      style={{
        position: "absolute",
        top: 52,
        left: DIPLO_SAFE.left,
        right: DIPLO_SAFE.right,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        zIndex: 60,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: "10px 18px",
          borderRadius: 14,
          background: "rgba(4, 10, 26, 0.72)",
          border: `1px solid ${DIPLO_COLORS.gold}44`,
          backdropFilter: "blur(8px)",
        }}
      >
        <BrandLogo variant="dark" height={48} shadow={false} />
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "9px 18px",
          borderRadius: 999,
          background: "rgba(4, 10, 26, 0.78)",
          border: `1px solid ${DIPLO_COLORS.gold}66`,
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
            fontSize: 16,
            fontWeight: 800,
            letterSpacing: 1.4,
            color: DIPLO_COLORS.goldLight,
          }}
        >
          DIPLOMACY BRIEFING
        </span>
      </div>
    </div>
  );
};

export const DiplomacySubtitleLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const active = PAVAN_KAPOOR_TIMELINE.subtitles.find(
    (s) => frame >= s.startFrame && frame <= s.endFrame
  );
  if (!active) return null;

  const localF = frame - active.startFrame;
  const opacity = interpolate(localF, [0, 5], [0, 1], { extrapolateRight: "clamp" });

  // Highlight key terms in goldBright
  const renderHighlighted = (text: string, highlights: readonly string[]) => {
    if (!highlights || highlights.length === 0) return text;
    const escaped = highlights.map((h) => h.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    const regex = new RegExp(`(${escaped.join("|")})`, "gi");
    const parts = text.split(regex);
    return parts.map((part, idx) => {
      const isMatch = highlights.some((h) => h.toLowerCase() === part.toLowerCase());
      return isMatch ? (
        <span key={idx} style={{ color: DIPLO_COLORS.goldBright, fontWeight: 900 }}>
          {part}
        </span>
      ) : (
        <span key={idx}>{part}</span>
      );
    });
  };

  return (
    <div
      style={{
        position: "absolute",
        bottom: 120,
        left: 56,
        right: 56,
        display: "flex",
        justifyContent: "center",
        zIndex: 65,
        opacity,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          padding: "16px 26px",
          borderRadius: 16,
          background: "rgba(4, 10, 26, 0.88)",
          border: `1.5px solid ${DIPLO_COLORS.gold}66`,
          boxShadow: "0 14px 36px rgba(0,0,0,0.68)",
          textAlign: "center",
          maxWidth: 940,
        }}
      >
        <span
          style={{
            fontFamily: DIPLO_FONTS.body,
            fontSize: 31,
            fontWeight: 700,
            lineHeight: 1.35,
            color: DIPLO_COLORS.white,
            letterSpacing: 0.2,
          }}
        >
          {renderHighlighted(active.text, active.highlights)}
        </span>
      </div>
    </div>
  );
};
