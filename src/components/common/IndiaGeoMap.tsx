import React, { useMemo } from "react";
import { geoMercator, geoPath } from "d3-geo";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import indiaGeo from "../../data/indiaStatesGeo.json";
import { INDIA_CAPITAL_COORDS, normalizeGeoName } from "../../data/indiaCapitalsCoords";
import { REELS_COLORS, REELS_FONTS } from "../../theme/reelsTokens";

const DEFAULT_NE_STATES = [
  "sikkim",
  "assam",
  "arunachal pradesh",
  "manipur",
  "meghalaya",
  "mizoram",
  "nagaland",
  "tripura",
];

export interface GeoHighlight {
  name: string;
  fill: string;
  stroke?: string;
  rank?: number;
  value?: string;
  appearFrame?: number;
}

export interface IndiaGeoMapProps {
  width: number;
  height: number;
  mode: "india" | "northeast" | "region" | "state-zoom";
  focusState?: string;
  regionStates?: string[];
  highlights?: GeoHighlight[];
  coverageStates?: string[];
  coverageFill?: string;
  pinState?: string;
  pinLabel?: string;
  showPins?: boolean;
  defaultFill?: string;
  defaultStroke?: string;
}

export const IndiaGeoMap: React.FC<IndiaGeoMapProps> = ({
  width,
  height,
  mode,
  focusState,
  regionStates,
  highlights = [],
  coverageStates = [],
  coverageFill = "rgba(45, 212, 191, 0.30)",
  pinState,
  pinLabel,
  showPins = true,
  defaultFill = "rgba(30, 38, 46, 0.84)",
  defaultStroke = "rgba(255, 255, 255, 0.24)",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const normFocus = focusState ? normalizeGeoName(focusState) : "";
  const regSet = useMemo(() => {
    const list =
      mode === "northeast"
        ? DEFAULT_NE_STATES
        : regionStates && regionStates.length
        ? regionStates
        : DEFAULT_NE_STATES;
    return new Set(list.map(normalizeGeoName));
  }, [mode, regionStates]);

  const { features, proj, focusCentroid } = useMemo(() => {
    const fc = indiaGeo as any;
    const allFeatures = (fc.features || []) as any[];
    let targetFC: any = fc;

    if (mode === "northeast" || mode === "region") {
      targetFC = {
        type: "FeatureCollection",
        features: allFeatures.filter((f) => regSet.has(normalizeGeoName(String(f.properties?.name || "")))),
      };
    } else if (mode === "state-zoom" && normFocus) {
      const matched = allFeatures.filter((f) => normalizeGeoName(String(f.properties?.name || "")) === normFocus);
      if (matched.length) {
        targetFC = { type: "FeatureCollection", features: matched };
      }
    }

    const padX = mode === "state-zoom" ? 42 : 20;
    const padY = mode === "state-zoom" ? 34 : 20;
    const p = geoMercator().fitExtent(
      [
        [padX, padY],
        [width - padX, height - padY],
      ],
      targetFC
    );
    const pg = geoPath(p);

    const sourceList =
      mode === "india" || mode === "state-zoom"
        ? allFeatures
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

    const fMatch = renderedFeatures.find((ft: any) => ft.norm === normFocus);
    return {
      features: renderedFeatures,
      proj: p,
      focusCentroid: fMatch ? [fMatch.cx, fMatch.cy] : [width / 2, height / 2],
    };
  }, [width, height, mode, regSet, normFocus]);

  const highlightMap = useMemo(() => {
    const m = new Map<string, GeoHighlight>();
    highlights.forEach((h) => m.set(normalizeGeoName(h.name), h));
    return m;
  }, [highlights]);

  const covSet = useMemo(() => new Set(coverageStates.map(normalizeGeoName)), [coverageStates]);
  const pulse = 0.5 + 0.5 * Math.sin(frame * 0.16);

  const capitalPin = useMemo(() => {
    const targetName = pinState || (mode === "state-zoom" ? focusState : undefined);
    if (!targetName) return null;
    const key = Object.keys(INDIA_CAPITAL_COORDS).find(
      (k) => normalizeGeoName(k) === normalizeGeoName(targetName)
    );
    const coords = key ? INDIA_CAPITAL_COORDS[key] : null;
    if (!coords) return null;
    return proj(coords);
  }, [pinState, focusState, mode, proj]);

  const clipId = `geo-focus-clip-${normFocus.replace(/[^a-z0-9]/g, "") || "state"}`;
  const gradId = `geo-hero-grad-${mode}`;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{
        overflow: mode === "state-zoom" ? "hidden" : "visible",
        borderRadius: mode === "state-zoom" ? 18 : undefined,
        display: "block",
      }}
    >
      <defs>
        <filter id="geo-gold-glow" x="-40%" y="-40%" width="180%" height="180%">
          <feDropShadow dx="0" dy="0" stdDeviation="8" floodColor={REELS_COLORS.gold} floodOpacity="0.82" />
        </filter>
        <filter id="geo-cyan-glow" x="-35%" y="-35%" width="170%" height="170%">
          <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor={REELS_COLORS.cyan} floodOpacity="0.72" />
        </filter>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1B5E6B" />
          <stop offset="52%" stopColor="#0F3E4A" />
          <stop offset="100%" stopColor="#0A2832" />
        </linearGradient>
        {mode === "state-zoom" && normFocus && (
          <clipPath id={clipId}>
            {features
              .filter((ft: any) => ft.norm === normFocus)
              .map((ft: any) => (
                <path key={`clip-${ft.key}`} d={ft.d} />
              ))}
          </clipPath>
        )}
      </defs>

      {mode === "state-zoom" && (
        <g opacity={0.22}>
          <line x1={0} y1={height * 0.33} x2={width} y2={height * 0.33} stroke={REELS_COLORS.cyan} strokeWidth={1} strokeDasharray="4 4" />
          <line x1={0} y1={height * 0.66} x2={width} y2={height * 0.66} stroke={REELS_COLORS.cyan} strokeWidth={1} strokeDasharray="4 4" />
          <line x1={width * 0.33} y1={0} x2={width * 0.33} y2={height} stroke={REELS_COLORS.cyan} strokeWidth={1} strokeDasharray="4 4" />
          <line x1={width * 0.66} y1={0} x2={width * 0.66} y2={height} stroke={REELS_COLORS.cyan} strokeWidth={1} strokeDasharray="4 4" />
        </g>
      )}

      {features.map((ft: any) => {
        const hl = highlightMap.get(ft.norm);
        const isCov = covSet.has(ft.norm);
        const isFocus = mode === "state-zoom" && ft.norm === normFocus;

        let fill = defaultFill;
        let stroke = defaultStroke;
        let strokeWidth = mode === "india" ? 1.15 : 1.9;
        let fillOpacity = 1;
        let filterAttr: string | undefined;

        if (isCov) {
          fill = coverageFill;
          stroke = "rgba(45, 212, 191, 0.58)";
        }

        if (mode === "state-zoom") {
          if (isFocus) {
            fill = `url(#${gradId})`;
            stroke = REELS_COLORS.cyan;
            strokeWidth = 2.8;
          } else {
            fill = "rgba(26, 36, 48, 0.42)";
            stroke = "rgba(148, 163, 184, 0.36)";
            strokeWidth = 1.2;
          }
        } else if (hl) {
          const ap = hl.appearFrame ?? 0;
          const prog = spring({
            frame: Math.max(0, frame - ap),
            fps,
            config: { damping: 14, stiffness: 120 },
          });
          if (frame >= ap) {
            fill = hl.fill;
            stroke = hl.stroke ?? REELS_COLORS.white;
            strokeWidth = mode === "india" ? 2.2 : 2.8;
            fillOpacity = interpolate(prog, [0, 1], [0.25, 0.96]);
            if (hl.fill === REELS_COLORS.gold || hl.rank === 1) {
              filterAttr = "url(#geo-gold-glow)";
            } else if (hl.fill === REELS_COLORS.cyan) {
              filterAttr = "url(#geo-cyan-glow)";
            }
          }
        }

        return (
          <path
            key={ft.key}
            d={ft.d}
            fill={fill}
            fillOpacity={fillOpacity}
            stroke={stroke}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
            filter={filterAttr}
          />
        );
      })}

      {/* Dark-teal topographic contour relief clipped strictly inside zoomed focus state */}
      {mode === "state-zoom" && normFocus && (
        <g clipPath={`url(#${clipId})`} opacity={0.44}>
          {[32, 58, 86, 118].map((r) => (
            <ellipse
              key={r}
              cx={focusCentroid[0]}
              cy={focusCentroid[1] * 0.96}
              rx={r * 0.85}
              ry={r * 1.02}
              fill="none"
              stroke={REELS_COLORS.teal}
              strokeWidth={1.15}
            />
          ))}
          {[20, 44, 70].map((r) => (
            <ellipse
              key={`c-${r}`}
              cx={focusCentroid[0] * 0.88}
              cy={focusCentroid[1] * 0.82}
              rx={r * 0.72}
              ry={r * 0.86}
              fill="none"
              stroke="rgba(252,211,77,0.42)"
              strokeWidth={1.0}
              strokeDasharray="3 3"
            />
          ))}
        </g>
      )}

      {/* Ranked pins on India / region maps */}
      {showPins &&
        mode !== "state-zoom" &&
        highlights.map((hl, i) => {
          const ft = features.find((f: any) => f.norm === normalizeGeoName(hl.name));
          if (!ft) return null;
          const ap = hl.appearFrame ?? i * 10;
          if (frame < ap) return null;
          const p = spring({ frame: Math.max(0, frame - ap), fps, config: { damping: 14, stiffness: 120 } });
          const angle = (i * 1.3 - 1.1);
          const dist = mode === "india" ? 36 + (i % 2) * 14 : 26;
          const lx = Math.max(28, Math.min(width - 28, ft.cx + Math.cos(angle) * dist));
          const ly = Math.max(24, Math.min(height - 24, ft.cy + Math.sin(angle) * dist));
          const badgeTxt = hl.rank ? `#${hl.rank}` : (hl.value || "");
          if (!badgeTxt) return null;
          return (
            <g key={`pin-${ft.norm}-${i}`} opacity={p}>
              <line x1={ft.cx} y1={ft.cy} x2={lx} y2={ly} stroke={hl.fill} strokeWidth={2} strokeDasharray="4 3" />
              <circle cx={ft.cx} cy={ft.cy} r={5.5} fill={hl.fill} stroke="#111" strokeWidth={2} />
              <rect
                x={lx - 22}
                y={ly - 15}
                width={44}
                height={30}
                rx={15}
                fill={hl.rank === 1 ? REELS_COLORS.gold : "#101318"}
                stroke={hl.fill}
                strokeWidth={2.2}
              />
              <text
                x={lx}
                y={ly + 6}
                textAnchor="middle"
                fontFamily={REELS_FONTS.display}
                fontSize={16}
                fontWeight={900}
                fill={hl.rank === 1 ? "#11100E" : REELS_COLORS.white}
              >
                {badgeTxt}
              </text>
            </g>
          );
        })}

      {/* Pulsing capital / HQ pin */}
      {capitalPin && (
        <g>
          <circle
            cx={capitalPin[0]}
            cy={capitalPin[1]}
            r={8 + pulse * 14}
            fill="none"
            stroke={REELS_COLORS.gold}
            strokeWidth={2.2}
            opacity={1 - pulse * 0.68}
          />
          <circle cx={capitalPin[0]} cy={capitalPin[1]} r={6} fill={REELS_COLORS.gold} stroke="#0A141A" strokeWidth={2} />
          {pinLabel && (
            <g>
              <rect
                x={Math.max(8, Math.min(width - 158, capitalPin[0] - 75))}
                y={Math.max(8, capitalPin[1] - 42)}
                width={150}
                height={30}
                rx={8}
                fill="rgba(10, 18, 24, 0.94)"
                stroke={REELS_COLORS.gold}
                strokeWidth={1.6}
              />
              <text
                x={Math.max(83, Math.min(width - 83, capitalPin[0]))}
                y={Math.max(28, capitalPin[1] - 22)}
                textAnchor="middle"
                fontFamily={REELS_FONTS.display}
                fontSize={14}
                fontWeight={900}
                fill={REELS_COLORS.gold}
                letterSpacing={0.6}
              >
                {pinLabel}
              </text>
            </g>
          )}
        </g>
      )}
    </svg>
  );
};
