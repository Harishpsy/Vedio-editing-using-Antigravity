import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { PAVAN_KAPOOR_TIMELINE } from "./data/pavanKapoorTimeline";
import { DIPLO_COLORS } from "./theme/diplomacyPalette";
import {
  DiplomacyBroadcastHeader,
  DiplomacySubtitleLayer,
} from "./components/DiplomacyComponents";
import { Scene01_Intro } from "./scenes/pavan_kapoor/Scene01_Intro";
import { Scene02_Appointment } from "./scenes/pavan_kapoor/Scene02_Appointment";
import { Scene03_AboutInterim } from "./scenes/pavan_kapoor/Scene03_AboutInterim";
import { Scene04_AfricaIsrael } from "./scenes/pavan_kapoor/Scene04_AfricaIsrael";
import { Scene05_UaeRussia } from "./scenes/pavan_kapoor/Scene05_UaeRussia";
import { Scene06_Ending } from "./scenes/pavan_kapoor/Scene06_Ending";

export const PavanKapoorVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progress = interpolate(frame, [0, durationInFrames], [0, 100], {
    extrapolateRight: "clamp",
  });

  const { scenes } = PAVAN_KAPOOR_TIMELINE;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: DIPLO_COLORS.navyDeep,
        WebkitFontSmoothing: "antialiased",
        textRendering: "geometricPrecision",
      }}
    >
      <Sequence
        from={scenes.scene1.startFrame}
        durationInFrames={scenes.scene1.endFrame - scenes.scene1.startFrame}
      >
        <Scene01_Intro />
      </Sequence>

      <Sequence
        from={scenes.scene2.startFrame}
        durationInFrames={scenes.scene2.endFrame - scenes.scene2.startFrame}
      >
        <Scene02_Appointment />
      </Sequence>

      <Sequence
        from={scenes.scene3.startFrame}
        durationInFrames={scenes.scene3.endFrame - scenes.scene3.startFrame}
      >
        <Scene03_AboutInterim />
      </Sequence>

      <Sequence
        from={scenes.scene4.startFrame}
        durationInFrames={scenes.scene4.endFrame - scenes.scene4.startFrame}
      >
        <Scene04_AfricaIsrael />
      </Sequence>

      <Sequence
        from={scenes.scene5.startFrame}
        durationInFrames={scenes.scene5.endFrame - scenes.scene5.startFrame}
      >
        <Scene05_UaeRussia />
      </Sequence>

      <Sequence
        from={scenes.scene6.startFrame}
        durationInFrames={scenes.scene6.endFrame - scenes.scene6.startFrame}
      >
        <Scene06_Ending />
      </Sequence>

      <DiplomacyBroadcastHeader />
      <DiplomacySubtitleLayer />

      {/* Bottom Progress Bar */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 8,
          backgroundColor: "rgba(255,255,255,0.14)",
          zIndex: 70,
        }}
      >
        <div
          style={{
            width: `${progress}%`,
            height: "100%",
            background: `linear-gradient(90deg, ${DIPLO_COLORS.saffron}, ${DIPLO_COLORS.gold}, ${DIPLO_COLORS.goldBright}, ${DIPLO_COLORS.white})`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
