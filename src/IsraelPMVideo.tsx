import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { BrandLogo } from "./components/BrandLogo";
import { ProgressiveSubtitles, SubtitleChunk } from "./components/IsraelComponents";
import {
  Scene1Intro,
  Scene2Headline,
  Scene3Appointment,
  Scene4Government,
  Scene5Election,
  Scene6Biography,
  Scene7StaticGK,
  Scene8Closing,
} from "./scenes/israel/IsraelScenes";
import { ISRAEL_COLORS } from "./theme/israelPalette";
import manifestData from "./data/israelAudioManifest.json";

interface SceneWindow {
  startSec: number;
  endSec: number;
  durationSec: number;
  startFrame: number;
  endFrame: number;
  durationFrames: number;
}

interface IsraelManifest {
  fps: number;
  totalSeconds: number;
  totalFrames: number;
  scenes: Record<string, SceneWindow>;
  subtitleChunks: SubtitleChunk[];
}

const manifest = manifestData as IsraelManifest;

export const IsraelPMVideo: React.FC = () => {
  const s = manifest.scenes;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: ISRAEL_COLORS.navyDeep,
        fontFamily: "'Segoe UI', 'Inter', system-ui, sans-serif",
      }}
    >
      {/* SCENE 1: CAREERSCLOUD INTRO */}
      <Sequence from={s.scene1.startFrame} durationInFrames={s.scene1.durationFrames}>
        <Scene1Intro durationFrames={s.scene1.durationFrames} />
      </Sequence>

      {/* SCENE 2: MAIN NEWS HEADLINE */}
      <Sequence from={s.scene2.startFrame} durationInFrames={s.scene2.durationFrames}>
        <Scene2Headline durationFrames={s.scene2.durationFrames} />
      </Sequence>

      {/* SCENE 3: APPOINTMENT OVERVIEW */}
      <Sequence from={s.scene3.startFrame} durationInFrames={s.scene3.durationFrames}>
        <Scene3Appointment durationFrames={s.scene3.durationFrames} />
      </Sequence>

      {/* SCENE 4: GOVERNMENT FORMATION (58 vs 50) */}
      <Sequence from={s.scene4.startFrame} durationInFrames={s.scene4.durationFrames}>
        <Scene4Government durationFrames={s.scene4.durationFrames} />
      </Sequence>

      {/* SCENE 5: ISRAEL'S ELECTION PROCESS */}
      <Sequence from={s.scene5.startFrame} durationInFrames={s.scene5.durationFrames}>
        <Scene5Election durationFrames={s.scene5.durationFrames} />
      </Sequence>

      {/* SCENE 6: ABOUT GADI EISENKOT */}
      <Sequence from={s.scene6.startFrame} durationInFrames={s.scene6.durationFrames}>
        <Scene6Biography durationFrames={s.scene6.durationFrames} />
      </Sequence>

      {/* SCENE 7: ABOUT ISRAEL STATIC GK */}
      <Sequence from={s.scene7.startFrame} durationInFrames={s.scene7.durationFrames}>
        <Scene7StaticGK durationFrames={s.scene7.durationFrames} />
      </Sequence>

      {/* SCENE 8: CAREERSCLOUD CLOSING */}
      <Sequence from={s.scene8.startFrame} durationInFrames={s.scene8.durationFrames}>
        <Scene8Closing durationFrames={s.scene8.durationFrames} />
      </Sequence>

      {/* OFFICIAL CAREERSCLOUD LOGO — CONTINUOUSLY VISIBLE IN TOP-RIGHT CORNER */}
      <div
        style={{
          position: "absolute",
          top: 44,
          right: 44,
          zIndex: 100,
          pointerEvents: "none",
          filter: "drop-shadow(0 6px 18px rgba(0, 0, 0, 0.85))",
        }}
      >
        <BrandLogo variant="dark" width={205} shadow={false} />
      </div>

      {/* PROGRESSIVE SYNCHRONIZED SUBTITLES — STRICT INSTAGRAM REELS CENTRAL SAFE ZONE */}
      <ProgressiveSubtitles chunks={manifest.subtitleChunks} topPx={1215} />
    </AbsoluteFill>
  );
};
