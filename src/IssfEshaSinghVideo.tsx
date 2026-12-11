import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { ISSF_TIMELINE } from "./data/issfTimeline";
import { ISSF_COLORS } from "./theme/issfPalette";
import { IssfBroadcastHeader, IssfSubtitleLayer } from "./components/IssfComponents";
import { Scene01_Intro } from "./scenes/issf/Scene01_Intro";
import { Scene02_Achievement } from "./scenes/issf/Scene02_Achievement";
import { Scene03_Highlights } from "./scenes/issf/Scene03_Highlights";
import { Scene04_Winners } from "./scenes/issf/Scene04_Winners";
import { Scene05_About } from "./scenes/issf/Scene05_About";
import { Scene06_Closing } from "./scenes/issf/Scene06_Closing";

export const IssfEshaSinghVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progress = interpolate(frame, [0, durationInFrames], [0, 100], {
    extrapolateRight: "clamp",
  });

  const { scenes } = ISSF_TIMELINE;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: ISSF_COLORS.navyDeep,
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
        <Scene02_Achievement />
      </Sequence>

      <Sequence
        from={scenes.scene3.startFrame}
        durationInFrames={scenes.scene3.endFrame - scenes.scene3.startFrame}
      >
        <Scene03_Highlights />
      </Sequence>

      <Sequence
        from={scenes.scene4.startFrame}
        durationInFrames={scenes.scene4.endFrame - scenes.scene4.startFrame}
      >
        <Scene04_Winners />
      </Sequence>

      <Sequence
        from={scenes.scene5.startFrame}
        durationInFrames={scenes.scene5.endFrame - scenes.scene5.startFrame}
      >
        <Scene05_About />
      </Sequence>

      <Sequence
        from={scenes.scene6.startFrame}
        durationInFrames={scenes.scene6.endFrame - scenes.scene6.startFrame}
      >
        <Scene06_Closing />
      </Sequence>

      <IssfBroadcastHeader />
      <IssfSubtitleLayer />

      {/* Bottom Progress Bar */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 8,
          backgroundColor: "rgba(255,255,255,0.14)",
          zIndex: 70,
        }}
      >
        <div
          style={{
            width: `${progress}%`,
            height: "100%",
            background: `linear-gradient(90deg, ${ISSF_COLORS.navyLight}, ${ISSF_COLORS.gold}, ${ISSF_COLORS.goldBright}, ${ISSF_COLORS.white})`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
