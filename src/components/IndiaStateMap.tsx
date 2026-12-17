import React, { useMemo } from "react";
import { geoMercator, geoPath } from "d3-geo";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import indiaGeo from "../data/indiaStatesGeo.json";
import { INDIA_CAPITAL_COORDS, normalizeGeoName } from "../data/indiaCapitalsCoords";

interface IndiaStateMapProps {
  activeName?: string;
  regionHighlightNames?: string[];
  capitalName?: string;
  accentColor?: string;
  secondaryColor?: string;
  width?: number;
  height?: number;
  zoomToActive?: boolean;
  tiltDeg?: number;
}

export const IndiaStateMap: React.FC<IndiaStateMapProps> = ({
  activeName,
  regionHighlightNames = [],
  capitalName,
  accentColor = "#FCD34D",
  secondaryColor = "#38BDF8",
  width = 520,
  height = 560,
  zoomToActive = true,
  tiltDeg = 12,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const reveal = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 85 },
  });

  const zoomProg = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: { damping: 18, stiffness: 70 },
  });

  const normActive = activeName ? normalizeGeoName(activeName) : "";
  const normRegionSet = useMemo(
    () => new Set(regionHighlightNames.map(normalizeGeoName)),
    [regionHighlightNames]
  );

  const { paths, activeCentroid, pinPos, targetScale, targetTx, targetTy } = useMemo(() => {
    const fc = indiaGeo as any;
    const projection = geoMercator().fitExtent(
      [
        [24, 24],
        [width - 24, height - 24],
      ],
      fc
    );
    const pathGen = geoPath(projection);

    let actCenter: [number, number] | null = null;
    let actBounds: [[number, number], [number, number]] | null = null;

    const rendered = (fc.features || []).map((feat: any, idx: number) => {
      const rawName = String(feat.properties?.name || "");
      const norm = normalizeGeoName(rawName);
      const isActive = Boolean(normActive && norm === normActive);
      const isRegion = normRegionSet.has(norm);
      const d = pathGen(feat) || "";
      if (isActive) {
        const c = pathGen.centroid(feat);
        if (c && !Number.isNaN(c[0]) && !Number.isNaN(c[1])) {
          actCenter = [c[0], c[1]];
          actBounds = pathGen.bounds(feat);
        }
      }
      return { key: `${rawName}-${idx}`, rawName, isActive, isRegion, d };
    });

    let pin: [number, number] | null = null;
    if (activeName) {
      const coords =
        INDIA_CAPITAL_COORDS[activeName] ||
        Object.entries(INDIA_CAPITAL_COORDS).find(
          ([k]) => normalizeGeoName(k) === normActive
        )?.[1];
      if (coords) {
        const proj = projection(coords);
        if (proj) pin = [proj[0], proj[1]];
      }
    }
    if (!pin && actCenter) pin = actCenter;

    let zScale = 1;
    let tx = 0;
    let ty = 0;
    if (zoomToActive && actBounds && actCenter) {
      const bw = Math.max(24, actBounds[1][0] - actBounds[0][0]);
      const bh = Math.max(24, actBounds[1][1] - actBounds[0][1]);
      zScale = Math.min(3.1, Math.max(1.45, Math.min((width * 0.48) / bw, (height * 0.48) / bh)));
      tx = width / 2 - actCenter[0];
      ty = height / 2 - actCenter[1];
    }

    return {
      paths: rendered,
      activeCentroid: actCenter,
      pinPos: pin,
      targetScale: zScale,
      targetTx: tx,
      targetTy: ty,
    };
  }, [width, height, normActive, normRegionSet, activeName, zoomToActive]);

  const curScale = zoomToActive ? interpolate(zoomProg, [0, 1], [1, targetScale]) : 1;
  const curTx = zoomToActive ? interpolate(zoomProg, [0, 1], [0, targetTx]) : 0;
  const curTy = zoomToActive ? interpolate(zoomProg, [0, 1], [0, targetTy]) : 0;
  const pulse = 0.5 + 0.5 * Math.sin(frame * 0.22);

  return (
    <div
      style={{
        width,
        height,
        position: "relative",
        borderRadius: 26,
        overflow: "hidden",
        background: "radial-gradient(circle at 50% 45%, rgba(20, 28, 42, 0.92), rgba(8, 12, 20, 0.96))",
        border: `1.5px solid rgba(255, 255, 255, 0.14)`,
        boxShadow: `0 24px 54px rgba(0, 0, 0, 0.65), 0 0 28px ${accentColor}28`,
        transform: `perspective(1100px) rotateX(${interpolate(reveal, [0, 1], [tiltDeg + 8, tiltDeg])}deg) scale(${interpolate(reveal, [0, 1], [0.9, 1])})`,
        opacity: reveal,
      }}
    >
      {/* Subtle coordinate grid */}
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{ position: "absolute", inset: 0 }}
      >
        <defs>
          <filter id="glowState" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <g
          transform={`translate(${width / 2}, ${height / 2}) scale(${curScale}) translate(${
            -width / 2 + curTx
          }, ${-height / 2 + curTy})`}
        >
          {/* Base neighbouring states */}
          {paths
            .filter((p) => !p.isActive && !p.isRegion)
            .map((p) => (
              <path
                key={p.key}
                d={p.d}
                fill="rgba(36, 48, 68, 0.72)"
                stroke="rgba(148, 163, 184, 0.36)"
                strokeWidth={0.9 / curScale}
              />
            ))}

          {/* Regional highlight states */}
          {paths
            .filter((p) => p.isRegion && !p.isActive)
            .map((p) => (
              <path
                key={p.key}
                d={p.d}
                fill={`${secondaryColor}35`}
                stroke={`${secondaryColor}AA`}
                strokeWidth={1.3 / curScale}
              />
            ))}

          {/* Active illuminated state */}
          {paths
            .filter((p) => p.isActive)
            .map((p) => (
              <path
                key={p.key}
                d={p.d}
                fill={`${accentColor}90`}
                stroke={accentColor}
                strokeWidth={2.4 / curScale}
                filter="url(#glowState)"
              />
            ))}

          {/* Capital Pin */}
          {pinPos && (
            <g transform={`translate(${pinPos[0]}, ${pinPos[1]})`}>
              <circle
                r={(7 + pulse * 8) / curScale}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth={1.6 / curScale}
                opacity={0.85 - pulse * 0.55}
              />
              <circle
                r={5.2 / curScale}
                fill="#FFFFFF"
                stroke={accentColor}
                strokeWidth={2.2 / curScale}
              />
            </g>
          )}
        </g>
      </svg>

      {/* Capital pill badge in bottom-left of map frame */}
      {capitalName && (
        <div
          style={{
            position: "absolute",
            bottom: 14,
            left: 14,
            right: 14,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              background: "rgba(10, 14, 22, 0.88)",
              border: `1px solid ${accentColor}88`,
              borderRadius: 10,
              padding: "6px 14px",
              fontSize: 16,
              fontWeight: 800,
              color: "#FFFFFF",
              letterSpacing: 0.4,
            }}
          >
            <span style={{ color: accentColor, marginRight: 8 }}>CAPITAL:</span>
            {capitalName}
          </div>
        </div>
      )}
    </div>
  );
};
