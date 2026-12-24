import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { BrandLogo } from "./components/BrandLogo";
import { ProgressiveSubtitles, SubtitleChunk } from "./components/CoirComponents";
import {
  Scene1Intro,
  Scene2Announcement,
  Scene3Highlights,
  Scene4Components,
  Scene5Achievements,
  Scene6Industry,
  Scene7CoirBoard,
  Scene8Outro,
} from "./scenes/coir/CoirScenes";
import { COIR_COLORS } from "./theme/coirPalette";
import manifestData from "./data/coirAudioManifest.json";

interface SceneWindow {
  startSec: number;
  endSec: number;
  durationSec: number;
  startFrame: number;
  endFrame: number;
  durationFrames: number;
}

interface CoirManifest {
  fps: number;
  totalSeconds: number;
  totalFrames: number;
  voiceSpeed: number;
  scenes: Record<string, SceneWindow>;
  subtitleChunks: SubtitleChunk[];
}

const manifest = manifestData as CoirManifest;

export const CoirVikasYojanaVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progress = interpolate(frame, [0, durationInFrames], [0, 100], {
    extrapolateRight: "clamp",
  });
  const s = manifest.scenes;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COIR_COLORS.introBg,
        fontFamily: "'Segoe UI', 'Inter', system-ui, sans-serif",
      }}
    >
      <Sequence from={s.scene1.startFrame} durationInFrames={s.scene1.durationFrames}>
        <Scene1Intro durationFrames={s.scene1.durationFrames} />
      </Sequence>

      <Sequence from={s.scene2.startFrame} durationInFrames={s.scene2.durationFrames}>
        <Scene2Announcement durationFrames={s.scene2.durationFrames} />
      </Sequence>

      <Sequence from={s.scene3.startFrame} durationInFrames={s.scene3.durationFrames}>
        <Scene3Highlights durationFrames={s.scene3.durationFrames} />
      </Sequence>

      <Sequence from={s.scene4.startFrame} durationInFrames={s.scene4.durationFrames}>
        <Scene4Components durationFrames={s.scene4.durationFrames} />
      </Sequence>

      <Sequence from={s.scene5.startFrame} durationInFrames={s.scene5.durationFrames}>
        <Scene5Achievements durationFrames={s.scene5.durationFrames} />
      </Sequence>

      <Sequence from={s.scene6.startFrame} durationInFrames={s.scene6.durationFrames}>
        <Scene6Industry durationFrames={s.scene6.durationFrames} />
      </Sequence>

      <Sequence from={s.scene7.startFrame} durationInFrames={s.scene7.durationFrames}>
        <Scene7CoirBoard durationFrames={s.scene7.durationFrames} />
      </Sequence>

      <Sequence from={s.scene8.startFrame} durationInFrames={s.scene8.durationFrames}>
        <Scene8Outro durationFrames={s.scene8.durationFrames} />
      </Sequence>

      {/* OFFICIAL CAREERSCLOUD LOGO — CONTINUOUSLY VISIBLE IN TOP-RIGHT SAFE AREA */}
      <div
        style={{
          position: "absolute",
          top: 130,
          right: 84,
          zIndex: 100,
          pointerEvents: "none",
          filter: "drop-shadow(0 6px 18px rgba(0, 0, 0, 0.85))",
        }}
      >
        <BrandLogo variant="dark" height={84} width="auto" shadow={false} />
      </div>

      {/* PROGRESSIVE WORD-BY-WORD SUBTITLES — LOWERED INSIDE INSTAGRAM SAFE ZONE */}
      <ProgressiveSubtitles chunks={manifest.subtitleChunks} topPx={1360} />

      {/* BOTTOM TIMELINE PROGRESS BAR */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 8,
          backgroundColor: "rgba(255,255,255,0.12)",
          zIndex: 110,
        }}
      >
        <div
          style={{
            width: `${progress}%`,
            height: "100%",
            background: `linear-gradient(90deg, ${COIR_COLORS.gold}, ${COIR_COLORS.cyan})`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
