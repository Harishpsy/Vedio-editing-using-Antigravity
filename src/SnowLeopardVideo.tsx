import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { SNOW_LEOPARD_TIMELINE } from "./data/snowLeopardTimeline";
import { SNOW_COLORS } from "./theme/snowLeopardPalette";
import { CurrentAffairsWatermark, SnowSubtitleLayer } from "./components/SnowLeopardComponents";
import { Scene1_Opening } from "./scenes/snow_leopard/Scene1_Opening";
import { Scene2_IUCNAssessment } from "./scenes/snow_leopard/Scene2_IUCNAssessment";
import { Scene3_KeyFindings } from "./scenes/snow_leopard/Scene3_KeyFindings";
import { Scene4_ClimateRisk } from "./scenes/snow_leopard/Scene4_ClimateRisk";
import { Scene5_MajorThreats } from "./scenes/snow_leopard/Scene5_MajorThreats";
import { Scene6_IndiaProtection } from "./scenes/snow_leopard/Scene6_IndiaProtection";
import { Scene7_Closing } from "./scenes/snow_leopard/Scene7_Closing";

export const SnowLeopardVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progress = interpolate(frame, [0, durationInFrames], [0, 100], {
    extrapolateRight: "clamp",
  });

  const { scenes } = SNOW_LEOPARD_TIMELINE;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: SNOW_COLORS.nightSky,
        WebkitFontSmoothing: "antialiased",
        textRendering: "geometricPrecision",
      }}
    >
      <Sequence
        from={scenes.scene1.startFrame}
        durationInFrames={scenes.scene1.endFrame - scenes.scene1.startFrame}
      >
        <Scene1_Opening />
      </Sequence>

      <Sequence
        from={scenes.scene2.startFrame}
        durationInFrames={scenes.scene2.endFrame - scenes.scene2.startFrame}
      >
        <Scene2_IUCNAssessment />
      </Sequence>

      <Sequence
        from={scenes.scene3.startFrame}
        durationInFrames={scenes.scene3.endFrame - scenes.scene3.startFrame}
      >
        <Scene3_KeyFindings />
      </Sequence>

      <Sequence
        from={scenes.scene4.startFrame}
        durationInFrames={scenes.scene4.endFrame - scenes.scene4.startFrame}
      >
        <Scene4_ClimateRisk />
      </Sequence>

      <Sequence
        from={scenes.scene5.startFrame}
        durationInFrames={scenes.scene5.endFrame - scenes.scene5.startFrame}
      >
        <Scene5_MajorThreats />
      </Sequence>

      <Sequence
        from={scenes.scene6.startFrame}
        durationInFrames={scenes.scene6.endFrame - scenes.scene6.startFrame}
      >
        <Scene6_IndiaProtection />
      </Sequence>

      <Sequence
        from={scenes.scene7.startFrame}
        durationInFrames={scenes.scene7.endFrame - scenes.scene7.startFrame}
      >
        <Scene7_Closing />
      </Sequence>

      <CurrentAffairsWatermark />
      <SnowSubtitleLayer />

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
            background: `linear-gradient(90deg, ${SNOW_COLORS.iceCyan}, ${SNOW_COLORS.goldLight})`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
