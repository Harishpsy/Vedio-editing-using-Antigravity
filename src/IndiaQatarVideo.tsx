import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { INDIA_QATAR_TIMELINE } from "./data/indiaQatarTimeline";
import { DIPLO_COLORS } from "./theme/diplomacyPalette";
import {
  QatarBroadcastHeader,
  QatarSubtitleLayer,
  QATAR_ACCENTS,
} from "./components/IndiaQatarComponents";
import { Scene01_Intro } from "./scenes/india_qatar/Scene01_Intro";
import { Scene02_NewsIntro } from "./scenes/india_qatar/Scene02_NewsIntro";
import { Scene03_Overview } from "./scenes/india_qatar/Scene03_Overview";
import { Scene04_CoChairs } from "./scenes/india_qatar/Scene04_CoChairs";
import { Scene05_KeyDevelopments } from "./scenes/india_qatar/Scene05_KeyDevelopments";
import { Scene06_Relations } from "./scenes/india_qatar/Scene06_Relations";
import { Scene07_AboutQatar } from "./scenes/india_qatar/Scene07_AboutQatar";
import { Scene08_Closing } from "./scenes/india_qatar/Scene08_Closing";

export const IndiaQatarVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progress = interpolate(frame, [0, durationInFrames], [0, 100], {
    extrapolateRight: "clamp",
  });

  const { scenes } = INDIA_QATAR_TIMELINE;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: DIPLO_COLORS.navyDeep,
        WebkitFontSmoothing: "antialiased",
        textRendering: "geometricPrecision",
      }}
    >
      <Sequence
        from={scenes.scene1.startFrame}
        durationInFrames={scenes.scene1.endFrame - scenes.scene1.startFrame}
      >
        <Scene01_Intro />
      </Sequence>

      <Sequence
        from={scenes.scene2.startFrame}
        durationInFrames={scenes.scene2.endFrame - scenes.scene2.startFrame}
      >
        <Scene02_NewsIntro />
      </Sequence>

      <Sequence
        from={scenes.scene3.startFrame}
        durationInFrames={scenes.scene3.endFrame - scenes.scene3.startFrame}
      >
        <Scene03_Overview />
      </Sequence>

      <Sequence
        from={scenes.scene4.startFrame}
        durationInFrames={scenes.scene4.endFrame - scenes.scene4.startFrame}
      >
        <Scene04_CoChairs />
      </Sequence>

      <Sequence
        from={scenes.scene5.startFrame}
        durationInFrames={scenes.scene5.endFrame - scenes.scene5.startFrame}
      >
        <Scene05_KeyDevelopments />
      </Sequence>

      <Sequence
        from={scenes.scene6.startFrame}
        durationInFrames={scenes.scene6.endFrame - scenes.scene6.startFrame}
      >
        <Scene06_Relations />
      </Sequence>

      <Sequence
        from={scenes.scene7.startFrame}
        durationInFrames={scenes.scene7.endFrame - scenes.scene7.startFrame}
      >
        <Scene07_AboutQatar />
      </Sequence>

      <Sequence
        from={scenes.scene8.startFrame}
        durationInFrames={scenes.scene8.endFrame - scenes.scene8.startFrame}
      >
        <Scene08_Closing />
      </Sequence>

      {/* Continuous Official CareersCloud Logo in TOP-RIGHT CORNER */}
      <QatarBroadcastHeader />

      {/* Progressive Word-by-Word Subtitles in Instagram-Safe Central Area */}
      <QatarSubtitleLayer />

      {/* Bottom Progress Bar */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 8,
          backgroundColor: "rgba(255,255,255,0.14)",
          zIndex: 85,
        }}
      >
        <div
          style={{
            width: `${progress}%`,
            height: "100%",
            background: `linear-gradient(90deg, ${DIPLO_COLORS.saffron}, ${DIPLO_COLORS.goldBright}, ${QATAR_ACCENTS.cyan}, ${QATAR_ACCENTS.maroon})`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
