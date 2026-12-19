import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BrandLogo } from "./components/BrandLogo";
import { BroadcastTag } from "./components/CMGovernorsComponents";
import { FlyoverCardInfo } from "./components/IndiaFlyoverMap";
import { IndiaFlyoverMapLandscape } from "./components/IndiaFlyoverMapLandscape";
import manifestData from "./data/cmGovernorsManifest.json";
import youtubeAudioManifest from "./data/cmGovernorsYouTubeAudioManifest.json";

interface RawEntry {
  kind: "state" | "ut";
  name: string;
  subtitle: string;
  capital: string;
  chiefMinister: string | null;
  governor: string | null;
  administrator: string | null;
}

const GEO_TOUR_ORDER = [
  "Ladakh",
  "Jammu & Kashmir",
  "Himachal Pradesh",
  "Punjab",
  "Chandigarh",
  "Uttarakhand",
  "Haryana",
  "Delhi",
  "Uttar Pradesh",
  "Rajasthan",
  "Gujarat",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Madhya Pradesh",
  "Chhattisgarh",
  "Maharashtra",
  "Goa",
  "Telangana",
  "Andhra Pradesh",
  "Karnataka",
  "Keralam",
  "Lakshadweep",
  "Tamil Nadu",
  "Puducherry",
  "Andaman & Nicobar Islands",
  "Odisha",
  "Jharkhand",
  "Bihar",
  "West Bengal",
  "Sikkim",
  "Assam",
  "Meghalaya",
  "Arunachal Pradesh",
  "Nagaland",
  "Manipur",
  "Tripura",
  "Mizoram",
];

const INTRO_FRAMES = youtubeAudioManifest.introFrames;
const OUTRO_START = youtubeAudioManifest.outroStartFrame;

export const CMGovernorsYouTubeDuration = youtubeAudioManifest.totalFrames;

export const CMGovernorsYouTubeVideo: React.FC = () => {
  const frame = useCurrentFrame();

  const orderedEntries = useMemo(() => {
    const byName = new Map<string, RawEntry>();
    for (const partKey of ["Part_01", "Part_02", "Part_03", "Part_04"] as const) {
      const reel = (manifestData.reels as Record<string, any>)[partKey];
      for (const sc of reel.scenes || []) {
        if ((sc.type === "state_card" || sc.type === "ut_card") && sc.data) {
          const d = sc.data;
          byName.set(d.name, {
            kind: sc.type === "ut_card" ? "ut" : "state",
            name: d.name,
            subtitle: sc.type === "ut_card" ? "Union Territory" : d.region || "State",
            capital: d.capital,
            chiefMinister: d.chief_minister || null,
            governor: d.governor || d.governor_or_lg || null,
            administrator: d.administrator || null,
          });
        }
      }
    }

    const list: (RawEntry & { seqIndex: number })[] = [];
    for (const name of GEO_TOUR_ORDER) {
      const found = byName.get(name);
      if (found) {
        list.push({ ...found, seqIndex: list.length + 1 });
        byName.delete(name);
      }
    }
    for (const rem of byName.values()) {
      list.push({ ...rem, seqIndex: list.length + 1 });
    }
    return list;
  }, []);

  let mode: "intro" | "focus" | "outro" = "intro";
  let localFrame = frame;
  let sceneDuration = INTRO_FRAMES;
  let activeName: string | undefined;
  let prevName: string | undefined;
  let cardInfo: FlyoverCardInfo | undefined;
  let litNames: string[] = [];
  let tagLabel = "CAREERSCLOUD • INDIA 2026 STATIC GK";

  if (frame < INTRO_FRAMES) {
    mode = "intro";
    localFrame = frame;
    sceneDuration = INTRO_FRAMES;
    litNames = [];
  } else if (frame < OUTRO_START) {
    mode = "focus";
    const timingItems = youtubeAudioManifest.items;
    let idx = timingItems.findIndex(
      (t) => frame >= t.startFrame && frame < t.startFrame + t.durationFrames
    );
    if (idx === -1) idx = timingItems.length - 1;
    const timing = timingItems[idx];
    const cur = orderedEntries.find((e) => e.name === timing.name) || orderedEntries[idx];
    localFrame = Math.max(0, frame - timing.startFrame);
    sceneDuration = timing.durationFrames;
    activeName = cur.name;
    prevName = idx > 0 ? orderedEntries[idx - 1].name : undefined;
    litNames = orderedEntries.slice(0, idx).map((e) => e.name);
    cardInfo = {
      badgeNum: String(cur.seqIndex),
      name: cur.name,
      subtitle: cur.subtitle,
      capital: cur.capital,
      chiefMinister: cur.chiefMinister,
      governor: cur.governor,
      administrator: cur.administrator,
    };
    tagLabel = `${cur.seqIndex} / ${orderedEntries.length} • ${cur.subtitle.toUpperCase()}`;
  } else {
    mode = "outro";
    localFrame = frame - OUTRO_START;
    sceneDuration = youtubeAudioManifest.outroFrames;
    prevName = orderedEntries[orderedEntries.length - 1]?.name;
    litNames = orderedEntries.map((e) => e.name);
    tagLabel = "COMPLETE • 28 STATES & 8 UNION TERRITORIES";
  }

  const outroPins = useMemo(
    () =>
      orderedEntries.map((e) => ({
        name: e.name,
        index: e.seqIndex,
        personName: e.chiefMinister || e.governor || e.administrator,
      })),
    [orderedEntries]
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#070709" }}>
      <IndiaFlyoverMapLandscape
        mode={mode}
        activeName={activeName}
        prevName={prevName}
        litNames={litNames}
        cardInfo={cardInfo}
        localFrame={localFrame}
        sceneDuration={sceneDuration}
        totalCount={orderedEntries.length}
        ctaText="Follow Careers Cloud For More Current Affairs"
        ctaSub="Like • Share • Subscribe"
        outroPins={outroPins}
      />

      <BroadcastTag
        label={tagLabel}
        accentColor="#FCD34D"
        bgColor="rgba(22, 16, 12, 0.88)"
      />

      {/* Continuous Official CareersCloud Logo in TOP-RIGHT corner */}
      <div
        style={{
          position: "absolute",
          top: 36,
          right: 48,
          zIndex: 100,
          pointerEvents: "none",
        }}
      >
        <BrandLogo variant="dark" width={220} height="auto" />
      </div>
    </AbsoluteFill>
  );
};
