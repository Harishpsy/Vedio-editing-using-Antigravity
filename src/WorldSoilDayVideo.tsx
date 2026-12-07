import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { SOIL_TIMELINE } from "./data/soilTimeline";
import { SOIL_COLORS } from "./theme/soilPalette";
import { CareersCloudWatermark, SoilSubtitleLayer } from "./components/SoilComponents";
import { SoilIntroScene } from "./scenes/soil/SoilIntroScene";
import { SoilThemeScene } from "./scenes/soil/SoilThemeScene";
import { SoilOverviewScene } from "./scenes/soil/SoilOverviewScene";
import { SoilBackgroundScene } from "./scenes/soil/SoilBackgroundScene";
import { SoilCelebrationScene } from "./scenes/soil/SoilCelebrationScene";
import { SoilAwardsScene } from "./scenes/soil/SoilAwardsScene";
import { SoilFaoScene } from "./scenes/soil/SoilFaoScene";
import { SoilClosingScene } from "./scenes/soil/SoilClosingScene";

export const WorldSoilDayVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progress = interpolate(frame, [0, durationInFrames], [0, 100], {
    extrapolateRight: "clamp",
  });

  const { scenes } = SOIL_TIMELINE;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: SOIL_COLORS.earthDark,
        WebkitFontSmoothing: "antialiased",
        textRendering: "geometricPrecision",
      }}
    >
      <Sequence
        from={scenes.intro.startFrame}
        durationInFrames={scenes.intro.endFrame - scenes.intro.startFrame}
      >
        <SoilIntroScene />
      </Sequence>

      <Sequence
        from={scenes.theme.startFrame}
        durationInFrames={scenes.theme.endFrame - scenes.theme.startFrame}
      >
        <SoilThemeScene />
      </Sequence>

      <Sequence
        from={scenes.overview.startFrame}
        durationInFrames={scenes.overview.endFrame - scenes.overview.startFrame}
      >
        <SoilOverviewScene />
      </Sequence>

      <Sequence
        from={scenes.background.startFrame}
        durationInFrames={scenes.background.endFrame - scenes.background.startFrame}
      >
        <SoilBackgroundScene />
      </Sequence>

      <Sequence
        from={scenes.celebration.startFrame}
        durationInFrames={scenes.celebration.endFrame - scenes.celebration.startFrame}
      >
        <SoilCelebrationScene />
      </Sequence>

      <Sequence
        from={scenes.awards.startFrame}
        durationInFrames={scenes.awards.endFrame - scenes.awards.startFrame}
      >
        <SoilAwardsScene />
      </Sequence>

      <Sequence
        from={scenes.fao.startFrame}
        durationInFrames={scenes.fao.endFrame - scenes.fao.startFrame}
      >
        <SoilFaoScene />
      </Sequence>

      <Sequence
        from={scenes.closing.startFrame}
        durationInFrames={scenes.closing.endFrame - scenes.closing.startFrame}
      >
        <SoilClosingScene />
      </Sequence>

      <SoilSubtitleLayer />
      <CareersCloudWatermark />

      {/* Bottom Progress Bar */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 8,
          backgroundColor: "rgba(255,255,255,0.12)",
          zIndex: 50,
        }}
      >
        <div
          style={{
            width: `${progress}%`,
            height: "100%",
            background: `linear-gradient(90deg, ${SOIL_COLORS.greenSprout}, ${SOIL_COLORS.goldLight})`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
