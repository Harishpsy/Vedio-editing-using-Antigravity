import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { FilmGrainOverlay, ProgressiveSubtitles, SthdrSubtitleChunk } from "./components/SthdrComponents";
import {
  Scene1Intro,
  Scene2Announcement,
  Scene3Overview,
  Scene4TopStates,
  Scene5Parameters,
  Scene6Sikkim,
  Scene7Regional,
  Scene8IHD,
  Scene9Outro,
} from "./scenes/sthdr/SthdrScenes";
import { STHDR_COLORS, STHDR_SAFE } from "./theme/sthdrPalette";
import manifestData from "./data/sthdrAudioManifest.json";

interface SceneWindow {
  startSec: number;
  endSec: number;
  durationSec: number;
  startFrame: number;
  endFrame: number;
  durationFrames: number;
}

interface SthdrManifest {
  fps: number;
  totalSeconds: number;
  totalFrames: number;
  voiceSpeed: number;
  scenes: Record<string, SceneWindow>;
  subtitleChunks: SthdrSubtitleChunk[];
}

const manifest = manifestData as SthdrManifest;

/**
 * Zero-drift cinematic transition wrapper: smooth 10-frame fade-in/out + subtle scale settle
 * + delicate golden sweep flash right at exact manifest boundaries (zero audio sync shift!).
 */
const CinematicSceneTransition: React.FC<{
  durationFrames: number;
  isFirst?: boolean;
  isLast?: boolean;
  children: React.ReactNode;
}> = ({ durationFrames, isFirst = false, isLast = false, children }) => {
  const frame = useCurrentFrame();
  const fadeIn = isFirst
    ? 1
    : interpolate(frame, [0, 9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fadeOut = isLast
    ? 1
    : interpolate(frame, [durationFrames - 8, durationFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const settle = isFirst
    ? 1
    : interpolate(frame, [0, 12], [1.025, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const sweepAlpha = isFirst
    ? 0
    : interpolate(frame, [0, 4, 14], [0, 0.24, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        opacity: Math.min(fadeIn, fadeOut),
        transform: `scale(${settle})`,
      }}
    >
      {children}
      {sweepAlpha > 0.005 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(115deg, transparent 20%, rgba(252,211,77,0.45) 50%, transparent 80%)",
            opacity: sweepAlpha,
            pointerEvents: "none",
            zIndex: 80,
          }}
        />
      )}
    </AbsoluteFill>
  );
};

export const Sthdr2025Video: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progress = interpolate(frame, [0, durationInFrames], [0, 100], {
    extrapolateRight: "clamp",
  });
  const s = manifest.scenes;
  const chapterStops = Object.values(s).map((w) => (w.startFrame / Math.max(1, durationInFrames)) * 100);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: STHDR_COLORS.introBg,
        fontFamily: "'Segoe UI', 'Inter', system-ui, sans-serif",
      }}
    >
      <Sequence from={s.scene1.startFrame} durationInFrames={s.scene1.durationFrames}>
        <CinematicSceneTransition durationFrames={s.scene1.durationFrames} isFirst>
          <Scene1Intro durationFrames={s.scene1.durationFrames} />
        </CinematicSceneTransition>
      </Sequence>

      <Sequence from={s.scene2.startFrame} durationInFrames={s.scene2.durationFrames}>
        <CinematicSceneTransition durationFrames={s.scene2.durationFrames}>
          <Scene2Announcement durationFrames={s.scene2.durationFrames} />
        </CinematicSceneTransition>
      </Sequence>

      <Sequence from={s.scene3.startFrame} durationInFrames={s.scene3.durationFrames}>
        <CinematicSceneTransition durationFrames={s.scene3.durationFrames}>
          <Scene3Overview durationFrames={s.scene3.durationFrames} />
        </CinematicSceneTransition>
      </Sequence>

      <Sequence from={s.scene4.startFrame} durationInFrames={s.scene4.durationFrames}>
        <CinematicSceneTransition durationFrames={s.scene4.durationFrames}>
          <Scene4TopStates durationFrames={s.scene4.durationFrames} />
        </CinematicSceneTransition>
      </Sequence>

      <Sequence from={s.scene5.startFrame} durationInFrames={s.scene5.durationFrames}>
        <CinematicSceneTransition durationFrames={s.scene5.durationFrames}>
          <Scene5Parameters durationFrames={s.scene5.durationFrames} />
        </CinematicSceneTransition>
      </Sequence>

      <Sequence from={s.scene6.startFrame} durationInFrames={s.scene6.durationFrames}>
        <CinematicSceneTransition durationFrames={s.scene6.durationFrames}>
          <Scene6Sikkim durationFrames={s.scene6.durationFrames} />
        </CinematicSceneTransition>
      </Sequence>

      <Sequence from={s.scene7.startFrame} durationInFrames={s.scene7.durationFrames}>
        <CinematicSceneTransition durationFrames={s.scene7.durationFrames}>
          <Scene7Regional durationFrames={s.scene7.durationFrames} />
        </CinematicSceneTransition>
      </Sequence>

      <Sequence from={s.scene8.startFrame} durationInFrames={s.scene8.durationFrames}>
        <CinematicSceneTransition durationFrames={s.scene8.durationFrames}>
          <Scene8IHD durationFrames={s.scene8.durationFrames} />
        </CinematicSceneTransition>
      </Sequence>

      <Sequence from={s.scene9.startFrame} durationInFrames={s.scene9.durationFrames}>
        <CinematicSceneTransition durationFrames={s.scene9.durationFrames} isLast>
          <Scene9Outro durationFrames={s.scene9.durationFrames} />
        </CinematicSceneTransition>
      </Sequence>

      {/* Subtle documentary film grain above visuals, beneath razor-sharp subtitles */}
      <FilmGrainOverlay opacity={0.04} />

      {/* PROGRESSIVE WORD-BY-WORD SUBTITLES — LOWERED & SYMMETRIC (116px / 116px) */}
      <ProgressiveSubtitles chunks={manifest.subtitleChunks} topPx={STHDR_SAFE.subtitleTop} />

      {/* BOTTOM TIMELINE PROGRESS BAR WITH SUBTLE CHAPTER TICKS */}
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
            width: `${progress}%`,
            height: "100%",
            background: `linear-gradient(90deg, ${STHDR_COLORS.saffron}, ${STHDR_COLORS.gold}, ${STHDR_COLORS.cyan})`,
          }}
        />
        {chapterStops.slice(1).map((pct, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${pct}%`,
              top: 0,
              bottom: 0,
              width: 3,
              backgroundColor: "rgba(10, 12, 16, 0.72)",
            }}
          />
        ))}
      </div>
    </AbsoluteFill>
  );
};
