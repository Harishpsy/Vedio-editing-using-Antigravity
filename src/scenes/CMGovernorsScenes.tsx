import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BrandLogo } from "../components/BrandLogo";
import { IndiaGlobe3D } from "../components/three/IndiaGlobe3D";
import { IndiaStateMap } from "../components/IndiaStateMap";
import {
  BroadcastTag,
  GoldDivider,
  KenBurnsBackground,
  StateData,
  StateEditorialLayout,
  UTData,
  UTEditorialLayout,
} from "../components/CMGovernorsComponents";
import { REGION_THEMES, ThemePalette } from "../data/indiaCapitalsCoords";

function getThemeForState(region: string): ThemePalette {
  if (region === "Central India") return REGION_THEMES.central_india;
  if (region === "Northern India") return REGION_THEMES.northern_central;
  if (region === "Western India") return REGION_THEMES.western_southern;
  if (region === "Southern India") return REGION_THEMES.southern_india;
  if (region === "Eastern India") return REGION_THEMES.eastern_northeast;
  if (region === "North-Eastern India") return REGION_THEMES.northeast_india;
  return REGION_THEMES.intro;
}

export const SceneIntro3D: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const logoSpring = spring({ frame: Math.max(0, frame - 3), fps, config: { damping: 14, stiffness: 105 } });
  const textOpacity = interpolate(frame, [10, 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const textY = interpolate(frame, [10, 24], [20, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#14100B" }}>
      <KenBurnsBackground
        src={REGION_THEMES.intro.photoBg}
        durationFrames={durationFrames}
        bgColor="#14100B"
        tintColor="#FCD34D"
        vignetteStrength={0.58}
      />

      {/* Center hero reveal matching reference video */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          paddingBottom: 160,
          paddingLeft: 56,
          paddingRight: 56,
          textAlign: "center",
        }}
      >
        <div
          style={{
            transform: `scale(${interpolate(logoSpring, [0, 1], [0.86, 1])})`,
            opacity: logoSpring,
            marginBottom: 24,
            padding: "22px 44px",
            borderRadius: 24,
            background: "rgba(18, 14, 10, 0.78)",
            border: "1.5px solid rgba(252, 211, 77, 0.55)",
            boxShadow: "0 18px 50px rgba(0,0,0,0.55)",
          }}
        >
          <BrandLogo variant="dark" width={260} height="auto" />
        </div>

        <GoldDivider color="#FCD34D" widthPx={260} />

        <div
          style={{
            marginTop: 18,
            opacity: textOpacity,
            transform: `translateY(${textY}px)`,
          }}
        >
          <div
            style={{
              fontSize: 34,
              fontWeight: 900,
              letterSpacing: 4,
              color: "#FCD34D",
              textShadow: "0 4px 18px rgba(0,0,0,0.85)",
            }}
          >
            CURRENT AFFAIRS EXPLAINED
          </div>
          <div
            style={{
              marginTop: 10,
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: 2.6,
              color: "#E2E8F0",
            }}
          >
            INDIAN POLITY &bull; CMs &amp; GOVERNORS &bull; 2026
          </div>
          <div
            style={{
              marginTop: 24,
              fontSize: 48,
              fontWeight: 900,
              color: "#FFFFFF",
              lineHeight: 1.12,
              textShadow: "0 6px 24px rgba(0,0,0,0.85)",
            }}
          >
            28 STATES &amp; 8 UNION TERRITORIES
          </div>
          <div
            style={{
              marginTop: 18,
              display: "inline-block",
              padding: "10px 26px",
              borderRadius: 999,
              background: "rgba(252, 211, 77, 0.16)",
              border: "1.5px solid #FCD34D",
              fontSize: 20,
              fontWeight: 800,
              color: "#FCD34D",
              letterSpacing: 2,
            }}
          >
            PART 01 OF 04 &bull; NORTHERN &amp; CENTRAL INDIA
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const SceneGlance3D: React.FC<{
  durationFrames: number;
  highlightNames: string[];
}> = ({ durationFrames, highlightNames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 90 } });
  const countProg = interpolate(frame, [4, 28], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const statesCount = Math.round(28 * countProg);
  const utsCount = Math.round(8 * countProg);

  return (
    <AbsoluteFill>
      <KenBurnsBackground
        src={REGION_THEMES.intro.photoBg}
        durationFrames={durationFrames}
        bgColor={REGION_THEMES.intro.bg}
        tintColor="#FCD34D"
        vignetteStrength={0.68}
      />
      <BroadcastTag label="INDIA AT A GLANCE" accentColor="#FCD34D" />

      <div
        style={{
          position: "absolute",
          top: 140,
          left: 48,
          right: 48,
          display: "flex",
          flexDirection: "column",
          gap: 18,
          opacity: pop,
        }}
      >
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <div
            style={{
              padding: "18px 22px",
              borderRadius: 20,
              background: "rgba(14, 18, 28, 0.86)",
              border: "1.5px solid #FCD34D88",
              textAlign: "center",
            }}
          >
            <div style={{ fontSize: 64, fontWeight: 900, color: "#FCD34D", lineHeight: 1 }}>
              {statesCount}
            </div>
            <div style={{ fontSize: 20, fontWeight: 800, color: "#FFFFFF", letterSpacing: 1.5, marginTop: 4 }}>
              INDIAN STATES
            </div>
          </div>

          <div
            style={{
              padding: "18px 22px",
              borderRadius: 20,
              background: "rgba(14, 18, 28, 0.86)",
              border: "1.5px solid #38BDF888",
              textAlign: "center",
            }}
          >
            <div style={{ fontSize: 64, fontWeight: 900, color: "#38BDF8", lineHeight: 1 }}>
              {utsCount}
            </div>
            <div style={{ fontSize: 20, fontWeight: 800, color: "#FFFFFF", letterSpacing: 1.5, marginTop: 4 }}>
              UNION TERRITORIES
            </div>
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "center" }}>
          <IndiaStateMap
            regionHighlightNames={highlightNames}
            accentColor="#FCD34D"
            secondaryColor="#F59E0B"
            width={940}
            height={720}
            zoomToActive={false}
            tiltDeg={10}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const ScenePartIntro: React.FC<{
  durationFrames: number;
  partLabel: string;
  regionTitle: string;
  subtitle: string;
  themeKey: string;
  highlightNames: string[];
}> = ({ durationFrames, partLabel, regionTitle, subtitle, themeKey, highlightNames }) => {
  const theme = REGION_THEMES[themeKey] || REGION_THEMES.intro;
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 90 } });

  return (
    <AbsoluteFill>
      <KenBurnsBackground
        src={theme.photoBg}
        durationFrames={durationFrames}
        bgColor={theme.bg}
        tintColor={theme.accent}
        vignetteStrength={0.66}
      />
      <BroadcastTag label={partLabel} accentColor={theme.accent} bgColor={theme.tagBg} />

      <div
        style={{
          position: "absolute",
          top: 145,
          left: 48,
          right: 48,
          display: "flex",
          flexDirection: "column",
          gap: 16,
          transform: `translateY(${interpolate(pop, [0, 1], [22, 0])}px)`,
          opacity: pop,
        }}
      >
        <div>
          <div style={{ fontSize: 20, fontWeight: 800, color: theme.accentSecondary, letterSpacing: 2 }}>
            {subtitle.toUpperCase()}
          </div>
          <div style={{ fontSize: 50, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.1 }}>
            {regionTitle}
          </div>
          <GoldDivider color={theme.accent} widthPx={260} />
        </div>

        <div style={{ display: "flex", justifyContent: "center" }}>
          <IndiaStateMap
            regionHighlightNames={highlightNames}
            accentColor={theme.accent}
            secondaryColor={theme.accent}
            width={920}
            height={680}
            zoomToActive={false}
            tiltDeg={11}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const SceneStateCard: React.FC<{
  durationFrames: number;
  state: StateData;
  partLabel: string;
  variantIndex: number;
}> = ({ durationFrames, state, partLabel, variantIndex }) => {
  const theme = getThemeForState(state.region);
  return (
    <AbsoluteFill>
      <KenBurnsBackground
        src={theme.photoBg}
        durationFrames={durationFrames}
        bgColor={theme.bg}
        tintColor={theme.accent}
        vignetteStrength={0.66}
      />
      <BroadcastTag label={`${partLabel} • ${state.region}`} accentColor={theme.accent} bgColor={theme.tagBg} />
      <StateEditorialLayout state={state} theme={theme} variantIndex={variantIndex} />
    </AbsoluteFill>
  );
};

export const SceneUTCard: React.FC<{
  durationFrames: number;
  ut: UTData;
  partLabel: string;
}> = ({ durationFrames, ut, partLabel }) => {
  const theme = REGION_THEMES.union_territories;
  return (
    <AbsoluteFill>
      <KenBurnsBackground
        src={theme.photoBg}
        durationFrames={durationFrames}
        bgColor={theme.bg}
        tintColor={theme.accent}
        vignetteStrength={0.68}
      />
      <BroadcastTag label={`${partLabel} • UNION TERRITORIES`} accentColor={theme.accent} bgColor={theme.tagBg} />
      <UTEditorialLayout ut={ut} theme={theme} />
    </AbsoluteFill>
  );
};

export const SceneQuickRevision: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cards = [
    {
      q: "Capital of Andaman & Nicobar Islands",
      a: "Sri Vijaya Puram (Formerly Port Blair)",
      start: 6,
      color: "#38BDF8",
    },
    {
      q: "Chief Minister of Delhi",
      a: "Rekha Gupta",
      start: Math.floor(durationFrames * 0.34),
      color: "#FCD34D",
    },
    {
      q: "Governor of Tamil Nadu",
      a: "Rajendra Vishwanath Arlekar",
      start: Math.floor(durationFrames * 0.64),
      color: "#2DD4BF",
    },
  ];

  return (
    <AbsoluteFill>
      <KenBurnsBackground
        src={REGION_THEMES.union_territories.photoBg}
        durationFrames={durationFrames}
        bgColor="#0D1021"
        tintColor="#38BDF8"
        vignetteStrength={0.72}
      />
      <BroadcastTag label="QUICK EXAM REVISION" accentColor="#FCD34D" />

      <div
        style={{
          position: "absolute",
          top: 150,
          left: 52,
          right: 52,
          display: "flex",
          flexDirection: "column",
          gap: 20,
        }}
      >
        <div>
          <div style={{ fontSize: 48, fontWeight: 900, color: "#FFFFFF" }}>
            RAPID REVISION CHECK
          </div>
          <GoldDivider color="#FCD34D" widthPx={260} />
        </div>

        {cards.map((c, idx) => {
          const p = spring({
            frame: Math.max(0, frame - c.start),
            fps,
            config: { damping: 14, stiffness: 95 },
          });
          return (
            <div
              key={idx}
              style={{
                padding: "22px 26px",
                borderRadius: 20,
                background: "rgba(12, 16, 28, 0.88)",
                border: `1.5px solid ${c.color}88`,
                borderLeft: `7px solid ${c.color}`,
                transform: `translateY(${interpolate(p, [0, 1], [24, 0])}px)`,
                opacity: p,
              }}
            >
              <div style={{ fontSize: 19, fontWeight: 700, color: "#CBD5E1", marginBottom: 6 }}>
                Q{idx + 1}. {c.q}
              </div>
              <div style={{ fontSize: 32, fontWeight: 900, color: c.color }}>{c.a}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const ScenePartOutro: React.FC<{
  durationFrames: number;
  nextPartTitle: string;
  nextPartDesc: string;
  themeKey: string;
}> = ({ durationFrames, nextPartTitle, nextPartDesc, themeKey }) => {
  const theme = REGION_THEMES[themeKey] || REGION_THEMES.closing;
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 85 } });

  return (
    <AbsoluteFill>
      <KenBurnsBackground
        src={theme.photoBg}
        durationFrames={durationFrames}
        bgColor={theme.bg}
        tintColor={theme.accent}
        vignetteStrength={0.72}
      />
      <div
        style={{
          position: "absolute",
          top: 320,
          left: 56,
          right: 56,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          gap: 20,
          transform: `scale(${interpolate(pop, [0, 1], [0.92, 1])})`,
          opacity: pop,
        }}
      >
        <div
          style={{
            padding: "14px 28px",
            borderRadius: 18,
            background: "rgba(12, 14, 22, 0.86)",
            border: `1.5px solid ${theme.accent}66`,
          }}
        >
          <BrandLogo variant="dark" width={240} height="auto" />
        </div>
        <div style={{ fontSize: 24, fontWeight: 800, color: theme.accent, letterSpacing: 2.4 }}>
          {nextPartTitle.toUpperCase()}
        </div>
        <div style={{ fontSize: 48, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.15 }}>
          {nextPartDesc}
        </div>
        <div
          style={{
            marginTop: 10,
            padding: "12px 30px",
            borderRadius: 999,
            background: theme.accent,
            color: "#0B0D14",
            fontSize: 22,
            fontWeight: 900,
            letterSpacing: 1.5,
          }}
        >
          FOLLOW AFFAIRSCLOUD FOR MORE
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const SceneBrandClosing: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 85 } });

  return (
    <AbsoluteFill style={{ backgroundColor: "#150F12" }}>
      <KenBurnsBackground
        src={REGION_THEMES.closing.photoBg}
        durationFrames={durationFrames}
        bgColor="#150F12"
        tintColor="#FCD34D"
        vignetteStrength={0.58}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          paddingBottom: 160,
          paddingLeft: 56,
          paddingRight: 56,
          textAlign: "center",
          gap: 18,
          transform: `scale(${interpolate(pop, [0, 1], [0.92, 1])})`,
          opacity: pop,
        }}
      >
        <div
          style={{
            padding: "20px 40px",
            borderRadius: 22,
            background: "rgba(18, 14, 16, 0.82)",
            border: "1.5px solid rgba(252, 211, 77, 0.6)",
            boxShadow: "0 18px 48px rgba(0,0,0,0.55)",
          }}
        >
          <BrandLogo variant="dark" width={260} height="auto" />
        </div>

        <div style={{ fontSize: 50, fontWeight: 900, color: "#FFFFFF", letterSpacing: 1.5, marginTop: 10 }}>
          FOLLOW CAREERSCLOUD
        </div>
        <div style={{ fontSize: 32, fontWeight: 900, color: "#FCD34D", letterSpacing: 2 }}>
          FOR MORE CURRENT AFFAIRS
        </div>
        <div
          style={{
            marginTop: 8,
            padding: "12px 28px",
            borderRadius: 999,
            border: "1.5px solid #38BDF8",
            background: "rgba(56, 189, 248, 0.16)",
            color: "#38BDF8",
            fontSize: 21,
            fontWeight: 800,
            letterSpacing: 1.5,
          }}
        >
          ALL 28 STATES &amp; 8 UTs COMPLETE
        </div>
      </div>
    </AbsoluteFill>
  );
};
