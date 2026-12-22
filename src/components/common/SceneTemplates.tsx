import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BrandLogo } from "../BrandLogo";
import { BrandKit, resolveBrand } from "../../theme/brandKit";
import { COMMON_COLORS, COMMON_FONTS, SceneTheme } from "../../theme/sceneThemes";
import {
  AccentDivider,
  BroadcastTag,
  HemicycleChart,
  KenBurnsPhoto,
  NewsGridBackdrop,
} from "./DocumentaryPrimitives";

export interface SceneData {
  id: string;
  template: string;
  theme: string;
  tag?: string;
  title?: string;
  subtitle?: string;
  dateBadge?: string;
  bgAsset?: string;
  bgAssets?: string[];
  heroAsset?: string;
  heroCaption?: string;
  heroSubcaption?: string;
  accentAsset?: string;
  rows?: { label: string; value: string }[];
  comparison?: {
    left: { role: string; name: string; sub: string; asset: string };
    right: { role: string; name: string; sub: string; asset: string };
  };
  metrics?: {
    left: { value: number; label: string; color?: string };
    right: { value: number; label: string; color?: string };
  };
  chart?: {
    type: "hemicycle";
    totalSeats?: number;
    leftCount?: number;
    rightCount?: number;
    centerLabel?: string;
  };
  summaryTitle?: string;
  summaryText?: string;
  steps?: { badge: string; title: string; detail: string }[];
  milestones?: { year: string; title: string; desc: string }[];
  facts?: { label: string; value: string; sub: string; asset: string }[];
  ctaText?: string;
  ctaButton?: string;
}

const resolveSrc = (assetMap: Record<string, string>, key?: string) =>
  key ? assetMap[key] : undefined;

export const RenderSceneTemplate: React.FC<{
  scene: SceneData;
  theme: SceneTheme;
  assetMap: Record<string, string>;
  durationFrames: number;
  brand?: BrandKit | null;
}> = ({ scene, theme, assetMap, durationFrames, brand }) => {
  const kit = resolveBrand(brand);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  /* ---------- INTRO ---------- */
  if (scene.template === "intro") {
    const bgs = (scene.bgAssets ?? (scene.bgAsset ? [scene.bgAsset] : []))
      .map((k) => resolveSrc(assetMap, k))
      .filter(Boolean) as string[];
    const logoS = spring({ frame: frame - 4, fps, config: { damping: 14, stiffness: 120 } });
    const fadeOut = interpolate(frame, [durationFrames - 10, durationFrames], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return (
      <AbsoluteFill style={{ backgroundColor: theme.baseBg, opacity: fadeOut }}>
        {bgs.map((src, idx) => {
          const seg = durationFrames / Math.max(1, bgs.length);
          const op =
            bgs.length === 1
              ? 1
              : interpolate(
                  frame,
                  [idx * seg - 10, idx * seg + 8, (idx + 1) * seg - 8, (idx + 1) * seg + 10],
                  [idx === 0 ? 1 : 0, 1, 1, idx === bgs.length - 1 ? 1 : 0],
                  { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
                );
          return <KenBurnsPhoto key={src} src={src} durationFrames={durationFrames} theme={theme} opacity={op} />;
        })}
        <NewsGridBackdrop theme={theme} />
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 180, gap: 28 }}>
          <div style={{ opacity: logoS, transform: `scale(${interpolate(logoS, [0, 1], [0.76, 1])})` }}>
            <BrandLogo variant="dark" height={116} shadow brand={kit} />
          </div>
          <AccentDivider width={260} delay={14} color={theme.accentPrimary} />
          <div style={{ textAlign: "center" }}>
            <div style={{ fontFamily: COMMON_FONTS.heading, fontSize: 38, fontWeight: 900, letterSpacing: 4.5, color: theme.accentPrimary }}>
              {scene.title || "CURRENT AFFAIRS"}
            </div>
            <div style={{ fontFamily: COMMON_FONTS.heading, fontSize: 54, fontWeight: 900, letterSpacing: 6.5, color: COMMON_COLORS.white, marginTop: 4 }}>
              {scene.subtitle || "EXPLAINED"}
            </div>
          </div>
          {scene.dateBadge && (
            <div
              style={{
                padding: "8px 24px",
                borderRadius: 999,
                background: theme.cardBg,
                border: `1px solid ${theme.cardBorder}`,
                color: theme.accentPrimary,
                fontSize: 22,
                fontWeight: 700,
                letterSpacing: 2.4,
              }}
            >
              {scene.dateBadge}
            </div>
          )}
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  /* ---------- HEADLINE ---------- */
  if (scene.template === "headline") {
    const bg = resolveSrc(assetMap, scene.bgAsset);
    const hero = resolveSrc(assetMap, scene.heroAsset);
    const accent = resolveSrc(assetMap, scene.accentAsset);
    const hIn = spring({ frame: frame - 4, fps, config: { damping: 17, stiffness: 110 } });
    const tIn = spring({ frame: frame - 14, fps, config: { damping: 18, stiffness: 120 } });
    return (
      <AbsoluteFill style={{ backgroundColor: theme.baseBg }}>
        {bg && <KenBurnsPhoto src={bg} durationFrames={durationFrames} theme={theme} />}
        {accent && (
          <div style={{ position: "absolute", top: 120, right: -60, width: 460, height: 360, opacity: 0.28, borderRadius: 20, overflow: "hidden", transform: "rotate(6deg)" }}>
            <Img src={staticFile(accent)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
        )}
        <NewsGridBackdrop theme={theme} />
        {scene.tag && <BroadcastTag label={scene.tag} accentColor={theme.accentSecondary} />}
        {hero && (
          <div
            style={{
              position: "absolute",
              top: 168,
              left: "50%",
              transform: `translateX(-50%) scale(${interpolate(hIn, [0, 1], [0.9, 1])})`,
              opacity: hIn,
              width: 560,
              height: 440,
              borderRadius: 28,
              overflow: "hidden",
              border: `3px solid ${theme.accentPrimary}`,
              boxShadow: "0 20px 60px rgba(0,0,0,0.72)",
            }}
          >
            <Img src={staticFile(hero)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 18%" }} />
            {(scene.heroCaption || scene.heroSubcaption) && (
              <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "12px 22px", background: "linear-gradient(0deg, rgba(12,13,16,0.92), transparent)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ color: COMMON_COLORS.white, fontSize: 24, fontWeight: 800 }}>{scene.heroCaption}</span>
                <span style={{ color: theme.accentPrimary, fontSize: 18, fontWeight: 700, letterSpacing: 1.5 }}>{scene.heroSubcaption}</span>
              </div>
            )}
          </div>
        )}
        <div style={{ position: "absolute", top: 646, left: 56, right: 56, textAlign: "center", opacity: tIn, transform: `translateY(${interpolate(tIn, [0, 1], [26, 0])}px)` }}>
          <div style={{ fontSize: 60, fontWeight: 900, color: theme.accentPrimary, lineHeight: 1.08, textShadow: "0 6px 24px rgba(0,0,0,0.9)" }}>{scene.title}</div>
          {scene.subtitle && (
            <div style={{ fontSize: 40, fontWeight: 800, color: COMMON_COLORS.white, marginTop: 12, lineHeight: 1.2, textShadow: "0 4px 18px rgba(0,0,0,0.9)" }}>{scene.subtitle}</div>
          )}
          {scene.dateBadge && (
            <div style={{ display: "inline-flex", alignItems: "center", gap: 12, marginTop: 26, padding: "12px 30px", borderRadius: 999, background: theme.accentSecondary, border: `2px solid ${theme.accentPrimary}`, color: COMMON_COLORS.white, fontSize: 26, fontWeight: 900, letterSpacing: 2.2 }}>
              ● {scene.dateBadge}
            </div>
          )}
        </div>
      </AbsoluteFill>
    );
  }

  /* ---------- OVERVIEW ROWS ---------- */
  if (scene.template === "overview") {
    const bg = resolveSrc(assetMap, scene.bgAsset);
    return (
      <AbsoluteFill style={{ backgroundColor: theme.baseBg }}>
        {bg && <KenBurnsPhoto src={bg} durationFrames={durationFrames} theme={theme} />}
        <NewsGridBackdrop theme={theme} />
        {scene.tag && <BroadcastTag label={scene.tag} accentColor={theme.accentPrimary} />}
        <div style={{ position: "absolute", top: 158, left: 56, right: 56 }}>
          <div style={{ fontSize: 46, fontWeight: 900, color: COMMON_COLORS.white, textShadow: "0 4px 16px rgba(0,0,0,0.8)" }}>{scene.title}</div>
          <div style={{ marginTop: 10 }}><AccentDivider width={220} delay={4} color={theme.accentPrimary} /></div>
        </div>
        <div style={{ position: "absolute", top: 260, left: 56, right: 60, display: "flex", flexDirection: "column", gap: 18 }}>
          {(scene.rows ?? []).map((row, idx) => {
            const s = spring({ frame: frame - (8 + idx * 20), fps, config: { damping: 17, stiffness: 130 } });
            return (
              <div key={row.label} style={{ display: "flex", alignItems: "center", gap: 20, background: theme.cardBg, borderLeft: `6px solid ${idx % 2 === 0 ? theme.accentSecondary : theme.accentPrimary}`, borderRadius: 16, padding: "16px 24px", opacity: s, transform: `translateX(${interpolate(s, [0, 1], [-30, 0])}px)` }}>
                <div style={{ minWidth: 168, fontSize: 19, fontWeight: 800, letterSpacing: 1.8, color: COMMON_COLORS.slateMuted }}>{row.label}</div>
                <div style={{ fontSize: 28, fontWeight: 800, color: idx % 2 === 0 ? COMMON_COLORS.white : theme.accentPrimary }}>{row.value}</div>
              </div>
            );
          })}
        </div>
        {scene.comparison && (
          <div style={{ position: "absolute", top: 820, left: 56, right: 60, display: "flex", alignItems: "center", gap: 20 }}>
            {[scene.comparison.left, scene.comparison.right].map((item, i) => {
              const p = resolveSrc(assetMap, item.asset);
              return (
                <React.Fragment key={item.name}>
                  {i === 1 && <div style={{ color: theme.accentPrimary, fontSize: 44, fontWeight: 900 }}>→</div>}
                  <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 16, background: theme.cardBg, border: `1.5px solid ${i === 1 ? theme.accentPrimary : "rgba(255,255,255,0.28)"}`, borderRadius: 20, padding: 14 }}>
                    {p && <Img src={staticFile(p)} style={{ width: 108, height: 120, borderRadius: 14, objectFit: "cover", objectPosition: "top" }} />}
                    <div>
                      <div style={{ color: i === 1 ? theme.accentPrimary : COMMON_COLORS.slateMuted, fontSize: 15, fontWeight: 800, letterSpacing: 1.4 }}>{item.role}</div>
                      <div style={{ color: COMMON_COLORS.white, fontSize: 23, fontWeight: 800, marginTop: 4 }}>{item.name}</div>
                      <div style={{ color: COMMON_COLORS.cyan, fontSize: 16, fontWeight: 600, marginTop: 3 }}>{item.sub}</div>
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

  /* ---------- METRICS COMPARISON ---------- */
  if (scene.template === "metrics_comparison") {
    const bg = resolveSrc(assetMap, scene.bgAsset);
    const leftVal = Math.round(interpolate(frame, [20, 72], [0, scene.metrics?.left.value ?? 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
    const rightVal = Math.round(interpolate(frame, [20, 72], [0, scene.metrics?.right.value ?? 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
    const lc = scene.metrics?.left.color ?? theme.accentPrimary;
    const rc = scene.metrics?.right.color ?? theme.accentSecondary;
    return (
      <AbsoluteFill style={{ backgroundColor: theme.baseBg }}>
        {bg && <KenBurnsPhoto src={bg} durationFrames={durationFrames} theme={theme} />}
        <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(circle at 20% 28%, ${lc}33, transparent 45%), radial-gradient(circle at 80% 28%, ${rc}30, transparent 45%)` }} />
        <NewsGridBackdrop theme={theme} />
        {scene.tag && <BroadcastTag label={scene.tag} accentColor={lc} />}
        <div style={{ position: "absolute", top: 158, left: 56, right: 56, textAlign: "center" }}>
          <div style={{ fontSize: 48, fontWeight: 900, color: COMMON_COLORS.white }}>{scene.title}</div>
          {scene.subtitle && <div style={{ fontSize: 24, fontWeight: 600, color: COMMON_COLORS.slateLight, marginTop: 6, letterSpacing: 1.8 }}>{scene.subtitle}</div>}
        </div>
        {scene.metrics && (
          <div style={{ position: "absolute", top: 288, left: 60, right: 60, display: "flex", gap: 28 }}>
            {[
              { val: leftVal, label: scene.metrics.left.label, color: lc },
              { val: rightVal, label: scene.metrics.right.label, color: rc },
            ].map((m) => (
              <div key={m.label} style={{ flex: 1, background: `${m.color}24`, border: `2.5px solid ${m.color}`, borderRadius: 24, padding: "24px 20px", textAlign: "center" }}>
                <div style={{ color: m.color, fontSize: 92, fontWeight: 900, lineHeight: 1 }}>{m.val}</div>
                <div style={{ color: COMMON_COLORS.white, fontSize: 23, fontWeight: 800, marginTop: 10, letterSpacing: 1.5 }}>{m.label}</div>
              </div>
            ))}
          </div>
        )}
        {scene.chart?.type === "hemicycle" && (
          <div style={{ position: "absolute", top: 520, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <HemicycleChart totalSeats={scene.chart.totalSeats} leftCount={scene.chart.leftCount} rightCount={scene.chart.rightCount} leftColor={lc} rightColor={rc} centerLabel={scene.chart.centerLabel} width={720} />
          </div>
        )}
        {scene.summaryText && (
          <div style={{ position: "absolute", top: 930, left: 60, right: 60, background: theme.cardBg, border: `2px solid ${theme.cardBorder}`, borderRadius: 20, padding: "22px 28px" }}>
            <div style={{ color: COMMON_COLORS.gold, fontSize: 19, fontWeight: 800, letterSpacing: 2.2 }}>{scene.summaryTitle || "KEY TAKEAWAY"}</div>
            <div style={{ color: COMMON_COLORS.white, fontSize: 28, fontWeight: 800, marginTop: 8, lineHeight: 1.32 }}>{scene.summaryText}</div>
          </div>
        )}
      </AbsoluteFill>
    );
  }

  /* ---------- PROCESS STEPS ---------- */
  if (scene.template === "process_steps") {
    const bg = resolveSrc(assetMap, scene.bgAsset);
    return (
      <AbsoluteFill style={{ backgroundColor: theme.baseBg }}>
        {bg && <KenBurnsPhoto src={bg} durationFrames={durationFrames} theme={theme} />}
        <NewsGridBackdrop theme={theme} />
        {scene.tag && <BroadcastTag label={scene.tag} accentColor={theme.accentPrimary} />}
        <div style={{ position: "absolute", top: 158, left: 56, right: 56, textAlign: "center", fontSize: 48, fontWeight: 900, color: COMMON_COLORS.white }}>{scene.title}</div>
        {scene.chart?.type === "hemicycle" && (
          <div style={{ position: "absolute", top: 248, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <HemicycleChart totalSeats={scene.chart.totalSeats} centerLabel={scene.chart.centerLabel} width={680} />
          </div>
        )}
        <div style={{ position: "absolute", top: scene.chart ? 638 : 280, left: 58, right: 60, display: "flex", flexDirection: "column", gap: 20 }}>
          {(scene.steps ?? []).map((st, idx) => {
            const s = spring({ frame: frame - (10 + idx * 26), fps, config: { damping: 16, stiffness: 130 } });
            return (
              <div key={st.badge} style={{ display: "flex", alignItems: "center", gap: 24, background: theme.cardBg, border: `1.5px solid ${theme.cardBorder}`, borderRadius: 20, padding: "22px 26px", opacity: s, transform: `translateY(${interpolate(s, [0, 1], [22, 0])}px)` }}>
                <div style={{ minWidth: 68, height: 68, borderRadius: 16, background: `${theme.accentPrimary}22`, border: `2px solid ${theme.accentPrimary}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30, fontWeight: 900, color: theme.accentPrimary }}>{st.badge}</div>
                <div>
                  <div style={{ color: theme.accentPrimary, fontSize: 19, fontWeight: 800, letterSpacing: 2 }}>{st.title}</div>
                  <div style={{ color: COMMON_COLORS.white, fontSize: 28, fontWeight: 800, marginTop: 4 }}>{st.detail}</div>
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    );
  }

  /* ---------- TIMELINE BIO ---------- */
  if (scene.template === "timeline_bio") {
    const bg = resolveSrc(assetMap, scene.bgAsset);
    const hero = resolveSrc(assetMap, scene.heroAsset);
    return (
      <AbsoluteFill style={{ backgroundColor: theme.baseBg }}>
        {bg && <KenBurnsPhoto src={bg} durationFrames={durationFrames} theme={theme} objectPosition="left top" />}
        <NewsGridBackdrop theme={theme} />
        {scene.tag && <BroadcastTag label={scene.tag} accentColor={theme.accentPrimary} />}
        <div style={{ position: "absolute", top: 152, left: 56, right: 60, display: "flex", alignItems: "center", gap: 24 }}>
          {hero && (
            <div style={{ width: 152, height: 152, borderRadius: 24, overflow: "hidden", border: `3px solid ${theme.accentPrimary}`, flexShrink: 0 }}>
              <Img src={staticFile(hero)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 18%" }} />
            </div>
          )}
          <div>
            <div style={{ color: theme.accentPrimary, fontSize: 19, fontWeight: 800, letterSpacing: 2.4 }}>{scene.heroSubcaption}</div>
            <div style={{ color: COMMON_COLORS.white, fontSize: 46, fontWeight: 900, marginTop: 4 }}>{scene.title}</div>
            {scene.subtitle && <div style={{ color: COMMON_COLORS.cyan, fontSize: 22, fontWeight: 700, marginTop: 4 }}>{scene.subtitle}</div>}
          </div>
        </div>
        <div style={{ position: "absolute", top: 348, left: 56, right: 64, display: "flex", flexDirection: "column", gap: 16 }}>
          {(scene.milestones ?? []).map((m, i) => {
            const s = spring({ frame: frame - (12 + i * 24), fps, config: { damping: 16, stiffness: 135 } });
            const isLast = i === (scene.milestones?.length ?? 1) - 1;
            return (
              <div key={m.year} style={{ display: "flex", alignItems: "center", gap: 22, opacity: s, transform: `translateX(${interpolate(s, [0, 1], [30, 0])}px)` }}>
                <div style={{ minWidth: 146, padding: "14px 12px", borderRadius: 14, background: isLast ? COMMON_COLORS.gold : theme.cardBg, border: `1.5px solid ${theme.accentPrimary}`, textAlign: "center", fontSize: 24, fontWeight: 900, color: isLast ? theme.baseBg : COMMON_COLORS.white }}>{m.year}</div>
                <div style={{ flex: 1, background: theme.cardBg, borderLeft: `4px solid ${theme.accentPrimary}`, borderRadius: 14, padding: "14px 20px" }}>
                  <div style={{ color: theme.accentPrimary, fontSize: 17, fontWeight: 800, letterSpacing: 1.8 }}>{m.title}</div>
                  <div style={{ color: COMMON_COLORS.white, fontSize: 25, fontWeight: 700, marginTop: 3 }}>{m.desc}</div>
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    );
  }

  /* ---------- STATIC GK ---------- */
  if (scene.template === "static_gk") {
    const bg = resolveSrc(assetMap, scene.bgAsset);
    const flag = resolveSrc(assetMap, scene.accentAsset);
    return (
      <AbsoluteFill style={{ backgroundColor: theme.baseBg }}>
        {bg && <KenBurnsPhoto src={bg} durationFrames={durationFrames} theme={theme} />}
        <NewsGridBackdrop theme={theme} />
        {scene.tag && <BroadcastTag label={scene.tag} accentColor={theme.accentPrimary} />}
        <div style={{ position: "absolute", top: 162, left: 56, right: 60, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ color: theme.accentPrimary, fontSize: 22, fontWeight: 800, letterSpacing: 2.6 }}>{scene.subtitle || "EXAM ESSENTIALS"}</div>
            <div style={{ color: COMMON_COLORS.white, fontSize: 52, fontWeight: 900, marginTop: 4 }}>{scene.title}</div>
          </div>
          {flag && (
            <div style={{ width: 148, height: 100, borderRadius: 14, overflow: "hidden", border: "2px solid rgba(255,255,255,0.75)" }}>
              <Img src={staticFile(flag)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
          )}
        </div>
        <div style={{ position: "absolute", top: 326, left: 56, right: 60, display: "flex", flexDirection: "column", gap: 26 }}>
          {(scene.facts ?? []).map((f, idx) => {
            const imgSrc = resolveSrc(assetMap, f.asset);
            const s = spring({ frame: frame - (10 + idx * 22), fps, config: { damping: 16, stiffness: 120 } });
            return (
              <div key={f.label} style={{ display: "flex", alignItems: "center", gap: 24, background: theme.cardBg, border: `2px solid ${theme.cardBorder}`, borderRadius: 24, padding: 20, opacity: s, transform: `translateY(${interpolate(s, [0, 1], [28, 0])}px)` }}>
                {imgSrc && <Img src={staticFile(imgSrc)} style={{ width: 152, height: 142, borderRadius: 16, objectFit: "cover", objectPosition: "top center", flexShrink: 0, border: `1.5px solid ${theme.accentPrimary}` }} />}
                <div>
                  <div style={{ color: COMMON_COLORS.cyan, fontSize: 20, fontWeight: 800, letterSpacing: 2.4 }}>{f.label}</div>
                  <div style={{ color: theme.accentPrimary, fontSize: 38, fontWeight: 900, marginTop: 6 }}>{f.value}</div>
                  <div style={{ color: COMMON_COLORS.slateLight, fontSize: 20, fontWeight: 600, marginTop: 6 }}>{f.sub}</div>
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    );
  }

  /* ---------- CLOSING CTA ---------- */
  const bg = resolveSrc(assetMap, scene.bgAsset);
  const pulse = 1 + 0.035 * Math.sin((frame / fps) * Math.PI * 2.2);
  return (
    <AbsoluteFill style={{ backgroundColor: theme.baseBg }}>
      {bg && <KenBurnsPhoto src={bg} durationFrames={durationFrames} theme={theme} />}
      <NewsGridBackdrop theme={theme} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 220, gap: 32 }}>
        <BrandLogo variant="dark" height={124} shadow brand={kit} />
        <AccentDivider width={280} delay={12} color={theme.accentPrimary} />
        <div style={{ textAlign: "center", padding: "0 60px" }}>
          <div style={{ fontSize: 50, fontWeight: 900, color: COMMON_COLORS.white, letterSpacing: 1.5 }}>{scene.title || kit.followTitle || "FOLLOW CAREERSCLOUD"}</div>
          <div style={{ fontSize: 36, fontWeight: 800, color: theme.accentSecondary, letterSpacing: 2.2, marginTop: 10 }}>{scene.ctaText || kit.ctaText || "FOR MORE CURRENT AFFAIRS"}</div>
        </div>
        <div style={{ marginTop: 12, padding: "16px 46px", borderRadius: 999, background: `linear-gradient(90deg, ${COMMON_COLORS.gold}, ${COMMON_COLORS.goldDeep})`, color: theme.baseBg, fontSize: 28, fontWeight: 900, letterSpacing: 2.6, transform: `scale(${pulse})` }}>
          {scene.ctaButton || kit.ctaButton || "SUBSCRIBE • LIKE • SHARE"}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
