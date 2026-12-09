import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { DEFENCE_TIMELINE } from "./data/defenceTimeline";
import { DEFENCE_COLORS } from "./theme/defencePalette";
import { DefenceSubtitleLayer, DefenceWatermark } from "./components/DefenceComponents";
import { Scene01_Intro } from "./scenes/defence/Scene01_Intro";
import { Scene02_Inauguration } from "./scenes/defence/Scene02_Inauguration";
import { Scene03_WindTunnels } from "./scenes/defence/Scene03_WindTunnels";
import { Scene04_SrijanInnovation } from "./scenes/defence/Scene04_SrijanInnovation";
import { Scene05_ProductionExports } from "./scenes/defence/Scene05_ProductionExports";
import { Scene06_Ending } from "./scenes/defence/Scene06_Ending";

export const DefenceVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progress = interpolate(frame, [0, durationInFrames], [0, 100], {
    extrapolateRight: "clamp",
  });

  const { scenes } = DEFENCE_TIMELINE;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: DEFENCE_COLORS.obsidian,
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
        <Scene02_Inauguration />
      </Sequence>

      <Sequence
        from={scenes.scene3.startFrame}
        durationInFrames={scenes.scene3.endFrame - scenes.scene3.startFrame}
      >
        <Scene03_WindTunnels />
      </Sequence>

      <Sequence
        from={scenes.scene4.startFrame}
        durationInFrames={scenes.scene4.endFrame - scenes.scene4.startFrame}
      >
        <Scene04_SrijanInnovation />
      </Sequence>

      <Sequence
        from={scenes.scene5.startFrame}
        durationInFrames={scenes.scene5.endFrame - scenes.scene5.startFrame}
      >
        <Scene05_ProductionExports />
      </Sequence>

      <Sequence
        from={scenes.scene6.startFrame}
        durationInFrames={scenes.scene6.endFrame - scenes.scene6.startFrame}
      >
        <Scene06_Ending />
      </Sequence>

      <DefenceSubtitleLayer />
      <DefenceWatermark />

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
            background: `linear-gradient(90deg, ${DEFENCE_COLORS.cyan}, ${DEFENCE_COLORS.goldLight})`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
