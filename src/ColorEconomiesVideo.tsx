import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ECONOMY_MAP, getThemeForSegment } from "./data/colorEconomiesData";
import defaultManifestJson from "./data/colorEconomiesAudioManifest.json";
import defaultImagesJson from "./data/colorEconomiesImages.json";
import {
  AudioSegmentManifest,
  BrandedClosingView,
  ComparativeRecapView,
  EconomyChapterView,
  OpeningTitleView,
  PromoOrIntroView,
  SubtitleSafeZone,
  TopRightBrandBar,
} from "./components/ColorEconomiesComponents";

export interface ColorEconomiesManifest {
  fps: number;
  totalFrames: number;
  totalDurationSec: number;
  bgMusicFile?: string;
  segments: AudioSegmentManifest[];
}

export interface ColorEconomiesVideoProps {
  manifest?: ColorEconomiesManifest;
  images?: Record<string, string>;
  muteAudio?: boolean;
}

const getImages = (images: Record<string, string>, slots: string[], fallback: string[]) => {
  const found = slots.map((s) => images[s]).filter(Boolean);
  if (found.length > 0) return found;
  return fallback.map((s) => images[s]).filter(Boolean);
};

export const ColorEconomiesVideo: React.FC<ColorEconomiesVideoProps> = ({
  manifest = defaultManifestJson as ColorEconomiesManifest,
  images = defaultImagesJson as Record<string, string>,
  muteAudio = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const totalFrames = Math.max(1, manifest.totalFrames);
  const progress = frame / totalFrames;

  const activeSeg =
    manifest.segments.find((s) => frame >= s.startFrame && frame < s.startFrame + s.durationFrames) ??
    manifest.segments[manifest.segments.length - 1];

  return (
    <AbsoluteFill style={{ backgroundColor: "#06090F" }}>
      {!muteAudio && manifest.bgMusicFile && (
        <Audio
          src={staticFile(manifest.bgMusicFile)}
          volume={(f) => {
            const fadeOutStart = Math.max(0, totalFrames - fps * 5);
            if (f >= fadeOutStart) {
              return Math.max(0, 0.065 * (1 - (f - fadeOutStart) / (fps * 5)));
            }
            return 0.065;
          }}
        />
      )}

      {manifest.segments.map((seg) => {
        const localSec = (frame - seg.startFrame) / fps;
        const econ = ECONOMY_MAP[seg.id];
        const segTheme = getThemeForSegment(seg.id);

        return (
          <Sequence key={seg.id} from={seg.startFrame} durationInFrames={seg.durationFrames}>
            {!muteAudio && seg.wavFile && <Audio src={staticFile(seg.wavFile)} volume={1.0} />}

            {seg.id === "hook" && (
              <OpeningTitleView
                durationInFrames={seg.durationFrames}
                imagePaths={getImages(
                  images,
                  ["orange_1", "green_1", "blue_1", "gold_1", "brown_1"],
                  Object.keys(images).slice(0, 5)
                )}
              />
            )}

            {seg.id === "channel_intro" && (
              <PromoOrIntroView
                mode="intro"
                durationInFrames={seg.durationFrames}
                imagePaths={getImages(images, ["intro_study", "white_1", "orange_2"], ["orange_1"])}
              />
            )}

            {econ && (
              <EconomyChapterView
                economy={econ}
                durationInFrames={seg.durationFrames}
                imagePaths={getImages(images, econ.imageSlots, ["orange_1"])}
              />
            )}

            {seg.id === "recap" && <ComparativeRecapView durationInFrames={seg.durationFrames} />}

            {seg.id === "promo" && (
              <PromoOrIntroView
                mode="promo"
                durationInFrames={seg.durationFrames}
                imagePaths={getImages(images, ["promo_park", "promo_dam", "promo_un", "intro_study"], ["green_1"])}
              />
            )}

            {seg.id === "closing" && <BrandedClosingView />}

            {seg.id !== "closing" && seg.id !== "recap" && (
              <SubtitleSafeZone
                words={seg.words}
                keywords={seg.keywords}
                theme={segTheme}
                currentSec={Math.max(0, localSec)}
              />
            )}
          </Sequence>
        );
      })}

      {activeSeg && activeSeg.id !== "closing" && (
        <TopRightBrandBar
          chapter={activeSeg.chapter}
          label={activeSeg.label}
          theme={getThemeForSegment(activeSeg.id)}
          progress={progress}
        />
      )}
    </AbsoluteFill>
  );
};
