import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { BrandLogo } from "./components/BrandLogo";
import { ProgressiveSubtitles, SubtitleChunk } from "./components/common/DocumentaryPrimitives";
import { RenderSceneTemplate, SceneData } from "./components/common/SceneTemplates";
import { BrandKit, resolveBrand } from "./theme/brandKit";
import { COMMON_FONTS, SCENE_THEMES, SceneThemeKey } from "./theme/sceneThemes";

export interface DynamicVideoProps extends Record<string, unknown> {
  spec: {
    slug: string;
    title: string;
    fps?: number;
    width?: number;
    height?: number;
    scenes: SceneData[];
    brand?: BrandKit;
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
    title: "CareersCloud Current Affairs",
    fps: 30,
    scenes: [
      {
        id: "intro",
        template: "intro",
        theme: "sunrise_heritage",
        title: "CURRENT AFFAIRS",
        subtitle: "EXPLAINED",
      },
      {
        id: "closing",
        template: "closing",
        theme: "closing_finale",
        title: "FOLLOW CAREERSCLOUD",
        ctaText: "FOR MORE CURRENT AFFAIRS",
      },
    ],
  },
  assetMap: {},
  audioManifest: {
    fps: 30,
    totalSeconds: 8,
    totalFrames: 240,
    scenes: {
      intro: { startFrame: 0, endFrame: 120, durationFrames: 120 },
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
  const brand = resolveBrand(spec.brand);
  return (
    <AbsoluteFill style={{ backgroundColor: "#111318", fontFamily: COMMON_FONTS.heading }}>
      {spec.scenes.map((scene) => {
        const win = audioManifest.scenes[scene.id];
        if (!win) return null;
        const theme =
          SCENE_THEMES[scene.theme as SceneThemeKey] ?? SCENE_THEMES.breaking_news;
        return (
          <Sequence
            key={scene.id}
            from={win.startFrame}
            durationInFrames={Math.max(1, win.durationFrames)}
          >
            <RenderSceneTemplate
              scene={scene}
              theme={theme}
              assetMap={assetMap}
              durationFrames={Math.max(1, win.durationFrames)}
              brand={brand}
            />
          </Sequence>
        );
      })}

      {/* Brand logo — continuously visible in top-right corner */}
      <div
        style={{
          position: "absolute",
          top: 44,
          right: 44,
          zIndex: 100,
          pointerEvents: "none",
          filter: "drop-shadow(0 6px 18px rgba(0,0,0,0.85))",
        }}
      >
        <BrandLogo variant="dark" width={205} shadow={false} brand={brand} />
      </div>

      {/* Central Instagram-safe progressive word-by-word subtitles */}
      <ProgressiveSubtitles chunks={audioManifest.subtitleChunks ?? []} topPx={1215} />
    </AbsoluteFill>
  );
};
