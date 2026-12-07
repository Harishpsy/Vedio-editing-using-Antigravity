import React from "react";
import { Composition, Folder, Still } from "remotion";
import { MainVideo } from "./MainVideo";
import { WorldSoilDayVideo } from "./WorldSoilDayVideo";
import { Thumbnail } from "./Thumbnail";
import { TIMELINE } from "./data/timeline";
import { SOIL_TIMELINE } from "./data/soilTimeline";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="World-Soil-Day-2026">
        <Composition
          id="WorldSoilDayReel"
          component={WorldSoilDayVideo}
          durationInFrames={SOIL_TIMELINE.totalFrames}
          fps={SOIL_TIMELINE.fps}
          width={1080}
          height={1920}
        />
      </Folder>

      <Folder name="Sweden-PM-Shorts">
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
      </Folder>
    </>
  );
};
