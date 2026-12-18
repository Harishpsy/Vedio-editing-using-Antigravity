import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { CHESS_TIMELINE } from "./data/chessTimeline";
import { CHESS_COLORS } from "./theme/chessPalette";
import { ChessBroadcastHeader, ChessSubtitleLayer } from "./components/ChessComponents";
import { Scene01_Intro } from "./scenes/chess2026/Scene01_Intro";
import { Scene02_ChampionshipIntro } from "./scenes/chess2026/Scene02_ChampionshipIntro";
import { Scene03_KeyHighlights } from "./scenes/chess2026/Scene03_KeyHighlights";
import { Scene04_HistoricAchievements } from "./scenes/chess2026/Scene04_HistoricAchievements";
import { Scene05_WorldRankings } from "./scenes/chess2026/Scene05_WorldRankings";
import { Scene06_PrizeFund } from "./scenes/chess2026/Scene06_PrizeFund";
import { Scene07_AboutFide } from "./scenes/chess2026/Scene07_AboutFide";
import { Scene08_Ending } from "./scenes/chess2026/Scene08_Ending";

/**
 * World Chess Championship 2026 – Javokhir Sindarov Becomes 19th World Champion
 * CareersCloud Cinematic Current Affairs Documentary (9:16 Vertical, 1080x1920, 30 FPS)
 *
 * NOTE: Panel 04 (About Javokhir Sindarov) is STRICTLY EXCLUDED.
 */
export const WorldChess2026Video: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progress = interpolate(frame, [0, durationInFrames], [0, 100], {
    extrapolateRight: "clamp",
  });

  const { scenes } = CHESS_TIMELINE;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: CHESS_COLORS.navyDeep,
        WebkitFontSmoothing: "antialiased",
        textRendering: "geometricPrecision",
      }}
    >
      <Sequence from={scenes.scene1.startFrame} durationInFrames={scenes.scene1.endFrame - scenes.scene1.startFrame}>
        <Scene01_Intro />
      </Sequence>

      <Sequence from={scenes.scene2.startFrame} durationInFrames={scenes.scene2.endFrame - scenes.scene2.startFrame}>
        <Scene02_ChampionshipIntro />
      </Sequence>

      <Sequence from={scenes.scene3.startFrame} durationInFrames={scenes.scene3.endFrame - scenes.scene3.startFrame}>
        <Scene03_KeyHighlights />
      </Sequence>

      <Sequence from={scenes.scene4.startFrame} durationInFrames={scenes.scene4.endFrame - scenes.scene4.startFrame}>
        <Scene04_HistoricAchievements />
      </Sequence>

      <Sequence from={scenes.scene5.startFrame} durationInFrames={scenes.scene5.endFrame - scenes.scene5.startFrame}>
        <Scene05_WorldRankings />
      </Sequence>

      <Sequence from={scenes.scene6.startFrame} durationInFrames={scenes.scene6.endFrame - scenes.scene6.startFrame}>
        <Scene06_PrizeFund />
      </Sequence>

      <Sequence from={scenes.scene7.startFrame} durationInFrames={scenes.scene7.endFrame - scenes.scene7.startFrame}>
        <Scene07_AboutFide />
      </Sequence>

      <Sequence from={scenes.scene8.startFrame} durationInFrames={scenes.scene8.endFrame - scenes.scene8.startFrame}>
        <Scene08_Ending />
      </Sequence>

      {/* Continuous Top Header with CareersCloud Logo in TOP-RIGHT CORNER */}
      <ChessBroadcastHeader />

      {/* Progressive Word-by-Word Subtitles in Instagram Reels Central Safe Zone */}
      <ChessSubtitleLayer />

      {/* Thin Bottom Documentary Progress Bar */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 8,
          backgroundColor: "rgba(255,255,255,0.14)",
          zIndex: 90,
        }}
      >
        <div
          style={{
            width: `${progress}%`,
            height: "100%",
            background: `linear-gradient(90deg, ${CHESS_COLORS.cyan}, ${CHESS_COLORS.gold}, ${CHESS_COLORS.goldBright}, ${CHESS_COLORS.white})`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
