import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BrandLogo } from "./components/BrandLogo";
import {
  AccentDivider,
  BroadcastTag,
  KenBurnsPhoto,
  NewsGridBackdrop,
  ProgressiveSubtitles,
  SubtitleChunk,
} from "./components/common/DocumentaryPrimitives";
import {
  AboutISROCard,
  AerospaceTelemetryOverlay,
  AstronautSilhouettes,
  DeploymentStageTrack,
  RealisticParachuteMotion,
  TwoStageReefingDiagram,
} from "./components/GaganyaanComponents";
import { IndiaStateMap } from "./components/IndiaStateMap";
import manifestRaw from "./data/gaganyaanAudioManifest.json";
import { COMMON_COLORS, COMMON_FONTS, SCENE_THEMES } from "./theme/sceneThemes";

interface SceneTiming {
  id: string;
  startSec: number;
  endSec: number;
  durationSec: number;
  startFrame: number;
  endFrame: number;
  durationFrames: number;
  speechDur: number;
}

interface AudioManifest {
  fps: number;
  totalFrames: number;
  totalSeconds: number;
  scenes: Record<string, SceneTiming>;
  chunks: SubtitleChunk[];
}

export const GAGANYAAN_MANIFEST = manifestRaw as unknown as AudioManifest;

const Scene1Intro: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = Math.min(1, frame / Math.max(1, durationFrames));
  const logoSpring = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 14, stiffness: 100 } });
  const titleSpring = spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 16, stiffness: 120 } });

  const earthScale = interpolate(progress, [0, 1], [1.06, 1.18]);
  const earthRot = interpolate(progress, [0, 1], [-3, 3]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#050814" }}>
      <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
        <Img
          src={staticFile("assets/images/gaganyaan/earth_from_space.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center 60%",
            transform: `scale(${earthScale}) rotate(${earthRot}deg)`,
            filter: "contrast(1.1) saturate(1.15) brightness(0.76)",
          }}
        />
      </div>
      <AerospaceTelemetryOverlay accent="#38BDF8" />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(circle at 50% 42%, rgba(14,165,233,0.12) 0%, rgba(5,8,20,0.72) 82%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          top: 310,
          left: 60,
          right: 60,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          zIndex: 30,
        }}
      >
        <div
          style={{
            transform: `scale(${interpolate(logoSpring, [0, 1], [0.82, 1])})`,
            opacity: logoSpring,
            marginBottom: 34,
          }}
        >
          <BrandLogo variant="dark" height={124} shadow />
        </div>

        <AccentDivider width={320} delay={14} color="#FCD34D" />

        <div
          style={{
            marginTop: 28,
            padding: "14px 32px",
            borderRadius: 999,
            background: "rgba(15, 23, 42, 0.88)",
            border: "2px solid rgba(252, 211, 77, 0.78)",
            boxShadow: "0 10px 30px rgba(0,0,0,0.55)",
            opacity: titleSpring,
            transform: `translateY(${interpolate(titleSpring, [0, 1], [20, 0])}px)`,
          }}
        >
          <span
            style={{
              fontFamily: COMMON_FONTS.heading,
              fontSize: 28,
              fontWeight: 900,
              letterSpacing: 2.8,
              color: "#FCD34D",
            }}
          >
            ISRO • GAGANYAAN MISSION
          </span>
        </div>

        <div
          style={{
            marginTop: 28,
            fontFamily: COMMON_FONTS.heading,
            fontSize: 52,
            fontWeight: 900,
            lineHeight: 1.12,
            color: "#FFFFFF",
            textShadow: "0 6px 24px rgba(0,0,0,0.85)",
            opacity: titleSpring,
          }}
        >
          <span style={{ color: "#38BDF8" }}>5.25-TONNE</span> PARACHUTE SYSTEM TEST
        </div>

        <div
          style={{
            marginTop: 14,
            fontFamily: COMMON_FONTS.heading,
            fontSize: 30,
            fontWeight: 800,
            letterSpacing: 1.6,
            color: "#BAE6FD",
            opacity: titleSpring,
          }}
        >
          SAFE ASTRONAUT RECOVERY
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Scene2Headline: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = SCENE_THEMES.science_tech;
  const headSpring = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 16, stiffness: 110 } });

  return (
    <AbsoluteFill style={{ backgroundColor: theme.baseBg }}>
      <RealisticParachuteMotion
        src="assets/images/gaganyaan/modern_parachute_test.jpg"
        durationFrames={durationFrames}
        opacity={0.92}
        swayAmpDeg={2.2}
        zoomFrom={1.04}
        zoomTo={1.16}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(8,14,32,0.82) 0%, rgba(8,14,32,0.28) 48%, rgba(8,14,32,0.86) 100%)",
        }}
      />
      <NewsGridBackdrop theme={theme} />
      <BroadcastTag label="BREAKING SPACE NEWS" accentColor="#38BDF8" />

      <div
        style={{
          position: "absolute",
          top: 165,
          left: 52,
          right: 52,
          zIndex: 35,
          opacity: headSpring,
          transform: `translateY(${interpolate(headSpring, [0, 1], [24, 0])}px)`,
        }}
      >
        <div
          style={{
            display: "inline-block",
            padding: "10px 22px",
            borderRadius: 12,
            background: "rgba(249, 115, 22, 0.28)",
            border: "2px solid #F97316",
            fontFamily: COMMON_FONTS.heading,
            fontSize: 28,
            fontWeight: 900,
            letterSpacing: 2.2,
            color: "#FDBA74",
            marginBottom: 16,
          }}
        >
          ISRO TESTS
        </div>

        <h1
          style={{
            margin: 0,
            fontFamily: COMMON_FONTS.heading,
            fontSize: 68,
            fontWeight: 900,
            lineHeight: 1.06,
            color: "#FFFFFF",
            textShadow: "0 6px 24px rgba(0,0,0,0.85)",
          }}
        >
          <span style={{ color: "#FCD34D" }}>5.25-TONNE</span>
          <br />
          PARACHUTE SYSTEM
        </h1>

        <div style={{ marginTop: 18 }}>
          <AccentDivider width={280} delay={14} color="#38BDF8" />
        </div>

        <div
          style={{
            marginTop: 18,
            fontFamily: COMMON_FONTS.heading,
            fontSize: 34,
            fontWeight: 900,
            letterSpacing: 1.2,
            color: "#BAE6FD",
            textShadow: "0 3px 12px rgba(0,0,0,0.8)",
          }}
        >
          FOR SAFE ASTRONAUT RECOVERY
        </div>
        <div
          style={{
            marginTop: 10,
            fontFamily: COMMON_FONTS.heading,
            fontSize: 30,
            fontWeight: 900,
            letterSpacing: 2.2,
            color: "#FCD34D",
            textShadow: "0 3px 12px rgba(0,0,0,0.8)",
          }}
        >
          GAGANYAAN MISSION
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Scene3Overview: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = SCENE_THEMES.civic_process;

  const facts = [
    { k: "TESTED BY", v: "ISRO – Indian Space Research Organisation", delay: 8 },
    { k: "ACHIEVEMENT", v: "India's first two-stage reefing parachute system validated", delay: 22 },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: theme.baseBg }}>
      <KenBurnsPhoto
        src="assets/images/gaganyaan/gaganyaan_module_real.jpg"
        durationFrames={durationFrames}
        theme={theme}
        zoomFrom={1.02}
        zoomTo={1.11}
        opacity={0.68}
      />
      <NewsGridBackdrop theme={theme} />
      <BroadcastTag label="AT A GLANCE / OVERVIEW" accentColor="#2DD4BF" />

      <div
        style={{
          position: "absolute",
          top: 148,
          left: 44,
          right: 44,
          display: "flex",
          flexDirection: "column",
          gap: 20,
          zIndex: 30,
        }}
      >
        <div style={{ display: "flex", alignItems: "stretch", gap: 18 }}>
          <div
            style={{
              width: 360,
              height: 460,
              borderRadius: 22,
              background: "rgba(10, 24, 28, 0.88)",
              border: "2px solid rgba(45, 212, 191, 0.62)",
              overflow: "hidden",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <IndiaStateMap
              activeName="Madhya Pradesh"
              accentColor="#FCD34D"
              secondaryColor="#2DD4BF"
              width={360}
              height={460}
              zoomToActive={true}
            />
          </div>

          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 16, justifyContent: "space-between" }}>
            <div
              style={{
                padding: "20px 22px",
                borderRadius: 18,
                background: "rgba(10, 24, 28, 0.92)",
                border: "2px solid rgba(252, 211, 77, 0.68)",
              }}
            >
              <div style={{ fontFamily: COMMON_FONTS.heading, fontSize: 21, fontWeight: 800, color: "#2DD4BF", letterSpacing: 1.4 }}>
                WHEN
              </div>
              <div style={{ fontFamily: COMMON_FONTS.heading, fontSize: 36, fontWeight: 900, color: "#FCD34D", marginTop: 4 }}>
                DECEMBER 2026
              </div>
            </div>

            <div
              style={{
                padding: "20px 22px",
                borderRadius: 18,
                background: "rgba(10, 24, 28, 0.92)",
                border: "2px solid rgba(45, 212, 191, 0.58)",
              }}
            >
              <div style={{ fontFamily: COMMON_FONTS.heading, fontSize: 21, fontWeight: 800, color: "#2DD4BF", letterSpacing: 1.4 }}>
                LOCATION
              </div>
              <div style={{ fontFamily: COMMON_FONTS.heading, fontSize: 32, fontWeight: 900, color: "#FFFFFF", marginTop: 4, lineHeight: 1.2 }}>
                Sheopur, Madhya Pradesh
              </div>
            </div>

            <div
              style={{
                padding: "20px 22px",
                borderRadius: 18,
                background: "rgba(10, 24, 28, 0.92)",
                border: "2px solid rgba(56, 189, 248, 0.58)",
              }}
            >
              <div style={{ fontFamily: COMMON_FONTS.heading, fontSize: 21, fontWeight: 800, color: "#38BDF8", letterSpacing: 1.4 }}>
                PARTNERS
              </div>
              <div style={{ fontFamily: COMMON_FONTS.heading, fontSize: 32, fontWeight: 900, color: "#FFFFFF", marginTop: 4 }}>
                DRDO • IAF • IA
              </div>
            </div>
          </div>
        </div>

        {facts.map((item) => {
          const s = spring({ frame: Math.max(0, frame - item.delay), fps, config: { damping: 16, stiffness: 120 } });
          return (
            <div
              key={item.k}
              style={{
                padding: "24px 28px",
                borderRadius: 20,
                background: "rgba(10, 24, 28, 0.92)",
                border: "2px solid rgba(45, 212, 191, 0.55)",
                opacity: s,
                transform: `translateY(${interpolate(s, [0, 1], [14, 0])}px)`,
              }}
            >
              <div style={{ fontFamily: COMMON_FONTS.heading, fontSize: 22, fontWeight: 800, color: "#FCD34D", letterSpacing: 1.5 }}>
                {item.k}
              </div>
              <div style={{ fontFamily: COMMON_FONTS.heading, fontSize: 34, fontWeight: 900, color: "#FFFFFF", marginTop: 6, lineHeight: 1.24 }}>
                {item.v}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const Scene4Process: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const theme = SCENE_THEMES.science_tech;
  const stageLen = durationFrames / 4;
  const stageIdx = Math.min(3, Math.floor(frame / Math.max(1, stageLen)));
  const stageProgress = (frame % Math.max(1, stageLen)) / Math.max(1, stageLen);

  const stageDetails = [
    {
      badge: "STAGE 1 – AIRCRAFT DROP TEST",
      title: "IAF IL-76 AIRCRAFT DROP TEST",
      sub: "Crew module test article released from IAF IL-76 aircraft.",
      marker: "AIRDROP RELEASE",
      photo: "assets/images/gaganyaan/iaf_il76.jpg",
      isParachute: false,
    },
    {
      badge: "STAGE 2 – DROGUE PARACHUTE",
      title: "DROGUE PARACHUTE",
      sub: "Stabilises and slows descent.",
      marker: "2.5 KM ALTITUDE",
      photo: "assets/images/gaganyaan/gaganyaan_module_real.jpg",
      isParachute: true,
    },
    {
      badge: "STAGE 3 – MAIN PARACHUTE",
      title: "MAIN PARACHUTE",
      sub: "Deployed at around 1 km.",
      marker: "~1 KM ALTITUDE",
      photo: "assets/images/gaganyaan/modern_parachute_test.jpg",
      isParachute: true,
    },
    {
      badge: "STAGE 4 – TWO-STAGE REEFING",
      title: "TWO-STAGE REEFING",
      sub: "Inflates in two controlled stages for gradual deceleration.",
      marker: "CONTROLLED INFLATION",
      photo: "assets/images/gaganyaan/modern_parachute_test.jpg",
      isParachute: true,
    },
  ][stageIdx];

  return (
    <AbsoluteFill style={{ backgroundColor: "#081022" }}>
      {stageDetails.isParachute ? (
        <RealisticParachuteMotion
          src={stageDetails.photo}
          durationFrames={Math.round(stageLen)}
          opacity={0.86}
          swayAmpDeg={stageIdx === 1 ? 1.5 : 2.2}
          zoomFrom={stageIdx === 3 ? 1.08 : 1.03}
          zoomTo={stageIdx === 3 ? 1.24 : 1.14}
        />
      ) : (
        <KenBurnsPhoto
          src={stageDetails.photo}
          durationFrames={Math.round(stageLen)}
          theme={theme}
          zoomFrom={1.03}
          zoomTo={1.14}
          opacity={0.84}
        />
      )}

      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(8,16,34,0.82) 0%, rgba(8,16,34,0.16) 44%, rgba(8,16,34,0.88) 100%)",
        }}
      />
      <AerospaceTelemetryOverlay accent="#F97316" />
      <BroadcastTag label="DEPLOYMENT SEQUENCE" accentColor="#F97316" />

      {/* Top Stage Track */}
      <div style={{ position: "absolute", top: 144, left: 40, right: 40, zIndex: 35 }}>
        <DeploymentStageTrack activeIndex={stageIdx} />
      </div>

      {/* Stage Info Card */}
      <div
        style={{
          position: "absolute",
          top: stageIdx === 3 ? 640 : 790,
          left: 44,
          right: 44,
          zIndex: 35,
          display: "flex",
          flexDirection: "column",
          gap: 16,
        }}
      >
        <div
          style={{
            padding: "22px 26px",
            borderRadius: 20,
            background: "rgba(9, 17, 36, 0.92)",
            border: "2px solid rgba(249, 115, 22, 0.72)",
            boxShadow: "0 14px 36px rgba(0,0,0,0.6)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
            <span style={{ fontFamily: COMMON_FONTS.heading, fontSize: 20, fontWeight: 800, color: "#FDBA74", letterSpacing: 1.4 }}>
              {stageDetails.badge}
            </span>
            <span
              style={{
                padding: "6px 14px",
                borderRadius: 999,
                background: "rgba(56, 189, 248, 0.22)",
                border: "1.5px solid #38BDF8",
                fontFamily: COMMON_FONTS.heading,
                fontSize: 19,
                fontWeight: 900,
                color: "#38BDF8",
                whiteSpace: "nowrap",
              }}
            >
              {stageDetails.marker}
            </span>
          </div>
          <div style={{ fontFamily: COMMON_FONTS.heading, fontSize: 38, fontWeight: 900, color: "#FFFFFF", marginTop: 10 }}>
            {stageDetails.title}
          </div>
          <div style={{ fontFamily: COMMON_FONTS.body, fontSize: 26, fontWeight: 700, color: "#F1F5F9", marginTop: 8, lineHeight: 1.3 }}>
            {stageDetails.sub}
          </div>
        </div>

        {stageIdx === 3 && <TwoStageReefingDiagram progress={stageProgress} />}
      </div>
    </AbsoluteFill>
  );
};

const Scene5Significance: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = SCENE_THEMES.defence_history;

  const points = [
    {
      num: "01",
      title: "REDUCES SUDDEN FORCES",
      desc: "Reduces sudden forces during deployment.",
      color: "#FCD34D",
      delay: 8,
    },
    {
      num: "02",
      title: "LIMITS STRUCTURAL STRESS",
      desc: "Limits structural stress on parachute and crew module.",
      color: "#38BDF8",
      delay: 24,
    },
    {
      num: "03",
      title: "ENHANCES STRUCTURAL MARGIN",
      desc: "Enhances structural margin and improves overall reliability.",
      color: "#34D399",
      delay: 40,
    },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: theme.baseBg }}>
      <RealisticParachuteMotion
        src="assets/images/gaganyaan/modern_parachute_test.jpg"
        durationFrames={durationFrames}
        opacity={0.56}
        swayAmpDeg={1.6}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(180deg, rgba(16,20,16,0.78) 0%, rgba(16,20,16,0.52) 50%, rgba(16,20,16,0.90) 100%)",
        }}
      />
      <NewsGridBackdrop theme={theme} />
      <BroadcastTag label="ENGINEERING SIGNIFICANCE" accentColor="#FCD34D" />

      <div style={{ position: "absolute", top: 155, left: 44, right: 44, zIndex: 35 }}>
        <div style={{ fontFamily: COMMON_FONTS.heading, fontSize: 56, fontWeight: 900, color: "#FFFFFF" }}>
          WHY THIS TEST <span style={{ color: "#FCD34D" }}>MATTERS</span>
        </div>
        <div style={{ marginTop: 14, marginBottom: 34 }}>
          <AccentDivider width={280} delay={6} color="#FCD34D" />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          {points.map((pt) => {
            const s = spring({ frame: Math.max(0, frame - pt.delay), fps, config: { damping: 15, stiffness: 115 } });
            return (
              <div
                key={pt.num}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 22,
                  padding: "32px 28px",
                  borderRadius: 22,
                  background: "rgba(15, 20, 24, 0.92)",
                  border: `2px solid ${pt.color}99`,
                  boxShadow: "0 14px 34px rgba(0,0,0,0.55)",
                  opacity: s,
                  transform: `translateX(${interpolate(s, [0, 1], [-28, 0])}px)`,
                }}
              >
                <div
                  style={{
                    minWidth: 86,
                    height: 86,
                    borderRadius: 20,
                    background: `${pt.color}24`,
                    border: `2.5px solid ${pt.color}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: COMMON_FONTS.heading,
                    fontSize: 36,
                    fontWeight: 900,
                    color: pt.color,
                  }}
                >
                  {pt.num}
                </div>
                <div>
                  <div style={{ fontFamily: COMMON_FONTS.heading, fontSize: 35, fontWeight: 900, color: pt.color }}>
                    {pt.title}
                  </div>
                  <div style={{ fontFamily: COMMON_FONTS.body, fontSize: 28, fontWeight: 600, color: "#F8FAFC", marginTop: 8, lineHeight: 1.32 }}>
                    {pt.desc}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Scene6Mission: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const phase2Start = Math.floor(durationFrames * 0.56);
  const isPhase2 = frame >= phase2Start;
  const phaseFrame = isPhase2 ? frame - phase2Start : frame;
  const reveal = spring({ frame: Math.max(0, phaseFrame - 4), fps, config: { damping: 16, stiffness: 110 } });
  const theme = SCENE_THEMES.science_tech;

  const specs = [
    { label: "OVERVIEW", val: "India's first Human Spaceflight Capability (HSFC) led by ISRO" },
    { label: "EXPECTED CREWED FLIGHT", val: "First quarter of 2027" },
    { label: "FUNDING", val: "Nearly Rs. 10,000 crore" },
    { label: "ORBIT", val: "Low Earth Orbit (LEO)" },
    { label: "LAUNCH VEHICLE", val: "Human-rated Launch Vehicle Mark-III (HLVM3)" },
    { label: "LAUNCH SITE", val: "Sriharikota, Andhra Pradesh" },
    { label: "RECOVERY", val: "Indian Ocean" },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: "#050814" }}>
      <KenBurnsPhoto
        src={isPhase2 ? "assets/images/gaganyaan/parachute_recovery.jpg" : "assets/images/gaganyaan/earth_from_space.jpg"}
        durationFrames={durationFrames}
        theme={theme}
        zoomFrom={1.03}
        zoomTo={1.14}
        opacity={0.58}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(5,8,20,0.82) 0%, rgba(5,8,20,0.44) 48%, rgba(5,8,20,0.92) 100%)",
        }}
      />
      <AerospaceTelemetryOverlay accent="#38BDF8" />
      <BroadcastTag label="ABOUT GAGANYAAN MISSION" accentColor="#38BDF8" />

      {!isPhase2 ? (
        <div
          style={{
            position: "absolute",
            top: 150,
            left: 44,
            right: 44,
            zIndex: 35,
            opacity: reveal,
            display: "flex",
            flexDirection: "column",
            gap: 20,
          }}
        >
          {specs.slice(0, 1).map((sp) => (
            <div
              key={sp.label}
              style={{
                padding: "24px 26px",
                borderRadius: 20,
                background: "rgba(10, 18, 38, 0.92)",
                border: "2px solid rgba(56, 189, 248, 0.6)",
              }}
            >
              <div style={{ fontFamily: COMMON_FONTS.heading, fontSize: 22, fontWeight: 800, color: "#FCD34D", letterSpacing: 1.5 }}>
                {sp.label}
              </div>
              <div style={{ fontFamily: COMMON_FONTS.heading, fontSize: 34, fontWeight: 900, color: "#FFFFFF", marginTop: 6, lineHeight: 1.24 }}>
                {sp.val}
              </div>
            </div>
          ))}

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
            {specs.slice(1).map((sp) => (
              <div
                key={sp.label}
                style={{
                  padding: "24px 24px",
                  borderRadius: 20,
                  background: "rgba(10, 18, 38, 0.92)",
                  border: "2px solid rgba(56, 189, 248, 0.52)",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                }}
              >
                <div style={{ fontFamily: COMMON_FONTS.heading, fontSize: 21, fontWeight: 800, color: "#FCD34D", letterSpacing: 1.3 }}>
                  {sp.label}
                </div>
                <div style={{ fontFamily: COMMON_FONTS.heading, fontSize: 33, fontWeight: 900, color: "#FFFFFF", marginTop: 8, lineHeight: 1.22 }}>
                  {sp.val}
                </div>
              </div>
            ))}
          </div>

          <div
            style={{
              padding: "20px 26px",
              borderRadius: 18,
              background: "rgba(15, 23, 42, 0.92)",
              border: "2px solid rgba(252, 211, 77, 0.55)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span style={{ fontFamily: COMMON_FONTS.heading, fontSize: 24, fontWeight: 900, color: "#38BDF8" }}>
              SRIHARIKOTA (HLVM3)
            </span>
            <span style={{ fontFamily: COMMON_FONTS.heading, fontSize: 28, fontWeight: 900, color: "#FCD34D" }}>
              → LEO →
            </span>
            <span style={{ fontFamily: COMMON_FONTS.heading, fontSize: 24, fontWeight: 900, color: "#34D399" }}>
              INDIAN OCEAN
            </span>
          </div>
        </div>
      ) : (
        <div
          style={{
            position: "absolute",
            top: 165,
            left: 44,
            right: 44,
            zIndex: 35,
            opacity: reveal,
            display: "flex",
            flexDirection: "column",
            gap: 24,
          }}
        >
          <div style={{ fontFamily: COMMON_FONTS.heading, fontSize: 54, fontWeight: 900, color: "#FFFFFF" }}>
            MISSION <span style={{ color: "#FCD34D" }}>PARAMETERS</span>
          </div>
          <AccentDivider width={280} delay={6} color="#38BDF8" />

          <div style={{ display: "flex", flexDirection: "column", gap: 26, marginTop: 10 }}>
            <div
              style={{
                padding: "32px 28px",
                borderRadius: 22,
                background: "rgba(15, 23, 42, 0.92)",
                border: "2.5px solid #FCD34D",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div>
                <div style={{ fontFamily: COMMON_FONTS.heading, fontSize: 46, fontWeight: 900, color: "#FCD34D" }}>
                  3 CREW MEMBERS
                </div>
                <div style={{ fontFamily: COMMON_FONTS.body, fontSize: 26, fontWeight: 700, color: "#E2E8F0", marginTop: 6 }}>
                  Human Spaceflight Capability (HSFC)
                </div>
              </div>
              <AstronautSilhouettes count={3} />
            </div>

            <div
              style={{
                padding: "32px 28px",
                borderRadius: 22,
                background: "rgba(15, 23, 42, 0.92)",
                border: "2.5px solid #38BDF8",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div>
                <div style={{ fontFamily: COMMON_FONTS.heading, fontSize: 50, fontWeight: 900, color: "#38BDF8" }}>
                  400 KM
                </div>
                <div style={{ fontFamily: COMMON_FONTS.heading, fontSize: 28, fontWeight: 800, color: "#FFFFFF", marginTop: 4 }}>
                  ORBITAL ALTITUDE (LEO)
                </div>
              </div>
              <div style={{ fontFamily: COMMON_FONTS.heading, fontSize: 28, fontWeight: 900, color: "#BAE6FD" }}>
                HLVM3 LAUNCH
              </div>
            </div>

            <div
              style={{
                padding: "32px 28px",
                borderRadius: 22,
                background: "rgba(15, 23, 42, 0.92)",
                border: "2.5px solid #34D399",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div>
                <div style={{ fontFamily: COMMON_FONTS.heading, fontSize: 50, fontWeight: 900, color: "#34D399" }}>
                  3 DAYS
                </div>
                <div style={{ fontFamily: COMMON_FONTS.heading, fontSize: 28, fontWeight: 800, color: "#FFFFFF", marginTop: 4 }}>
                  MISSION DURATION
                </div>
              </div>
              <div style={{ fontFamily: COMMON_FONTS.heading, fontSize: 26, fontWeight: 900, color: "#A7F3D0" }}>
                INDIAN OCEAN RECOVERY
              </div>
            </div>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

const Scene7AboutISRO: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const theme = SCENE_THEMES.govt_architecture;
  return (
    <AbsoluteFill style={{ backgroundColor: "#0B162E" }}>
      <KenBurnsPhoto
        src="assets/images/gaganyaan/isro_hq_bengaluru.jpg"
        durationFrames={durationFrames}
        theme={theme}
        zoomFrom={1.03}
        zoomTo={1.11}
        opacity={0.78}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(11,22,46,0.62) 0%, rgba(11,22,46,0.28) 52%, rgba(11,22,46,0.86) 100%)",
        }}
      />
      <BroadcastTag label="STATIC GK • ABOUT ISRO" accentColor="#FF9933" />

      <div style={{ position: "absolute", top: 180, left: 44, right: 44, zIndex: 35, display: "flex", flexDirection: "column", gap: 24 }}>
        <AboutISROCard />
        <div
          style={{
            padding: "22px 26px",
            borderRadius: 20,
            background: "rgba(11, 27, 62, 0.90)",
            border: "2px solid rgba(255, 153, 51, 0.55)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span style={{ fontFamily: COMMON_FONTS.heading, fontSize: 24, fontWeight: 800, color: "#BAE6FD" }}>
            ANTARIKSH BHAVAN • ISRO HQ
          </span>
          <span style={{ fontFamily: COMMON_FONTS.heading, fontSize: 24, fontWeight: 900, color: "#FF9933" }}>
            BENGALURU
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Scene8Closing: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = SCENE_THEMES.closing_finale;
  const s = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 14, stiffness: 100 } });
  const fadeOut = interpolate(frame, [Math.max(0, durationFrames - 18), durationFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#050814", opacity: fadeOut }}>
      <KenBurnsPhoto
        src="assets/images/gaganyaan/earth_from_space.jpg"
        durationFrames={durationFrames}
        theme={theme}
        zoomFrom={1.06}
        zoomTo={1.15}
        opacity={0.62}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(circle at 50% 44%, rgba(252,211,77,0.12) 0%, rgba(5,8,20,0.78) 80%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          top: 330,
          left: 60,
          right: 60,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          zIndex: 35,
          opacity: s,
          transform: `scale(${interpolate(s, [0, 1], [0.9, 1])})`,
        }}
      >
        <BrandLogo variant="dark" height={118} shadow />
        <div style={{ marginTop: 28 }}>
          <AccentDivider width={300} delay={10} color="#FCD34D" />
        </div>
        <div
          style={{
            marginTop: 28,
            fontFamily: COMMON_FONTS.heading,
            fontSize: 52,
            fontWeight: 900,
            color: "#FCD34D",
            letterSpacing: 1.5,
          }}
        >
          FOLLOW CAREERSCLOUD
        </div>
        <div
          style={{
            marginTop: 12,
            fontFamily: COMMON_FONTS.heading,
            fontSize: 30,
            fontWeight: 800,
            color: "#FFFFFF",
            letterSpacing: 2.2,
          }}
        >
          FOR MORE CURRENT AFFAIRS
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const GaganyaanVideo: React.FC = () => {
  const { scenes, chunks } = GAGANYAAN_MANIFEST;

  return (
    <AbsoluteFill style={{ backgroundColor: COMMON_COLORS.darkBg }}>
      <Sequence from={scenes.scene1.startFrame} durationInFrames={scenes.scene1.durationFrames}>
        <Scene1Intro durationFrames={scenes.scene1.durationFrames} />
      </Sequence>
      <Sequence from={scenes.scene2.startFrame} durationInFrames={scenes.scene2.durationFrames}>
        <Scene2Headline durationFrames={scenes.scene2.durationFrames} />
      </Sequence>
      <Sequence from={scenes.scene3.startFrame} durationInFrames={scenes.scene3.durationFrames}>
        <Scene3Overview durationFrames={scenes.scene3.durationFrames} />
      </Sequence>
      <Sequence from={scenes.scene4.startFrame} durationInFrames={scenes.scene4.durationFrames}>
        <Scene4Process durationFrames={scenes.scene4.durationFrames} />
      </Sequence>
      <Sequence from={scenes.scene5.startFrame} durationInFrames={scenes.scene5.durationFrames}>
        <Scene5Significance durationFrames={scenes.scene5.durationFrames} />
      </Sequence>
      <Sequence from={scenes.scene6.startFrame} durationInFrames={scenes.scene6.durationFrames}>
        <Scene6Mission durationFrames={scenes.scene6.durationFrames} />
      </Sequence>
      <Sequence from={scenes.scene7.startFrame} durationInFrames={scenes.scene7.durationFrames}>
        <Scene7AboutISRO durationFrames={scenes.scene7.durationFrames} />
      </Sequence>
      <Sequence from={scenes.scene8.startFrame} durationInFrames={scenes.scene8.durationFrames}>
        <Scene8Closing durationFrames={scenes.scene8.durationFrames} />
      </Sequence>

      <div
        style={{
          position: "absolute",
          top: 44,
          right: 44,
          zIndex: 100,
          pointerEvents: "none",
        }}
      >
        <BrandLogo variant="dark" width={205} height="auto" shadow />
      </div>

      <ProgressiveSubtitles chunks={chunks} topPx={1240} />
    </AbsoluteFill>
  );
};
