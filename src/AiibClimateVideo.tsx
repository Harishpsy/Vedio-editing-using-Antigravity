import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { AIIB_TIMELINE } from "./data/aiibTimeline";
import { AIIB_COLORS } from "./theme/aiibPalette";
import { AiibBroadcastHeader, AiibSubtitleLayer } from "./components/AiibComponents";
import { Scene01_Intro } from "./scenes/aiib/Scene01_Intro";
import { Scene02_Overview } from "./scenes/aiib/Scene02_Overview";
import { Scene03_Allocations } from "./scenes/aiib/Scene03_Allocations";
import { Scene04_FocusAreas } from "./scenes/aiib/Scene04_FocusAreas";
import { Scene05_AboutOutro } from "./scenes/aiib/Scene05_AboutOutro";

export const AiibClimateVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progress = interpolate(frame, [0, durationInFrames], [0, 100], {
    extrapolateRight: "clamp",
  });

  const { scenes } = AIIB_TIMELINE;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: AIIB_COLORS.forestDeep,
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
        <Scene02_Overview />
      </Sequence>

      <Sequence
        from={scenes.scene3.startFrame}
        durationInFrames={scenes.scene3.endFrame - scenes.scene3.startFrame}
      >
        <Scene03_Allocations />
      </Sequence>

      <Sequence
        from={scenes.scene4.startFrame}
        durationInFrames={scenes.scene4.endFrame - scenes.scene4.startFrame}
      >
        <Scene04_FocusAreas />
      </Sequence>

      <Sequence
        from={scenes.scene5.startFrame}
        durationInFrames={scenes.scene5.endFrame - scenes.scene5.startFrame}
      >
        <Scene05_AboutOutro />
      </Sequence>

      <AiibBroadcastHeader />
      <AiibSubtitleLayer />

      {/* Bottom Progress Bar */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 8,
          backgroundColor: "rgba(255,255,255,0.12)",
          zIndex: 70,
        }}
      >
        <div
          style={{
            width: `${progress}%`,
            height: "100%",
            background: `linear-gradient(90deg, ${AIIB_COLORS.emeraldGlow}, ${AIIB_COLORS.skyBright}, ${AIIB_COLORS.goldBright})`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
