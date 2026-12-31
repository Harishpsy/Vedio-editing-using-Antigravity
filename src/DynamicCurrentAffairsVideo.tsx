import React from "react";
import { AbsoluteFill, Img, Sequence, staticFile } from "remotion";
import { BrandLogo } from "./components/BrandLogo";
import {
  BottomChapterBar,
  FilmGrainOverlay,
  ProgressiveSubtitles,
  SceneTransitionShell,
  SubtitleChunk,
} from "./components/common/DocumentaryPrimitives";
import { RenderSceneTemplate, SceneData } from "./components/common/SceneTemplates";
import { REELS_COLORS, REELS_FONTS, REELS_SAFE } from "./theme/reelsTokens";
import { SCENE_THEMES, SceneThemeKey } from "./theme/sceneThemes";

export interface DynamicVideoProps extends Record<string, unknown> {
  spec: {
    slug: string;
    title: string;
    eyebrow?: string;
    heroMetric?: string;
    heroMetricLabel?: string;
    fps?: number;
    scenes: SceneData[];
  };
  assetMap: Record<string, string>;
  audioManifest: {
    fps: number;
    totalSeconds: number;
    totalFrames: number;
    scenes: Record<
      string,
      {
        startFrame: number;
        endFrame: number;
        durationFrames: number;
      }
    >;
    subtitleChunks: SubtitleChunk[];
  };
}

export const DEFAULT_DYNAMIC_PROPS: DynamicVideoProps = {
  spec: {
    slug: "template",
    title: "CareersCloud Reel Template",
    eyebrow: "INDIA • REPORT 2026",
    heroMetric: "0.89",
    heroMetricLabel: "TOP SCORE",
    fps: 30,
    scenes: [
      {
        id: "scene1",
        template: "intro",
        theme: "sunrise_heritage",
        title: "CAREERSCLOUD REEL",
        subtitle: "TOPIC-FIRST INTRO",
      },
      {
        id: "closing",
        template: "closing",
        theme: "closing_finale",
        title: "FOLLOW CAREERSCLOUD",
        ctaText: "FOR MORE CURRENT AFFAIRS",
        ctaButton: "SAVE FOR EXAM REVISION",
      },
    ],
  },
  assetMap: {},
  audioManifest: {
    fps: 30,
    totalSeconds: 8,
    totalFrames: 240,
    scenes: {
      scene1: { startFrame: 0, endFrame: 120, durationFrames: 120 },
      closing: { startFrame: 120, endFrame: 240, durationFrames: 120 },
    },
    subtitleChunks: [],
  },
};

export const DynamicCurrentAffairsVideo: React.FC<DynamicVideoProps> = ({
  spec,
  assetMap,
  audioManifest,
}) => {
  const boundaries = spec.scenes
    .map((sc) => audioManifest.scenes[sc.id]?.startFrame ?? 0)
    .filter((f) => f > 0);

  return (
    <AbsoluteFill style={{ backgroundColor: "#111318", fontFamily: REELS_FONTS.display }}>
      {spec.scenes.map((scene) => {
        const win = audioManifest.scenes[scene.id];
        if (!win) return null;
        const theme = SCENE_THEMES[scene.theme as SceneThemeKey] ?? SCENE_THEMES.breaking_news;
        const dur = Math.max(1, win.durationFrames);
        return (
          <Sequence key={scene.id} from={win.startFrame} durationInFrames={dur}>
            <SceneTransitionShell durationFrames={dur} fadeFrames={9}>
              <RenderSceneTemplate
                scene={scene}
                theme={theme}
                assetMap={assetMap}
                durationFrames={dur}
                eyebrowFallback={spec.eyebrow}
                heroMetricFallback={spec.heroMetric}
                heroMetricLabelFallback={spec.heroMetricLabel}
              />
            </SceneTransitionShell>
          </Sequence>
        );
      })}

      {/* Subtle documentary film grain rendered beneath subtitles */}
      <FilmGrainOverlay opacity={0.036} />

      {/* Lowered Instagram-safe 5-color progressive word-by-word subtitles at top: 1490px */}
      <ProgressiveSubtitles chunks={audioManifest.subtitleChunks ?? []} topPx={REELS_SAFE.subtitleTop} />

      {/* Bottom timeline progress bar with scene chapter ticks */}
      <BottomChapterBar totalFrames={Math.max(1, audioManifest.totalFrames)} sceneBoundaries={boundaries} />
    </AbsoluteFill>
  );
};

/**
 * Companion 1080×1920 Instagram Reels Cover Thumbnail (<Still>).
 * All key branding, headline, and hero metric stay strictly inside the center 1:1 (1080×1080)
 * and 4:5 (1080×1350) profile-grid crop zone!
 */
export const DynamicThumbnail: React.FC<DynamicVideoProps> = ({ spec, assetMap }) => {
  const firstScene = spec.scenes[0];
  const bgKey =
    firstScene?.bgAsset ||
    firstScene?.bgAssets?.[0] ||
    spec.scenes.find((s) => s.heroAsset)?.heroAsset ||
    Object.keys(assetMap)[0];
  const bgSrc = bgKey ? assetMap[bgKey] : undefined;
  const eyebrow = firstScene?.eyebrow || spec.eyebrow || "CURRENT AFFAIRS";
  const metric = firstScene?.heroMetric || spec.heroMetric;
  const metricLabel = firstScene?.heroMetricLabel || spec.heroMetricLabel;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0E1014", fontFamily: REELS_FONTS.display }}>
      {bgSrc && (
        <Img
          src={staticFile(bgSrc)}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: "brightness(0.54) contrast(1.12) saturate(1.16)",
          }}
        />
      )}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 48%, rgba(252,211,77,0.18) 0%, rgba(10,12,16,0.72) 60%, rgba(10,12,16,0.92) 100%)",
        }}
      />

      {/* Center 1:1 safe zone: y=420..1500, x=116..964 */}
      <div
        style={{
          position: "absolute",
          top: 430,
          left: REELS_SAFE.left,
          right: REELS_SAFE.right,
          height: 1060,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 28,
          textAlign: "center",
        }}
      >
        <BrandLogo variant="dark" height={128} shadow />
        <div style={{ fontSize: 28, fontWeight: 900, letterSpacing: 3.2, color: REELS_COLORS.cyan, textTransform: "uppercase" }}>
          {eyebrow}
        </div>
        <div style={{ fontSize: 70, fontWeight: 900, lineHeight: 1.06, color: REELS_COLORS.white, textShadow: "0 8px 30px rgba(0,0,0,0.9)" }}>
          {firstScene?.title || spec.title}
        </div>
        {firstScene?.subtitle && (
          <div style={{ fontSize: 44, fontWeight: 900, lineHeight: 1.15, color: REELS_COLORS.gold, textShadow: "0 6px 24px rgba(0,0,0,0.9)" }}>
            {firstScene.subtitle}
          </div>
        )}
        {metric && (
          <div
            style={{
              marginTop: 12,
              padding: "20px 46px",
              borderRadius: 24,
              background: "rgba(12,16,22,0.86)",
              border: `2.5px solid ${REELS_COLORS.gold}`,
              boxShadow: "0 16px 40px rgba(0,0,0,0.68)",
            }}
          >
            <div style={{ fontSize: 92, fontWeight: 900, color: REELS_COLORS.gold, lineHeight: 1 }}>{metric}</div>
            {metricLabel && (
              <div style={{ fontSize: 24, fontWeight: 800, color: REELS_COLORS.ivory, letterSpacing: 2.2, marginTop: 8, textTransform: "uppercase" }}>
                {metricLabel}
              </div>
            )}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
