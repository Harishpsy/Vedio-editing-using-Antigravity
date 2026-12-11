import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { BrandLogo } from "./components/BrandLogo";
import { NE_COLORS, NE_TIMELINE } from "./data/northeastTimeline";
import {
  Scene00Intro,
  Scene01Intro,
  Scene02Funding,
  Scene03Schemes,
  Scene04Existing,
  Scene05StatesSectors,
  Scene06Leadership,
} from "./scenes/northeast/NorthEastScenes";
import captionsData from "./data/northeastCaptions.json";

interface CaptionItem {
  sceneId: string;
  text: string;
  highlights: string[];
  startFrame: number;
  endFrame: number;
}

const captions = captionsData as CaptionItem[];

export const NorthEastDevVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const activeCaption = captions.find(
    (c) => frame >= c.startFrame && frame <= c.endFrame
  );
  const isScene6 = frame >= NE_TIMELINE.scenes.scene6.startFrame;

  return (
    <AbsoluteFill style={{ backgroundColor: NE_COLORS.navy, fontFamily: "system-ui, sans-serif" }}>
      <Sequence
        from={NE_TIMELINE.scenes.intro.startFrame}
        durationInFrames={NE_TIMELINE.scenes.intro.durationFrames}
      >
        <Scene00Intro />
      </Sequence>

      <Sequence
        from={NE_TIMELINE.scenes.scene1.startFrame}
        durationInFrames={NE_TIMELINE.scenes.scene1.durationFrames}
      >
        <Scene01Intro />
      </Sequence>

      <Sequence
        from={NE_TIMELINE.scenes.scene2.startFrame}
        durationInFrames={NE_TIMELINE.scenes.scene2.durationFrames}
      >
        <Scene02Funding />
      </Sequence>

      <Sequence
        from={NE_TIMELINE.scenes.scene3.startFrame}
        durationInFrames={NE_TIMELINE.scenes.scene3.durationFrames}
      >
        <Scene03Schemes />
      </Sequence>

      <Sequence
        from={NE_TIMELINE.scenes.scene4.startFrame}
        durationInFrames={NE_TIMELINE.scenes.scene4.durationFrames}
      >
        <Scene04Existing />
      </Sequence>

      <Sequence
        from={NE_TIMELINE.scenes.scene5.startFrame}
        durationInFrames={NE_TIMELINE.scenes.scene5.durationFrames}
      >
        <Scene05StatesSectors />
      </Sequence>

      <Sequence
        from={NE_TIMELINE.scenes.scene6.startFrame}
        durationInFrames={NE_TIMELINE.scenes.scene6.durationFrames}
      >
        <Scene06Leadership />
      </Sequence>

      {/* Official CareersCloud Logo in top-right corner */}
      <div
        style={{
          position: "absolute",
          top: 38,
          right: 40,
          zIndex: 100,
          filter: "drop-shadow(0 4px 12px rgba(0,0,0,0.85))",
        }}
      >
        <BrandLogo variant="dark" width={220} />
      </div>

      {/* Synchronized Subtitles (positioned above the 3-section strip in Scene 6) */}
      {activeCaption && (
        <div
          style={{
            position: "absolute",
            left: 44,
            right: 44,
            bottom: 220,
            display: "flex",
            justifyContent: "center",
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              background: "rgba(7, 20, 38, 0.88)",
              border: `1.5px solid ${NE_COLORS.gold}`,
              borderRadius: 16,
              padding: "12px 22px",
              textAlign: "center",
              fontSize: 27,
              fontWeight: 800,
              color: NE_COLORS.white,
              lineHeight: 1.3,
              boxShadow: "0 8px 24px rgba(0,0,0,0.6)",
            }}
          >
            {activeCaption.text}
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
