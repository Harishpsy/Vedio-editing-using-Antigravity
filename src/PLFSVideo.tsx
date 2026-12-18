import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { BrandLogo } from "./components/BrandLogo";
import { ProgressiveSubtitles, SubtitleChunk } from "./components/PLFSComponents";
import {
  Scene1Intro,
  Scene2Headline,
  Scene3Highlights,
  Scene4Unemployment,
  Scene5LFPR,
  Scene6WPR,
  Scene7TermsAndMospi,
  Scene8Closing,
} from "./scenes/plfs/PLFSScenes";
import { PLFS_COLORS } from "./theme/plfsPalette";
import manifestData from "./data/plfsAudioManifest.json";

interface SceneWindow {
  startSec: number;
  endSec: number;
  durationSec: number;
  startFrame: number;
  endFrame: number;
  durationFrames: number;
}

interface PLFSManifest {
  fps: number;
  totalSeconds: number;
  totalFrames: number;
  voiceSpeed: number;
  scenes: Record<string, SceneWindow>;
  subtitleChunks: SubtitleChunk[];
}

const manifest = manifestData as PLFSManifest;

export const PLFSVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progress = interpolate(frame, [0, durationInFrames], [0, 100], {
    extrapolateRight: "clamp",
  });
  const s = manifest.scenes;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: PLFS_COLORS.introBg,
        fontFamily: "'Segoe UI', 'Inter', system-ui, sans-serif",
      }}
    >
      {/* SCENE 1: CAREERSCLOUD INTRO */}
      <Sequence from={s.scene1.startFrame} durationInFrames={s.scene1.durationFrames}>
        <Scene1Intro durationFrames={s.scene1.durationFrames} />
      </Sequence>

      {/* SCENE 2: MAIN HEADLINE (4.7%) */}
      <Sequence from={s.scene2.startFrame} durationInFrames={s.scene2.durationFrames}>
        <Scene2Headline durationFrames={s.scene2.durationFrames} />
      </Sequence>

      {/* SCENE 3: KEY HIGHLIGHTS */}
      <Sequence from={s.scene3.startFrame} durationInFrames={s.scene3.durationFrames}>
        <Scene3Highlights durationFrames={s.scene3.durationFrames} />
      </Sequence>

      {/* SCENE 4: UNEMPLOYMENT RATE */}
      <Sequence from={s.scene4.startFrame} durationInFrames={s.scene4.durationFrames}>
        <Scene4Unemployment durationFrames={s.scene4.durationFrames} />
      </Sequence>

      {/* SCENE 5: LABOUR FORCE PARTICIPATION RATE (LFPR) */}
      <Sequence from={s.scene5.startFrame} durationInFrames={s.scene5.durationFrames}>
        <Scene5LFPR durationFrames={s.scene5.durationFrames} />
      </Sequence>

      {/* SCENE 6: WORKER POPULATION RATIO (WPR) */}
      <Sequence from={s.scene6.startFrame} durationInFrames={s.scene6.durationFrames}>
        <Scene6WPR durationFrames={s.scene6.durationFrames} />
      </Sequence>

      {/* SCENE 7: IMPORTANT TERMS & ABOUT MoSPI */}
      <Sequence from={s.scene7.startFrame} durationInFrames={s.scene7.durationFrames}>
        <Scene7TermsAndMospi durationFrames={s.scene7.durationFrames} />
      </Sequence>

      {/* SCENE 8: CAREERSCLOUD CLOSING */}
      <Sequence from={s.scene8.startFrame} durationInFrames={s.scene8.durationFrames}>
        <Scene8Closing durationFrames={s.scene8.durationFrames} />
      </Sequence>

      {/* OFFICIAL CAREERSCLOUD LOGO — BELOW PHONE STATUS BAR IN TOP-RIGHT SAFE AREA */}
      <div
        style={{
          position: "absolute",
          top: 130,
          right: 44,
          zIndex: 100,
          pointerEvents: "none",
          filter: "drop-shadow(0 6px 18px rgba(0, 0, 0, 0.85))",
        }}
      >
        <BrandLogo variant="dark" height={74} width="auto" shadow={false} />
      </div>

      {/* PROGRESSIVE SYNCHRONIZED SUBTITLES — STRICT INSTAGRAM REELS CENTRAL SAFE ZONE */}
      <ProgressiveSubtitles chunks={manifest.subtitleChunks} topPx={1235} />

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
            background: `linear-gradient(90deg, ${PLFS_COLORS.emerald}, ${PLFS_COLORS.gold})`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
