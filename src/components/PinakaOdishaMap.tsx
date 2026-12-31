import React, { useMemo } from "react";
import { geoMercator, geoPath } from "d3-geo";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import indiaGeo from "../data/indiaStatesGeo.json";
import { normalizeGeoName } from "../data/indiaCapitalsCoords";
import { PINAKA_COLORS, PINAKA_FONTS } from "../theme/pinakaPalette";

const NEIGHBORS = new Set(["west bengal", "jharkhand", "chhattisgarh", "andhra pradesh", "telangana"]);

// Chandipur ITR, Balasore district, Odisha (approx 21.44° N, 86.93° E)
const CHANDIPUR_COORDS: [number, number] = [86.93, 21.44];
// Trajectory target seaward over Bay of Bengal (~120 km ESE)
const TARGET_COORDS: [number, number] = [87.92, 20.88];
const BHUBANESWAR_COORDS: [number, number] = [85.824, 20.296];

interface PinakaOdishaMapProps {
  width: number;
  height: number;
  mode?: "odisha-zoom" | "india-locator";
  showTrajectory?: boolean;
  delay?: number;
}

/**
 * Crisp d3-geo dark-teal topographic contour spotlight map of Odisha & Chandipur ITR
 * with animated >120 km ballistic flight trajectory over the Bay of Bengal.
 */
export const PinakaOdishaMap: React.FC<PinakaOdishaMapProps> = ({
  width,
  height,
  mode = "odisha-zoom",
  showTrajectory = true,
  delay = 6,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const { features, odishaPath, launchPt, targetPt, bbsrPt, proj } = useMemo(() => {
    const fc = indiaGeo as any;
    const allFeatures = (fc.features || []) as any[];
    const odishaFeature = allFeatures.find((f) => normalizeGeoName(String(f.properties?.name || "")) === "odisha");

    let targetFC: any = fc;
    let padX = 16;
    let padY = 16;
    if (mode === "odisha-zoom" && odishaFeature) {
      // Fit to Odisha plus slight Bay of Bengal margin on the right so the >120km arc fits cleanly
      targetFC = {
        type: "FeatureCollection",
        features: [
          odishaFeature,
          {
            type: "Feature",
            properties: { name: "_pad" },
            geometry: { type: "Point", coordinates: [88.35, 21.95] },
          },
          {
            type: "Feature",
            properties: { name: "_pad2" },
            geometry: { type: "Point", coordinates: [88.25, 20.1] },
          },
        ],
      };
      padX = 24;
      padY = 26;
    }

    const p = geoMercator().fitExtent(
      [
        [padX, padY],
        [width - padX, height - padY],
      ],
      targetFC
    );
    const pg = geoPath(p);

    const sourceList =
      mode === "odisha-zoom"
        ? allFeatures.filter((f) => {
            const n = normalizeGeoName(String(f.properties?.name || ""));
            return n === "odisha" || NEIGHBORS.has(n);
          })
        : allFeatures;

    const rendered = sourceList.map((f: any, idx: number) => {
      const raw = String(f.properties?.name || "");
      const norm = normalizeGeoName(raw);
      return {
        key: `${raw}-${idx}`,
        norm,
        d: pg(f) || "",
      };
    });

    const odD = odishaFeature ? pg(odishaFeature) || "" : "";
    return {
      features: rendered,
      odishaPath: odD,
      launchPt: p(CHANDIPUR_COORDS),
      targetPt: p(TARGET_COORDS),
      bbsrPt: p(BHUBANESWAR_COORDS),
      proj: p,
    };
  }, [width, height, mode]);

  const pulse = 0.5 + 0.5 * Math.sin(frame * 0.16);
  const trajP = spring({ frame: Math.max(0, frame - delay - 8), fps, config: { damping: 20, stiffness: 55 } });

  // Curved arc control point over the Bay of Bengal
  const arcD =
    launchPt && targetPt
      ? `M ${launchPt[0]} ${launchPt[1]} Q ${(launchPt[0] + targetPt[0]) / 2 + 12} ${
          Math.min(launchPt[1], targetPt[1]) - 54
        } ${targetPt[0]} ${targetPt[1]}`
      : "";

  const neighborLabels: { text: string; coords: [number, number] }[] =
    mode === "odisha-zoom"
      ? [
          { text: "WEST BENGAL", coords: [87.35, 22.42] },
          { text: "JHARKHAND", coords: [85.3, 22.58] },
          { text: "CHHATTISGARH", coords: [82.05, 20.6] },
          { text: "BAY OF", coords: [87.85, 19.52] },
          { text: "BENGAL", coords: [87.85, 19.16] },
        ]
      : [];

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ overflow: "hidden", display: "block", borderRadius: 20 }}
    >
      <defs>
        <linearGradient id="pinaka-sea-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#07131A" />
          <stop offset="100%" stopColor="#0B222C" />
        </linearGradient>
        <linearGradient id="pinaka-odisha-fill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1B5E6B" />
          <stop offset="55%" stopColor="#0F3E4A" />
          <stop offset="100%" stopColor="#0A2832" />
        </linearGradient>
        <clipPath id="pinaka-odisha-clip">
          {odishaPath && <path d={odishaPath} />}
        </clipPath>
        <filter id="pinaka-cyan-glow" x="-40%" y="-40%" width="180%" height="180%">
          <feDropShadow dx="0" dy="0" stdDeviation="5" floodColor={PINAKA_COLORS.cyan} floodOpacity="0.8" />
        </filter>
        <filter id="pinaka-gold-glow" x="-40%" y="-40%" width="180%" height="180%">
          <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor={PINAKA_COLORS.gold} floodOpacity="0.85" />
        </filter>
      </defs>

      {/* Deep sea radar backdrop */}
      <rect x={0} y={0} width={width} height={height} fill="url(#pinaka-sea-bg)" />

      {/* Subtle tactical radar graticule */}
      {mode === "odisha-zoom" && (
        <g opacity={0.18}>
          {[0.25, 0.5, 0.75].map((f) => (
            <React.Fragment key={f}>
              <line x1={0} y1={height * f} x2={width} y2={height * f} stroke={PINAKA_COLORS.cyan} strokeWidth={1} strokeDasharray="5 5" />
              <line x1={width * f} y1={0} x2={width * f} y2={height} stroke={PINAKA_COLORS.cyan} strokeWidth={1} strokeDasharray="5 5" />
            </React.Fragment>
          ))}
        </g>
      )}

      {/* Map polygons */}
      {features.map((ft) => {
        const isOdisha = ft.norm === "odisha";
        return (
          <path
            key={ft.key}
            d={ft.d}
            fill={isOdisha ? "url(#pinaka-odisha-fill)" : "rgba(26, 36, 46, 0.62)"}
            stroke={isOdisha ? PINAKA_COLORS.cyan : "rgba(148, 163, 184, 0.34)"}
            strokeWidth={isOdisha ? (mode === "odisha-zoom" ? 3.2 : 2.2) : mode === "odisha-zoom" ? 1.4 : 0.8}
            strokeLinejoin="round"
            filter={isOdisha && mode === "india-locator" ? "url(#pinaka-cyan-glow)" : undefined}
          />
        );
      })}

      {/* Clipped topographic contour rings inside Odisha */}
      {mode === "odisha-zoom" && odishaPath && (
        <g clipPath="url(#pinaka-odisha-clip)" opacity={0.42}>
          {[42, 78, 114, 152, 192].map((r, i) => (
            <ellipse
              key={r}
              cx={width * 0.36}
              cy={height * 0.56}
              rx={r * 1.18}
              ry={r * 0.82}
              fill="none"
              stroke={i % 2 === 0 ? PINAKA_COLORS.teal : PINAKA_COLORS.cyan}
              strokeWidth={1.1}
              strokeDasharray={i === 1 ? "6 4" : undefined}
            />
          ))}
          {[30, 62, 96].map((r) => (
            <ellipse
              key={`n-${r}`}
              cx={width * 0.52}
              cy={height * 0.32}
              rx={r * 1.08}
              ry={r * 0.72}
              fill="none"
              stroke="rgba(252,211,77,0.45)"
              strokeWidth={1.0}
            />
          ))}
        </g>
      )}

      {/* Neighbor & sea context labels */}
      {neighborLabels.map((nl, i) => {
        const pt = proj(nl.coords);
        if (!pt) return null;
        return (
          <text
            key={i}
            x={pt[0]}
            y={pt[1]}
            textAnchor="middle"
            fontFamily={PINAKA_FONTS.display}
            fontSize={nl.text === "BAY OF" || nl.text === "BENGAL" ? 15 : 13}
            fontWeight={800}
            letterSpacing={1.4}
            fill={nl.text === "BAY OF" || nl.text === "BENGAL" ? "rgba(56,189,248,0.58)" : "rgba(203,213,225,0.55)"}
          >
            {nl.text}
          </text>
        );
      })}

      {/* ODISHA bold state label */}
      {mode === "odisha-zoom" && (
        <text
          x={width * 0.34}
          y={height * 0.58}
          textAnchor="middle"
          fontFamily={PINAKA_FONTS.display}
          fontSize={30}
          fontWeight={900}
          letterSpacing={4}
          fill="rgba(248, 250, 252, 0.86)"
          style={{ textShadow: "0 2px 10px rgba(0,0,0,0.8)" } as React.CSSProperties}
        >
          ODISHA
        </text>
      )}

      {/* Subtle Bhubaneswar reference dot */}
      {mode === "odisha-zoom" && bbsrPt && (
        <g opacity={0.8}>
          <circle cx={bbsrPt[0]} cy={bbsrPt[1]} r={4} fill={PINAKA_COLORS.muted} stroke="#07131A" strokeWidth={1.5} />
          <text
            x={bbsrPt[0] - 8}
            y={bbsrPt[1] + 20}
            textAnchor="middle"
            fontFamily={PINAKA_FONTS.display}
            fontSize={12}
            fontWeight={700}
            fill={PINAKA_COLORS.muted}
          >
            Bhubaneswar
          </text>
        </g>
      )}

      {/* Range concentric rings around Chandipur ITR */}
      {mode === "odisha-zoom" && showTrajectory && launchPt && (
        <g opacity={0.34}>
          <circle cx={launchPt[0]} cy={launchPt[1]} r={58} fill="none" stroke={PINAKA_COLORS.gold} strokeWidth={1.1} strokeDasharray="4 4" />
          <circle cx={launchPt[0]} cy={launchPt[1]} r={116} fill="none" stroke={PINAKA_COLORS.cyan} strokeWidth={1.1} strokeDasharray="4 4" />
        </g>
      )}

      {/* Animated >120 km trajectory arc */}
      {mode === "odisha-zoom" && showTrajectory && arcD && targetPt && (
        <g>
          <path
            d={arcD}
            fill="none"
            stroke={PINAKA_COLORS.gold}
            strokeWidth={4}
            strokeLinecap="round"
            strokeDasharray="240"
            strokeDashoffset={interpolate(trajP, [0, 1], [240, 0])}
            filter="url(#pinaka-gold-glow)"
          />
          {trajP > 0.72 && (
            <g opacity={interpolate(trajP, [0.72, 1], [0, 1])}>
              <circle cx={targetPt[0]} cy={targetPt[1]} r={7 + pulse * 10} fill="none" stroke={PINAKA_COLORS.amber} strokeWidth={2.5} opacity={1 - pulse * 0.6} />
              <circle cx={targetPt[0]} cy={targetPt[1]} r={6} fill={PINAKA_COLORS.amber} stroke="#07131A" strokeWidth={2} />
              <rect
                x={targetPt[0] - 62}
                y={targetPt[1] + 14}
                width={124}
                height={28}
                rx={8}
                fill="rgba(16, 12, 8, 0.94)"
                stroke={PINAKA_COLORS.amber}
                strokeWidth={1.8}
              />
              <text
                x={targetPt[0]}
                y={targetPt[1] + 33}
                textAnchor="middle"
                fontFamily={PINAKA_FONTS.display}
                fontSize={15}
                fontWeight={900}
                fill={PINAKA_COLORS.gold}
                letterSpacing={0.6}
              >
                &gt; 120 KM
              </text>
            </g>
          )}
        </g>
      )}

      {/* Pulsing golden pin at Chandipur ITR */}
      {launchPt && (
        <g>
          <circle
            cx={launchPt[0]}
            cy={launchPt[1]}
            r={8 + pulse * 14}
            fill="none"
            stroke={PINAKA_COLORS.gold}
            strokeWidth={2.5}
            opacity={1 - pulse * 0.7}
          />
          <circle cx={launchPt[0]} cy={launchPt[1]} r={7} fill={PINAKA_COLORS.gold} stroke="#07131A" strokeWidth={2.5} />
          {mode === "odisha-zoom" && (
            <g>
              <rect
                x={launchPt[0] - 154}
                y={launchPt[1] - 46}
                width={176}
                height={32}
                rx={8}
                fill="rgba(10, 16, 22, 0.94)"
                stroke={PINAKA_COLORS.gold}
                strokeWidth={2}
              />
              <text
                x={launchPt[0] - 66}
                y={launchPt[1] - 24}
                textAnchor="middle"
                fontFamily={PINAKA_FONTS.display}
                fontSize={15}
                fontWeight={900}
                fill={PINAKA_COLORS.gold}
                letterSpacing={0.8}
              >
                ITR CHANDIPUR
              </text>
            </g>
          )}
        </g>
      )}
    </svg>
  );
};
