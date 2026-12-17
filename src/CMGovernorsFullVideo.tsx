import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { BrandLogo } from "./components/BrandLogo";
import { BroadcastTag } from "./components/CMGovernorsComponents";
import { FlyoverCardInfo, IndiaFlyoverMap } from "./components/IndiaFlyoverMap";
import manifestData from "./data/cmGovernorsManifest.json";
import fullAudioManifest from "./data/cmGovernorsFullAudioManifest.json";

interface RawEntry {
  kind: "state" | "ut";
  name: string;
  subtitle: string;
  capital: string;
  chiefMinister: string | null;
  governor: string | null;
  administrator: string | null;
}

/**
 * Geographic tour order across India (North -> West/Central -> South -> East -> North-East)
 * so the camera flyover glides smoothly from neighboring state to state.
 */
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

const INTRO_FRAMES = fullAudioManifest.introFrames;
const OUTRO_START = fullAudioManifest.outroStartFrame;
const OUTRO_FRAMES = fullAudioManifest.outroFrames;

export const CMGovernorsFullDuration = fullAudioManifest.totalFrames;

export const CMGovernorsFullVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  // Extract all 36 unique States + UTs from cmGovernorsManifest.json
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
    // Append any remaining entries safely
    for (const rem of byName.values()) {
      list.push({ ...rem, seqIndex: list.length + 1 });
    }
    return list;
  }, []);

  const totalItemsEnd = OUTRO_START;

  let mode: "overview" | "focus" | "outro" = "overview";
  let localFrame = frame;
  let sceneDuration = INTRO_FRAMES;
  let activeName: string | undefined;
  let prevName: string | undefined;
  let cardInfo: FlyoverCardInfo | undefined;
  let litNames: string[] = [];
  let tagLabel = "INDIA 2026 • ALL 28 STATES & 8 UNION TERRITORIES";

  if (frame < INTRO_FRAMES) {
    mode = "overview";
    localFrame = frame;
    sceneDuration = INTRO_FRAMES;
    litNames = [];
  } else if (frame < totalItemsEnd) {
    mode = "focus";
    const timingItems = fullAudioManifest.items;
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
    localFrame = frame - totalItemsEnd;
    sceneDuration = OUTRO_FRAMES;
    prevName = orderedEntries[orderedEntries.length - 1]?.name;
    litNames = orderedEntries.map((e) => e.name);
    tagLabel = "COMPLETE • 28 STATES & 8 UNION TERRITORIES";
  }

  const allItemNames = useMemo(() => orderedEntries.map((e) => e.name), [orderedEntries]);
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

      <IndiaFlyoverMap
        mode={mode}
        activeName={activeName}
        prevName={prevName}
        litNames={litNames}
        cardInfo={cardInfo}
        localFrame={localFrame}
        sceneDuration={sceneDuration}
        overviewTitle="CMs & GOVERNORS"
        overviewSubtitle="All 28 States & 8 Union Territories (2026)"
        ctaText="Follow Careers Cloud For More Current Affairs"
        ctaSub="Save & Share"
        pinNames={[]}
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
