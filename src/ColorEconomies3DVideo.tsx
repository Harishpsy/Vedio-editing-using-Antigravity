import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { BrandLogo } from "./components/BrandLogo";
import { COLOR_ECONOMIES, ECONOMY_MAP, getThemeForSegment } from "./data/colorEconomiesData";
import defaultManifestJson from "./data/colorEconomiesAudioManifest.json";
import imagesJson from "./data/colorEconomiesImages.json";
import type { ColorEconomiesManifest } from "./ColorEconomiesVideo";
import type { WordTiming } from "./components/ColorEconomiesComponents";

const IMGS = imagesJson as Record<string, string>;
import {
  SeededParticles,
  useCinematicCameraMotion,
} from "./components/three/ColorEconomies3DShared";

const SEGMENT_ACCENTS: Record<string, { bg: string; rim: string; particle: string }> = {
  channel_intro: { bg: "#061018", rim: "#14B8A6", particle: "#5EEAD4" },
  hook: { bg: "#05070D", rim: "#F59E0B", particle: "#FDE68A" },
  recap: { bg: "#07090F", rim: "#38BDF8", particle: "#E2E8F0" },
  promo: { bg: "#05130E", rim: "#10B981", particle: "#6EE7B7" },
  closing: { bg: "#05080F", rim: "#FACC15", particle: "#FDE68A" },
};

const Segment3DStage: React.FC<{ segId: string; durationFrames: number }> = ({
  segId,
  durationFrames,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const t = frame / fps;
  const durationSec = durationFrames / fps;
  const { smooth, driftX, driftY } = useCinematicCameraMotion(t, durationSec, segId);

  const econ = ECONOMY_MAP[segId];
  const palette = econ
    ? { bg: econ.bgBase, rim: econ.accent, particle: econ.secondary }
    : SEGMENT_ACCENTS[segId] ?? { bg: "#05070D", rim: "#F59E0B", particle: "#FDE68A" };

  return (
    <ThreeCanvas
      width={width}
      height={height}
      camera={{ fov: 40, position: [driftX, 0.25 + driftY, 7.2 - smooth * 0.6], near: 0.1, far: 100 }}
      gl={{ antialias: true, preserveDrawingBuffer: true, alpha: true }}
    >
      <SeededParticles count={140} color={palette.particle} radius={10} height={6} t={t} seed={segId} size={0.045} />
    </ThreeCanvas>
  );
};

const CleanBottomSubtitles: React.FC<{
  words: WordTiming[];
  keywords?: string[];
  accent: string;
  currentSec: number;
  compact?: boolean;
}> = ({ words, keywords = [], accent, currentSec, compact = false }) => {
  if (!words || words.length === 0) return null;

  const CHUNK_SIZE = 10;
  let activeIdx = words.findIndex((w) => currentSec >= w.start && currentSec <= w.end);
  if (activeIdx === -1) {
    activeIdx = words.findIndex((w) => w.start > currentSec);
    activeIdx = activeIdx === -1 ? words.length - 1 : Math.max(0, activeIdx - 1);
  }
  const chunkStart = Math.floor(activeIdx / CHUNK_SIZE) * CHUNK_SIZE;
  const chunk = words.slice(chunkStart, chunkStart + CHUNK_SIZE);
  const kwSet = new Set(keywords.map((k) => k.toLowerCase().replace(/[^a-z0-9]/g, "")));

  return (
    <div
      style={{
        position: "absolute",
        left: compact ? 48 : 96,
        right: compact ? 48 : 96,
        bottom: compact ? 22 : 122,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 30,
      }}
    >
      <div
        style={{
          background: "rgba(5, 8, 16, 0.88)",
          border: "1.5px solid rgba(255,255,255,0.18)",
          borderRadius: compact ? 14 : 18,
          padding: compact ? "12px 30px" : "18px 36px",
          maxWidth: compact ? 1780 : 1680,
          textAlign: "center",
          fontSize: compact ? 28 : 40,
          fontWeight: 800,
          lineHeight: compact ? 1.24 : 1.32,
          backdropFilter: "blur(10px)",
          boxShadow: "0 14px 40px rgba(0,0,0,0.65)",
        }}
      >
        {chunk.map((w, idx) => {
          const clean = w.word.toLowerCase().replace(/[^a-z0-9]/g, "");
          const isKeyword = kwSet.has(clean);
          const isSpoken = currentSec >= w.start - 0.04;
          const color = !isSpoken
            ? "rgba(255,255,255,0.34)"
            : isKeyword
            ? "#FACC15"
            : "#FFFFFF";
          return (
            <span
              key={`${chunkStart + idx}-${w.start}`}
              style={{
                color,
                marginRight: 9,
                display: "inline-block",
                textShadow: isSpoken && isKeyword ? `0 0 18px ${accent}66` : "none",
              }}
            >
              {w.word}
            </span>
          );
        })}
      </div>
    </div>
  );
};

export const ColorEconomies3DVideo: React.FC<{
  manifest?: ColorEconomiesManifest;
  muteAudio?: boolean;
}> = ({ manifest = defaultManifestJson as ColorEconomiesManifest, muteAudio = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const totalFrames = Math.max(1, manifest.totalFrames);

  return (
    <AbsoluteFill style={{ backgroundColor: "#05070D", fontFamily: "Inter, system-ui, sans-serif" }}>
      {!muteAudio && manifest.bgMusicFile && (
        <Audio
          src={staticFile(manifest.bgMusicFile)}
          volume={(f) => {
            const fadeOutStart = Math.max(0, totalFrames - fps * 5);
            if (f >= fadeOutStart) {
              return Math.max(0, 0.06 * (1 - (f - fadeOutStart) / (fps * 5)));
            }
            return 0.06;
          }}
        />
      )}

      {manifest.segments.map((seg) => {
        const localFrame = frame - seg.startFrame;
        const localSec = Math.max(0, localFrame / fps);
        const econ = ECONOMY_MAP[seg.id];
        const segTheme = getThemeForSegment(seg.id);
        const fadeIn = interpolate(localFrame, [0, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

        return (
          <Sequence key={seg.id} from={seg.startFrame} durationInFrames={seg.durationFrames}>
            {!muteAudio && seg.wavFile && <Audio src={staticFile(seg.wavFile)} volume={1.0} />}

            {/* Full-Screen 1920x1080 Real-World Movie Backdrop with Cinematic Ken Burns & Crossfade */}
            {seg.id !== "hook" && (() => {
              const slots =
                econ?.imageSlots ??
                (seg.id === "channel_intro"
                  ? ["intro_study"]
                  : seg.id === "hook"
                  ? ["green_1", "blue_3", "orange_1"]
                  : seg.id === "promo"
                  ? ["promo_park", "promo_un"]
                  : []);
              const available = slots.map((slot) => IMGS[slot]).filter(Boolean);
              if (available.length === 0) {
                return (
                  <AbsoluteFill style={{ opacity: fadeIn }}>
                    <Segment3DStage segId={seg.id} durationFrames={seg.durationFrames} />
                  </AbsoluteFill>
                );
              }
              const segProg = Math.max(0, Math.min(0.999, localFrame / Math.max(1, seg.durationFrames)));
              const idx = Math.floor(segProg * available.length);
              const imgPath = available[idx];
              if (!imgPath) return null;
              const subProg = (segProg * available.length) - idx;
              const kenBurns = 1.04 + subProg * 0.08;
              const panX = (idx % 2 === 0 ? -1 : 1) * (subProg - 0.5) * 32;
              return (
                <AbsoluteFill style={{ opacity: fadeIn, overflow: "hidden" }}>
                  <Img
                    src={staticFile(imgPath)}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      transform: `scale(${kenBurns}) translateX(${panX}px)`,
                      filter: "brightness(0.76) contrast(1.08) saturate(1.1)",
                    }}
                  />
                  {/* Subtle transparent atmospheric particles floating over the real scene */}
                  <AbsoluteFill style={{ pointerEvents: "none", opacity: 0.55 }}>
                    <Segment3DStage segId={seg.id} durationFrames={seg.durationFrames} />
                  </AbsoluteFill>
                </AbsoluteFill>
              );
            })()}

            {/* Subtle Cinematic Vignette (keeps text razor-sharp over real footage) */}
            {seg.id !== "hook" && (
              <AbsoluteFill
                style={{
                  background:
                    seg.id === "recap" || seg.id === "closing"
                      ? "radial-gradient(circle at 50% 45%, rgba(5,7,13,0.28) 0%, rgba(5,7,13,0.78) 100%)"
                      : "linear-gradient(90deg, rgba(5,7,13,0.88) 0%, rgba(5,7,13,0.58) 50%, rgba(5,7,13,0.16) 100%)",
                  pointerEvents: "none",
                }}
              />
            )}

            {/* Segment 01: AffairsCloud Channel Introduction HUD */}
            {seg.id === "channel_intro" && (
              <div style={{ position: "absolute", left: 96, top: 150, maxWidth: 1320 }}>
                <div
                  style={{
                    color: "#2DD4BF",
                    fontSize: 26,
                    fontWeight: 800,
                    letterSpacing: 3,
                    textTransform: "uppercase",
                    marginBottom: 18,
                  }}
                >
                  AffairsCloud YouTube Channel • Since 2014
                </div>
                <div style={{ color: "#FFFFFF", fontSize: 80, fontWeight: 900, lineHeight: 1.06, marginBottom: 24 }}>
                  Current Affairs &amp;
                  <br />
                  <span style={{ color: "#FACC15" }}>Banking Awareness</span>
                </div>
                <div style={{ color: "#E2E8F0", fontSize: 36, lineHeight: 1.4, marginBottom: 32, fontWeight: 500 }}>
                  Detailed PDFs • Handwritten Notes • Practice Quizzes
                </div>
                <div style={{ display: "flex", gap: 22, alignItems: "center" }}>
                  <div
                    style={{
                      background: "rgba(20,184,166,0.25)",
                      border: "2px solid #2DD4BF",
                      borderRadius: 14,
                      padding: "14px 30px",
                      color: "#FFFFFF",
                      fontSize: 30,
                      fontWeight: 800,
                    }}
                  >
                    careerscloud.in
                  </div>
                  <div style={{ color: "#99F6E4", fontSize: 28, fontWeight: 700 }}>
                    CareersCloud Android App
                  </div>
                </div>
              </div>
            )}

            {/* Segment 02: 12 Color Economies Master Overview Infographic (after intro, before #1 Orange) */}
            {seg.id === "hook" && (() => {
              const segProg = Math.max(0, Math.min(1, localFrame / Math.max(1, seg.durationFrames)));
              const thumbScale = interpolate(segProg, [0, 1], [1.0, 1.028]);
              const thumbFadeOut = interpolate(
                localFrame,
                [Math.max(0, seg.durationFrames - 18), seg.durationFrames],
                [1, 0],
                { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
              );
              const overviewSrc =
                IMGS["thumbnail_overview_12"] ?? "assets/images/color_economies/thumbnail_overview_12.jpg";
              return (
                <AbsoluteFill
                  style={{
                    background: "radial-gradient(circle at 50% 44%, #102438 0%, #091826 52%, #06101B 100%)",
                    opacity: fadeIn * thumbFadeOut,
                    overflow: "hidden",
                  }}
                >
                  {/* Soft ambient atmospheric particles behind/around the wheel */}
                  <AbsoluteFill style={{ pointerEvents: "none", opacity: 0.25 }}>
                    <Segment3DStage segId={seg.id} durationFrames={seg.durationFrames} />
                  </AbsoluteFill>

                  {/* Framed 16:9 infographic shifted slightly up so bottom subtitle never covers #7 Yellow */}
                  <div
                    style={{
                      position: "absolute",
                      top: 8,
                      left: 0,
                      right: 0,
                      bottom: 108,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: 1712,
                        height: 963,
                        overflow: "hidden",
                        borderRadius: 18,
                        position: "relative",
                        boxShadow: "0 20px 70px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.06)",
                      }}
                    >
                      <Img
                        src={staticFile(overviewSrc)}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                          transform: `scale(${thumbScale})`,
                          filter: "brightness(1.02) contrast(1.04) saturate(1.05)",
                        }}
                      />
                    </div>
                  </div>

                  {/* Subtle top-left overview label (leaves entire 12-economy wheel unobstructed) */}
                  <div
                    style={{
                      position: "absolute",
                      top: 26,
                      left: 38,
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      background: "rgba(6, 16, 29, 0.82)",
                      border: "1.5px solid rgba(250, 204, 21, 0.55)",
                      borderRadius: 999,
                      padding: "8px 20px",
                      boxShadow: "0 8px 24px rgba(0,0,0,0.45)",
                      zIndex: 25,
                    }}
                  >
                    <div
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: "50%",
                        backgroundColor: "#FACC15",
                        boxShadow: "0 0 10px #FACC15",
                      }}
                    />
                    <span
                      style={{
                        color: "#FEF08A",
                        fontSize: 19,
                        fontWeight: 800,
                        letterSpacing: 1.8,
                        textTransform: "uppercase",
                      }}
                    >
                      Overview • 12 Colour Economies
                    </span>
                  </div>
                </AbsoluteFill>
              );
            })()}

            {/* Segment 04: 12 Individual Colour-Coded Economies */}
            {econ && (
              <div style={{ position: "absolute", left: 96, top: 120, right: 240, maxWidth: 1420 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 16 }}>
                  <div
                    style={{
                      background: econ.accent,
                      color: econ.textOnAccent,
                      fontWeight: 900,
                      fontSize: 26,
                      padding: "8px 20px",
                      borderRadius: 10,
                    }}
                  >
                    {econ.num} / 12
                  </div>
                  {econ.alsoKnownAs && (
                    <div
                      style={{
                        color: "#F8FAFC",
                        fontSize: 24,
                        fontWeight: 700,
                        border: "1.5px solid rgba(226,232,240,0.45)",
                        padding: "7px 18px",
                        borderRadius: 10,
                      }}
                    >
                      {econ.alsoKnownAs}
                    </div>
                  )}
                </div>

                <div
                  style={{
                    color: "#FFFFFF",
                    fontSize: 86,
                    fontWeight: 900,
                    lineHeight: 1.04,
                    marginBottom: 20,
                    textShadow: "0 8px 32px rgba(0,0,0,0.7)",
                  }}
                >
                  <span style={{ color: econ.accent }}>{econ.shortName.toUpperCase()}</span> ECONOMY
                </div>

                <div
                  style={{
                    color: "#F8FAFC",
                    fontSize: 38,
                    lineHeight: 1.36,
                    fontWeight: 600,
                    marginBottom: 26,
                    maxWidth: 1280,
                    textShadow: "0 4px 18px rgba(0,0,0,0.65)",
                  }}
                >
                  {econ.definition}
                </div>

                {/* Purple Economy 3 Dimensions */}
                {econ.dimensions && (
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 24 }}>
                    {econ.dimensions.map((d) => (
                      <div
                        key={d.num}
                        style={{
                          background: "rgba(30,12,48,0.84)",
                          borderTop: "4px solid #A855F7",
                          padding: "14px 20px",
                          borderRadius: 12,
                        }}
                      >
                        <div style={{ color: "#E9D5FF", fontWeight: 800, fontSize: 24, marginBottom: 6 }}>
                          {d.num}. {d.title}
                        </div>
                        <div style={{ color: "#E2E8F0", fontSize: 20, lineHeight: 1.32 }}>{d.detail}</div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Keyword Chips */}
                <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                  {econ.sectors.map((s) => (
                    <div
                      key={s}
                      style={{
                        background: "rgba(15,23,42,0.80)",
                        border: `2px solid ${econ.accent}`,
                        color: "#F8FAFC",
                        padding: "10px 22px",
                        borderRadius: 999,
                        fontSize: 23,
                        fontWeight: 700,
                      }}
                    >
                      {s}
                    </div>
                  ))}
                </div>
              </div>
            )}



            {/* Segment 05: Comparative Recap */}
            {seg.id === "recap" && (
              <div style={{ position: "absolute", left: 72, right: 72, top: 88 }}>
                <div style={{ color: "#FACC15", fontSize: 25, fontWeight: 800, letterSpacing: 3, marginBottom: 6 }}>
                  QUICK EXAM REVISION
                </div>
                <div style={{ color: "#FFFFFF", fontSize: 54, fontWeight: 900, marginBottom: 24 }}>
                  12 Colour-Coded Economies — At a Glance
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
                  {COLOR_ECONOMIES.map((e) => (
                    <div
                      key={e.id}
                      style={{
                        background: "rgba(10,14,24,0.86)",
                        border: `2px solid ${e.accent}`,
                        borderRadius: 14,
                        padding: "15px 20px",
                      }}
                    >
                      <div style={{ color: e.accent, fontWeight: 800, fontSize: 24, marginBottom: 6 }}>
                        {e.num}. {e.name}
                      </div>
                      <div style={{ color: "#F1F5F9", fontSize: 18.5, lineHeight: 1.34 }}>{e.definition}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Segment 06: Static GK Course Promo */}
            {seg.id === "promo" && (
              <div style={{ position: "absolute", left: 96, top: 150, maxWidth: 1340 }}>
                <div style={{ color: "#34D399", fontSize: 26, fontWeight: 800, letterSpacing: 3, marginBottom: 14 }}>
                  DEDICATED COURSE • CAREERSCLOUD
                </div>
                <div style={{ color: "#FFFFFF", fontSize: 78, fontWeight: 900, lineHeight: 1.06, marginBottom: 24 }}>
                  Static GK <span style={{ color: "#FACC15" }}>Course</span>
                </div>
                <div style={{ color: "#F1F5F9", fontSize: 34, lineHeight: 1.44, marginBottom: 28, fontWeight: 500 }}>
                  National Parks • Tiger Reserves • Wildlife Sanctuaries • Dams • Rivers • International Organisations • Countries &amp; Capitals
                </div>
                <div style={{ color: "#99F6E4", fontSize: 30, fontWeight: 800 }}>
                  Topic-wise Articles &amp; Quizzes — careerscloud.in &amp; CareersCloud Android App
                </div>
              </div>
            )}

            {/* Segment 07: Branded Closing */}
            {seg.id === "closing" && (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  textAlign: "center",
                  gap: 24,
                }}
              >
                <BrandLogo variant="dark" width={420} />
                <div style={{ color: "#FACC15", fontSize: 40, fontWeight: 800 }}>
                  Stay updated. Stay prepared. Learn with CareersCloud!
                </div>
                <div style={{ color: "#FFFFFF", fontSize: 28, fontWeight: 600, letterSpacing: 1.5 }}>
                  careerscloud.in
                </div>
              </div>
            )}

            {/* Clean Bottom-Safe Progressive Word-by-Word Subtitles */}
            {seg.id !== "closing" && seg.id !== "recap" && (
              <CleanBottomSubtitles
                words={seg.words}
                keywords={seg.keywords}
                accent={segTheme.accent}
                currentSec={localSec}
                compact={seg.id === "hook"}
              />
            )}
          </Sequence>
        );
      })}

      {/* Permanent Official Top-Right BrandLogo */}
      <div style={{ position: "absolute", top: 30, right: 44, zIndex: 50 }}>
        <BrandLogo variant="dark" width={190} />
      </div>
    </AbsoluteFill>
  );
};
