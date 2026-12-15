import React from "react";
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame } from "remotion";
import { BrandLogo } from "./components/BrandLogo";
import { ProgressiveSubtitles, SubtitleChunk } from "./components/DholaviraComponents";
import {
  DholaviraScene1Intro,
  DholaviraScene2Headline,
  DholaviraScene3Overview,
  DholaviraScene4IndiaVillages,
  DholaviraScene5Timeline,
  DholaviraScene6Initiative,
  DholaviraScene7Pillars,
  DholaviraScene8AboutUN,
  DholaviraScene9Closing,
} from "./scenes/DholaviraScenes";
import dholaviraManifest from "./data/dholaviraAudioManifest.json";

const FadeTransition: React.FC<{ durationFrames: number; children: React.ReactNode }> = ({
  durationFrames,
  children,
}) => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(frame, [durationFrames - 8, durationFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return <AbsoluteFill style={{ opacity: Math.min(fadeIn, fadeOut) }}>{children}</AbsoluteFill>;
};

export const DholaviraVideo: React.FC = () => {
  const { scenes, subtitleChunks } = dholaviraManifest;

  return (
    <AbsoluteFill style={{ backgroundColor: "#14100B" }}>
      <Sequence from={scenes.scene1.startFrame} durationInFrames={scenes.scene1.durationFrames}>
        <FadeTransition durationFrames={scenes.scene1.durationFrames}>
          <DholaviraScene1Intro durationFrames={scenes.scene1.durationFrames} />
        </FadeTransition>
      </Sequence>

      <Sequence from={scenes.scene2.startFrame} durationInFrames={scenes.scene2.durationFrames}>
        <FadeTransition durationFrames={scenes.scene2.durationFrames}>
          <DholaviraScene2Headline durationFrames={scenes.scene2.durationFrames} />
        </FadeTransition>
      </Sequence>

      <Sequence from={scenes.scene3.startFrame} durationInFrames={scenes.scene3.durationFrames}>
        <FadeTransition durationFrames={scenes.scene3.durationFrames}>
          <DholaviraScene3Overview durationFrames={scenes.scene3.durationFrames} />
        </FadeTransition>
      </Sequence>

      <Sequence from={scenes.scene4.startFrame} durationInFrames={scenes.scene4.durationFrames}>
        <FadeTransition durationFrames={scenes.scene4.durationFrames}>
          <DholaviraScene4IndiaVillages durationFrames={scenes.scene4.durationFrames} />
        </FadeTransition>
      </Sequence>

      <Sequence from={scenes.scene5.startFrame} durationInFrames={scenes.scene5.durationFrames}>
        <FadeTransition durationFrames={scenes.scene5.durationFrames}>
          <DholaviraScene5Timeline durationFrames={scenes.scene5.durationFrames} />
        </FadeTransition>
      </Sequence>

      <Sequence from={scenes.scene6.startFrame} durationInFrames={scenes.scene6.durationFrames}>
        <FadeTransition durationFrames={scenes.scene6.durationFrames}>
          <DholaviraScene6Initiative durationFrames={scenes.scene6.durationFrames} />
        </FadeTransition>
      </Sequence>

      <Sequence from={scenes.scene7.startFrame} durationInFrames={scenes.scene7.durationFrames}>
        <FadeTransition durationFrames={scenes.scene7.durationFrames}>
          <DholaviraScene7Pillars durationFrames={scenes.scene7.durationFrames} />
        </FadeTransition>
      </Sequence>

      <Sequence from={scenes.scene8.startFrame} durationInFrames={scenes.scene8.durationFrames}>
        <FadeTransition durationFrames={scenes.scene8.durationFrames}>
          <DholaviraScene8AboutUN durationFrames={scenes.scene8.durationFrames} />
        </FadeTransition>
      </Sequence>

      <Sequence from={scenes.scene9.startFrame} durationInFrames={scenes.scene9.durationFrames}>
        <FadeTransition durationFrames={scenes.scene9.durationFrames}>
          <DholaviraScene9Closing durationFrames={scenes.scene9.durationFrames} />
        </FadeTransition>
      </Sequence>

      {/* Progressive word-by-word subtitles in TRUE Instagram Reels safe zone (clear of right buttons & bottom UI) */}
      <ProgressiveSubtitles chunks={subtitleChunks as SubtitleChunk[]} topPx={1230} />

      {/* Continuous Official CareersCloud Logo in TOP-RIGHT corner */}
      <div
        style={{
          position: "absolute",
          top: 44,
          right: 44,
          zIndex: 100,
          pointerEvents: "none",
        }}
      >
        <BrandLogo variant="dark" width={205} height="auto" />
      </div>
    </AbsoluteFill>
  );
};
