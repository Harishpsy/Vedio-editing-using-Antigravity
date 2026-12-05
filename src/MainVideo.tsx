import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { TIMELINE } from "./data/timeline";
import { BRAND } from "./components/BrandIdentity";
import { SubtitleLayer } from "./components/SubtitleLayer";
import { BackgroundMusic } from "./components/BackgroundMusic";
import { IntroScene } from "./scenes/IntroScene";
import { ProfileScene } from "./scenes/ProfileScene";
import { ParliamentaryScene } from "./scenes/ParliamentaryScene";
import { CoalitionScene } from "./scenes/CoalitionScene";
import { CareerTimelineScene } from "./scenes/CareerTimelineScene";
import { SwedenStaticGKScene } from "./scenes/SwedenStaticGKScene";
import { OutroScene } from "./scenes/OutroScene";

export const MainVideo: React.FC<{ includeAudio?: boolean }> = ({
  includeAudio = true,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progress = interpolate(frame, [0, durationInFrames], [0, 100], {
    extrapolateRight: "clamp",
  });

  const { scenes } = TIMELINE;

  return (
    <AbsoluteFill style={{ backgroundColor: BRAND.colors.navyDeep }}>
      {includeAudio && <BackgroundMusic />}

      <Sequence
        from={scenes.intro.startFrame}
        durationInFrames={scenes.intro.endFrame - scenes.intro.startFrame}
      >
        <IntroScene />
      </Sequence>

      <Sequence
        from={scenes.profile.startFrame}
        durationInFrames={scenes.profile.endFrame - scenes.profile.startFrame}
      >
        <ProfileScene />
      </Sequence>

      <Sequence
        from={scenes.parliamentary.startFrame}
        durationInFrames={
          scenes.parliamentary.endFrame - scenes.parliamentary.startFrame
        }
      >
        <ParliamentaryScene />
      </Sequence>

      <Sequence
        from={scenes.coalition.startFrame}
        durationInFrames={scenes.coalition.endFrame - scenes.coalition.startFrame}
      >
        <CoalitionScene />
      </Sequence>

      <Sequence
        from={scenes.career.startFrame}
        durationInFrames={scenes.career.endFrame - scenes.career.startFrame}
      >
        <CareerTimelineScene />
      </Sequence>

      <Sequence
        from={scenes.sweden_gk.startFrame}
        durationInFrames={scenes.sweden_gk.endFrame - scenes.sweden_gk.startFrame}
      >
        <SwedenStaticGKScene />
      </Sequence>

      <Sequence
        from={scenes.outro.startFrame}
        durationInFrames={scenes.outro.endFrame - scenes.outro.startFrame}
      >
        <OutroScene />
      </Sequence>

      <SubtitleLayer />

      {/* Top gold progress bar */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: `${progress}%`,
          height: 6,
          background: `linear-gradient(90deg, ${BRAND.colors.gold} 0%, ${BRAND.colors.goldLight} 100%)`,
          zIndex: 50,
        }}
      />
    </AbsoluteFill>
  );
};
