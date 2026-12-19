import React, { useMemo } from "react";
import { geoMercator, geoPath } from "d3-geo";
import { Img, interpolate, random, spring, staticFile, useVideoConfig } from "remotion";
import indiaGeo from "../data/indiaStatesGeo.json";
import { INDIA_CAPITAL_COORDS, normalizeGeoName } from "../data/indiaCapitalsCoords";
import { StandingLeaderFigure, stateNameToLeaderSlug } from "./StandingLeaderFigure";
import { FlyoverCardInfo } from "./IndiaFlyoverMap";
import { BrandLogo } from "./BrandLogo";

interface IndiaFlyoverMapLandscapeProps {
  activeName?: string;
  prevName?: string;
  litNames?: string[];
  cardInfo?: FlyoverCardInfo;
  mode: "intro" | "focus" | "outro";
  localFrame: number;
  sceneDuration: number;
  totalCount: number;
  ctaText?: string;
  ctaSub?: string;
  outroPins?: { name: string; index: number; personName?: string | null }[];
}

const W = 1920;
const H = 1080;

export const IndiaFlyoverMapLandscape: React.FC<IndiaFlyoverMapLandscapeProps> = ({
  activeName,
  prevName,
  litNames = [],
  cardInfo,
  mode,
  localFrame,
  sceneDuration,
  totalCount,
  ctaText,
  ctaSub,
  outroPins = [],
}) => {
  const { fps } = useVideoConfig();

  const { features, stateMeta } = useMemo(() => {
    const fc = indiaGeo as any;
    const proj = geoMercator().fitExtent(
      [
        [110, 120],
        [1020, H - 90],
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
        const bw = Math.max(20, b[1][0] - b[0][0]);
        const bh = Math.max(20, b[1][1] - b[0][1]);
        const z = Math.min(3.9, Math.max(2.0, Math.min(540 / bw, 460 / bh)));
        meta[norm] = { center: [c[0], c[1]], zoom: z };
      }
      return { key: `${raw}-${idx}`, raw, norm, d };
    });

    for (const [k, coords] of Object.entries(INDIA_CAPITAL_COORDS)) {
      const norm = normalizeGeoName(k);
      const p = proj(coords);
      if (p) {
        if (!meta[norm]) meta[norm] = { center: [p[0], p[1]], zoom: 3.1 };
        if (["delhi", "chandigarh", "puducherry", "dadra and nagar haveli and daman and diu"].includes(norm)) {
          meta[norm] = { center: [p[0], p[1]], zoom: 3.3 };
        }
        if (norm === "lakshadweep") {
          meta[norm] = { center: [p[0], p[1]], zoom: 2.75 };
        }
        if (norm === "andaman and nicobar islands") {
          meta[norm] = { center: [p[0], p[1]], zoom: 2.05 };
        }
      }
    }

    return { features: feats, stateMeta: meta };
  }, []);

  const litSet = useMemo(() => new Set(litNames.map(normalizeGeoName)), [litNames]);
  const normActive = activeName ? normalizeGeoName(activeName) : "";
  const normPrev = prevName ? normalizeGeoName(prevName) : "";

  const overviewCam = { center: [565, H * 0.51] as [number, number], zoom: 1.0 };
  const fromCam =
    mode === "intro"
      ? { center: [565, H * 0.52] as [number, number], zoom: 0.9 }
      : mode === "outro"
      ? (normPrev && stateMeta[normPrev]) || overviewCam
      : (normPrev && stateMeta[normPrev]) || overviewCam;
  const toCam =
    mode === "focus" && normActive && stateMeta[normActive]
      ? stateMeta[normActive]
      : overviewCam;

  const flyProg = spring({
    frame: localFrame,
    fps,
    config: { damping: 19, stiffness: 65 },
  });

  const curZoom = interpolate(flyProg, [0, 1], [fromCam.zoom, toCam.zoom]);
  const curCx = interpolate(flyProg, [0, 1], [fromCam.center[0], toCam.center[0]]);
  const curCy = interpolate(flyProg, [0, 1], [fromCam.center[1], toCam.center[1]]);

  const cardPop = spring({
    frame: Math.max(0, localFrame - 6),
    fps,
    config: { damping: 16, stiffness: 110 },
  });

  const introPop = spring({
    frame: Math.max(0, localFrame - 4),
    fps,
    config: { damping: 16, stiffness: 95 },
  });

  const pulse = 0.5 + 0.5 * Math.sin(localFrame * 0.2);

  const sparks = useMemo(() => {
    return Array.from({ length: 24 }).map((_, i) => ({
      x: random(`yt-sp-x-${i}`) * W,
      yBase: 820 + random(`yt-sp-y-${i}`) * 250,
      r: 2 + random(`yt-sp-r-${i}`) * 3.5,
      speed: 0.7 + random(`yt-sp-s-${i}`) * 1.3,
    }));
  }, []);

  const isTinyUT = ["delhi", "chandigarh", "puducherry", "lakshadweep", "dadra and nagar haveli and daman and diu"].includes(normActive);

  // Map viewport center in landscape: x = 540 (left side) during focus, x = 620 during intro/outro
  const mapAnchorX = mode === "focus" ? 540 : 620;
  const mapAnchorY = H * 0.52;

  const activeScreenX = mapAnchorX + (toCam.center[0] - curCx) * curZoom;
  const activeScreenY = mapAnchorY + (toCam.center[1] - curCy) * curZoom;

  return (
    <div
      style={{
        width: W,
        height: H,
        position: "relative",
        overflow: "hidden",
        background: "radial-gradient(circle at 36% 48%, #241915 0%, #120E0D 55%, #070709 100%)",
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
          transform: "perspective(1800px) rotateX(8deg)",
          transformOrigin: "34% 55%",
        }}
      >
        <defs>
          <filter id="ytGoldGlow" x="-150%" y="-150%" width="400%" height="400%">
            <feGaussianBlur stdDeviation="10" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="ytOuterRim" x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow dx="0" dy="14" stdDeviation="14" floodColor="#000000" floodOpacity="0.75" />
          </filter>
          <linearGradient id="ytCrimsonMap" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#B8291A" />
            <stop offset="100%" stopColor="#7C170E" />
          </linearGradient>
          <linearGradient id="ytGoldActive" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="100%" stopColor="#EA580C" />
          </linearGradient>
        </defs>

        <g
          transform={`translate(${mapAnchorX}, ${mapAnchorY}) scale(${curZoom}) translate(${-curCx}, ${-curCy})`}
          filter="url(#ytOuterRim)"
        >
          {/* Base crimson states */}
          {features
            .filter((f: any) => f.norm !== normActive && !litSet.has(f.norm))
            .map((f: any) => (
              <path
                key={f.key}
                d={f.d}
                fill="url(#ytCrimsonMap)"
                stroke="rgba(255, 224, 200, 0.78)"
                strokeWidth={1.6 / curZoom}
              />
            ))}

          {/* Previously covered / lit states */}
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
                fill="url(#ytGoldActive)"
                stroke="#FEF08A"
                strokeWidth={3.6 / curZoom}
                filter="url(#ytGoldGlow)"
              />
            ))}

          {/* Glowing ring beacon for tiny UTs */}
          {mode === "focus" && isTinyUT && (
            <g transform={`translate(${toCam.center[0]}, ${toCam.center[1]})`}>
              <circle
                r={(26 + pulse * 12) / curZoom}
                fill="rgba(252, 211, 77, 0.22)"
                stroke="#FDE047"
                strokeWidth={3.5 / curZoom}
                filter="url(#ytGoldGlow)"
              />
              <circle
                r={10 / curZoom}
                fill="#FEF08A"
                stroke="#FFFFFF"
                strokeWidth={2.2 / curZoom}
              />
            </g>
          )}

          {/* Active leader cutout is rendered crisp as an HTML <Img> layer outside CSS-3D SVG */}

          {/* Outro: All 36 leaders standing across the full India map */}
          {mode === "outro" &&
            outroPins.map((op, i) => {
              const m = stateMeta[normalizeGeoName(op.name)];
              if (!m) return null;
              const pDelay = spring({
                frame: Math.max(0, localFrame - Math.min(i * 1.4, 38)),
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
                    scale={0.56 * interpolate(pDelay, [0, 1], [0.5, 1])}
                    opacity={pDelay}
                    showBadge={true}
                  />
                </g>
              );
            })}
        </g>
      </svg>

      {/* Crisp High-Res Active Leader Cutout (rendered outside 3D SVG so zero blur) */}
      {mode === "focus" && activeName && stateMeta[normActive] && (
        <div
          style={{
            position: "absolute",
            left: activeScreenX,
            top: activeScreenY,
            transform: `translate(-50%, ${
              normActive === "lakshadweep" || normActive === "andaman and nicobar islands"
                ? "-108%"
                : "-94%"
            }) scale(${interpolate(cardPop, [0, 1], [0.65, 1])})`,
            transformOrigin: "50% 94%",
            opacity: cardPop,
            pointerEvents: "none",
            zIndex: 20,
          }}
        >
          <Img
            src={staticFile(`assets/images/cm_governors/leaders/${stateNameToLeaderSlug(activeName)}.png`)}
            style={{
              height: 235,
              width: "auto",
              objectFit: "contain",
              display: "block",
            }}
          />
        </div>
      )}

      {/* Bottom atmospheric mist & embers */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 220,
          background:
            "linear-gradient(180deg, transparent 0%, rgba(140, 145, 155, 0.12) 55%, rgba(14, 15, 20, 0.92) 100%)",
          pointerEvents: "none",
        }}
      />
      {sparks.map((sp, i) => {
        const y = sp.yBase - ((localFrame * sp.speed * 2.2) % 180);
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
              opacity: 0.52,
              pointerEvents: "none",
            }}
          />
        );
      })}

      {/* INTRO HERO PANEL (Right Half) */}
      {mode === "intro" && (
        <div
          style={{
            position: "absolute",
            right: 90,
            top: 220,
            width: 780,
            padding: "46px 50px",
            borderRadius: 28,
            background: "linear-gradient(180deg, rgba(36, 25, 17, 0.95), rgba(14, 11, 10, 0.97))",
            border: "2.5px solid rgba(251, 191, 36, 0.72)",
            boxShadow: "0 24px 64px rgba(0,0,0,0.78), 0 0 36px rgba(245,158,11,0.22)",
            transform: `translateY(${interpolate(introPop, [0, 1], [28, 0])}px)`,
            opacity: introPop,
          }}
        >
          <div style={{ marginBottom: 24 }}>
            <BrandLogo variant="dark" width={260} height="auto" />
          </div>

          <div
            style={{
              display: "inline-block",
              padding: "8px 18px",
              borderRadius: 999,
              backgroundColor: "rgba(252, 211, 77, 0.16)",
              border: "1px solid rgba(252, 211, 77, 0.55)",
              color: "#FCD34D",
              fontSize: 18,
              fontWeight: 800,
              letterSpacing: 1.6,
              marginBottom: 18,
            }}
          >
            STATIC GK • 2026 UPDATED EDITION
          </div>

          <div
            style={{
              fontSize: 62,
              fontWeight: 900,
              color: "#FFFFFF",
              lineHeight: 1.08,
              letterSpacing: -0.5,
            }}
          >
            CMs &amp; GOVERNORS
            <span style={{ display: "block", color: "#FCD34D", fontSize: 44, marginTop: 8 }}>
              OF INDIA (2026)
            </span>
          </div>

          <div
            style={{
              marginTop: 22,
              fontSize: 28,
              fontWeight: 700,
              color: "#E2E8F0",
              lineHeight: 1.4,
            }}
          >
            Complete Visual Guide to All{" "}
            <span style={{ color: "#FCD34D", fontWeight: 900 }}>28 States</span> &amp;{" "}
            <span style={{ color: "#38BDF8", fontWeight: 900 }}>8 Union Territories</span>
          </div>

          <div
            style={{
              marginTop: 28,
              paddingTop: 20,
              borderTop: "1px solid rgba(255,255,255,0.14)",
              display: "flex",
              gap: 14,
              flexWrap: "wrap",
            }}
          >
            {["BANKING", "SSC", "UPSC", "RAILWAYS", "STATE PSC"].map((tag) => (
              <span
                key={tag}
                style={{
                  padding: "8px 16px",
                  borderRadius: 10,
                  backgroundColor: "rgba(255,255,255,0.08)",
                  color: "#F8FAFC",
                  fontSize: 17,
                  fontWeight: 800,
                  letterSpacing: 1.1,
                }}
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* FOCUS DETAILS PANEL (Right Half, clean & never overlaps map) */}
      {mode === "focus" && cardInfo && (
        <div
          style={{
            position: "absolute",
            right: 84,
            top: 230,
            width: 780,
            padding: "36px 42px",
            borderRadius: 28,
            background: "linear-gradient(180deg, rgba(28, 22, 18, 0.95), rgba(14, 12, 12, 0.97))",
            border: "2.5px solid #F59E0B",
            boxShadow: "0 22px 58px rgba(0,0,0,0.8), 0 0 32px rgba(245,158,11,0.24)",
            transform: `translateX(${interpolate(cardPop, [0, 1], [32, 0])}px) scale(${interpolate(
              cardPop,
              [0, 1],
              [0.95, 1]
            )})`,
            opacity: cardPop,
          }}
        >
          {/* Top row: Badge + State/UT Name */}
          <div style={{ display: "flex", alignItems: "center", gap: 22, marginBottom: 22 }}>
            <div
              style={{
                width: 68,
                height: 68,
                borderRadius: "50%",
                backgroundColor: "#FCD34D",
                color: "#1A120B",
                fontSize: 34,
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
                  fontSize: cardInfo.name.length > 26 ? 38 : cardInfo.name.length > 16 ? 46 : 54,
                  fontWeight: 900,
                  color: "#FFFFFF",
                  lineHeight: 1.12,
                }}
              >
                {cardInfo.name}
              </div>
              {cardInfo.subtitle && (
                <div style={{ marginTop: 6, fontSize: 22, fontWeight: 800, color: "#FCD34D", letterSpacing: 1.5 }}>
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
              gap: 18,
              borderTop: "1.5px solid rgba(255,255,255,0.16)",
              paddingTop: 24,
              fontSize: 34,
              lineHeight: 1.32,
            }}
          >
            {cardInfo.capital && (
              <div>
                <span style={{ color: "#94A3B8", fontWeight: 700, marginRight: 12 }}>Capital:</span>
                <span style={{ color: "#FCD34D", fontWeight: 800 }}>{cardInfo.capital}</span>
              </div>
            )}
            {cardInfo.chiefMinister && (
              <div>
                <span style={{ color: "#94A3B8", fontWeight: 700, marginRight: 12 }}>Chief Minister:</span>
                <span style={{ color: "#FFFFFF", fontWeight: 800 }}>{cardInfo.chiefMinister}</span>
              </div>
            )}
            {cardInfo.governor && (
              <div>
                <span style={{ color: "#94A3B8", fontWeight: 700, marginRight: 12 }}>
                  {cardInfo.subtitle === "Union Territory" ? "Lt. Governor:" : "Governor:"}
                </span>
                <span style={{ color: "#38BDF8", fontWeight: 800 }}>{cardInfo.governor}</span>
              </div>
            )}
            {cardInfo.administrator && (
              <div>
                <span style={{ color: "#94A3B8", fontWeight: 700, marginRight: 12 }}>Administrator:</span>
                <span style={{ color: "#38BDF8", fontWeight: 800 }}>{cardInfo.administrator}</span>
              </div>
            )}
          </div>

          {/* Progress Bar */}
          <div style={{ marginTop: 30, paddingTop: 18, borderTop: "1px solid rgba(255,255,255,0.12)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 18, fontWeight: 700, color: "#94A3B8", marginBottom: 8 }}>
              <span>INDIA TOUR PROGRESS</span>
              <span style={{ color: "#FCD34D" }}>
                {cardInfo.badgeNum} / {totalCount}
              </span>
            </div>
            <div style={{ height: 10, borderRadius: 999, backgroundColor: "rgba(255,255,255,0.1)", overflow: "hidden" }}>
              <div
                style={{
                  height: "100%",
                  width: `${(Number(cardInfo.badgeNum) / totalCount) * 100}%`,
                  background: "linear-gradient(90deg, #F59E0B, #FDE047)",
                  borderRadius: 999,
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* OUTRO PANEL (Right Half, beside 36-leader India Map) */}
      {mode === "outro" && ctaText && (
        <div
          style={{
            position: "absolute",
            right: 90,
            top: 290,
            width: 720,
            padding: "42px 44px",
            borderRadius: 28,
            background: "linear-gradient(180deg, rgba(34, 24, 17, 0.95), rgba(14, 12, 12, 0.97))",
            border: "2.5px solid rgba(252, 211, 77, 0.78)",
            boxShadow: "0 24px 60px rgba(0,0,0,0.82)",
            textAlign: "center",
          }}
        >
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 22 }}>
            <BrandLogo variant="dark" width={250} height="auto" />
          </div>
          <div style={{ fontSize: 42, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.22 }}>
            {ctaText}
          </div>
          {ctaSub && (
            <div
              style={{
                marginTop: 24,
                display: "inline-block",
                padding: "14px 36px",
                borderRadius: 16,
                backgroundColor: "#FCD34D",
                color: "#14100B",
                fontSize: 26,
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
