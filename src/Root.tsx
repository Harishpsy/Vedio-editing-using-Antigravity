import React from "react";
import { Composition, Folder, Still } from "remotion";
import { MainVideo } from "./MainVideo";
import { WorldSoilDayVideo } from "./WorldSoilDayVideo";
import { DefenceVideo } from "./DefenceVideo";
import { AiibClimateVideo } from "./AiibClimateVideo";
import { IssfEshaSinghVideo } from "./IssfEshaSinghVideo";
import { SnowLeopardVideo } from "./SnowLeopardVideo";
import { PavanKapoorVideo } from "./PavanKapoorVideo";
import { WorldChess2026Video } from "./WorldChess2026Video";
import { IndiaQatarVideo } from "./IndiaQatarVideo";
import { BhutanMalariaVideo } from "./BhutanMalariaVideo";
import { Thumbnail } from "./Thumbnail";
import { TIMELINE } from "./data/timeline";
import { SOIL_TIMELINE } from "./data/soilTimeline";
import { DEFENCE_TIMELINE } from "./data/defenceTimeline";
import { AIIB_TIMELINE } from "./data/aiibTimeline";
import { ISSF_TIMELINE } from "./data/issfTimeline";
import { SNOW_LEOPARD_TIMELINE } from "./data/snowLeopardTimeline";
import { PAVAN_KAPOOR_TIMELINE } from "./data/pavanKapoorTimeline";
import { CHESS_TIMELINE } from "./data/chessTimeline";
import { INDIA_QATAR_TIMELINE } from "./data/indiaQatarTimeline";
import { BHUTAN_MALARIA_TIMELINE } from "./data/bhutanMalariaTimeline";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Bhutan-Malaria-Free-2026">
        <Composition
          id="BhutanMalariaFree2026"
          component={BhutanMalariaVideo}
          durationInFrames={BHUTAN_MALARIA_TIMELINE.totalFrames}
          fps={BHUTAN_MALARIA_TIMELINE.fps}
          width={1080}
          height={1920}
        />
      </Folder>
      <Folder name="India-Qatar-BIA-2026">
        <Composition
          id="IndiaQatarBIA2026"
          component={IndiaQatarVideo}
          durationInFrames={INDIA_QATAR_TIMELINE.totalFrames}
          fps={INDIA_QATAR_TIMELINE.fps}
          width={1080}
          height={1920}
        />
      </Folder>
      <Folder name="World-Chess-Championship-2026">
        <Composition
          id="WorldChessChampionship2026"
          component={WorldChess2026Video}
          durationInFrames={CHESS_TIMELINE.totalFrames}
          fps={CHESS_TIMELINE.fps}
          width={1080}
          height={1920}
        />
      </Folder>
      <Folder name="Pavan-Kapoor-Foreign-Secretary-2026">
        <Composition
          id="PavanKapoorShorts"
          component={PavanKapoorVideo}
          durationInFrames={PAVAN_KAPOOR_TIMELINE.totalFrames}
          fps={PAVAN_KAPOOR_TIMELINE.fps}
          width={1080}
          height={1920}
        />
      </Folder>
      <Folder name="ISSF-Esha-Singh-2026">
        <Composition
          id="ISSFEshaSinghShorts"
          component={IssfEshaSinghVideo}
          durationInFrames={ISSF_TIMELINE.totalFrames}
          fps={ISSF_TIMELINE.fps}
          width={1080}
          height={1920}
        />
      </Folder>

      <Folder name="Snow-Leopard-IUCN-2026">
        <Composition
          id="SnowLeopardReel"
          component={SnowLeopardVideo}
          durationInFrames={SNOW_LEOPARD_TIMELINE.totalFrames}
          fps={SNOW_LEOPARD_TIMELINE.fps}
          width={1080}
          height={1920}
        />
      </Folder>

      <Folder name="AIIB-Climate-2026">
        <Composition
          id="AIIBClimateShorts"
          component={AiibClimateVideo}
          durationInFrames={AIIB_TIMELINE.totalFrames}
          fps={AIIB_TIMELINE.fps}
          width={1080}
          height={1920}
        />
      </Folder>

      <Folder name="DRDO-SRIJAN-2026">
        <Composition
          id="DRDOSrijanReel"
          component={DefenceVideo}
          durationInFrames={DEFENCE_TIMELINE.totalFrames}
          fps={DEFENCE_TIMELINE.fps}
          width={1080}
          height={1920}
        />
      </Folder>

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
