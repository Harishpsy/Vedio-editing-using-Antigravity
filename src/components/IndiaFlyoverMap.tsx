import React, { useMemo } from "react";
import { geoMercator, geoPath } from "d3-geo";
import { interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import indiaGeo from "../data/indiaStatesGeo.json";
import { INDIA_CAPITAL_COORDS, normalizeGeoName } from "../data/indiaCapitalsCoords";
import { StandingLeaderFigure } from "./StandingLeaderFigure";

export interface FlyoverCardInfo {
  badgeNum: string;
  name: string;
  subtitle?: string;
  capital?: string;
  chiefMinister?: string | null;
  governor?: string | null;
  administrator?: string | null;
}

interface IndiaFlyoverMapProps {
  activeName?: string;
  prevName?: string;
  litNames?: string[];
  cardInfo?: FlyoverCardInfo;
  mode: "overview" | "focus" | "outro";
  localFrame: number;
  sceneDuration: number;
  overviewTitle?: string;
  overviewSubtitle?: string;
  ctaText?: string;
  ctaSub?: string;
  pinNames?: string[];
  outroPins?: { name: string; index: number; personName?: string | null }[];
}

const W = 1080;
const H = 1920;

export const IndiaFlyoverMap: React.FC<IndiaFlyoverMapProps> = ({
  activeName,
  prevName,
  litNames = [],
  cardInfo,
  mode,
  localFrame,
  sceneDuration,
  overviewTitle = "CMs & GOVERNORS",
  overviewSubtitle = "28 Indian States & 8 Union Territories",
  ctaText,
  ctaSub,
  pinNames = [],
  outroPins = [],
}) => {
  const { fps } = useVideoConfig();

  const { features, basePath, baseProj, stateMeta } = useMemo(() => {
    const fc = indiaGeo as any;
    const proj = geoMercator().fitExtent(
      [
        [45, 290],
        [W - 45, H - 360],
      ],
      fc
    );
    const pGen = geoPath(proj);
    const meta: Record<string, { center: [number, number]; zoom: number }> = {};

    const feats = (fc.features || []).map((f: any, idx: number) => {
      const raw = String(f.properties?.name || "");
      const norm = normalizeGeoName(raw);
      const d = pGen(f) || "";
      const c = pGen.centroid(f);
      const b = pGen.bounds(f);
      if (c && !Number.isNaN(c[0]) && !Number.isNaN(c[1]) && b) {
        const bw = Math.max(24, b[1][0] - b[0][0]);
        const bh = Math.max(24, b[1][1] - b[0][1]);
        const z = Math.min(4.2, Math.max(2.1, Math.min((W * 0.56) / bw, (H * 0.32) / bh)));
        meta[norm] = { center: [c[0], c[1]], zoom: z };
      }
      return { key: `${raw}-${idx}`, raw, norm, d };
    });

    // Ensure tiny UTs have crisp capital-anchored centers
    for (const [k, coords] of Object.entries(INDIA_CAPITAL_COORDS)) {
      const norm = normalizeGeoName(k);
      const p = proj(coords);
      if (p) {
        if (!meta[norm]) meta[norm] = { center: [p[0], p[1]], zoom: 3.4 };
        if (["delhi", "chandigarh", "puducherry", "lakshadweep", "dadra and nagar haveli and daman and diu"].includes(norm)) {
          meta[norm] = { center: [p[0], p[1]], zoom: 3.5 };
        }
      }
    }

    return { features: feats, basePath: pGen, baseProj: proj, stateMeta: meta };
  }, []);

  const litSet = useMemo(() => new Set(litNames.map(normalizeGeoName)), [litNames]);
  const normActive = activeName ? normalizeGeoName(activeName) : "";
  const normPrev = prevName ? normalizeGeoName(prevName) : "";

  const defaultCam = { center: [W / 2, H * 0.49] as [number, number], zoom: 1.0 };
  const fromCam =
    mode === "overview"
      ? defaultCam
      : mode === "outro"
      ? (normPrev && stateMeta[normPrev]) || defaultCam
      : (normPrev && stateMeta[normPrev]) || defaultCam;
  const toCam =
    mode === "focus" && normActive && stateMeta[normActive]
      ? stateMeta[normActive]
      : defaultCam;

  // Smooth flyover camera interpolation
  const flyProg = spring({
    frame: localFrame,
    fps,
    config: { damping: 19, stiffness: 65 },
  });

  const curZoom = interpolate(flyProg, [0, 1], [fromCam.zoom, toCam.zoom]);
  const curCx = interpolate(flyProg, [0, 1], [fromCam.center[0], toCam.center[0]]);
  const curCy = interpolate(flyProg, [0, 1], [fromCam.center[1], toCam.center[1]]);

  const cardPop = spring({
    frame: Math.max(0, localFrame - 8),
    fps,
    config: { damping: 15, stiffness: 110 },
  });

  const pulse = 0.5 + 0.5 * Math.sin(localFrame * 0.2);

  // Subtle floating sparks
  const sparks = useMemo(() => {
    return Array.from({ length: 18 }).map((_, i) => ({
      x: random(`sp-x-${i}`) * W,
      yBase: 1480 + random(`sp-y-${i}`) * 420,
      r: 2 + random(`sp-r-${i}`) * 3.5,
      speed: 0.7 + random(`sp-s-${i}`) * 1.3,
    }));
  }, []);

  const isTinyUT = ["delhi", "chandigarh", "puducherry", "lakshadweep", "dadra and nagar haveli and daman and diu"].includes(normActive);

  // Screen coordinates of the active state center for placing the floating callout pin above the standing figure
  const pinScreenX = W / 2 + (toCam.center[0] - curCx) * curZoom;
  const pinScreenY = H * 0.48 + (toCam.center[1] - curCy) * curZoom;
  const clampedCardLeft = Math.max(40, Math.min(W - 40 - 860, pinScreenX - 430));
  const clampedCardTop = Math.max(130, Math.min(820, pinScreenY - 620));

  return (
    <div
      style={{
        width: W,
        height: H,
        position: "relative",
        overflow: "hidden",
        background: "radial-gradient(circle at 52% 45%, #241915 0%, #120E0D 55%, #070709 100%)",
      }}
    >
      {/* Subtle topographic grid lines */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          pointerEvents: "none",
        }}
      />

      {/* 3D-tilted India Map SVG */}
      <svg
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        style={{
          position: "absolute",
          inset: 0,
          transform: "perspective(1500px) rotateX(10deg)",
          transformOrigin: "50% 55%",
        }}
      >
        <defs>
          <filter id="goldGlow" x="-35%" y="-35%" width="170%" height="170%">
            <feGaussianBlur stdDeviation="10" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="outerRim" x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow dx="0" dy="14" stdDeviation="14" floodColor="#000000" floodOpacity="0.75" />
          </filter>
          <linearGradient id="crimsonMap" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#B8291A" />
            <stop offset="100%" stopColor="#7C170E" />
          </linearGradient>
          <linearGradient id="goldActive" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="100%" stopColor="#EA580C" />
          </linearGradient>
        </defs>

        <g
          transform={`translate(${W / 2}, ${H * 0.48}) scale(${curZoom}) translate(${-curCx}, ${-curCy})`}
          filter="url(#outerRim)"
        >
          {/* Base crimson states */}
          {features
            .filter((f: any) => f.norm !== normActive && !litSet.has(f.norm))
            .map((f: any) => (
              <path
                key={f.key}
                d={f.d}
                fill="url(#crimsonMap)"
                stroke="rgba(255, 224, 200, 0.78)"
                strokeWidth={1.6 / curZoom}
              />
            ))}

          {/* Previously covered / lit states in warm amber-gold */}
          {features
            .filter((f: any) => f.norm !== normActive && litSet.has(f.norm))
            .map((f: any) => (
              <path
                key={f.key}
                d={f.d}
                fill="rgba(245, 158, 11, 0.72)"
                stroke="#FDE68A"
                strokeWidth={2.0 / curZoom}
              />
            ))}

          {/* Active glowing gold state */}
          {features
            .filter((f: any) => f.norm === normActive)
            .map((f: any) => (
              <path
                key={f.key}
                d={f.d}
                fill="url(#goldActive)"
                stroke="#FEF08A"
                strokeWidth={3.6 / curZoom}
                filter="url(#goldGlow)"
              />
            ))}

          {/* Glowing concentric ring beacon for tiny UTs (like Delhi in reference video) */}
          {mode === "focus" && isTinyUT && (
            <g transform={`translate(${toCam.center[0]}, ${toCam.center[1]})`}>
              <circle
                r={(28 + pulse * 14) / curZoom}
                fill="rgba(252, 211, 77, 0.22)"
                stroke="#FDE047"
                strokeWidth={3.5 / curZoom}
                filter="url(#goldGlow)"
              />
              <circle
                r={11 / curZoom}
                fill="#FEF08A"
                stroke="#FFFFFF"
                strokeWidth={2.2 / curZoom}
              />
            </g>
          )}

          {/* Active Standing Leader Figure on the glowing state (matching reference video) */}
          {mode === "focus" && activeName && stateMeta[normActive] && (
            <g
              transform={`translate(${stateMeta[normActive].center[0]}, ${stateMeta[normActive].center[1]})`}
            >
              <StandingLeaderFigure
                index={Number(cardInfo?.badgeNum || 1)}
                stateName={activeName}
                personName={cardInfo?.chiefMinister || cardInfo?.governor || cardInfo?.administrator}
                scale={(1.52 / Math.pow(curZoom, 0.58)) * interpolate(cardPop, [0, 1], [0.45, 1])}
                opacity={cardPop}
                showBadge={false}
              />
            </g>
          )}

          {/* Outro: All standing figures across the India map with numbered badges (matching ref 00:42) */}
          {mode === "outro" &&
            outroPins.map((op, i) => {
              const m = stateMeta[normalizeGeoName(op.name)];
              if (!m) return null;
              const pDelay = spring({
                frame: Math.max(0, localFrame - Math.min(i * 1.5, 40)),
                fps,
                config: { damping: 14, stiffness: 120 },
              });
              return (
                <g
                  key={`${op.name}-${op.index}`}
                  transform={`translate(${m.center[0]}, ${m.center[1]})`}
                >
                  <StandingLeaderFigure
                    index={op.index}
                    stateName={op.name}
                    personName={op.personName}
                    scale={0.62 * interpolate(pDelay, [0, 1], [0.5, 1])}
                    opacity={pDelay}
                    showBadge={true}
                  />
                </g>
              );
            })}

          {/* Overview numbered pins */}
          {mode === "overview" &&
            pinNames.map((pn, i) => {
              const m = stateMeta[normalizeGeoName(pn)];
              if (!m) return null;
              const pDelay = spring({
                frame: Math.max(0, localFrame - i * 3),
                fps,
                config: { damping: 13, stiffness: 120 },
              });
              return (
                <g
                  key={pn}
                  transform={`translate(${m.center[0]}, ${m.center[1]}) scale(${pDelay})`}
                  opacity={pDelay}
                >
                  <circle r={15} fill="#FCD34D" stroke="#1E1610" strokeWidth={2.5} />
                  <text
                    y={5}
                    textAnchor="middle"
                    fontSize={14}
                    fontWeight={900}
                    fill="#1E1610"
                  >
                    {i + 1}
                  </text>
                </g>
              );
            })}
        </g>
      </svg>

      {/* Bottom atmospheric mist & embers (matching reference video) */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 360,
          background:
            "linear-gradient(180deg, transparent 0%, rgba(140, 145, 155, 0.14) 55%, rgba(18, 20, 26, 0.92) 100%)",
          pointerEvents: "none",
        }}
      />
      {sparks.map((sp, i) => {
        const y = sp.yBase - ((localFrame * sp.speed * 2.5) % 240);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: sp.x,
              top: y,
              width: sp.r,
              height: sp.r,
              borderRadius: "50%",
              backgroundColor: "#FB923C",
              boxShadow: "0 0 8px #F59E0B",
              opacity: 0.55,
              pointerEvents: "none",
            }}
          />
        );
      })}

      {/* Overview / Outro Header Signboard + Indian Flag (matching reference video 00:00 & 00:42) */}
      {(mode === "overview" || mode === "outro") && (
        <>
          {/* Wooden signboard with two support posts */}
          <div
            style={{
              position: "absolute",
              top: 215,
              left: 110,
              right: 145,
              padding: "18px 28px",
              borderRadius: 16,
              background: "linear-gradient(180deg, rgba(84, 52, 28, 0.96), rgba(46, 28, 16, 0.98))",
              border: "2.5px solid rgba(251, 191, 36, 0.72)",
              boxShadow: "0 18px 44px rgba(0,0,0,0.72)",
              textAlign: "center",
            }}
          >
            {/* Left & Right wooden support posts */}
            <div
              style={{
                position: "absolute",
                bottom: -58,
                left: "24%",
                width: 12,
                height: 58,
                background: "linear-gradient(90deg, #4A2B16, #6B4022, #3A2010)",
                zIndex: -1,
              }}
            />
            <div
              style={{
                position: "absolute",
                bottom: -58,
                right: "24%",
                width: 12,
                height: 58,
                background: "linear-gradient(90deg, #4A2B16, #6B4022, #3A2010)",
                zIndex: -1,
              }}
            />
            <div
              style={{
                fontSize: 40,
                fontWeight: 900,
                color: "#FFFFFF",
                letterSpacing: 1.5,
                lineHeight: 1.1,
              }}
            >
              {overviewTitle}
            </div>
            <div
              style={{
                marginTop: 7,
                fontSize: 22,
                fontWeight: 700,
                color: "#FCD34D",
              }}
            >
              {overviewSubtitle}
            </div>
          </div>

          {/* Indian Tricolor Flag on silver pole (top-right next to signboard) */}
          <svg
            width={118}
            height={180}
            viewBox="0 0 118 180"
            style={{
              position: "absolute",
              top: 215,
              right: 18,
              filter: "drop-shadow(0 8px 16px rgba(0,0,0,0.65))",
            }}
          >
            {/* Silver flagpole */}
            <rect x={8} y={6} width={5} height={170} rx={2.5} fill="#CBD5E1" />
            <circle cx={10.5} cy={6} r={5} fill="#FCD34D" />
            {/* Flag Tricolor */}
            <rect x={13} y={10} width={96} height={21} fill="#FF9933" />
            <rect x={13} y={31} width={96} height={21} fill="#FFFFFF" />
            <rect x={13} y={52} width={96} height={21} fill="#138808" />
            {/* Ashoka Chakra */}
            <circle cx={61} cy={41.5} r={8} fill="none" stroke="#000080" strokeWidth={1.6} />
            <circle cx={61} cy={41.5} r={1.8} fill="#000080" />
          </svg>
        </>
      )}

      {/* Floating Callout Pin Card directly above glowing State/UT */}
      {mode === "focus" && cardInfo && (
        <div
          style={{
            position: "absolute",
            left: clampedCardLeft,
            top: clampedCardTop,
            width: 860,
            padding: "24px 32px",
            borderRadius: 24,
            background: "linear-gradient(180deg, rgba(28, 22, 18, 0.95), rgba(14, 12, 12, 0.97))",
            border: "2.5px solid #F59E0B",
            boxShadow: "0 18px 46px rgba(0,0,0,0.78), 0 0 24px rgba(245,158,11,0.28)",
            transform: `translateY(${interpolate(cardPop, [0, 1], [16, 0])}px) scale(${interpolate(
              cardPop,
              [0, 1],
              [0.92, 1]
            )})`,
            opacity: cardPop,
          }}
        >
          {/* Top row: Gold Number Badge + State/UT Name */}
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 14 }}>
            <div
              style={{
                width: 54,
                height: 54,
                borderRadius: "50%",
                backgroundColor: "#FCD34D",
                color: "#1A120B",
                fontSize: 27,
                fontWeight: 900,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              {cardInfo.badgeNum}
            </div>
            <div style={{ flex: 1 }}>
              <div
                style={{
                  fontSize: cardInfo.name.length > 26 ? 34 : cardInfo.name.length > 18 ? 40 : 46,
                  fontWeight: 900,
                  color: "#FFFFFF",
                  lineHeight: 1.12,
                }}
              >
                {cardInfo.name}
              </div>
              {cardInfo.subtitle && (
                <div style={{ marginTop: 4, fontSize: 20, fontWeight: 800, color: "#FCD34D", letterSpacing: 1.3 }}>
                  {cardInfo.subtitle.toUpperCase()}
                </div>
              )}
            </div>
          </div>

          {/* Details: Capital, CM, Governor/Admin */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 8,
              borderTop: "1px solid rgba(255,255,255,0.16)",
              paddingTop: 14,
              fontSize: 30,
              lineHeight: 1.32,
            }}
          >
            {cardInfo.capital && (
              <div>
                <span style={{ color: "#94A3B8", fontWeight: 700, marginRight: 8 }}>Capital:</span>
                <span style={{ color: "#FCD34D", fontWeight: 800 }}>{cardInfo.capital}</span>
              </div>
            )}
            {cardInfo.chiefMinister && (
              <div>
                <span style={{ color: "#94A3B8", fontWeight: 700, marginRight: 8 }}>CM:</span>
                <span style={{ color: "#FFFFFF", fontWeight: 800 }}>{cardInfo.chiefMinister}</span>
              </div>
            )}
            {cardInfo.governor && (
              <div>
                <span style={{ color: "#94A3B8", fontWeight: 700, marginRight: 8 }}>Governor:</span>
                <span style={{ color: "#38BDF8", fontWeight: 800 }}>{cardInfo.governor}</span>
              </div>
            )}
            {cardInfo.administrator && (
              <div>
                <span style={{ color: "#94A3B8", fontWeight: 700, marginRight: 8 }}>Administrator:</span>
                <span style={{ color: "#38BDF8", fontWeight: 800 }}>{cardInfo.administrator}</span>
              </div>
            )}
          </div>

          {/* Downward pointer arrow */}
          <div
            style={{
              position: "absolute",
              bottom: -11,
              left: "50%",
              transform: "translateX(-50%) rotate(45deg)",
              width: 20,
              height: 20,
              backgroundColor: "#0E0C0C",
              borderRight: "2px solid #F59E0B",
              borderBottom: "2px solid #F59E0B",
            }}
          />
        </div>
      )}

      {/* Outro / CTA Card at bottom-center (matching reference video 00:42) */}
      {mode === "outro" && ctaText && (
        <div
          style={{
            position: "absolute",
            bottom: 240,
            left: 80,
            right: 80,
            padding: "24px 30px",
            borderRadius: 22,
            background: "rgba(18, 16, 18, 0.92)",
            border: "2px solid rgba(252, 211, 77, 0.7)",
            boxShadow: "0 20px 50px rgba(0,0,0,0.8)",
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: 34, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.2 }}>
            {ctaText}
          </div>
          {ctaSub && (
            <div
              style={{
                marginTop: 12,
                display: "inline-block",
                padding: "10px 26px",
                borderRadius: 14,
                backgroundColor: "#FCD34D",
                color: "#14100B",
                fontSize: 22,
                fontWeight: 900,
              }}
            >
              {ctaSub}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
