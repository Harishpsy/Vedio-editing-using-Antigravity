import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { BHUTAN_MALARIA_TIMELINE } from "./data/bhutanMalariaTimeline";
import { DIPLO_COLORS } from "./theme/diplomacyPalette";
import { BhutanBroadcastHeader, BhutanSubtitleLayer } from "./components/BhutanMalariaComponents";
import { Scene01_Intro } from "./scenes/bhutan_malaria/Scene01_Intro";
import { Scene02_NewsIntro } from "./scenes/bhutan_malaria/Scene02_NewsIntro";
import { Scene03_Overview } from "./scenes/bhutan_malaria/Scene03_Overview";
import { Scene04_Collaboration } from "./scenes/bhutan_malaria/Scene04_Collaboration";
import { Scene05_Timeline } from "./scenes/bhutan_malaria/Scene05_Timeline";
import { Scene06_ResponsePlan } from "./scenes/bhutan_malaria/Scene06_ResponsePlan";
import { Scene07_AboutMalaria } from "./scenes/bhutan_malaria/Scene07_AboutMalaria";
import { Scene08_AboutWHO } from "./scenes/bhutan_malaria/Scene08_AboutWHO";
import { Scene09_Closing } from "./scenes/bhutan_malaria/Scene09_Closing";

export const BhutanMalariaVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progress = interpolate(frame, [0, durationInFrames], [0, 100], { extrapolateRight: "clamp" });
  const { scenes } = BHUTAN_MALARIA_TIMELINE;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#041E15",
        WebkitFontSmoothing: "antialiased",
        textRendering: "geometricPrecision",
      }}
    >
      <Sequence from={scenes.scene1.startFrame} durationInFrames={scenes.scene1.endFrame - scenes.scene1.startFrame}>
        <Scene01_Intro />
      </Sequence>
      <Sequence from={scenes.scene2.startFrame} durationInFrames={scenes.scene2.endFrame - scenes.scene2.startFrame}>
        <Scene02_NewsIntro />
      </Sequence>
      <Sequence from={scenes.scene3.startFrame} durationInFrames={scenes.scene3.endFrame - scenes.scene3.startFrame}>
        <Scene03_Overview />
      </Sequence>
      <Sequence from={scenes.scene4.startFrame} durationInFrames={scenes.scene4.endFrame - scenes.scene4.startFrame}>
        <Scene04_Collaboration />
      </Sequence>
      <Sequence from={scenes.scene5.startFrame} durationInFrames={scenes.scene5.endFrame - scenes.scene5.startFrame}>
        <Scene05_Timeline />
      </Sequence>
      <Sequence from={scenes.scene6.startFrame} durationInFrames={scenes.scene6.endFrame - scenes.scene6.startFrame}>
        <Scene06_ResponsePlan />
      </Sequence>
      <Sequence from={scenes.scene7.startFrame} durationInFrames={scenes.scene7.endFrame - scenes.scene7.startFrame}>
        <Scene07_AboutMalaria />
      </Sequence>
      <Sequence from={scenes.scene8.startFrame} durationInFrames={scenes.scene8.endFrame - scenes.scene8.startFrame}>
        <Scene08_AboutWHO />
      </Sequence>
      <Sequence from={scenes.scene9.startFrame} durationInFrames={scenes.scene9.endFrame - scenes.scene9.startFrame}>
        <Scene09_Closing />
      </Sequence>

      <BhutanBroadcastHeader />
      <BhutanSubtitleLayer />

      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 8, backgroundColor: "rgba(255,255,255,0.14)", zIndex: 85 }}>
        <div
          style={{
            width: `${progress}%`,
            height: "100%",
            background: `linear-gradient(90deg, #34D399, ${DIPLO_COLORS.goldBright}, #38BDF8)`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
