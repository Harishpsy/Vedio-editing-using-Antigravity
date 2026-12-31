import React from "react";
import { MemeReelLabel, MemeReelProps, MemeReelTemplate } from "./MemeReelTemplate";
import tracksData from "./data/superheroTracks.json";

/**
 * Superhero Rescue v3 — True Full-Screen 1080x1920 Instagram Reel / YouTube Short
 * with real OpenCV TrackerCSRT per-frame motion tracking on every subject.
 */
export const SUPERHERO_RESCUE_DURATION_SEC = 18.2;
export const SUPERHERO_RESCUE_FPS = 30;
export const SUPERHERO_RESCUE_FRAMES = Math.round(
  SUPERHERO_RESCUE_DURATION_SEC * SUPERHERO_RESCUE_FPS
);

const trackedLabels: MemeReelLabel[] = tracksData.tracks.map((tr) => ({
  id: tr.id,
  text: tr.text,
  subtext: tr.subtext ?? undefined,
  style: tr.style as MemeReelLabel["style"],
  pointer: (tr.pointer ?? "down") as MemeReelLabel["pointer"],
  showLogo: Boolean(tr.showLogo),
  scale: tr.scale ?? 0.9,
  startFrame: tr.startFrame,
  endFrame: tr.endFrame,
  startSec: tr.startFrame / SUPERHERO_RESCUE_FPS,
  endSec: tr.endFrame / SUPERHERO_RESCUE_FPS,
  keyframes: [],
  points: tr.points,
}));

// Subtle clean triumph badge during S7 (stopped calm hero shot)
const staticBadges: MemeReelLabel[] = [
  {
    id: "S7_stopped_badge",
    text: "Pressure Stopped!",
    style: "payoff",
    pointer: "none",
    scale: 0.94,
    startFrame: 352,
    endFrame: 404,
    startSec: 352 / SUPERHERO_RESCUE_FPS,
    endSec: 404 / SUPERHERO_RESCUE_FPS,
    keyframes: [
      { t: 352 / SUPERHERO_RESCUE_FPS, x: 755, y: 495 },
      { t: 404 / SUPERHERO_RESCUE_FPS, x: 755, y: 495 },
    ],
  },
];

export const SUPERHERO_RESCUE_PROPS: MemeReelProps = {
  // Audio muxed externally via ffmpeg (avoids Windows IPv6 ::1:3000 download issue)
  audioSrc: undefined,
  fullScreen: true,
  topBannerTop: 128,
  bottomBannerTop: 1555,
  blurredBackdrop: false,
  impactSec: 8.0,
  topBanner: {
    text: "When GA Exam Pressure Hits Hard...",
    bgColor: "#FEDD00",
    textColor: "#0F172A",
  },
  bottomBanner: {
    text: "Hold On, Aspirant!",
    bgColor: "#FEDD00",
    textColor: "#0F172A",
  },
  endCaptionSec: 11.6,
  endCaption: {
    text: "Your GA Preparation Partner",
    bgColor: "#FEDD00",
    textColor: "#0F172A",
  },
  endCardSec: 16.0,
  endCardTitle: "Your GA Preparation Partner",
  endCardSubtitle: "Daily Current Affairs  •  Static GK  •  Exam Quizzes",
  segments: [
    {
      src: "assets/videos/superman_fullscreen.mp4",
      sourceStartSec: 0,
      durationSec: 18.2,
      playbackRate: 1.0,
      zoom: 1.0,
    },
  ],
  labels: [...trackedLabels, ...staticBadges],
};

export const SuperheroRescueVideo: React.FC = () => {
  return <MemeReelTemplate {...SUPERHERO_RESCUE_PROPS} />;
};
