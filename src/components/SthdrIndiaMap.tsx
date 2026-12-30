import React, { useMemo } from "react";
import { geoMercator, geoPath } from "d3-geo";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import indiaGeo from "../data/indiaStatesGeo.json";
import { INDIA_CAPITAL_COORDS, normalizeGeoName } from "../data/indiaCapitalsCoords";
import { STHDR_COLORS, STHDR_FONTS } from "../theme/sthdrPalette";

const NE_STATES = new Set([
  "sikkim",
  "assam",
  "arunachal pradesh",
  "manipur",
  "meghalaya",
  "mizoram",
  "nagaland",
  "tripura",
]);

const TOP5_NAMED_NE = new Set(["sikkim", "mizoram", "manipur", "assam"]);

export interface HighlightState {
  name: string;
  fill: string;
  stroke?: string;
  label?: string;
  score?: string;
  rank?: number;
  appearFrame?: number;
}

interface SthdrIndiaMapProps {
  width: number;
  height: number;
  mode: "india" | "northeast" | "sikkim-only" | "sikkim-zoom";
  highlights?: HighlightState[];
  coverageFill?: string;
  coverageStates?: string[];
  showPinName?: string;
  showPinLabel?: string;
  defaultFill?: string;
  defaultStroke?: string;
  pulseState?: string;
  showTop5Pins?: boolean;
  labelFontSize?: number;
}

export const SthdrIndiaMap: React.FC<SthdrIndiaMapProps> = ({
  width,
  height,
  mode,
  highlights = [],
  coverageFill,
  coverageStates = [],
  showPinName,
  showPinLabel,
  defaultFill = "rgba(32, 38, 44, 0.86)",
  defaultStroke = "rgba(255, 255, 255, 0.24)",
  pulseState,
  showTop5Pins = false,
  labelFontSize = 18,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const { features, proj } = useMemo(() => {
    const fc = indiaGeo as any;
    const allFeatures = (fc.features || []) as any[];
    let targetFC: any = fc;

    if (mode === "northeast") {
      targetFC = {
        type: "FeatureCollection",
        features: allFeatures.filter((f) => NE_STATES.has(normalizeGeoName(String(f.properties?.name || "")))),
      };
    } else if (mode === "sikkim-only") {
      targetFC = {
        type: "FeatureCollection",
        features: allFeatures.filter((f) => normalizeGeoName(String(f.properties?.name || "")) === "sikkim"),
      };
    } else if (mode === "sikkim-zoom") {
      targetFC = {
        type: "FeatureCollection",
        features: allFeatures.filter((f) => normalizeGeoName(String(f.properties?.name || "")) === "sikkim"),
      };
    }

    const padX = mode === "sikkim-only" ? 24 : mode === "sikkim-zoom" ? 36 : 18;
    const padY = mode === "sikkim-only" ? 22 : mode === "sikkim-zoom" ? 28 : 18;
    const p = geoMercator().fitExtent(
      [
        [padX, padY],
        [width - padX, height - padY],
      ],
      targetFC
    );
    const pg = geoPath(p);

    const sourceList =
      mode === "india" || mode === "sikkim-zoom"
        ? allFeatures.filter((f) =>
            mode === "india"
              ? true
              : ["sikkim", "west bengal"].includes(normalizeGeoName(String(f.properties?.name || "")))
          )
        : targetFC.features;

    const renderedFeatures = sourceList.map((f: any, idx: number) => {
      const raw = String(f.properties?.name || "");
      const norm = normalizeGeoName(raw);
      const d = pg(f) || "";
      const c = pg.centroid(f);
      return {
        key: `${raw}-${idx}`,
        raw,
        norm,
        d,
        cx: Number.isNaN(c[0]) ? width / 2 : c[0],
        cy: Number.isNaN(c[1]) ? height / 2 : c[1],
      };
    });

    return { features: renderedFeatures, proj: p };
  }, [width, height, mode]);

  const highlightMap = useMemo(() => {
    const m = new Map<string, HighlightState>();
    highlights.forEach((h) => m.set(normalizeGeoName(h.name), h));
    return m;
  }, [highlights]);

  const covSet = useMemo(() => new Set(coverageStates.map(normalizeGeoName)), [coverageStates]);
  const normPulse = pulseState ? normalizeGeoName(pulseState) : "";
  const pulse = 0.5 + 0.5 * Math.sin(frame * 0.16);

  // Pin coordinate for Delhi or specific state
  const pinPt = useMemo(() => {
    if (!showPinName) return null;
    const coords = INDIA_CAPITAL_COORDS[showPinName];
    if (!coords) return null;
    return proj(coords);
  }, [showPinName, proj]);

  // Gangtok pin for zoomed Sikkim mode
  const gangtokPt = useMemo(() => {
    if (mode !== "sikkim-zoom") return null;
    const coords = INDIA_CAPITAL_COORDS["Sikkim"];
    return coords ? proj(coords) : null;
  }, [mode, proj]);

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ overflow: mode === "sikkim-zoom" ? "hidden" : "visible", borderRadius: mode === "sikkim-zoom" ? 18 : undefined }}>
      <defs>
        <filter id="sthdr-gold-glow" x="-40%" y="-40%" width="180%" height="180%">
          <feDropShadow dx="0" dy="0" stdDeviation="8" floodColor={STHDR_COLORS.gold} floodOpacity="0.85" />
        </filter>
        <filter id="sthdr-teal-glow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="0" stdDeviation="5" floodColor={STHDR_COLORS.teal} floodOpacity="0.65" />
        </filter>
        <filter id="sthdr-cyan-glow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor={STHDR_COLORS.cyan} floodOpacity="0.7" />
        </filter>
        <linearGradient id="sikkim-hero-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1B5E6B" />
          <stop offset="52%" stopColor="#0F3E4A" />
          <stop offset="100%" stopColor="#0A2832" />
        </linearGradient>
        <clipPath id="sikkim-zoom-clip">
          {features
            .filter((ft) => ft.norm === "sikkim")
            .map((ft) => (
              <path key={`clip-${ft.key}`} d={ft.d} />
            ))}
        </clipPath>
      </defs>

      {mode === "sikkim-zoom" && (
        <g opacity={0.28}>
          <line x1={0} y1={height * 0.33} x2={width} y2={height * 0.33} stroke="#38BDF8" strokeWidth={1} strokeDasharray="4 4" />
          <line x1={0} y1={height * 0.66} x2={width} y2={height * 0.66} stroke="#38BDF8" strokeWidth={1} strokeDasharray="4 4" />
          <line x1={width * 0.33} y1={0} x2={width * 0.33} y2={height} stroke="#38BDF8" strokeWidth={1} strokeDasharray="4 4" />
          <line x1={width * 0.66} y1={0} x2={width * 0.66} y2={height} stroke="#38BDF8" strokeWidth={1} strokeDasharray="4 4" />
        </g>
      )}

      {features.map((ft) => {
        const hl = highlightMap.get(ft.norm);
        const isCov = covSet.has(ft.norm);
        const isNE = NE_STATES.has(ft.norm);
        const isPulsing = normPulse === ft.norm;

        let fill = defaultFill;
        let stroke = defaultStroke;
        let strokeWidth = mode === "india" ? 1.15 : 2.1;
        let filterAttr: string | undefined = undefined;
        let fillOpacity = 1;

        if (isCov && coverageFill) {
          fill = coverageFill;
          stroke = "rgba(45, 212, 191, 0.58)";
        }

        if (hl) {
          const ap = hl.appearFrame ?? 0;
          const prog = spring({
            frame: Math.max(0, frame - ap),
            fps,
            config: { damping: 14, stiffness: 120 },
          });
          if (frame >= ap) {
            fill = hl.fill;
            stroke = hl.stroke ?? STHDR_COLORS.white;
            strokeWidth = mode === "india" ? 2.2 : 3.0;
            fillOpacity = interpolate(prog, [0, 1], [0.25, 0.96]);
            if (hl.fill === STHDR_COLORS.gold || isPulsing) {
              filterAttr = "url(#sthdr-gold-glow)";
            } else if (hl.fill === STHDR_COLORS.cyan) {
              filterAttr = "url(#sthdr-cyan-glow)";
            }
          }
        } else if (mode === "northeast" && isNE) {
          fill = TOP5_NAMED_NE.has(ft.norm) ? STHDR_COLORS.gold : "rgba(34, 197, 94, 0.52)";
          stroke = TOP5_NAMED_NE.has(ft.norm) ? STHDR_COLORS.white : "rgba(110, 231, 183, 0.85)";
          filterAttr = TOP5_NAMED_NE.has(ft.norm) ? "url(#sthdr-gold-glow)" : "url(#sthdr-teal-glow)";
        } else if (mode === "sikkim-only") {
          fill = STHDR_COLORS.gold;
          stroke = STHDR_COLORS.white;
          strokeWidth = 3.2;
          filterAttr = "url(#sthdr-gold-glow)";
        } else if (mode === "sikkim-zoom") {
          if (ft.norm === "sikkim") {
            fill = "url(#sikkim-hero-grad)";
            stroke = STHDR_COLORS.cyan;
            strokeWidth = 2.8;
            filterAttr = undefined;
          } else {
            fill = "rgba(30, 41, 59, 0.52)";
            stroke = "rgba(148, 163, 184, 0.48)";
            strokeWidth = 1.4;
          }
        }

        return (
          <path
            key={ft.key}
            d={ft.d}
            fill={fill}
            fillOpacity={fillOpacity}
            stroke={stroke}
            strokeWidth={isPulsing ? strokeWidth + pulse * 1.4 : strokeWidth}
            strokeLinejoin="round"
            filter={filterAttr}
          />
        );
      })}

      {/* Pulsing ring + callout for active highlight state (e.g., Sikkim) */}
      {features.map((ft) => {
        const isPulsing = normPulse === ft.norm;
        if (!isPulsing) return null;
        const r = 10 + pulse * 22;
        return (
          <g key={`pulse-${ft.key}`}>
            <circle cx={ft.cx} cy={ft.cy} r={r} fill="none" stroke={STHDR_COLORS.gold} strokeWidth={3} opacity={1 - pulse * 0.72} />
            <circle cx={ft.cx} cy={ft.cy} r={7} fill={STHDR_COLORS.white} stroke={STHDR_COLORS.gold} strokeWidth={3} />
          </g>
        );
      })}

      {/* Optional top-5 pins/labels on India map */}
      {showTop5Pins &&
        highlights.map((hl, i) => {
          const ft = features.find((f) => f.norm === normalizeGeoName(hl.name));
          if (!ft) return null;
          const ap = hl.appearFrame ?? i * 14;
          if (frame < ap) return null;
          const p = spring({ frame: Math.max(0, frame - ap), fps, config: { damping: 14, stiffness: 120 } });
          // Carefully offset pins so Sikkim / Assam / Manipur / Mizoram don't collide
          const offsets: Record<string, [number, number]> = {
            sikkim: [-18, -56],
            "himachal pradesh": [-18, -44],
            assam: [-4, -36],
            manipur: [48, -2],
            mizoram: [10, 48],
          };
          const [ox, oy] = offsets[ft.norm] ?? [0, -34];
          const lx = ft.cx + ox;
          const ly = ft.cy + oy;
          return (
            <g key={`lbl-${ft.norm}`} opacity={p}>
              <line x1={ft.cx} y1={ft.cy} x2={lx} y2={ly} stroke={hl.fill} strokeWidth={2.2} strokeDasharray="4 3" />
              <circle cx={ft.cx} cy={ft.cy} r={6} fill={hl.fill} stroke="#111" strokeWidth={2} />
              <rect
                x={lx - 22}
                y={ly - 17}
                width={44}
                height={34}
                rx={17}
                fill={hl.rank === 1 ? STHDR_COLORS.gold : "#101318"}
                stroke={hl.fill}
                strokeWidth={2.5}
              />
              <text
                x={lx}
                y={ly + 6}
                textAnchor="middle"
                fontFamily={STHDR_FONTS.display}
                fontSize={labelFontSize}
                fontWeight={900}
                fill={hl.rank === 1 ? "#11100E" : STHDR_COLORS.white}
              >
                #{hl.rank}
              </text>
            </g>
          );
        })}

      {/* Northeast mode concise state badges */}
      {mode === "northeast" &&
        features.map((ft) => {
          const shortLabels: Record<string, { txt: string; dy?: number; dx?: number; top5?: boolean }> = {
            sikkim: { txt: "SK 0.89", dx: 10, dy: -28, top5: true },
            assam: { txt: "AS 0.84", dx: -16, dy: -8, top5: true },
            manipur: { txt: "MN 0.87", dx: 30, dy: 8, top5: true },
            mizoram: { txt: "MZ 0.88", dx: 24, dy: 30, top5: true },
            "arunachal pradesh": { txt: "AR", dx: 4, dy: -2 },
            meghalaya: { txt: "ML", dx: -2, dy: 6 },
            nagaland: { txt: "NL", dx: 16, dy: -2 },
            tripura: { txt: "TR", dx: -24, dy: 14 },
          };
          const meta = shortLabels[ft.norm];
          if (!meta) return null;
          const x = ft.cx + (meta.dx ?? 0);
          const y = ft.cy + (meta.dy ?? 0);
          return (
            <g key={`ne-lbl-${ft.norm}`}>
              <rect
                x={x - (meta.top5 ? 46 : 20)}
                y={y - 14}
                width={meta.top5 ? 92 : 40}
                height={28}
                rx={8}
                fill={meta.top5 ? "rgba(18, 14, 10, 0.94)" : "rgba(10, 24, 18, 0.86)"}
                stroke={meta.top5 ? STHDR_COLORS.gold : "rgba(110, 231, 183, 0.72)"}
                strokeWidth={meta.top5 ? 2 : 1.5}
              />
              <text
                x={x}
                y={y + 6}
                textAnchor="middle"
                fontFamily={STHDR_FONTS.display}
                fontSize={meta.top5 ? 16 : 14}
                fontWeight={900}
                fill={meta.top5 ? STHDR_COLORS.gold : STHDR_COLORS.ivory}
              >
                {meta.txt}
              </text>
            </g>
          );
        })}

      {/* Subtle topographic elevation contours clipped inside Sikkim (clear geographic relief!) */}
      {mode === "sikkim-zoom" && (
        <g clipPath="url(#sikkim-zoom-clip)" opacity={0.45}>
          {[28, 48, 68, 88].map((r) => (
            <ellipse
              key={r}
              cx={width * 0.48}
              cy={height * 0.42}
              rx={r * 0.78}
              ry={r * 0.96}
              fill="none"
              stroke={STHDR_COLORS.teal}
              strokeWidth={1.1}
            />
          ))}
          {[18, 36, 56].map((r) => (
            <ellipse
              key={`k-${r}`}
              cx={width * 0.36}
              cy={height * 0.32}
              rx={r * 0.7}
              ry={r * 0.8}
              fill="none"
              stroke="rgba(252,211,77,0.55)"
              strokeWidth={1.0}
              strokeDasharray="3 3"
            />
          ))}
        </g>
      )}

      {/* Zoomed Sikkim Gangtok capital pin */}
      {gangtokPt && (
        <g>
          <text x={width * 0.5} y={17} textAnchor="middle" fontSize={12} fontWeight={800} fill="rgba(203,213,225,0.72)" letterSpacing={1.4}>
            TIBET (CHINA)
          </text>
          <text x={14} y={height * 0.50} fontSize={12} fontWeight={800} fill="rgba(203,213,225,0.72)" letterSpacing={1.2} transform={`rotate(-90 14 ${height * 0.50})`} textAnchor="middle">
            NEPAL
          </text>
          <text x={width - 12} y={height * 0.50} fontSize={12} fontWeight={800} fill="rgba(203,213,225,0.72)" letterSpacing={1.2} transform={`rotate(90 ${width - 12} ${height * 0.50})`} textAnchor="middle">
            BHUTAN
          </text>
          <text x={width * 0.5} y={height - 10} textAnchor="middle" fontSize={11} fontWeight={800} fill="rgba(148,163,184,0.85)" letterSpacing={1.1}>
            WEST BENGAL
          </text>
          <circle cx={gangtokPt[0]} cy={gangtokPt[1]} r={7 + pulse * 9} fill="none" stroke={STHDR_COLORS.gold} strokeWidth={2.0} opacity={1 - pulse * 0.65} />
          <circle cx={gangtokPt[0]} cy={gangtokPt[1]} r={5.5} fill={STHDR_COLORS.gold} stroke="#0B161D" strokeWidth={2} />
          <rect x={gangtokPt[0] - 46} y={gangtokPt[1] - 32} width={92} height={21} rx={6} fill="rgba(10,18,24,0.94)" stroke={STHDR_COLORS.gold} strokeWidth={1.5} />
          <text x={gangtokPt[0]} y={gangtokPt[1] - 17} textAnchor="middle" fontFamily={STHDR_FONTS.display} fontSize={12} fontWeight={900} fill={STHDR_COLORS.gold} letterSpacing={0.8}>
            GANGTOK
          </text>
        </g>
      )}

      {/* Specific city/capital pin (e.g., New Delhi HQ for IHD) */}
      {pinPt && (
        <g>
          <circle cx={pinPt[0]} cy={pinPt[1]} r={10 + pulse * 18} fill="none" stroke={STHDR_COLORS.cyan} strokeWidth={2.5} opacity={1 - pulse * 0.7} />
          <circle cx={pinPt[0]} cy={pinPt[1]} r={7} fill={STHDR_COLORS.gold} stroke="#111" strokeWidth={2.5} />
          {showPinLabel && (
            <g>
              <rect x={pinPt[0] + 14} y={pinPt[1] - 18} width={150} height={36} rx={10} fill="rgba(16,14,10,0.92)" stroke={STHDR_COLORS.gold} strokeWidth={2} />
              <text
                x={pinPt[0] + 89}
                y={pinPt[1] + 6}
                textAnchor="middle"
                fontFamily={STHDR_FONTS.display}
                fontSize={17}
                fontWeight={900}
                fill={STHDR_COLORS.gold}
              >
                {showPinLabel}
              </text>
            </g>
          )}
        </g>
      )}
    </svg>
  );
};
