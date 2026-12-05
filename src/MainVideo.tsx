import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { TIMELINE } from "./data/timeline";
import { ThemeProvider } from "./components/BrandIdentity";
import { resolveThemeColors, ThemeMode } from "./theme/dynamicPalette";
import { SubtitleLayer } from "./components/SubtitleLayer";
import { BackgroundMusic } from "./components/BackgroundMusic";
import { IntroScene } from "./scenes/IntroScene";
import { ProfileScene } from "./scenes/ProfileScene";
import { ParliamentaryScene } from "./scenes/ParliamentaryScene";
import { CoalitionScene } from "./scenes/CoalitionScene";
import { CareerTimelineScene } from "./scenes/CareerTimelineScene";
import { SwedenStaticGKScene } from "./scenes/SwedenStaticGKScene";
import { OutroScene } from "./scenes/OutroScene";

export interface MainVideoProps {
  includeAudio?: boolean;
  themeMode?: ThemeMode;
  themeSeed?: string;
}

export const MainVideo: React.FC<MainVideoProps> = ({
  includeAudio = true,
  themeMode = "brand",
  themeSeed = "sweden-pm-2026",
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const colors = resolveThemeColors(themeMode, themeSeed);
  const progress = interpolate(frame, [0, durationInFrames], [0, 100], {
    extrapolateRight: "clamp",
  });

  const { scenes } = TIMELINE;

  return (
    <ThemeProvider colors={colors}>
      <AbsoluteFill
        style={{
          backgroundColor: colors.navyDeep,
          WebkitFontSmoothing: "antialiased",
          textRendering: "geometricPrecision",
        }}
      >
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
          background: `linear-gradient(90deg, ${colors.gold} 0%, ${colors.goldLight} 100%)`,
          zIndex: 50,
        }}
      />
      </AbsoluteFill>
    </ThemeProvider>
  );
};
