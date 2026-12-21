import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { BrandLogo } from "./components/BrandLogo";
import { ProgressiveSubtitles, SubtitleChunk } from "./components/SafComponents";
import {
  Scene01Intro,
  Scene02Announcement,
  Scene03Production,
  Scene04Milestones,
  Scene05Potential,
  Scene06Targets,
  Scene07IndianOil,
  Scene08Outro,
} from "./scenes/saf/SafScenes";
import { SAF_COLORS } from "./theme/safPalette";
import manifestData from "./data/safAudioManifest.json";

export interface SafSceneWindow {
  startSec: number;
  endSec: number;
  durationSec: number;
  startFrame: number;
  endFrame: number;
  durationFrames: number;
}

export interface SafAudioManifest {
  fps: number;
  totalSeconds: number;
  totalFrames: number;
  voiceSpeed: number;
  scenes: Record<string, SafSceneWindow>;
  subtitleChunks: SubtitleChunk[];
}

const manifest = manifestData as SafAudioManifest;

export const AirIndiaSafVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progress = interpolate(frame, [0, durationInFrames], [0, 100], {
    extrapolateRight: "clamp",
  });
  const s = manifest.scenes;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: SAF_COLORS.scene1Bg,
        fontFamily: "'Segoe UI', 'Inter', system-ui, sans-serif",
      }}
    >
      {/* SCENE 01: BRANDED INTRO (00:00–00:02) */}
      <Sequence from={s.scene1.startFrame} durationInFrames={s.scene1.durationFrames}>
        <Scene01Intro durationFrames={s.scene1.durationFrames} />
      </Sequence>

      {/* SCENE 02: HISTORIC AVIATION ANNOUNCEMENT */}
      <Sequence from={s.scene2.startFrame} durationInFrames={s.scene2.durationFrames}>
        <Scene02Announcement durationFrames={s.scene2.durationFrames} />
      </Sequence>

      {/* SCENE 03: AT A GLANCE & SAF PRODUCTION */}
      <Sequence from={s.scene3.startFrame} durationInFrames={s.scene3.durationFrames}>
        <Scene03Production durationFrames={s.scene3.durationFrames} />
      </Sequence>

      {/* SCENE 04: INDIA'S SAF MILESTONES */}
      <Sequence from={s.scene4.startFrame} durationInFrames={s.scene4.durationFrames}>
        <Scene04Milestones durationFrames={s.scene4.durationFrames} />
      </Sequence>

      {/* SCENE 05: CERTIFICATION & PRODUCTION POTENTIAL */}
      <Sequence from={s.scene5.startFrame} durationInFrames={s.scene5.durationFrames}>
        <Scene05Potential durationFrames={s.scene5.durationFrames} />
      </Sequence>

      {/* SCENE 06: SAF BLENDING TARGETS */}
      <Sequence from={s.scene6.startFrame} durationInFrames={s.scene6.durationFrames}>
        <Scene06Targets durationFrames={s.scene6.durationFrames} />
      </Sequence>

      {/* SCENE 07: ABOUT INDIANOIL */}
      <Sequence from={s.scene7.startFrame} durationInFrames={s.scene7.durationFrames}>
        <Scene07IndianOil durationFrames={s.scene7.durationFrames} />
      </Sequence>

      {/* SCENE 08: CAREERSCLOUD OUTRO */}
      <Sequence from={s.scene8.startFrame} durationInFrames={s.scene8.durationFrames}>
        <Scene08Outro durationFrames={s.scene8.durationFrames} />
      </Sequence>

      {/* OFFICIAL CAREERSCLOUD LOGO — SAFE BELOW PHONE STATUS BAR & INSTAGRAM '+' ICON */}
      <div
        style={{
          position: "absolute",
          top: 222,
          right: 44,
          zIndex: 100,
          pointerEvents: "none",
          filter: "drop-shadow(0 6px 18px rgba(0, 0, 0, 0.85))",
        }}
      >
        <BrandLogo variant="dark" height={72} width="auto" shadow={false} />
      </div>

      {/* PROGRESSIVE SYNCHRONIZED SUBTITLES — CENTRAL INSTAGRAM SAFE AREA */}
      <ProgressiveSubtitles chunks={manifest.subtitleChunks} topPx={1195} />

      {/* BOTTOM TIMELINE PROGRESS BAR */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 8,
          backgroundColor: "rgba(255,255,255,0.14)",
          zIndex: 110,
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${progress}%`,
            background: "linear-gradient(90deg, #FCD34D, #22C55E, #38BDF8)",
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
