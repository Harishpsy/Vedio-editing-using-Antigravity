import React from "react";
import { Audio, Sequence, staticFile } from "remotion";
import { TIMELINE } from "../data/timeline";

export const BackgroundMusic: React.FC = () => {
  const transitionFrames = [
    TIMELINE.scenes.profile.startFrame,
    TIMELINE.scenes.parliamentary.startFrame,
    TIMELINE.scenes.coalition.startFrame,
    TIMELINE.scenes.career.startFrame,
    TIMELINE.scenes.sweden_gk.startFrame,
    TIMELINE.scenes.outro.startFrame,
  ];

  return (
    <>
      <Audio src={staticFile("assets/audio/voiceover.wav")} volume={1.0} />
      <Audio src={staticFile("assets/audio/bg_music.wav")} volume={0.65} />
      {transitionFrames.map((startFrame, idx) => (
        <Sequence key={idx} from={Math.max(0, startFrame - 4)} durationInFrames={18}>
          <Audio src={staticFile("assets/audio/sfx_whoosh.wav")} volume={0.5} />
        </Sequence>
      ))}
    </>
  );
};
