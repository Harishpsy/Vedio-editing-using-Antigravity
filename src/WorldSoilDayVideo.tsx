import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { SOIL_TIMELINE } from "./data/soilTimeline";
import { SOIL_COLORS } from "./theme/soilPalette";
import { CareersCloudWatermark, SoilSubtitleLayer } from "./components/SoilComponents";
import { SoilScene0_IntroHook } from "./scenes/soil/SoilScene0_IntroHook";
import { SoilScene1_Intro } from "./scenes/soil/SoilScene1_Intro";
import { SoilScene2_Comparison } from "./scenes/soil/SoilScene2_Comparison";
import { SoilScene3_Celebration } from "./scenes/soil/SoilScene3_Celebration";
import { SoilScene4_Awards } from "./scenes/soil/SoilScene4_Awards";
import { SoilScene5_FAO } from "./scenes/soil/SoilScene5_FAO";
import { SoilScene6_Closing } from "./scenes/soil/SoilScene6_Closing";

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
        <SoilScene0_IntroHook />
      </Sequence>

      <Sequence
        from={scenes.scene1.startFrame}
        durationInFrames={scenes.scene1.endFrame - scenes.scene1.startFrame}
      >
        <SoilScene1_Intro />
      </Sequence>

      <Sequence
        from={scenes.scene2.startFrame}
        durationInFrames={scenes.scene2.endFrame - scenes.scene2.startFrame}
      >
        <SoilScene2_Comparison />
      </Sequence>

      <Sequence
        from={scenes.scene3.startFrame}
        durationInFrames={scenes.scene3.endFrame - scenes.scene3.startFrame}
      >
        <SoilScene3_Celebration />
      </Sequence>

      <Sequence
        from={scenes.scene4.startFrame}
        durationInFrames={scenes.scene4.endFrame - scenes.scene4.startFrame}
      >
        <SoilScene4_Awards />
      </Sequence>

      <Sequence
        from={scenes.scene5.startFrame}
        durationInFrames={scenes.scene5.endFrame - scenes.scene5.startFrame}
      >
        <SoilScene5_FAO />
      </Sequence>

      <Sequence
        from={scenes.scene6.startFrame}
        durationInFrames={scenes.scene6.endFrame - scenes.scene6.startFrame}
      >
        <SoilScene6_Closing />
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
