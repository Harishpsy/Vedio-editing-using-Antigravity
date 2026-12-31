import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Bookmark } from "lucide-react";
import { BrandLogo } from "../BrandLogo";
import { COMMON_COLORS, SceneTheme } from "../../theme/sceneThemes";
import { REELS_COLORS, REELS_FONTS, REELS_SAFE, REELS_SPRING } from "../../theme/reelsTokens";
import {
  GoldDivider,
  HemicycleChart,
  KenBurnsPhoto,
  NewsGridBackdrop,
  RadialGauge,
} from "./DocumentaryPrimitives";
import { GeoHighlight, IndiaGeoMap } from "./IndiaGeoMap";

export interface RankingItem {
  rank?: number;
  name: string;
  value: string;
  numericValue?: number;
  maxValue?: number;
  color?: string;
  spotlightKeyword?: string;
}

export interface SceneMapConfig {
  mode: "india" | "northeast" | "region" | "state-zoom";
  focusState?: string;
  regionStates?: string[];
  coverageStates?: string[];
  pinState?: string;
  pinLabel?: string;
  items?: RankingItem[];
}

export interface SceneData {
  id: string;
  template: string;
  theme: string;
  tag?: string;
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  dateBadge?: string;
  heroMetric?: string;
  heroMetricLabel?: string;
  bgAsset?: string;
  bgAssets?: string[];
  heroAsset?: string;
  heroCaption?: string;
  heroSubcaption?: string;
  accentAsset?: string;
  rows?: { label: string; value: string; spotlightKeyword?: string }[];
  comparison?: {
    left: { role: string; name: string; sub: string; asset: string };
    right: { role: string; name: string; sub: string; asset: string };
  };
  metrics?: {
    mode?: "gauge" | "cards";
    max?: number;
    left: { value: number; label: string; sublabel?: string; color?: string; max?: number; decimals?: number };
    right: { value: number; label: string; sublabel?: string; color?: string; max?: number; decimals?: number };
  };
  chart?: {
    type: "hemicycle";
    totalSeats?: number;
    leftCount?: number;
    rightCount?: number;
    centerLabel?: string;
  };
  mapConfig?: SceneMapConfig;
  summaryTitle?: string;
  summaryText?: string;
  pillars?: { title: string; detail: string; asset?: string; color?: string; spotlightKeyword?: string }[];
  steps?: { badge: string; title: string; detail: string; spotlightKeyword?: string }[];
  milestones?: { year: string; title: string; desc: string; spotlightKeyword?: string }[];
  facts?: { label: string; value: string; sub: string; asset: string; spotlightKeyword?: string }[];
  ctaText?: string;
  ctaButton?: string;
  commentCta?: string;
  voiceover?: string;
  ttsText?: string;
  spotlightFrames?: number[];
}

const resolveSrc = (assetMap: Record<string, string>, key?: string) =>
  key ? assetMap[key] : undefined;

const getActiveSpotlightIndex = (
  frame: number,
  durationFrames: number,
  count: number,
  spotlightFrames?: number[]
): number => {
  if (!spotlightFrames || spotlightFrames.length === 0 || count === 0) return -1;
  // Keep all items warmly lit once narration finishes near the end
  if (frame >= durationFrames - 18) return -1;
  let active = -1;
  for (let i = 0; i < Math.min(count, spotlightFrames.length); i++) {
    const sf = spotlightFrames[i];
    if (sf >= 0 && frame >= sf) active = i;
  }
  return active;
};

const frostedCard = (borderColor: string, active = false): React.CSSProperties => ({
  background: active ? "rgba(22, 26, 34, 0.86)" : "rgba(14, 18, 24, 0.72)",
  border: `${active ? 2.5 : 1.5}px solid ${active ? REELS_COLORS.gold : borderColor}`,
  borderRadius: 20,
  backdropFilter: "blur(6px)",
  boxShadow: active
    ? "0 14px 36px rgba(252, 211, 77, 0.22)"
    : "0 10px 26px rgba(0, 0, 0, 0.40)",
});

export const RenderSceneTemplate: React.FC<{
  scene: SceneData;
  theme: SceneTheme;
  assetMap: Record<string, string>;
  durationFrames: number;
  eyebrowFallback?: string;
  heroMetricFallback?: string;
  heroMetricLabelFallback?: string;
}> = ({
  scene,
  theme,
  assetMap,
  durationFrames,
  eyebrowFallback,
  heroMetricFallback,
  heroMetricLabelFallback,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  /* ---------- TOPIC-FIRST ENLARGED INTRO ---------- */
  if (scene.template === "intro") {
    const bgs = (scene.bgAssets ?? (scene.bgAsset ? [scene.bgAsset] : []))
      .map((k) => resolveSrc(assetMap, k))
      .filter(Boolean) as string[];
    const logoS = spring({ frame, fps, config: REELS_SPRING.snappy });
    const cardS = spring({ frame: Math.max(0, frame - 6), fps, config: REELS_SPRING.smooth });
    const eyebrow = scene.eyebrow || scene.dateBadge || eyebrowFallback || "INDIA • CURRENT AFFAIRS";
    const metric = scene.heroMetric || heroMetricFallback;
    const metricLabel = scene.heroMetricLabel || heroMetricLabelFallback;

    return (
      <AbsoluteFill style={{ backgroundColor: theme.baseBg }}>
        {bgs[0] && <KenBurnsPhoto src={bgs[0]} durationFrames={durationFrames} theme={theme} />}
        <NewsGridBackdrop theme={theme} />
        <div
          style={{
            position: "absolute",
            top: 108,
            left: REELS_SAFE.left,
            right: REELS_SAFE.right,
            bottom: 530, // Strict cap <= y=1390px above top:1490px subtitles
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 22,
          }}
        >
          <div style={{ opacity: logoS, transform: `scale(${interpolate(logoS, [0, 1], [0.82, 1])})` }}>
            <BrandLogo variant="dark" height={REELS_SAFE.introLogoHeight} shadow />
          </div>

          <div
            style={{
              fontFamily: REELS_FONTS.display,
              fontSize: 28,
              fontWeight: 900,
              letterSpacing: 3.2,
              color: REELS_COLORS.cyan,
              textTransform: "uppercase",
              textAlign: "center",
            }}
          >
            {eyebrow}
          </div>

          <div style={{ textAlign: "center", maxWidth: REELS_SAFE.contentWidth }}>
            <div
              style={{
                fontFamily: REELS_FONTS.display,
                fontSize: 60,
                fontWeight: 900,
                lineHeight: 1.08,
                color: REELS_COLORS.white,
                textShadow: "0 6px 24px rgba(0,0,0,0.88)",
              }}
            >
              {scene.title}
            </div>
            {scene.subtitle && (
              <div
                style={{
                  fontFamily: REELS_FONTS.display,
                  fontSize: 42,
                  fontWeight: 900,
                  lineHeight: 1.16,
                  color: REELS_COLORS.gold,
                  marginTop: 10,
                  textShadow: "0 4px 18px rgba(0,0,0,0.88)",
                }}
              >
                {scene.subtitle}
              </div>
            )}
          </div>

          {metric && (
            <div
              style={{
                ...frostedCard(theme.cardBorder, true),
                padding: "16px 38px",
                textAlign: "center",
                opacity: cardS,
                transform: `perspective(1200px) rotateX(${interpolate(cardS, [0, 1], [14, 0])}deg)`,
              }}
            >
              <div style={{ fontFamily: REELS_FONTS.display, fontSize: 64, fontWeight: 900, color: REELS_COLORS.gold, lineHeight: 1 }}>
                {metric}
              </div>
              {metricLabel && (
                <div style={{ fontSize: 20, fontWeight: 800, color: REELS_COLORS.ivory, letterSpacing: 2.2, marginTop: 6, textTransform: "uppercase" }}>
                  {metricLabel}
                </div>
              )}
            </div>
          )}

          {bgs.length >= 2 && (
            <div style={{ display: "flex", gap: 18, width: "100%", height: 290, marginTop: 4 }}>
              {bgs.slice(0, 2).map((src, i) => (
                <div
                  key={src}
                  style={{
                    flex: 1,
                    borderRadius: 20,
                    overflow: "hidden",
                    border: `1.5px solid ${i === 0 ? theme.accentPrimary : REELS_COLORS.cyan}`,
                    boxShadow: "0 14px 32px rgba(0,0,0,0.58)",
                  }}
                >
                  <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                </div>
              ))}
            </div>
          )}
        </div>
      </AbsoluteFill>
    );
  }

  /* ---------- HEADLINE (HEADERLESS) ---------- */
  if (scene.template === "headline") {
    const bg = resolveSrc(assetMap, scene.bgAsset);
    const hero = resolveSrc(assetMap, scene.heroAsset);
    const hIn = spring({ frame: Math.max(0, frame - 3), fps, config: REELS_SPRING.smooth });
    const tIn = spring({ frame: Math.max(0, frame - 10), fps, config: REELS_SPRING.smooth });
    return (
      <AbsoluteFill style={{ backgroundColor: theme.baseBg }}>
        {bg && <KenBurnsPhoto src={bg} durationFrames={durationFrames} theme={theme} />}
        <NewsGridBackdrop theme={theme} />
        <div
          style={{
            position: "absolute",
            top: 120,
            left: REELS_SAFE.left,
            right: REELS_SAFE.right,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 28,
          }}
        >
          {hero && (
            <div
              style={{
                width: "100%",
                height: 490,
                borderRadius: 26,
                overflow: "hidden",
                border: `2.5px solid ${theme.accentPrimary}`,
                boxShadow: "0 20px 56px rgba(0,0,0,0.72)",
                opacity: hIn,
                transform: `perspective(1200px) rotateX(${interpolate(hIn, [0, 1], [10, 0])}deg) scale(${interpolate(hIn, [0, 1], [0.94, 1])})`,
                position: "relative",
              }}
            >
              <Img src={staticFile(hero)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 20%" }} />
              {(scene.heroCaption || scene.heroSubcaption) && (
                <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "14px 24px", background: "linear-gradient(0deg, rgba(10,12,16,0.92), transparent)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ color: REELS_COLORS.white, fontSize: 25, fontWeight: 800 }}>{scene.heroCaption}</span>
                  <span style={{ color: theme.accentPrimary, fontSize: 19, fontWeight: 700, letterSpacing: 1.4 }}>{scene.heroSubcaption}</span>
                </div>
              )}
            </div>
          )}

          <div style={{ textAlign: "center", opacity: tIn, transform: `translateY(${interpolate(tIn, [0, 1], [22, 0])}px)` }}>
            {scene.eyebrow && (
              <div style={{ fontSize: 24, fontWeight: 800, color: REELS_COLORS.cyan, letterSpacing: 2.8, textTransform: "uppercase", marginBottom: 12 }}>
                {scene.eyebrow}
              </div>
            )}
            <div style={{ fontFamily: REELS_FONTS.display, fontSize: 58, fontWeight: 900, color: theme.accentPrimary, lineHeight: 1.08, textShadow: "0 6px 24px rgba(0,0,0,0.9)" }}>
              {scene.title}
            </div>
            {scene.subtitle && (
              <div style={{ fontSize: 38, fontWeight: 800, color: REELS_COLORS.white, marginTop: 14, lineHeight: 1.22, textShadow: "0 4px 18px rgba(0,0,0,0.9)" }}>
                {scene.subtitle}
              </div>
            )}
            {scene.heroMetric && (
              <div style={{ display: "inline-flex", alignItems: "center", gap: 16, marginTop: 26, padding: "14px 36px", borderRadius: 999, background: "rgba(14,18,24,0.86)", border: `2px solid ${theme.accentPrimary}` }}>
                <span style={{ fontSize: 42, fontWeight: 900, color: REELS_COLORS.cyan }}>{scene.heroMetric}</span>
                {scene.heroMetricLabel && <span style={{ fontSize: 22, fontWeight: 800, color: REELS_COLORS.white, letterSpacing: 1.6 }}>{scene.heroMetricLabel}</span>}
              </div>
            )}
            {scene.dateBadge && !scene.heroMetric && (
              <div style={{ display: "inline-flex", alignItems: "center", gap: 10, marginTop: 24, padding: "12px 28px", borderRadius: 999, background: theme.accentSecondary, border: `2px solid ${theme.accentPrimary}`, color: REELS_COLORS.white, fontSize: 24, fontWeight: 900, letterSpacing: 2 }}>
                {scene.dateBadge}
              </div>
            )}
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  /* ---------- RANKING & MAP (HEADERLESS) ---------- */
  if (scene.template === "ranking_map") {
    const bg = resolveSrc(assetMap, scene.bgAsset);
    const mc = scene.mapConfig;
    const items = mc?.items ?? [];
    const activeIdx = getActiveSpotlightIndex(frame, durationFrames, items.length, scene.spotlightFrames);
    const highlights: GeoHighlight[] = items.map((it, idx) => ({
      name: it.name,
      fill: it.color || (idx === 0 ? REELS_COLORS.gold : idx === 1 ? REELS_COLORS.cyan : idx === 2 ? REELS_COLORS.teal : REELS_COLORS.emerald),
      rank: it.rank ?? idx + 1,
      value: it.value,
      appearFrame: scene.spotlightFrames?.[idx] ?? idx * 14,
    }));

    return (
      <AbsoluteFill style={{ backgroundColor: theme.baseBg }}>
        {bg && <KenBurnsPhoto src={bg} durationFrames={durationFrames} theme={theme} />}
        <NewsGridBackdrop theme={theme} />
        <div style={{ position: "absolute", top: 114, left: REELS_SAFE.left, right: REELS_SAFE.right, display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <div style={{ fontFamily: REELS_FONTS.display, fontSize: 44, fontWeight: 900, color: REELS_COLORS.white, letterSpacing: 0.6 }}>
            {scene.title}
          </div>
          {scene.subtitle && (
            <div style={{ fontSize: 19, fontWeight: 800, color: REELS_COLORS.cyan, letterSpacing: 1.8 }}>
              {scene.subtitle}
            </div>
          )}
        </div>

        <div
          style={{
            position: "absolute",
            top: 192,
            left: REELS_SAFE.left,
            right: REELS_SAFE.right,
            height: 455,
            ...frostedCard(theme.cardBorder),
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            overflow: "hidden",
            padding: 10,
          }}
        >
          {mc && (
            <IndiaGeoMap
              width={REELS_SAFE.contentWidth - 24}
              height={435}
              mode={mc.mode}
              focusState={mc.focusState}
              regionStates={mc.regionStates}
              coverageStates={mc.coverageStates}
              pinState={mc.pinState}
              pinLabel={mc.pinLabel}
              highlights={highlights}
              showPins={mc.mode !== "state-zoom"}
            />
          )}
        </div>

        <div
          style={{
            position: "absolute",
            top: 678,
            left: REELS_SAFE.left,
            right: REELS_SAFE.right,
            display: "flex",
            flexDirection: "column",
            gap: 13,
          }}
        >
          {items.slice(0, 5).map((it, idx) => {
            const appear = scene.spotlightFrames?.[idx] ?? 8 + idx * 12;
            const s = spring({ frame: Math.max(0, frame - Math.min(appear, 30)), fps, config: REELS_SPRING.smooth });
            const isSpot = activeIdx === idx;
            const col = it.color || (idx === 0 ? REELS_COLORS.gold : idx === 1 ? REELS_COLORS.cyan : idx === 2 ? REELS_COLORS.teal : REELS_COLORS.emerald);
            const barMax = it.maxValue ?? 1;
            const barPct = typeof it.numericValue === "number" ? Math.min(100, (it.numericValue / Math.max(0.001, barMax)) * 100) : Math.max(30, 96 - idx * 14);
            return (
              <div
                key={`${it.name}-${idx}`}
                style={{
                  ...frostedCard(`${col}66`, isSpot),
                  padding: "13px 20px",
                  opacity: s,
                  transform: `scale(${isSpot ? 1.02 : 1})`,
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 14 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <div style={{ width: 42, height: 42, borderRadius: 12, background: idx === 0 ? REELS_COLORS.gold : `${col}26`, border: `1.5px solid ${col}`, color: idx === 0 ? "#11100E" : col, fontSize: 22, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      {it.rank ?? idx + 1}
                    </div>
                    <span style={{ fontSize: 28, fontWeight: 900, color: idx === 0 ? REELS_COLORS.gold : REELS_COLORS.white }}>
                      {it.name}
                    </span>
                  </div>
                  <span style={{ fontFamily: REELS_FONTS.display, fontSize: 30, fontWeight: 900, color: col }}>{it.value}</span>
                </div>
                <div style={{ width: "100%", height: 7, borderRadius: 99, background: "rgba(255,255,255,0.12)", overflow: "hidden" }}>
                  <div style={{ width: `${barPct * s}%`, height: "100%", background: col, borderRadius: 99 }} />
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    );
  }

  /* ---------- OVERVIEW ROWS (HEADERLESS) ---------- */
  if (scene.template === "overview") {
    const bg = resolveSrc(assetMap, scene.bgAsset);
    const rows = (scene.rows ?? []).slice(0, 5);
    const activeIdx = getActiveSpotlightIndex(frame, durationFrames, rows.length, scene.spotlightFrames);
    return (
      <AbsoluteFill style={{ backgroundColor: theme.baseBg }}>
        {bg && <KenBurnsPhoto src={bg} durationFrames={durationFrames} theme={theme} />}
        <NewsGridBackdrop theme={theme} />
        <div style={{ position: "absolute", top: 118, left: REELS_SAFE.left, right: REELS_SAFE.right }}>
          <div style={{ fontFamily: REELS_FONTS.display, fontSize: 48, fontWeight: 900, color: REELS_COLORS.white, textShadow: "0 4px 16px rgba(0,0,0,0.8)" }}>{scene.title}</div>
          <GoldDivider width={220} delay={4} colorA={theme.accentPrimary} colorB={theme.accentSecondary} align="left" />
        </div>
        <div style={{ position: "absolute", top: 242, left: REELS_SAFE.left, right: REELS_SAFE.right, display: "flex", flexDirection: "column", gap: 18 }}>
          {rows.map((row, idx) => {
            const s = spring({ frame: Math.max(0, frame - (6 + idx * 14)), fps, config: REELS_SPRING.smooth });
            const isSpot = activeIdx === idx;
            return (
              <div
                key={`${row.label}-${idx}`}
                style={{
                  ...frostedCard(theme.cardBorder, isSpot),
                  display: "flex",
                  alignItems: "center",
                  gap: 20,
                  borderLeft: `6px solid ${idx % 2 === 0 ? theme.accentSecondary : theme.accentPrimary}`,
                  padding: "20px 24px",
                  opacity: s,
                  transform: `translateX(${interpolate(s, [0, 1], [-26, 0])}px) scale(${isSpot ? 1.02 : 1})`,
                }}
              >
                <div style={{ minWidth: 168, fontSize: 20, fontWeight: 800, letterSpacing: 1.6, color: REELS_COLORS.muted, textTransform: "uppercase" }}>{row.label}</div>
                <div style={{ fontSize: 30, fontWeight: 800, color: idx % 2 === 0 ? REELS_COLORS.white : theme.accentPrimary, lineHeight: 1.2 }}>{row.value}</div>
              </div>
            );
          })}
        </div>
        {scene.comparison && (
          <div style={{ position: "absolute", top: 880, left: REELS_SAFE.left, right: REELS_SAFE.right, display: "flex", alignItems: "center", gap: 16 }}>
            {[scene.comparison.left, scene.comparison.right].map((item, i) => {
              const p = resolveSrc(assetMap, item.asset);
              return (
                <React.Fragment key={item.name}>
                  {i === 1 && <div style={{ color: theme.accentPrimary, fontSize: 40, fontWeight: 900 }}>→</div>}
                  <div style={{ flex: 1, ...frostedCard(i === 1 ? theme.accentPrimary : "rgba(255,255,255,0.28)"), display: "flex", alignItems: "center", gap: 14, padding: 14 }}>
                    {p && <Img src={staticFile(p)} style={{ width: 96, height: 112, borderRadius: 14, objectFit: "cover", objectPosition: "top" }} />}
                    <div>
                      <div style={{ color: i === 1 ? theme.accentPrimary : REELS_COLORS.muted, fontSize: 15, fontWeight: 800, letterSpacing: 1.2 }}>{item.role}</div>
                      <div style={{ color: REELS_COLORS.white, fontSize: 22, fontWeight: 800, marginTop: 4 }}>{item.name}</div>
                      <div style={{ color: REELS_COLORS.cyan, fontSize: 16, fontWeight: 600, marginTop: 3 }}>{item.sub}</div>
                    </div>
                  </div>
                </React.Fragment>
              );
            })}
          </div>
        )}
      </AbsoluteFill>
    );
  }

  /* ---------- METRICS COMPARISON (SUPPORTS RADIAL GAUGES) ---------- */
  if (scene.template === "metrics_comparison") {
    const bg = resolveSrc(assetMap, scene.bgAsset);
    const lc = scene.metrics?.left.color ?? theme.accentPrimary;
    const rc = scene.metrics?.right.color ?? theme.accentSecondary;
    const isGauge = scene.metrics?.mode === "gauge" || typeof scene.metrics?.max === "number" || typeof scene.metrics?.left.max === "number";
    const prog = spring({ frame: Math.max(0, frame - 10), fps, config: REELS_SPRING.clampedCounter });
    const leftVal = (scene.metrics?.left.value ?? 0) * prog;
    const rightVal = (scene.metrics?.right.value ?? 0) * prog;

    return (
      <AbsoluteFill style={{ backgroundColor: theme.baseBg }}>
        {bg && <KenBurnsPhoto src={bg} durationFrames={durationFrames} theme={theme} />}
        <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(circle at 22% 30%, ${lc}2B, transparent 45%), radial-gradient(circle at 78% 30%, ${rc}28, transparent 45%)` }} />
        <NewsGridBackdrop theme={theme} />
        <div style={{ position: "absolute", top: 120, left: REELS_SAFE.left, right: REELS_SAFE.right, textAlign: "center" }}>
          <div style={{ fontFamily: REELS_FONTS.display, fontSize: 48, fontWeight: 900, color: REELS_COLORS.white }}>{scene.title}</div>
          {scene.subtitle && <div style={{ fontSize: 23, fontWeight: 700, color: REELS_COLORS.cyan, marginTop: 8, letterSpacing: 1.8 }}>{scene.subtitle}</div>}
        </div>
        {scene.metrics && isGauge && (
          <div style={{ position: "absolute", top: 280, left: REELS_SAFE.left, right: REELS_SAFE.right, display: "flex", justifyContent: "space-around", alignItems: "flex-start" }}>
            <RadialGauge
              value={scene.metrics.left.value}
              max={scene.metrics.left.max ?? scene.metrics.max ?? 100}
              label={scene.metrics.left.label}
              sublabel={scene.metrics.left.sublabel}
              color={lc}
              decimals={scene.metrics.left.decimals ?? 1}
              size={278}
            />
            <RadialGauge
              value={scene.metrics.right.value}
              max={scene.metrics.right.max ?? scene.metrics.max ?? 100}
              label={scene.metrics.right.label}
              sublabel={scene.metrics.right.sublabel}
              color={rc}
              decimals={scene.metrics.right.decimals ?? 1}
              size={278}
              delay={14}
            />
          </div>
        )}
        {scene.metrics && !isGauge && (
          <div style={{ position: "absolute", top: 280, left: REELS_SAFE.left, right: REELS_SAFE.right, display: "flex", gap: 26 }}>
            {[
              { val: leftVal, dec: scene.metrics.left.decimals ?? 0, label: scene.metrics.left.label, color: lc },
              { val: rightVal, dec: scene.metrics.right.decimals ?? 0, label: scene.metrics.right.label, color: rc },
            ].map((m) => (
              <div key={m.label} style={{ flex: 1, ...frostedCard(m.color), padding: "30px 20px", textAlign: "center" }}>
                <div style={{ fontFamily: REELS_FONTS.display, color: m.color, fontSize: 82, fontWeight: 900, lineHeight: 1 }}>{m.val.toFixed(m.dec)}</div>
                <div style={{ color: REELS_COLORS.white, fontSize: 23, fontWeight: 800, marginTop: 12, letterSpacing: 1.4 }}>{m.label}</div>
              </div>
            ))}
          </div>
        )}
        {scene.chart?.type === "hemicycle" && (
          <div style={{ position: "absolute", top: 580, left: REELS_SAFE.left, right: REELS_SAFE.right, display: "flex", justifyContent: "center" }}>
            <HemicycleChart totalSeats={scene.chart.totalSeats} leftCount={scene.chart.leftCount} rightCount={scene.chart.rightCount} leftColor={lc} rightColor={rc} centerLabel={scene.chart.centerLabel} width={680} />
          </div>
        )}
        {scene.summaryText && (
          <div style={{ position: "absolute", top: 960, left: REELS_SAFE.left, right: REELS_SAFE.right, ...frostedCard(theme.cardBorder), padding: "24px 28px" }}>
            <div style={{ color: REELS_COLORS.gold, fontSize: 19, fontWeight: 800, letterSpacing: 2.2 }}>{scene.summaryTitle || "KEY TAKEAWAY"}</div>
            <div style={{ color: REELS_COLORS.white, fontSize: 29, fontWeight: 800, marginTop: 10, lineHeight: 1.32 }}>{scene.summaryText}</div>
          </div>
        )}
      </AbsoluteFill>
    );
  }

  /* ---------- PROCESS STEPS / 3-PILLAR BANDS (HEADERLESS) ---------- */
  if (scene.template === "process_steps") {
    const bg = resolveSrc(assetMap, scene.bgAsset);
    const hasPillars = (scene.pillars ?? []).length > 0;
    const count = hasPillars ? (scene.pillars ?? []).length : (scene.steps ?? []).length;
    const activeIdx = getActiveSpotlightIndex(frame, durationFrames, count, scene.spotlightFrames);

    return (
      <AbsoluteFill style={{ backgroundColor: theme.baseBg }}>
        {bg && <KenBurnsPhoto src={bg} durationFrames={durationFrames} theme={theme} />}
        <NewsGridBackdrop theme={theme} />
        <div style={{ position: "absolute", top: 118, left: REELS_SAFE.left, right: REELS_SAFE.right, textAlign: "center", fontFamily: REELS_FONTS.display, fontSize: 48, fontWeight: 900, color: REELS_COLORS.white }}>
          {scene.title}
        </div>
        {hasPillars ? (
          <div style={{ position: "absolute", top: 224, left: REELS_SAFE.left, right: REELS_SAFE.right, display: "flex", flexDirection: "column", gap: 22 }}>
            {(scene.pillars ?? []).slice(0, 3).map((pil, idx) => {
              const pSrc = resolveSrc(assetMap, pil.asset);
              const isSpot = activeIdx === idx;
              const col = pil.color || [REELS_COLORS.emerald, REELS_COLORS.cyan, REELS_COLORS.gold][idx % 3];
              const s = spring({ frame: Math.max(0, frame - (6 + idx * 14)), fps, config: REELS_SPRING.smooth });
              return (
                <div
                  key={`${pil.title}-${idx}`}
                  style={{
                    position: "relative",
                    height: 310,
                    borderRadius: 24,
                    overflow: "hidden",
                    border: `${isSpot ? 3 : 1.5}px solid ${isSpot ? REELS_COLORS.gold : col}`,
                    boxShadow: isSpot ? "0 16px 38px rgba(252,211,77,0.28)" : "0 12px 28px rgba(0,0,0,0.52)",
                    opacity: s,
                    transform: `scale(${isSpot ? 1.02 : 1})`,
                  }}
                >
                  {pSrc && <Img src={staticFile(pSrc)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
                  <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(10,14,18,0.88) 0%, rgba(10,14,18,0.48) 58%, rgba(10,14,18,0.28) 100%)" }} />
                  <div style={{ position: "absolute", left: 28, right: 28, bottom: 26 }}>
                    <div style={{ fontSize: 18, fontWeight: 900, letterSpacing: 2.4, color: col }}>{`0${idx + 1}`}</div>
                    <div style={{ fontFamily: REELS_FONTS.display, fontSize: 38, fontWeight: 900, color: REELS_COLORS.white, marginTop: 4 }}>{pil.title}</div>
                    <div style={{ fontSize: 24, fontWeight: 700, color: REELS_COLORS.ivory, marginTop: 6 }}>{pil.detail}</div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <>
            {scene.chart?.type === "hemicycle" && (
              <div style={{ position: "absolute", top: 214, left: REELS_SAFE.left, right: REELS_SAFE.right, display: "flex", justifyContent: "center" }}>
                <HemicycleChart totalSeats={scene.chart.totalSeats} centerLabel={scene.chart.centerLabel} width={640} />
              </div>
            )}
            <div style={{ position: "absolute", top: scene.chart ? 598 : 244, left: REELS_SAFE.left, right: REELS_SAFE.right, display: "flex", flexDirection: "column", gap: 20 }}>
              {(scene.steps ?? []).slice(0, 4).map((st, idx) => {
                const s = spring({ frame: Math.max(0, frame - (8 + idx * 18)), fps, config: REELS_SPRING.smooth });
                const isSpot = activeIdx === idx;
                return (
                  <div key={`${st.badge}-${idx}`} style={{ ...frostedCard(theme.cardBorder, isSpot), display: "flex", alignItems: "center", gap: 22, padding: "22px 26px", opacity: s, transform: `translateY(${interpolate(s, [0, 1], [22, 0])}px) scale(${isSpot ? 1.02 : 1})` }}>
                    <div style={{ minWidth: 68, height: 68, borderRadius: 16, background: `${theme.accentPrimary}22`, border: `2px solid ${theme.accentPrimary}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30, fontWeight: 900, color: theme.accentPrimary }}>{st.badge}</div>
                    <div>
                      <div style={{ color: theme.accentPrimary, fontSize: 19, fontWeight: 800, letterSpacing: 2 }}>{st.title}</div>
                      <div style={{ color: REELS_COLORS.white, fontSize: 28, fontWeight: 800, marginTop: 4 }}>{st.detail}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </AbsoluteFill>
    );
  }

  /* ---------- TIMELINE BIO (HEADERLESS) ---------- */
  if (scene.template === "timeline_bio") {
    const bg = resolveSrc(assetMap, scene.bgAsset);
    const hero = resolveSrc(assetMap, scene.heroAsset);
    const items = (scene.milestones ?? []).slice(0, 5);
    const activeIdx = getActiveSpotlightIndex(frame, durationFrames, items.length, scene.spotlightFrames);
    return (
      <AbsoluteFill style={{ backgroundColor: theme.baseBg }}>
        {bg && <KenBurnsPhoto src={bg} durationFrames={durationFrames} theme={theme} objectPosition="left top" />}
        <NewsGridBackdrop theme={theme} />
        <div style={{ position: "absolute", top: 120, left: REELS_SAFE.left, right: REELS_SAFE.right, display: "flex", alignItems: "center", gap: 24 }}>
          {hero && (
            <div style={{ width: 152, height: 152, borderRadius: 24, overflow: "hidden", border: `3px solid ${theme.accentPrimary}`, flexShrink: 0 }}>
              <Img src={staticFile(hero)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 18%" }} />
            </div>
          )}
          <div>
            {scene.heroSubcaption && <div style={{ color: theme.accentPrimary, fontSize: 19, fontWeight: 800, letterSpacing: 2.2 }}>{scene.heroSubcaption}</div>}
            <div style={{ fontFamily: REELS_FONTS.display, color: REELS_COLORS.white, fontSize: 44, fontWeight: 900, marginTop: 4 }}>{scene.title}</div>
            {scene.subtitle && <div style={{ color: REELS_COLORS.cyan, fontSize: 22, fontWeight: 700, marginTop: 4 }}>{scene.subtitle}</div>}
          </div>
        </div>
        <div style={{ position: "absolute", top: 320, left: REELS_SAFE.left, right: REELS_SAFE.right, display: "flex", flexDirection: "column", gap: 18 }}>
          {items.map((m, i) => {
            const s = spring({ frame: Math.max(0, frame - (10 + i * 18)), fps, config: REELS_SPRING.smooth });
            const isLast = i === items.length - 1;
            const isSpot = activeIdx === i;
            return (
              <div key={`${m.year}-${i}`} style={{ display: "flex", alignItems: "center", gap: 20, opacity: s, transform: `translateX(${interpolate(s, [0, 1], [28, 0])}px) scale(${isSpot ? 1.02 : 1})` }}>
                <div style={{ minWidth: 140, padding: "16px 12px", borderRadius: 14, background: isLast ? REELS_COLORS.gold : "rgba(14,18,24,0.82)", border: `1.5px solid ${theme.accentPrimary}`, textAlign: "center", fontSize: 24, fontWeight: 900, color: isLast ? theme.baseBg : REELS_COLORS.white }}>{m.year}</div>
                <div style={{ flex: 1, ...frostedCard(theme.accentPrimary, isSpot), borderLeft: `4px solid ${theme.accentPrimary}`, padding: "16px 20px" }}>
                  <div style={{ color: theme.accentPrimary, fontSize: 17, fontWeight: 800, letterSpacing: 1.8 }}>{m.title}</div>
                  <div style={{ color: REELS_COLORS.white, fontSize: 26, fontWeight: 700, marginTop: 3 }}>{m.desc}</div>
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    );
  }

  /* ---------- STATIC GK (HEADERLESS) ---------- */
  if (scene.template === "static_gk") {
    const bg = resolveSrc(assetMap, scene.bgAsset);
    const flag = resolveSrc(assetMap, scene.accentAsset);
    const facts = (scene.facts ?? []).slice(0, 3);
    const activeIdx = getActiveSpotlightIndex(frame, durationFrames, facts.length, scene.spotlightFrames);
    return (
      <AbsoluteFill style={{ backgroundColor: theme.baseBg }}>
        {bg && <KenBurnsPhoto src={bg} durationFrames={durationFrames} theme={theme} />}
        <NewsGridBackdrop theme={theme} />
        <div style={{ position: "absolute", top: 120, left: REELS_SAFE.left, right: REELS_SAFE.right, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 18 }}>
          <div>
            <div style={{ color: theme.accentPrimary, fontSize: 22, fontWeight: 800, letterSpacing: 2.6 }}>{scene.subtitle || "EXAM ESSENTIALS"}</div>
            <div style={{ fontFamily: REELS_FONTS.display, color: REELS_COLORS.white, fontSize: 50, fontWeight: 900, marginTop: 4 }}>{scene.title}</div>
          </div>
          {flag && (
            <div style={{ width: 140, height: 96, borderRadius: 14, overflow: "hidden", border: "2px solid rgba(255,255,255,0.75)", flexShrink: 0 }}>
              <Img src={staticFile(flag)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
          )}
        </div>
        <div style={{ position: "absolute", top: 276, left: REELS_SAFE.left, right: REELS_SAFE.right, display: "flex", flexDirection: "column", gap: 26 }}>
          {facts.map((f, idx) => {
            const imgSrc = resolveSrc(assetMap, f.asset);
            const s = spring({ frame: Math.max(0, frame - (8 + idx * 18)), fps, config: REELS_SPRING.smooth });
            const isSpot = activeIdx === idx;
            return (
              <div key={`${f.label}-${idx}`} style={{ ...frostedCard(theme.cardBorder, isSpot), display: "flex", alignItems: "center", gap: 24, padding: 22, opacity: s, transform: `translateY(${interpolate(s, [0, 1], [24, 0])}px) scale(${isSpot ? 1.02 : 1})` }}>
                {imgSrc && <Img src={staticFile(imgSrc)} style={{ width: 162, height: 156, borderRadius: 18, objectFit: "cover", objectPosition: "top center", flexShrink: 0, border: `1.5px solid ${theme.accentPrimary}` }} />}
                <div>
                  <div style={{ color: REELS_COLORS.cyan, fontSize: 20, fontWeight: 800, letterSpacing: 2.2 }}>{f.label}</div>
                  <div style={{ color: theme.accentPrimary, fontSize: 38, fontWeight: 900, marginTop: 6 }}>{f.value}</div>
                  <div style={{ color: COMMON_COLORS.slateLight, fontSize: 21, fontWeight: 600, marginTop: 6 }}>{f.sub}</div>
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    );
  }

  /* ---------- BRANDED OUTRO WITH SAVE / COMMENT / SHARE ---------- */
  const fallbackBgKey = Object.keys(assetMap)[0];
  const bg = resolveSrc(assetMap, scene.bgAsset || fallbackBgKey);
  const pulse = 1 + 0.03 * Math.sin((frame / fps) * Math.PI * 2.2);
  return (
    <AbsoluteFill style={{ backgroundColor: theme.baseBg }}>
      {bg && <KenBurnsPhoto src={bg} durationFrames={durationFrames} theme={theme} />}
      <NewsGridBackdrop theme={theme} />
      <div
        style={{
          position: "absolute",
          top: 120,
          left: REELS_SAFE.left,
          right: REELS_SAFE.right,
          bottom: 510, // Strictly <= y=1410px above top:1490px subtitles
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          gap: 28,
        }}
      >
        <BrandLogo variant="dark" height={REELS_SAFE.outroLogoHeight} shadow />
        <GoldDivider width={260} delay={6} colorA={REELS_COLORS.gold} colorB={REELS_COLORS.cyan} />
        <div
          style={{
            ...frostedCard(theme.cardBorder, true),
            padding: "28px 34px",
            textAlign: "center",
            width: "100%",
          }}
        >
          <div style={{ fontFamily: REELS_FONTS.display, fontSize: 52, fontWeight: 900, color: REELS_COLORS.gold, letterSpacing: 1.2, lineHeight: 1.1 }}>
            {scene.title || "FOLLOW CAREERSCLOUD"}
          </div>
          <div style={{ fontFamily: REELS_FONTS.display, fontSize: 36, fontWeight: 900, color: REELS_COLORS.white, letterSpacing: 1.8, marginTop: 12 }}>
            {scene.ctaText || "FOR MORE CURRENT AFFAIRS"}
          </div>
        </div>

        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 12,
            padding: "15px 38px",
            borderRadius: 999,
            background: `linear-gradient(90deg, ${REELS_COLORS.gold}, #D99A1B)`,
            color: "#11100E",
            fontSize: 26,
            fontWeight: 900,
            letterSpacing: 1.8,
            transform: `scale(${pulse})`,
            boxShadow: "0 12px 28px rgba(252,211,77,0.32)",
          }}
        >
          <Bookmark size={24} strokeWidth={2.8} />
          <span>{scene.ctaButton || "SAVE FOR EXAM REVISION"}</span>
        </div>

        {scene.commentCta && (
          <div style={{ fontSize: 24, fontWeight: 700, color: REELS_COLORS.cyan, textAlign: "center" }}>
            {scene.commentCta}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
