import React from "react";
import { Composition, Folder, Still } from "remotion";
import { MainVideo } from "./MainVideo";
import { WorldSoilDayVideo } from "./WorldSoilDayVideo";
import { DefenceVideo } from "./DefenceVideo";
import { AiibClimateVideo } from "./AiibClimateVideo";
import { IssfEshaSinghVideo } from "./IssfEshaSinghVideo";
import { SnowLeopardVideo } from "./SnowLeopardVideo";
import { NorthEastDevVideo } from "./NorthEastDevVideo";
import { IsraelPMVideo } from "./IsraelPMVideo";
import { DholaviraVideo } from "./DholaviraVideo";
import { DholaviraShortVideo } from "./DholaviraShortVideo";
import {
  DEFAULT_DYNAMIC_PROPS,
  DynamicCurrentAffairsVideo,
  DynamicThumbnail,
  DynamicVideoProps,
} from "./DynamicCurrentAffairsVideo";
import { Thumbnail } from "./Thumbnail";
import { TIMELINE } from "./data/timeline";
import { SOIL_TIMELINE } from "./data/soilTimeline";
import { DEFENCE_TIMELINE } from "./data/defenceTimeline";
import { AIIB_TIMELINE } from "./data/aiibTimeline";
import { ISSF_TIMELINE } from "./data/issfTimeline";
import { SNOW_LEOPARD_TIMELINE } from "./data/snowLeopardTimeline";
import { NE_TIMELINE } from "./data/northeastTimeline";
import israelManifest from "./data/israelAudioManifest.json";
import dholaviraManifest from "./data/dholaviraAudioManifest.json";
import dholaviraShortManifest from "./data/dholaviraShortAudioManifest.json";
import { ColorEconomiesVideo, ColorEconomiesManifest } from "./ColorEconomiesVideo";
import { ColorEconomies3DVideo } from "./ColorEconomies3DVideo";
import colorEconomiesManifest from "./data/colorEconomiesAudioManifest.json";
import colorEconomiesImages from "./data/colorEconomiesImages.json";
import { CMGovernorsVideo } from "./CMGovernorsVideo";
import { CMGovernorsFullVideo, CMGovernorsFullDuration } from "./CMGovernorsFullVideo";
import { CMGovernorsYouTubeVideo, CMGovernorsYouTubeDuration } from "./CMGovernorsYouTubeVideo";
import cmGovernorsManifest from "./data/cmGovernorsManifest.json";
import { GaganyaanVideo, GAGANYAAN_MANIFEST } from "./GaganyaanVideo";
import { PLFSVideo } from "./PLFSVideo";
import plfsManifest from "./data/plfsAudioManifest.json";
import { AirIndiaSafVideo } from "./AirIndiaSafVideo";
import safManifest from "./data/safAudioManifest.json";
import { CoirVikasYojanaVideo } from "./CoirVikasYojanaVideo";
import coirManifest from "./data/coirAudioManifest.json";
import { NationalPESADayVideo } from "./NationalPESADayVideo";
import pesaManifest from "./data/pesaAudioManifest.json";
import { Sthdr2025Video } from "./SthdrVideo";
import { SthdrThumbnail } from "./SthdrThumbnail";
import sthdrManifest from "./data/sthdrAudioManifest.json";
import {
  SUPERHERO_RESCUE_FPS,
  SUPERHERO_RESCUE_FRAMES,
  SuperheroRescueVideo,
} from "./SuperheroRescueVideo";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Superhero-Rescue-Promo">
        <Composition
          id="SuperheroRescueShort"
          component={SuperheroRescueVideo}
          durationInFrames={SUPERHERO_RESCUE_FRAMES}
          fps={SUPERHERO_RESCUE_FPS}
          width={1080}
          height={1920}
        />
      </Folder>
      <Folder name="ST-HDR-2025">
        <Composition
          id="STHDR2025Reel"
          component={Sthdr2025Video}
          durationInFrames={sthdrManifest.totalFrames}
          fps={sthdrManifest.fps}
          width={1080}
          height={1920}
        />
        <Still
          id="STHDR2025Thumbnail"
          component={SthdrThumbnail}
          width={1080}
          height={1920}
        />
      </Folder>
      <Folder name="National-PESA-Day-2026">
        <Composition
          id="NationalPESADayReel"
          component={NationalPESADayVideo}
          durationInFrames={pesaManifest.totalFrames}
          fps={pesaManifest.fps}
          width={1080}
          height={1920}
        />
      </Folder>
      <Folder name="Coir-Vikas-Yojana-2026">
        <Composition
          id="CoirVikasYojanaReel"
          component={CoirVikasYojanaVideo}
          durationInFrames={coirManifest.totalFrames}
          fps={coirManifest.fps}
          width={1080}
          height={1920}
        />
      </Folder>
      <Folder name="AirIndia-IOCL-SAF-2026">
        <Composition
          id="AirIndiaIOCLSAF2026"
          component={AirIndiaSafVideo}
          durationInFrames={safManifest.totalFrames}
          fps={safManifest.fps}
          width={1080}
          height={1920}
        />
      </Folder>
      <Folder name="PLFS-Nov-2026">
        <Composition
          id="PLFSNov2026"
          component={PLFSVideo}
          durationInFrames={plfsManifest.totalFrames}
          fps={plfsManifest.fps}
          width={1080}
          height={1920}
        />
      </Folder>
      <Folder name="ISRO-Gaganyaan-2026">
        <Composition
          id="GaganyaanReel"
          component={GaganyaanVideo}
          durationInFrames={GAGANYAAN_MANIFEST.totalFrames}
          fps={GAGANYAAN_MANIFEST.fps}
          width={1080}
          height={1920}
        />
      </Folder>

      <Folder name="CMs-Governors-2026">
        <Composition
          id="CMGovernorsYouTube"
          component={CMGovernorsYouTubeVideo}
          durationInFrames={CMGovernorsYouTubeDuration}
          fps={30}
          width={1920}
          height={1080}
        />
        <Composition
          id="CMGovernorsFull"
          component={CMGovernorsFullVideo}
          durationInFrames={CMGovernorsFullDuration}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="CMGovernorsPart01"
          component={CMGovernorsVideo}
          durationInFrames={cmGovernorsManifest.reels.Part_01.durationInFrames}
          fps={cmGovernorsManifest.fps}
          width={1080}
          height={1920}
          defaultProps={{ partId: "Part_01" as const }}
        />
        <Composition
          id="CMGovernorsPart02"
          component={CMGovernorsVideo}
          durationInFrames={cmGovernorsManifest.reels.Part_02.durationInFrames}
          fps={cmGovernorsManifest.fps}
          width={1080}
          height={1920}
          defaultProps={{ partId: "Part_02" as const }}
        />
        <Composition
          id="CMGovernorsPart03"
          component={CMGovernorsVideo}
          durationInFrames={cmGovernorsManifest.reels.Part_03.durationInFrames}
          fps={cmGovernorsManifest.fps}
          width={1080}
          height={1920}
          defaultProps={{ partId: "Part_03" as const }}
        />
        <Composition
          id="CMGovernorsPart04"
          component={CMGovernorsVideo}
          durationInFrames={cmGovernorsManifest.reels.Part_04.durationInFrames}
          fps={cmGovernorsManifest.fps}
          width={1080}
          height={1920}
          defaultProps={{ partId: "Part_04" as const }}
        />
      </Folder>

      <Folder name="YouTube-StaticGK">
        <Composition
          id="ColorEconomiesYouTube"
          component={ColorEconomiesVideo as unknown as React.FC<Record<string, unknown>>}
          durationInFrames={Math.max(30, (colorEconomiesManifest as ColorEconomiesManifest).totalFrames)}
          fps={(colorEconomiesManifest as ColorEconomiesManifest).fps || 30}
          width={1920}
          height={1080}
          defaultProps={{
            manifest: colorEconomiesManifest as ColorEconomiesManifest,
            images: colorEconomiesImages as Record<string, string>,
            muteAudio: false,
          }}
        />
        <Composition
          id="ColorEconomies3DYouTube"
          component={ColorEconomies3DVideo as unknown as React.FC<Record<string, unknown>>}
          durationInFrames={Math.max(30, (colorEconomiesManifest as ColorEconomiesManifest).totalFrames)}
          fps={(colorEconomiesManifest as ColorEconomiesManifest).fps || 30}
          width={1920}
          height={1080}
          defaultProps={{
            manifest: colorEconomiesManifest as ColorEconomiesManifest,
            muteAudio: false,
          }}
        />
      </Folder>

      <Folder name="Agent-Dynamic">
        <Composition
          id="DynamicCurrentAffairs"
          component={DynamicCurrentAffairsVideo}
          durationInFrames={DEFAULT_DYNAMIC_PROPS.audioManifest.totalFrames}
          fps={DEFAULT_DYNAMIC_PROPS.audioManifest.fps}
          width={1080}
          height={1920}
          defaultProps={DEFAULT_DYNAMIC_PROPS}
          calculateMetadata={({ props }) => {
            const p = props as DynamicVideoProps;
            return {
              durationInFrames: Math.max(1, p.audioManifest?.totalFrames ?? 240),
              fps: p.audioManifest?.fps ?? p.spec?.fps ?? 30,
              width: 1080,
              height: 1920,
            };
          }}
        />
        <Still
          id="DynamicThumbnail"
          component={DynamicThumbnail}
          width={1080}
          height={1920}
          defaultProps={DEFAULT_DYNAMIC_PROPS}
        />
      </Folder>

      <Folder name="Dholavira-Tourism-2026">
        <Composition
          id="DholaviraTourismShorts"
          component={DholaviraVideo}
          durationInFrames={dholaviraManifest.totalFrames}
          fps={dholaviraManifest.fps}
          width={1080}
          height={1920}
        />
        <Composition
          id="DholaviraShortReel"
          component={DholaviraShortVideo}
          durationInFrames={dholaviraShortManifest.totalFrames}
          fps={dholaviraShortManifest.fps}
          width={1080}
          height={1920}
        />
      </Folder>

      <Folder name="Israel-PM-2026">
        <Composition
          id="IsraelPMShorts"
          component={IsraelPMVideo}
          durationInFrames={israelManifest.totalFrames}
          fps={israelManifest.fps}
          width={1080}
          height={1920}
        />
      </Folder>

      <Folder name="NorthEast-Dev-2026">
        <Composition
          id="NorthEastDevShorts"
          component={NorthEastDevVideo}
          durationInFrames={NE_TIMELINE.totalFrames}
          fps={NE_TIMELINE.fps}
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
