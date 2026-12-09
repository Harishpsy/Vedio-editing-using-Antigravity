import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { DEFENCE_COLORS, DEFENCE_FONTS, DEFENCE_SAFE } from "../theme/defencePalette";
import { DEFENCE_TIMELINE } from "../data/defenceTimeline";

export const GoldDivider: React.FC<{
  width?: number | string;
  delay?: number;
  height?: number;
  style?: React.CSSProperties;
}> = ({ width = "100%", delay = 0, height = 3, style }) => {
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
        height,
        background: `linear-gradient(90deg, transparent 0%, ${DEFENCE_COLORS.gold} 18%, ${DEFENCE_COLORS.goldBright} 50%, ${DEFENCE_COLORS.gold} 82%, transparent 100%)`,
        transform: `scaleX(${prog})`,
        transformOrigin: "center center",
        borderRadius: height,
        boxShadow: `0 0 14px ${DEFENCE_COLORS.gold}55`,
        ...style,
      }}
    />
  );
};

export const MetallicSweep: React.FC<{
  delay?: number;
  duration?: number;
  repeatEvery?: number;
  width?: number;
  color?: string;
  opacity?: number;
  skewDeg?: number;
  style?: React.CSSProperties;
}> = ({
  delay = 0,
  duration = 38,
  repeatEvery = 0,
  width = 180,
  color = "rgba(255, 244, 200, 0.24)",
  opacity = 1,
  skewDeg = -22,
  style,
}) => {
  const frame = useCurrentFrame();
  const localFrame = Math.max(0, frame - delay);
  const cycleFrame = repeatEvery > 0 ? localFrame % repeatEvery : localFrame;
  const x = interpolate(cycleFrame, [0, duration], [-width - 200, 1360], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
        opacity,
        ...style,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: "-15%",
          left: x,
          width,
          height: "130%",
          background: `linear-gradient(90deg, transparent 0%, ${color} 50%, transparent 100%)`,
          transform: `skewX(${skewDeg}deg)`,
        }}
      />
    </div>
  );
};

export const ParticleField: React.FC<{
  count?: number;
  mode?: "ambient" | "ascend" | "stream";
  primaryColor?: string;
  secondaryColor?: string;
  opacityScale?: number;
}> = ({
  count = 28,
  mode = "ambient",
  primaryColor = DEFENCE_COLORS.cyanBright,
  secondaryColor = DEFENCE_COLORS.goldLight,
  opacityScale = 1,
}) => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      {Array.from({ length: count }).map((_, i) => {
        const seedX = random(`def-px-${mode}-${i}`);
        const seedY = random(`def-py-${mode}-${i}`);
        const seedS = random(`def-ps-${mode}-${i}`);
        const seedD = random(`def-pd-${mode}-${i}`);

        const isGold = i % 3 === 0;
        const size = (2.5 + seedD * 5.5) * (mode === "stream" ? 0.85 : 1);
        const speed = 0.6 + seedS * 1.4;

        let x = seedX * 1060 + 10 + Math.sin(frame * 0.03 + i) * 16;
        let y = ((seedY * 1920 - frame * speed) % 1920 + 1920) % 1920;

        if (mode === "stream") {
          x = ((seedX * 1080 + frame * (4 + seedS * 6)) % 1200) - 60;
          y = seedY * 1840 + 40 + Math.sin(frame * 0.05 + i) * 10;
        } else if (mode === "ascend") {
          y = ((seedY * 1920 - frame * (1.2 + seedS * 2.1)) % 1920 + 1920) % 1920;
        }

        const alpha = (0.18 + seedD * 0.42) * opacityScale;
        const dotColor = isGold ? secondaryColor : primaryColor;

        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: mode === "stream" ? size * 4.5 : size,
              height: mode === "stream" ? Math.max(2, size * 0.45) : size,
              borderRadius: 999,
              backgroundColor: dotColor,
              opacity: alpha,
              boxShadow: `0 0 ${isGold ? 10 : 8}px ${dotColor}`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

export const TechGridOverlay: React.FC<{
  gridSize?: number;
  opacity?: number;
  scanline?: boolean;
  accentColor?: string;
}> = ({
  gridSize = 80,
  opacity = 0.42,
  scanline = true,
  accentColor = DEFENCE_COLORS.cyan,
}) => {
  const frame = useCurrentFrame();
  const scanY = ((frame * 5.5) % 2100) - 120;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden", opacity }}>
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${accentColor}16 1px, transparent 1px), linear-gradient(90deg, ${accentColor}16 1px, transparent 1px)`,
          backgroundSize: `${gridSize}px ${gridSize}px`,
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${accentColor}08 1px, transparent 1px), linear-gradient(90deg, ${accentColor}08 1px, transparent 1px)`,
          backgroundSize: `${gridSize / 4}px ${gridSize / 4}px`,
        }}
      />
      {scanline && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: scanY,
            height: 110,
            background: `linear-gradient(180deg, transparent 0%, ${accentColor}18 50%, transparent 100%)`,
          }}
        />
      )}
    </AbsoluteFill>
  );
};

export const HudFrame: React.FC<{
  children?: React.ReactNode;
  label?: string;
  statusText?: string;
  accentColor?: string;
  delay?: number;
  style?: React.CSSProperties;
}> = ({
  children,
  label,
  statusText,
  accentColor = DEFENCE_COLORS.cyan,
  delay = 0,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: { damping: 18, stiffness: 130 },
  });

  const cornerSize = 22;
  const borderWeight = 2.5;

  return (
    <div
      style={{
        position: "relative",
        background: DEFENCE_COLORS.panelGlass,
        border: `1px solid ${accentColor}38`,
        borderRadius: 14,
        boxShadow: `0 18px 46px rgba(0, 0, 0, 0.55), inset 0 0 28px ${accentColor}12`,
        opacity: enter,
        transform: `scale(${0.96 + enter * 0.04})`,
        ...style,
      }}
    >
      {/* Top-Left Corner */}
      <div
        style={{
          position: "absolute",
          top: -1,
          left: -1,
          width: cornerSize,
          height: cornerSize,
          borderTop: `${borderWeight}px solid ${accentColor}`,
          borderLeft: `${borderWeight}px solid ${accentColor}`,
          borderTopLeftRadius: 12,
          pointerEvents: "none",
        }}
      />
      {/* Top-Right Corner */}
      <div
        style={{
          position: "absolute",
          top: -1,
          right: -1,
          width: cornerSize,
          height: cornerSize,
          borderTop: `${borderWeight}px solid ${accentColor}`,
          borderRight: `${borderWeight}px solid ${accentColor}`,
          borderTopRightRadius: 12,
          pointerEvents: "none",
        }}
      />
      {/* Bottom-Left Corner */}
      <div
        style={{
          position: "absolute",
          bottom: -1,
          left: -1,
          width: cornerSize,
          height: cornerSize,
          borderBottom: `${borderWeight}px solid ${accentColor}`,
          borderLeft: `${borderWeight}px solid ${accentColor}`,
          borderBottomLeftRadius: 12,
          pointerEvents: "none",
        }}
      />
      {/* Bottom-Right Corner */}
      <div
        style={{
          position: "absolute",
          bottom: -1,
          right: -1,
          width: cornerSize,
          height: cornerSize,
          borderBottom: `${borderWeight}px solid ${accentColor}`,
          borderRight: `${borderWeight}px solid ${accentColor}`,
          borderBottomRightRadius: 12,
          pointerEvents: "none",
        }}
      />

      {(label || statusText) && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "10px 18px",
            borderBottom: `1px solid ${accentColor}26`,
            background: "rgba(4, 10, 20, 0.55)",
            borderTopLeftRadius: 13,
            borderTopRightRadius: 13,
          }}
        >
          <span
            style={{
              fontFamily: DEFENCE_FONTS.mono,
              fontSize: 15,
              fontWeight: 700,
              letterSpacing: 2,
              color: accentColor,
              textTransform: "uppercase",
            }}
          >
            {label}
          </span>
          {statusText && (
            <span
              style={{
                fontFamily: DEFENCE_FONTS.mono,
                fontSize: 14,
                fontWeight: 600,
                letterSpacing: 1.5,
                color: DEFENCE_COLORS.goldLight,
              }}
            >
              {statusText}
            </span>
          )}
        </div>
      )}

      {children}
    </div>
  );
};

export const DefenceBackdrop: React.FC<{
  imageSrc?: string;
  zoomFrom?: number;
  zoomTo?: number;
  panXFrom?: number;
  panXTo?: number;
  panYFrom?: number;
  panYTo?: number;
  objectPosition?: string;
  imageOpacity?: number;
  imageFilter?: string;
  overlayTop?: string;
  overlayMid?: string;
  overlayBottom?: string;
  glowColor?: string;
  particleCount?: number;
}> = ({
  imageSrc,
  zoomFrom = 1.0,
  zoomTo = 1.12,
  panXFrom = 0,
  panXTo = -18,
  panYFrom = 0,
  panYTo = 0,
  objectPosition = "center center",
  imageOpacity = 1,
  imageFilter = "saturate(1.06) contrast(1.08) brightness(0.86)",
  overlayTop = "rgba(4, 7, 13, 0.84)",
  overlayMid = "rgba(8, 16, 30, 0.62)",
  overlayBottom = "rgba(4, 7, 13, 0.92)",
  glowColor = "rgba(56, 189, 248, 0.16)",
  particleCount = 22,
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
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: DEFENCE_COLORS.obsidian }}>
      {imageSrc && (
        <Img
          src={staticFile(imageSrc)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition,
            opacity: imageOpacity,
            transform: `scale(${scale}) translate(${panX}px, ${panY}px)`,
            filter: imageFilter,
          }}
        />
      )}

      {/* Multi-stop dark aerospace vignette */}
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, ${overlayTop} 0%, ${overlayMid} 48%, ${overlayBottom} 100%)`,
        }}
      />

      {/* Side vignette for 9:16 depth */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 45%, transparent 45%, rgba(2, 5, 10, 0.72) 100%)",
        }}
      />

      {/* Subtle radial glow */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 24%, ${glowColor} 0%, transparent 56%)`,
        }}
      />

      {particleCount > 0 && <ParticleField count={particleCount} />}
    </AbsoluteFill>
  );
};

export const DefenceTopBar: React.FC<{
  category?: string;
  sceneLabel?: string;
}> = ({ category = "INDIA DEFENCE • DRDO", sceneLabel }) => {
  return (
    <div
      style={{
        position: "absolute",
        top: 62,
        left: DEFENCE_SAFE.left,
        right: DEFENCE_SAFE.right,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        zIndex: 35,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          background: DEFENCE_COLORS.panelDark,
          border: `1.5px solid ${DEFENCE_COLORS.borderGold}`,
          borderRadius: 999,
          padding: "9px 20px",
          boxShadow: "0 8px 24px rgba(0, 0, 0, 0.55)",
        }}
      >
        <div
          style={{
            width: 10,
            height: 10,
            borderRadius: "50%",
            backgroundColor: DEFENCE_COLORS.cyan,
            boxShadow: `0 0 10px ${DEFENCE_COLORS.cyan}`,
          }}
        />
        <span
          style={{
            color: DEFENCE_COLORS.white,
            fontFamily: DEFENCE_FONTS.heading,
            fontSize: 18,
            fontWeight: 800,
            letterSpacing: 1.6,
            textTransform: "uppercase",
          }}
        >
          {category}
        </span>
      </div>

      {sceneLabel && (
        <div
          style={{
            color: DEFENCE_COLORS.goldLight,
            fontFamily: DEFENCE_FONTS.mono,
            fontSize: 17,
            fontWeight: 700,
            letterSpacing: 1.4,
            background: DEFENCE_COLORS.panelHud,
            border: `1px solid ${DEFENCE_COLORS.borderCyan}`,
            borderRadius: 999,
            padding: "9px 18px",
          }}
        >
          {sceneLabel}
        </div>
      )}
    </div>
  );
};

export const DefenceWatermark: React.FC = () => {
  return (
    <div
      style={{
        position: "absolute",
        top: 44,
        left: DEFENCE_SAFE.left,
        right: DEFENCE_SAFE.right,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        zIndex: 42,
        pointerEvents: "none",
      }}
    >
      <div style={{ display: "flex", alignItems: "center" }}>
        <Img
          src={staticFile("assets/images/Final Logo Svg white (1).svg")}
          alt="CareersCloud"
          style={{
            height: 78,
            width: "auto",
            objectFit: "contain",
            filter: "drop-shadow(0 6px 18px rgba(0, 0, 0, 0.80))",
          }}
        />
      </div>
      <div
        style={{
          fontFamily: DEFENCE_FONTS.mono,
          fontSize: 17,
          fontWeight: 800,
          color: DEFENCE_COLORS.goldLight,
          letterSpacing: 1.8,
          background: DEFENCE_COLORS.panelDark,
          border: `1.5px solid ${DEFENCE_COLORS.borderGold}`,
          borderRadius: 999,
          padding: "10px 20px",
          boxShadow: "0 8px 24px rgba(0, 0, 0, 0.55)",
        }}
      >
        CURRENT AFFAIRS 2026
      </div>
    </div>
  );
};

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export const DefenceSubtitleLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const activeCue = DEFENCE_TIMELINE.subtitles.find(
    (c) => frame >= c.startFrame && frame <= c.endFrame
  );
  if (!activeCue) return null;

  const fadeIn = interpolate(
    frame,
    [activeCue.startFrame, activeCue.startFrame + 4],
    [0, 1],
    { extrapolateRight: "clamp" }
  );
  const fadeOut = interpolate(
    frame,
    [activeCue.endFrame - 4, activeCue.endFrame],
    [1, 0],
    { extrapolateLeft: "clamp" }
  );
  const opacity = Math.min(fadeIn, fadeOut);
  const translateY = Math.round(
    interpolate(
      frame,
      [activeCue.startFrame, activeCue.startFrame + 5],
      [10, 0],
      { extrapolateRight: "clamp" }
    )
  );

  const renderHighlighted = (text: string, highlights: readonly string[]) => {
    if (!highlights.length) return text;
    const pattern = new RegExp(`(${highlights.map(escapeRegExp).join("|")})`, "gi");
    const parts = text.split(pattern);
    return parts.map((part, idx) => {
      const isMatch = highlights.some((h) => h.toLowerCase() === part.toLowerCase());
      if (isMatch) {
        return (
          <span key={idx} style={{ color: DEFENCE_COLORS.goldLight, fontWeight: 800 }}>
            {part}
          </span>
        );
      }
      return <React.Fragment key={idx}>{part}</React.Fragment>;
    });
  };

  return (
    <div
      style={{
        position: "absolute",
        bottom: 200,
        left: 48,
        right: 48,
        display: "flex",
        justifyContent: "center",
        zIndex: 45,
        pointerEvents: "none",
        opacity,
        transform: `translateY(${translateY}px)`,
      }}
    >
      <div
        style={{
          background: "rgba(5, 10, 20, 0.90)",
          border: `1.5px solid ${DEFENCE_COLORS.borderGold}`,
          borderRadius: 16,
          padding: "13px 24px",
          maxWidth: 940,
          textAlign: "center",
          boxShadow: "0 12px 32px rgba(0, 0, 0, 0.65), 0 0 24px rgba(56, 189, 248, 0.12)",
        }}
      >
        <p
          style={{
            margin: 0,
            color: DEFENCE_COLORS.white,
            fontFamily: DEFENCE_FONTS.heading,
            fontSize: 31,
            fontWeight: 700,
            lineHeight: 1.32,
            letterSpacing: 0.2,
          }}
        >
          {renderHighlighted(activeCue.text, activeCue.highlights)}
        </p>
      </div>
    </div>
  );
};
