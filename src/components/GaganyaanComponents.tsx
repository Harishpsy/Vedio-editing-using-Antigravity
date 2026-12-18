import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { COMMON_COLORS, COMMON_FONTS } from "../theme/sceneThemes";

export const RealisticParachuteMotion: React.FC<{
  src: string;
  durationFrames: number;
  opacity?: number;
  swayAmpDeg?: number;
  zoomFrom?: number;
  zoomTo?: number;
}> = ({
  src,
  durationFrames,
  opacity = 0.78,
  swayAmpDeg = 1.8,
  zoomFrom = 1.04,
  zoomTo = 1.15,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const progress = Math.min(1, Math.max(0, frame / Math.max(1, durationFrames)));

  const scale = interpolate(progress, [0, 1], [zoomFrom, zoomTo]);
  const swayX = Math.sin(t * 1.35) * 18;
  const swayRot = Math.sin(t * 1.15) * swayAmpDeg;
  const descendY = interpolate(progress, [0, 1], [-18, 22]);

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", opacity }}>
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "center 36%",
          transform: `scale(${scale}) translate(${swayX}px, ${descendY}px) rotate(${swayRot}deg)`,
          filter: "contrast(1.08) saturate(1.12) brightness(0.84)",
        }}
      />
    </div>
  );
};

export const AerospaceTelemetryOverlay: React.FC<{ accent?: string }> = ({
  accent = "#38BDF8",
}) => {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        zIndex: 12,
        backgroundImage: `
          linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px),
          linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)
        `,
        backgroundSize: "80px 80px",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 28,
          left: 28,
          width: 34,
          height: 34,
          borderTop: `2px solid ${accent}66`,
          borderLeft: `2px solid ${accent}66`,
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 28,
          right: 28,
          width: 34,
          height: 34,
          borderBottom: `2px solid ${accent}66`,
          borderRight: `2px solid ${accent}66`,
        }}
      />
    </div>
  );
};

export const DeploymentStageTrack: React.FC<{
  activeIndex: number;
}> = ({ activeIndex }) => {
  const stages = [
    { code: "01", title: "IL-76 DROP", sub: "AIRCRAFT" },
    { code: "02", title: "DROGUE", sub: "2.5 KM" },
    { code: "03", title: "MAIN CHUTE", sub: "~1 KM" },
    { code: "04", title: "2-STAGE", sub: "REEFING" },
  ];

  return (
    <div
      style={{
        display: "flex",
        gap: 10,
        width: "100%",
        justifyContent: "space-between",
      }}
    >
      {stages.map((st, idx) => {
        const isActive = idx === activeIndex;
        const isDone = idx < activeIndex;
        return (
          <div
            key={st.code}
            style={{
              flex: 1,
              padding: "14px 8px",
              borderRadius: 14,
              background: isActive
                ? "rgba(249, 115, 22, 0.28)"
                : isDone
                ? "rgba(56, 189, 248, 0.16)"
                : "rgba(15, 23, 42, 0.78)",
              border: isActive
                ? "2.5px solid #F97316"
                : isDone
                ? "1.5px solid rgba(56, 189, 248, 0.55)"
                : "1px solid rgba(148, 163, 184, 0.28)",
              textAlign: "center",
              boxShadow: isActive ? "0 0 22px rgba(249, 115, 22, 0.35)" : undefined,
            }}
          >
            <div
              style={{
                fontFamily: COMMON_FONTS.heading,
                fontSize: 17,
                fontWeight: 800,
                color: isActive ? "#FCD34D" : isDone ? "#38BDF8" : "#94A3B8",
                letterSpacing: 1.2,
              }}
            >
              STAGE {st.code}
            </div>
            <div
              style={{
                fontFamily: COMMON_FONTS.heading,
                fontSize: 22,
                fontWeight: 900,
                color: COMMON_COLORS.white,
                marginTop: 4,
              }}
            >
              {st.title}
            </div>
            <div
              style={{
                fontFamily: COMMON_FONTS.body,
                fontSize: 18,
                fontWeight: 800,
                color: isActive ? "#FDBA74" : "#CBD5E1",
                marginTop: 2,
              }}
            >
              {st.sub}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const TwoStageReefingDiagram: React.FC<{ progress: number }> = ({ progress }) => {
  const step1 = interpolate(progress, [0, 0.4], [0.3, 1], { extrapolateRight: "clamp" });
  const step2 = interpolate(progress, [0.45, 0.9], [0.2, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        display: "flex",
        gap: 16,
        alignItems: "center",
        justifyContent: "space-between",
        background: "rgba(10, 18, 36, 0.92)",
        border: "2px solid rgba(252, 211, 77, 0.65)",
        borderRadius: 20,
        padding: "18px 22px",
      }}
    >
      <div style={{ flex: 1, textAlign: "center" }}>
        <svg width="175" height="115" viewBox="0 0 160 110">
          <path
            d={`M ${80 - 38 * step1} 54 Q 80 ${12 - 6 * step1} ${80 + 38 * step1} 54 Z`}
            fill="#38BDF8"
            fillOpacity={0.88}
            stroke="#BAE6FD"
            strokeWidth="2.5"
          />
          <line x1={80 - 36 * step1} y1="54" x2="80" y2="92" stroke="#E2E8F0" strokeWidth="1.8" />
          <line x1={80 + 36 * step1} y1="54" x2="80" y2="92" stroke="#E2E8F0" strokeWidth="1.8" />
          <line x1="80" y1="54" x2="80" y2="92" stroke="#E2E8F0" strokeWidth="1.5" />
          <polygon points="73,92 87,92 90,104 70,104" fill="#F97316" />
        </svg>
        <div style={{ fontFamily: COMMON_FONTS.heading, fontSize: 21, fontWeight: 900, color: "#38BDF8" }}>
          STAGE 1: REEFED
        </div>
        <div style={{ fontFamily: COMMON_FONTS.body, fontSize: 18, fontWeight: 600, color: "#E2E8F0", marginTop: 2 }}>
          Controlled initial inflation
        </div>
      </div>

      <div style={{ fontFamily: COMMON_FONTS.heading, fontSize: 38, fontWeight: 900, color: "#FCD34D" }}>
        →
      </div>

      <div style={{ flex: 1, textAlign: "center" }}>
        <svg width="175" height="115" viewBox="0 0 160 110">
          <path
            d={`M ${80 - 64 * step2} 54 Q 80 2 ${80 + 64 * step2} 54 Z`}
            fill="#F97316"
            fillOpacity={0.92}
            stroke="#FCD34D"
            strokeWidth="2.5"
          />
          <line x1={80 - 60 * step2} y1="54" x2="80" y2="92" stroke="#E2E8F0" strokeWidth="1.8" />
          <line x1={80 + 60 * step2} y1="54" x2="80" y2="92" stroke="#E2E8F0" strokeWidth="1.8" />
          <line x1="80" y1="54" x2="80" y2="92" stroke="#E2E8F0" strokeWidth="1.5" />
          <polygon points="73,92 87,92 90,104 70,104" fill="#E2E8F0" />
        </svg>
        <div style={{ fontFamily: COMMON_FONTS.heading, fontSize: 21, fontWeight: 900, color: "#FCD34D" }}>
          STAGE 2: FULL OPEN
        </div>
        <div style={{ fontFamily: COMMON_FONTS.body, fontSize: 18, fontWeight: 600, color: "#E2E8F0", marginTop: 2 }}>
          Gradual deceleration
        </div>
      </div>
    </div>
  );
};

export const AstronautSilhouettes: React.FC<{ count?: number }> = ({ count = 3 }) => (
  <div style={{ display: "flex", gap: 14, justifyContent: "center", alignItems: "center" }}>
    {Array.from({ length: count }).map((_, idx) => (
      <svg key={idx} width="42" height="56" viewBox="0 0 32 44">
        <circle cx="16" cy="10" r="6.5" fill="#FCD34D" />
        <rect x="11" y="7" width="10" height="5" rx="2.5" fill="#0F172A" />
        <path d="M6 39 C6 25 26 25 26 39 Z" fill="#38BDF8" />
      </svg>
    ))}
  </div>
);

export const AboutISROCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const items = [
    { label: "CHAIRMAN", value: "V. Narayanan", delay: 8 },
    { label: "HEADQUARTERS", value: "Bengaluru, Karnataka", delay: 20 },
    { label: "ESTABLISHED", value: "1969", delay: 32 },
  ];

  return (
    <div
      style={{
        width: "100%",
        borderRadius: 24,
        background: "linear-gradient(155deg, rgba(11, 27, 62, 0.94), rgba(15, 39, 88, 0.90))",
        border: "2px solid rgba(255, 255, 255, 0.28)",
        boxShadow: "0 20px 50px rgba(0,0,0,0.6)",
        padding: "36px 32px",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 6,
          background: "linear-gradient(90deg, #FF9933 0%, #FFFFFF 50%, #138808 100%)",
        }}
      />

      <div style={{ display: "flex", alignItems: "center", gap: 24, marginBottom: 32 }}>
        <div
          style={{
            width: 120,
            height: 120,
            borderRadius: 22,
            background: "#FFFFFF",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 12,
            boxShadow: "0 8px 24px rgba(0,0,0,0.35)",
          }}
        >
          <Img
            src={staticFile("assets/images/gaganyaan/isro_logo.png")}
            style={{ width: "100%", height: "100%", objectFit: "contain" }}
          />
        </div>
        <div>
          <div
            style={{
              fontFamily: COMMON_FONTS.heading,
              fontSize: 24,
              fontWeight: 800,
              color: "#FF9933",
              letterSpacing: 2.2,
            }}
          >
            ORGANISATION PROFILE
          </div>
          <div
            style={{
              fontFamily: COMMON_FONTS.heading,
              fontSize: 54,
              fontWeight: 900,
              color: "#FFFFFF",
              lineHeight: 1.05,
            }}
          >
            ABOUT ISRO
          </div>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        {items.map((it) => {
          const s = spring({
            frame: Math.max(0, frame - it.delay),
            fps,
            config: { damping: 16, stiffness: 130 },
          });
          return (
            <div
              key={it.label}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "26px 28px",
                borderRadius: 18,
                background: "rgba(255, 255, 255, 0.10)",
                borderLeft: "6px solid #FF9933",
                opacity: s,
                transform: `translateY(${interpolate(s, [0, 1], [16, 0])}px)`,
              }}
            >
              <span
                style={{
                  fontFamily: COMMON_FONTS.heading,
                  fontSize: 24,
                  fontWeight: 800,
                  color: "#BAE6FD",
                  letterSpacing: 1.4,
                }}
              >
                {it.label}
              </span>
              <span
                style={{
                  fontFamily: COMMON_FONTS.heading,
                  fontSize: 36,
                  fontWeight: 900,
                  color: "#FFFFFF",
                }}
              >
                {it.value}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
