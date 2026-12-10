import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { SNOW_COLORS, SNOW_FONTS, SNOW_SAFE } from "../theme/snowLeopardPalette";
import { SNOW_LEOPARD_TIMELINE } from "../data/snowLeopardTimeline";

export const GoldIceDivider: React.FC<{
  width?: number | string;
  delay?: number;
  color?: string;
  style?: React.CSSProperties;
}> = ({ width = "100%", delay = 0, color = SNOW_COLORS.goldLight, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const prog = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: { damping: 18, stiffness: 120 },
  });

  return (
    <div
      style={{
        width,
        height: 4,
        background: `linear-gradient(90deg, transparent 0%, ${color} 50%, transparent 100%)`,
        transform: `scaleX(${prog})`,
        transformOrigin: "center center",
        borderRadius: 2,
        ...style,
      }}
    />
  );
};

export const SnowBackdrop: React.FC<{
  imageSrc?: string;
  zoomFrom?: number;
  zoomTo?: number;
  panXFrom?: number;
  panXTo?: number;
  panYFrom?: number;
  panYTo?: number;
  overlayTop?: string;
  overlayMid?: string;
  overlayBottom?: string;
  snowCount?: number;
}> = ({
  imageSrc,
  zoomFrom = 1.0,
  zoomTo = 1.12,
  panXFrom = 0,
  panXTo = -14,
  panYFrom = 0,
  panYTo = -8,
  overlayTop = "rgba(8, 18, 30, 0.72)",
  overlayMid = "rgba(14, 29, 47, 0.48)",
  overlayBottom = "rgba(8, 18, 30, 0.90)",
  snowCount = 26,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const scale = interpolate(frame, [0, durationInFrames], [zoomFrom, zoomTo], {
    extrapolateRight: "clamp",
  });
  const panX = interpolate(frame, [0, durationInFrames], [panXFrom, panXTo], {
    extrapolateRight: "clamp",
  });
  const panY = interpolate(frame, [0, durationInFrames], [panYFrom, panYTo], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: SNOW_COLORS.nightSky }}>
      {imageSrc && (
        <Img
          src={staticFile(imageSrc)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${scale}) translate(${panX}px, ${panY}px)`,
            filter: "saturate(1.06) contrast(1.05)",
          }}
        />
      )}

      {/* Multi-stop cinematic gradient */}
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, ${overlayTop} 0%, ${overlayMid} 46%, ${overlayBottom} 100%)`,
        }}
      />

      {/* Subtle alpine top glow */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 50% 15%, rgba(125, 211, 252, 0.14) 0%, transparent 55%)",
        }}
      />

      {/* Falling snow particles */}
      {Array.from({ length: snowCount }).map((_, i) => {
        const x = random(`sx-${i}`) * 1060 + 10;
        const baseY = random(`sy-${i}`) * 1900;
        const speed = 1.2 + random(`ssp-${i}`) * 2.1;
        const size = 3 + random(`ssz-${i}`) * 5;
        const y = (baseY + frame * speed) % 1920;
        const drift = Math.sin(frame * 0.035 + i * 1.3) * 18;
        const alpha = 0.22 + random(`sa-${i}`) * 0.42;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x + drift,
              top: y,
              width: size,
              height: size,
              borderRadius: "50%",
              backgroundColor: SNOW_COLORS.frostWhite,
              opacity: alpha,
              boxShadow: "0 0 6px rgba(240, 249, 255, 0.55)",
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

export const CountUpNumber: React.FC<{
  to: number;
  from?: number;
  delay?: number;
  durationFrames?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  style?: React.CSSProperties;
}> = ({
  to,
  from = 0,
  delay = 8,
  durationFrames = 36,
  decimals = 0,
  prefix = "",
  suffix = "",
  style,
}) => {
  const frame = useCurrentFrame();
  const prog = interpolate(frame, [delay, delay + durationFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const val = from + (to - from) * prog;
  const formatted =
    decimals > 0
      ? val.toFixed(decimals)
      : Math.round(val).toLocaleString("en-US");

  return (
    <span style={style}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
};

export const DocumentaryBadge: React.FC<{
  label: string;
  accentColor?: string;
  delay?: number;
}> = ({ label, accentColor = SNOW_COLORS.iceCyan, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: { damping: 16, stiffness: 140 },
  });

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        padding: "10px 22px",
        borderRadius: 999,
        backgroundColor: "rgba(8, 18, 30, 0.82)",
        border: `1.5px solid ${accentColor}`,
        boxShadow: `0 8px 24px rgba(0, 0, 0, 0.45)`,
        transform: `translateY(${(1 - enter) * -14}px) scale(${0.92 + enter * 0.08})`,
        opacity: enter,
      }}
    >
      <div
        style={{
          width: 10,
          height: 10,
          borderRadius: "50%",
          backgroundColor: accentColor,
          boxShadow: `0 0 10px ${accentColor}`,
        }}
      />
      <span
        style={{
          fontFamily: SNOW_FONTS.heading,
          fontSize: 22,
          fontWeight: 800,
          letterSpacing: 2.2,
          textTransform: "uppercase",
          color: accentColor,
        }}
      >
        {label}
      </span>
    </div>
  );
};

export const GlassStatCard: React.FC<{
  children: React.ReactNode;
  delay?: number;
  borderColor?: string;
  bgColor?: string;
  style?: React.CSSProperties;
}> = ({
  children,
  delay = 10,
  borderColor = SNOW_COLORS.borderFrost,
  bgColor = SNOW_COLORS.panelGlass,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: { damping: 17, stiffness: 120 },
  });

  return (
    <div
      style={{
        backgroundColor: bgColor,
        border: `1.5px solid ${borderColor}`,
        borderRadius: 24,
        padding: "24px 28px",
        boxShadow: "0 16px 40px rgba(0, 0, 0, 0.45)",
        transform: `translateY(${(1 - enter) * 28}px) scale(${0.95 + enter * 0.05})`,
        opacity: enter,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export const CurrentAffairsWatermark: React.FC = () => {
  return (
    <div
      style={{
        position: "absolute",
        top: 52,
        left: SNOW_SAFE.left,
        right: SNOW_SAFE.right,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        zIndex: 45,
      }}
    >
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 10,
          padding: "8px 18px",
          borderRadius: 999,
          backgroundColor: "rgba(8, 18, 30, 0.72)",
          border: `1px solid ${SNOW_COLORS.borderFrost}`,
        }}
      >
        <div
          style={{
            width: 9,
            height: 9,
            borderRadius: "50%",
            backgroundColor: SNOW_COLORS.goldLight,
          }}
        />
        <span
          style={{
            fontFamily: SNOW_FONTS.heading,
            fontSize: 20,
            fontWeight: 700,
            letterSpacing: 1.5,
            color: SNOW_COLORS.snowSoft,
          }}
        >
          CAREERSCLOUD • CURRENT AFFAIRS
        </span>
      </div>

      <div
        style={{
          padding: "8px 16px",
          borderRadius: 999,
          backgroundColor: "rgba(8, 18, 30, 0.72)",
          border: `1px solid ${SNOW_COLORS.borderGold}`,
          fontFamily: SNOW_FONTS.heading,
          fontSize: 19,
          fontWeight: 800,
          letterSpacing: 1.4,
          color: SNOW_COLORS.goldLight,
        }}
      >
        IUCN REPORT
      </div>
    </div>
  );
};

export const SnowSubtitleLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const active = SNOW_LEOPARD_TIMELINE.subtitles.find(
    (s) => frame >= s.startFrame && frame <= s.endFrame
  );

  if (!active) return null;

  const renderText = (text: string, highlights: readonly string[]) => {
    if (!highlights.length) return text;
    const escaped = highlights.map((h) =>
      h.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    );
    const regex = new RegExp(`(${escaped.join("|")})`, "gi");
    const parts = text.split(regex);
    return parts.map((part, idx) => {
      const isHit = highlights.some(
        (h) => h.toLowerCase() === part.toLowerCase()
      );
      return isHit ? (
        <span key={idx} style={{ color: SNOW_COLORS.goldLight, fontWeight: 800 }}>
          {part}
        </span>
      ) : (
        <span key={idx}>{part}</span>
      );
    });
  };

  return (
    <div
      style={{
        position: "absolute",
        bottom: 290,
        left: 44,
        right: 44,
        display: "flex",
        justifyContent: "center",
        zIndex: 48,
      }}
    >
      <div
        style={{
          backgroundColor: "rgba(8, 18, 30, 0.88)",
          border: `1.5px solid ${SNOW_COLORS.borderFrost}`,
          borderRadius: 18,
          padding: "16px 26px",
          maxWidth: 820,
          textAlign: "center",
          boxShadow: "0 10px 28px rgba(0, 0, 0, 0.6)",
        }}
      >
        <span
          style={{
            fontFamily: SNOW_FONTS.body,
            fontSize: 34,
            fontWeight: 600,
            lineHeight: 1.35,
            color: SNOW_COLORS.snowWhite,
          }}
        >
          {renderText(active.text, active.highlights)}
        </span>
      </div>
    </div>
  );
};
