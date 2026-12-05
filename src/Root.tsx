import React from "react";
import { Composition, Still } from "remotion";
import { MainVideo } from "./MainVideo";
import { Thumbnail } from "./Thumbnail";
import { TIMELINE } from "./data/timeline";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="SwedenPMShorts"
        component={MainVideo}
        durationInFrames={TIMELINE.totalFrames}
        fps={TIMELINE.fps}
        width={1080}
        height={1920}
        defaultProps={{
          includeAudio: true,
          themeMode: "brand" as const,
          themeSeed: "sweden-pm-2026",
        }}
      />
      <Still
        id="Thumbnail"
        component={Thumbnail}
        width={1080}
        height={1920}
        defaultProps={{
          themeMode: "brand" as const,
          themeSeed: "sweden-pm-2026",
        }}
      />
    </>
  );
};
