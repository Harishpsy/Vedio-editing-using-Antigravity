import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BrandLogo } from "./components/BrandLogo";
import { BroadcastTag } from "./components/CMGovernorsComponents";
import { FlyoverCardInfo, IndiaFlyoverMap } from "./components/IndiaFlyoverMap";
import manifestData from "./data/cmGovernorsManifest.json";

export type ReelPartId = "Part_01" | "Part_02" | "Part_03" | "Part_04";

const PART_OVERVIEW_META: Record<ReelPartId, { title: string; subtitle: string }> = {
  Part_01: {
    title: "CMs & GOVERNORS",
    subtitle: "Part 01: Northern & Central India (7 States)",
  },
  Part_02: {
    title: "CMs & GOVERNORS",
    subtitle: "Part 02: Western & Southern India (9 States)",
  },
  Part_03: {
    title: "CMs & GOVERNORS",
    subtitle: "Part 03: Eastern & North-Eastern India (12 States)",
  },
  Part_04: {
    title: "UNION TERRITORIES",
    subtitle: "Part 04: All 8 UTs of India (2026)",
  },
};

const PART_OUTRO_CTA: Record<ReelPartId, { text: string; sub: string }> = {
  Part_01: {
    text: "Northern & Central India Complete!",
    sub: "Next: Part 02 — Western & Southern India",
  },
  Part_02: {
    text: "Western & Southern India Complete!",
    sub: "Next: Part 03 — Eastern & North-Eastern India",
  },
  Part_03: {
    text: "All 28 Indian States Complete!",
    sub: "Next: Part 04 — All 8 Union Territories",
  },
  Part_04: {
    text: "All 28 States & 8 UTs Complete!",
    sub: "Follow AffairsCloud for Daily Current Affairs",
  },
};

export const CMGovernorsVideo: React.FC<{ partId: ReelPartId }> = ({ partId }) => {
  const frame = useCurrentFrame();
  const reel = (manifestData.reels as Record<string, any>)[partId];
  const scenes: any[] = reel.scenes;
  const partLabel = `PART 0${reel.part} OF 04`;

  // Find active scene at current frame
  let curIdx = scenes.findIndex(
    (s) => frame >= s.startFrame && frame < s.startFrame + s.durationFrames
  );
  if (curIdx === -1) curIdx = scenes.length - 1;
  const curScene = scenes[curIdx];
  const localFrame = Math.max(0, frame - curScene.startFrame);

  // Collect all state/UT names in this Reel & previously visited names
  const allItemNames = scenes
    .filter((s) => (s.type === "state_card" || s.type === "ut_card") && s.data)
    .map((s) => s.data.name as string);

  const visitedNames = scenes
    .slice(0, curIdx)
    .filter((s) => (s.type === "state_card" || s.type === "ut_card") && s.data)
    .map((s) => s.data.name as string);

  // Find previous state/UT name for smooth camera flyover
  let prevName: string | undefined;
  for (let i = curIdx - 1; i >= 0; i--) {
    if (scenes[i].data?.name) {
      prevName = scenes[i].data.name;
      break;
    }
  }

  let mode: "overview" | "focus" | "outro" = "overview";
  let activeName: string | undefined;
  let cardInfo: FlyoverCardInfo | undefined;
  let litNames: string[] = visitedNames;

  if (curScene.type === "state_card" && curScene.data) {
    mode = "focus";
    activeName = curScene.data.name;
    cardInfo = {
      badgeNum: String(curScene.data.index),
      name: curScene.data.name,
      subtitle: curScene.data.region,
      capital: curScene.data.capital,
      chiefMinister: curScene.data.chief_minister,
      governor: curScene.data.governor,
    };
  } else if (curScene.type === "ut_card" && curScene.data) {
    mode = "focus";
    activeName = curScene.data.name;
    cardInfo = {
      badgeNum: String(curScene.data.index),
      name: curScene.data.name,
      subtitle: "Union Territory",
      capital: curScene.data.capital,
      chiefMinister: curScene.data.chief_minister,
      governor: curScene.data.governor_or_lg,
      administrator: curScene.data.administrator,
    };
  } else if (
    curScene.type === "part_outro" ||
    curScene.type === "brand_closing" ||
    curScene.type === "revision_quiz"
  ) {
    mode = "outro";
    litNames = allItemNames;
  } else {
    mode = "overview";
    litNames = curScene.type === "glance_3d" ? allItemNames : [];
  }

  const ovMeta = PART_OVERVIEW_META[partId];
  const outroMeta = PART_OUTRO_CTA[partId];

  return (
    <AbsoluteFill style={{ backgroundColor: "#070709" }}>
      <IndiaFlyoverMap
        mode={mode}
        activeName={activeName}
        prevName={prevName}
        litNames={litNames}
        cardInfo={cardInfo}
        localFrame={localFrame}
        sceneDuration={curScene.durationFrames}
        overviewTitle={ovMeta.title}
        overviewSubtitle={ovMeta.subtitle}
        ctaText={outroMeta.text}
        ctaSub={outroMeta.sub}
        pinNames={allItemNames}
      />

      <BroadcastTag
        label={`${partLabel} • ${reel.title.toUpperCase()}`}
        accentColor="#FCD34D"
        bgColor="rgba(22, 16, 12, 0.88)"
      />

      {/* Continuous Official CareersCloud Logo in TOP-RIGHT corner */}
      <div
        style={{
          position: "absolute",
          top: 44,
          right: 44,
          zIndex: 100,
          pointerEvents: "none",
        }}
      >
        <BrandLogo variant="dark" width={205} height="auto" />
      </div>
    </AbsoluteFill>
  );
};
