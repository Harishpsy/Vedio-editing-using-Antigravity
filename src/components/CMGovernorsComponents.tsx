import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { IndiaStateMap } from "./IndiaStateMap";
import { ThemePalette } from "../data/indiaCapitalsCoords";

export interface SubtitleWord {
  text: string;
  startFrame: number;
  endFrame: number;
  tone: "normal" | "gold" | "cyan";
}

export interface SubtitleChunk {
  startFrame: number;
  endFrame: number;
  words: SubtitleWord[];
}

export const KenBurnsBackground: React.FC<{
  src: string;
  durationFrames: number;
  bgColor: string;
  tintColor?: string;
  vignetteStrength?: number;
}> = ({ src, durationFrames, bgColor, tintColor, vignetteStrength = 0.62 }) => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, Math.max(1, durationFrames)], [1.02, 1.12], {
    extrapolateRight: "clamp",
  });
  const panX = interpolate(frame, [0, Math.max(1, durationFrames)], [-10, 10], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: bgColor, overflow: "hidden" }}>
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${scale}) translateX(${panX}px)`,
          filter: "brightness(0.76) contrast(1.08) saturate(1.06)",
        }}
      />
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, rgba(10,12,16,${vignetteStrength}) 0%, rgba(10,12,16,${
            vignetteStrength * 0.55
          }) 42%, rgba(10,12,16,${Math.min(0.88, vignetteStrength + 0.18)}) 100%)`,
        }}
      />
      {tintColor && (
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at 50% 28%, ${tintColor}22 0%, transparent 65%)`,
          }}
        />
      )}
    </AbsoluteFill>
  );
};

export const BroadcastTag: React.FC<{
  label: string;
  accentColor: string;
  bgColor?: string;
}> = ({ label, accentColor, bgColor = "rgba(12, 14, 20, 0.84)" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 15, stiffness: 120 } });

  return (
    <div
      style={{
        position: "absolute",
        top: 52,
        left: 48,
        zIndex: 40,
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        padding: "10px 20px",
        borderRadius: 999,
        backgroundColor: bgColor,
        border: `1.5px solid ${accentColor}88`,
        boxShadow: `0 8px 24px rgba(0,0,0,0.45)`,
        transform: `translateY(${interpolate(pop, [0, 1], [-18, 0])}px)`,
        opacity: pop,
      }}
    >
      <div
        style={{
          width: 9,
          height: 9,
          borderRadius: "50%",
          backgroundColor: accentColor,
          boxShadow: `0 0 10px ${accentColor}`,
        }}
      />
      <span
        style={{
          fontSize: 19,
          fontWeight: 800,
          letterSpacing: 1.5,
          color: "#F8FAFC",
          textTransform: "uppercase",
        }}
      >
        {label}
      </span>
    </div>
  );
};

export const GoldDivider: React.FC<{ color?: string; widthPx?: number }> = ({
  color = "#FCD34D",
  widthPx = 240,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const prog = spring({ frame: Math.max(0, frame - 3), fps, config: { damping: 16, stiffness: 90 } });
  return (
    <div
      style={{
        width: widthPx * prog,
        height: 4,
        borderRadius: 999,
        background: `linear-gradient(90deg, ${color}, ${color}33)`,
        marginTop: 8,
        marginBottom: 12,
      }}
    />
  );
};

export const ProgressiveSubtitles: React.FC<{
  chunks: SubtitleChunk[];
  topPx?: number;
}> = ({ chunks, topPx = 1220 }) => {
  const frame = useCurrentFrame();
  const active = chunks.find((c) => frame >= c.startFrame && frame <= c.endFrame);
  if (!active) return null;

  const visibleWords = active.words.filter((w) => frame >= w.startFrame);
  if (visibleWords.length === 0) return null;

  return (
    <div
      style={{
        position: "absolute",
        top: topPx,
        left: 60,
        right: 60,
        zIndex: 90,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          maxWidth: 830,
          padding: "14px 28px",
          borderRadius: 18,
          backgroundColor: "rgba(12, 13, 16, 0.88)",
          border: "1px solid rgba(255, 255, 255, 0.14)",
          boxShadow: "0 12px 34px rgba(0, 0, 0, 0.55)",
          textAlign: "center",
          lineHeight: 1.35,
        }}
      >
        {visibleWords.map((w, idx) => {
          const color =
            w.tone === "gold"
              ? "#FCD34D"
              : w.tone === "cyan"
              ? "#38BDF8"
              : "#FFFFFF";
          return (
            <span
              key={`${w.startFrame}-${idx}`}
              style={{
                color,
                fontSize: 33,
                fontWeight: 800,
                marginRight: 9,
                display: "inline-block",
                textShadow: "0 2px 8px rgba(0,0,0,0.6)",
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};

const InfoPillRow: React.FC<{
  label: string;
  value: string;
  accent: string;
  delay?: number;
  highlight?: boolean;
}> = ({ label, value, accent, delay = 0, highlight = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: { damping: 16, stiffness: 100 },
  });

  return (
    <div
      style={{
        padding: "14px 20px",
        borderRadius: 16,
        background: highlight ? "rgba(252, 211, 77, 0.12)" : "rgba(15, 20, 30, 0.84)",
        border: `1.5px solid ${highlight ? accent : "rgba(255,255,255,0.14)"}`,
        borderLeft: `6px solid ${accent}`,
        boxShadow: "0 10px 26px rgba(0,0,0,0.42)",
        transform: `translateY(${interpolate(p, [0, 1], [18, 0])}px)`,
        opacity: p,
      }}
    >
      <div
        style={{
          fontSize: 15,
          fontWeight: 800,
          letterSpacing: 1.6,
          color: accent,
          textTransform: "uppercase",
          marginBottom: 4,
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontSize: value.length > 34 ? 25 : 29,
          fontWeight: 800,
          color: "#FFFFFF",
          lineHeight: 1.2,
        }}
      >
        {value}
      </div>
    </div>
  );
};

export interface StateData {
  index: number;
  name: string;
  region: string;
  capital: string;
  chief_minister: string;
  governor: string;
}

export const StateEditorialLayout: React.FC<{
  state: StateData;
  theme: ThemePalette;
  variantIndex: number;
}> = ({ state, theme, variantIndex }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const headSpring = spring({ frame, fps, config: { damping: 14, stiffness: 95 } });
  const mode = variantIndex % 3;

  // Mode 0: Top Kinetic Header + Centered 3D Map + Staggered Glass Stack
  if (mode === 0) {
    return (
      <div
        style={{
          position: "absolute",
          top: 135,
          left: 52,
          right: 52,
          display: "flex",
          flexDirection: "column",
          gap: 16,
        }}
      >
        <div
          style={{
            transform: `translateY(${interpolate(headSpring, [0, 1], [20, 0])}px)`,
            opacity: headSpring,
          }}
        >
          <div
            style={{
              fontSize: 18,
              fontWeight: 800,
              letterSpacing: 2,
              color: theme.accent,
              textTransform: "uppercase",
            }}
          >
            {state.region} • STATE #{String(state.index).padStart(2, "0")}
          </div>
          <div
            style={{
              fontSize: state.name.length > 16 ? 48 : 54,
              fontWeight: 900,
              color: "#FFFFFF",
              lineHeight: 1.08,
              textShadow: "0 4px 18px rgba(0,0,0,0.65)",
            }}
          >
            {state.name}
          </div>
          <GoldDivider color={theme.accent} widthPx={220} />
        </div>

        <div style={{ display: "flex", justifyContent: "center" }}>
          <IndiaStateMap
            activeName={state.name}
            capitalName={state.capital}
            accentColor={theme.accent}
            secondaryColor={theme.accentSecondary}
            width={920}
            height={420}
            zoomToActive
            tiltDeg={10}
          />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <InfoPillRow
            label="Chief Minister"
            value={state.chief_minister}
            accent={theme.accent}
            delay={6}
            highlight
          />
          <InfoPillRow
            label="Governor"
            value={state.governor}
            accent={theme.accentSecondary}
            delay={12}
          />
        </div>
      </div>
    );
  }

  // Mode 1: Split Editorial Composition (Map Left + Info Pillars Right)
  if (mode === 1) {
    return (
      <div
        style={{
          position: "absolute",
          top: 138,
          left: 48,
          right: 48,
          display: "flex",
          flexDirection: "column",
          gap: 20,
        }}
      >
        <div
          style={{
            transform: `translateY(${interpolate(headSpring, [0, 1], [18, 0])}px)`,
            opacity: headSpring,
          }}
        >
          <div
            style={{
              fontSize: 18,
              fontWeight: 800,
              letterSpacing: 2,
              color: theme.accentSecondary,
              textTransform: "uppercase",
            }}
          >
            {state.region} • STATE #{String(state.index).padStart(2, "0")}
          </div>
          <div
            style={{
              fontSize: state.name.length > 16 ? 48 : 54,
              fontWeight: 900,
              color: "#FFFFFF",
              lineHeight: 1.08,
            }}
          >
            {state.name}
          </div>
          <GoldDivider color={theme.accent} widthPx={260} />
        </div>

        <div style={{ display: "flex", gap: 20, alignItems: "stretch" }}>
          <IndiaStateMap
            activeName={state.name}
            accentColor={theme.accent}
            secondaryColor={theme.accentSecondary}
            width={430}
            height={560}
            zoomToActive
            tiltDeg={12}
          />
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              gap: 16,
            }}
          >
            <InfoPillRow label="Capital" value={state.capital} accent="#F8FAFC" delay={4} />
            <InfoPillRow
              label="Chief Minister"
              value={state.chief_minister}
              accent={theme.accent}
              delay={9}
              highlight
            />
            <InfoPillRow
              label="Governor"
              value={state.governor}
              accent={theme.accentSecondary}
              delay={14}
            />
          </div>
        </div>
      </div>
    );
  }

  // Mode 2: Monumental Floating Header + Wide Map + Dual-Column Leadership Cards
  return (
    <div
      style={{
        position: "absolute",
        top: 138,
        left: 48,
        right: 48,
        display: "flex",
        flexDirection: "column",
        gap: 16,
      }}
    >
      <div
        style={{
          padding: "18px 24px",
          borderRadius: 20,
          background: "rgba(12, 16, 24, 0.82)",
          border: `1.5px solid ${theme.accent}66`,
          transform: `scale(${interpolate(headSpring, [0, 1], [0.95, 1])})`,
          opacity: headSpring,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 4,
          }}
        >
          <span
            style={{
              fontSize: 17,
              fontWeight: 800,
              letterSpacing: 1.8,
              color: theme.accent,
              textTransform: "uppercase",
            }}
          >
            {state.region}
          </span>
          <span
            style={{
              fontSize: 16,
              fontWeight: 800,
              color: theme.accentSecondary,
            }}
          >
            CAPITAL: {state.capital.toUpperCase()}
          </span>
        </div>
        <div
          style={{
            fontSize: state.name.length > 16 ? 46 : 52,
            fontWeight: 900,
            color: "#FFFFFF",
            lineHeight: 1.1,
          }}
        >
          {state.name}
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "center" }}>
        <IndiaStateMap
          activeName={state.name}
          capitalName={state.capital}
          accentColor={theme.accent}
          secondaryColor={theme.accentSecondary}
          width={940}
          height={410}
          zoomToActive
          tiltDeg={9}
        />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        <InfoPillRow
          label="Chief Minister"
          value={state.chief_minister}
          accent={theme.accent}
          delay={6}
          highlight
        />
        <InfoPillRow
          label="Governor"
          value={state.governor}
          accent={theme.accentSecondary}
          delay={11}
        />
      </div>
    </div>
  );
};

export interface UTData {
  index: number;
  name: string;
  capital: string;
  chief_minister: string | null;
  governor_or_lg: string | null;
  administrator: string | null;
}

export const UTEditorialLayout: React.FC<{
  ut: UTData;
  theme: ThemePalette;
}> = ({ ut, theme }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const headSpring = spring({ frame, fps, config: { damping: 14, stiffness: 95 } });

  return (
    <div
      style={{
        position: "absolute",
        top: 136,
        left: 48,
        right: 48,
        display: "flex",
        flexDirection: "column",
        gap: 16,
      }}
    >
      <div
        style={{
          transform: `translateY(${interpolate(headSpring, [0, 1], [18, 0])}px)`,
          opacity: headSpring,
        }}
      >
        <div
          style={{
            fontSize: 18,
            fontWeight: 800,
            letterSpacing: 2,
            color: theme.accent,
            textTransform: "uppercase",
          }}
        >
          UNION TERRITORY #{String(ut.index).padStart(2, "0")} OF 08
        </div>
        <div
          style={{
            fontSize: ut.name.length > 26 ? 38 : ut.name.length > 18 ? 44 : 52,
            fontWeight: 900,
            color: "#FFFFFF",
            lineHeight: 1.1,
          }}
        >
          {ut.name}
        </div>
        <GoldDivider color={theme.accent} widthPx={240} />
      </div>

      <div style={{ display: "flex", gap: 20, alignItems: "stretch" }}>
        <IndiaStateMap
          activeName={ut.name}
          accentColor={theme.accent}
          secondaryColor={theme.accentSecondary}
          width={430}
          height={540}
          zoomToActive
          tiltDeg={11}
        />
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 14,
          }}
        >
          <InfoPillRow label="Capital" value={ut.capital} accent="#F8FAFC" delay={4} />
          {ut.chief_minister && (
            <InfoPillRow
              label="Chief Minister"
              value={ut.chief_minister}
              accent={theme.accentSecondary}
              delay={8}
              highlight
            />
          )}
          {ut.governor_or_lg && (
            <InfoPillRow
              label="Governor / Lt. Governor"
              value={ut.governor_or_lg}
              accent={theme.accent}
              delay={12}
            />
          )}
          {ut.administrator && (
            <InfoPillRow
              label="Administrator"
              value={ut.administrator}
              accent={theme.accent}
              delay={12}
              highlight={!ut.chief_minister}
            />
          )}
        </div>
      </div>
    </div>
  );
};
