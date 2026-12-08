import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SOIL_COLORS, SOIL_FONTS, SOIL_SAFE } from "../../theme/soilPalette";
import { ParticleField3D } from "../../components/SoilCinematic3D";

export const SoilScene0_IntroHook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const bgScale = interpolate(frame, [0, 105], [1.2, 1.06], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const auroraShift = interpolate(frame, [0, 105], [-80, 90]);

  const pillProg = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 130 },
  });
  const lineW = interpolate(frame, [8, 36], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const word1Prog = spring({
    frame: Math.max(0, frame - 12),
    fps,
    config: { damping: 15, stiffness: 120 },
  });
  const yearProg = spring({
    frame: Math.max(0, frame - 22),
    fps,
    config: { damping: 14, stiffness: 110 },
  });
  const subProg = spring({
    frame: Math.max(0, frame - 34),
    fps,
    config: { damping: 16, stiffness: 120 },
  });

  const sweepX = interpolate(frame, [14, 72], [-280, 1140], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Modern zoom-through + blur transition into Scene 1
  const exitZoom = interpolate(frame, [85, 105], [1, 1.28], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const exitBlur = interpolate(frame, [88, 105], [0, 12], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const exitOpacity = interpolate(frame, [88, 105], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0A0D0B",
        transform: `scale(${exitZoom})`,
        filter: exitBlur > 0.2 ? `blur(${exitBlur}px)` : undefined,
        opacity: exitOpacity,
        overflow: "hidden",
      }}
    >
      {/* Photorealistic Macro Earth Texture (softly graded) */}
      <AbsoluteFill style={{ transform: `scale(${bgScale})`, opacity: 0.36 }}>
        <Img
          src={staticFile("assets/images/soil/macro_soil_roots.jpg")}
          style={{ width: "100%", height: "100%", objectFit: "cover", filter: "blur(5px)" }}
        />
      </AbsoluteFill>

      {/* Modern Dynamic Aurora Mesh Glow */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${50 + auroraShift * 0.15}% 28%, rgba(46, 139, 87, 0.42) 0%, transparent 54%), radial-gradient(circle at ${48 - auroraShift * 0.12}% 74%, rgba(214, 173, 67, 0.28) 0%, transparent 52%)`,
        }}
      />

      {/* Subtle Modern Editorial Grid Lines */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
          backgroundSize: "90px 90px",
          opacity: 0.55,
        }}
      />

      <ParticleField3D mode="ambient" count={24} />

      {/* Center Editorial Composition */}
      <div
        style={{
          position: "absolute",
          top: SOIL_SAFE.top,
          left: SOIL_SAFE.left,
          right: SOIL_SAFE.right,
          bottom: SOIL_SAFE.bottom,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
        }}
      >
        {/* Frosted Glass Brand Pill */}
        <div
          style={{
            position: "relative",
            overflow: "hidden",
            display: "flex",
            alignItems: "center",
            gap: 20,
            padding: "16px 34px",
            borderRadius: 999,
            background: "rgba(255, 255, 255, 0.07)",
            border: "1px solid rgba(255, 255, 255, 0.18)",
            backdropFilter: "blur(18px)",
            boxShadow: "0 18px 48px rgba(0, 0, 0, 0.45)",
            transform: `translateY(${(1 - pillProg) * -26}px) scale(${0.92 + pillProg * 0.08})`,
            opacity: pillProg,
            marginBottom: 48,
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 0,
              left: sweepX - 240,
              width: 110,
              height: "100%",
              background:
                "linear-gradient(90deg, transparent, rgba(255,255,255,0.22), transparent)",
              transform: "skewX(-22deg)",
            }}
          />
          <Img
            src={staticFile("assets/images/Final Logo Svg white (1).svg")}
            style={{ width: 140, height: 42, objectFit: "contain" }}
          />
          <div
            style={{
              width: 1.5,
              height: 28,
              background: "rgba(255, 255, 255, 0.28)",
            }}
          />
          <span
            style={{
              fontFamily: SOIL_FONTS.heading,
              fontSize: 20,
              fontWeight: 800,
              letterSpacing: 3.5,
              color: SOIL_COLORS.goldLight,
            }}
          >
            CURRENT AFFAIRS
          </span>
        </div>

        {/* Hairline Expanding Rule */}
        <div
          style={{
            width: `${lineW * 0.68}%`,
            height: 2,
            background: `linear-gradient(90deg, transparent, ${SOIL_COLORS.goldLight}, transparent)`,
            marginBottom: 34,
            opacity: 0.75,
          }}
        />

        {/* Masked Kinetic Title */}
        <div style={{ overflow: "hidden", paddingBottom: 8 }}>
          <div
            style={{
              fontFamily: SOIL_FONTS.heading,
              fontSize: 84,
              fontWeight: 900,
              letterSpacing: -1.5,
              lineHeight: 1.02,
              color: "#FFFFFF",
              transform: `translateY(${(1 - word1Prog) * 110}px)`,
              opacity: word1Prog,
              textShadow: "0 12px 40px rgba(0,0,0,0.6)",
            }}
          >
            WORLD SOIL DAY
          </div>
        </div>

        {/* Massive Gradient Year Numeral */}
        <div style={{ overflow: "hidden", marginTop: 6 }}>
          <div
            style={{
              fontFamily: SOIL_FONTS.heading,
              fontSize: 148,
              fontWeight: 900,
              letterSpacing: 4,
              lineHeight: 0.96,
              background: `linear-gradient(135deg, ${SOIL_COLORS.goldLight} 0%, #FFFFFF 48%, ${SOIL_COLORS.greenSprout} 100%)`,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              transform: `translateY(${(1 - yearProg) * 140}px) scale(${0.88 + yearProg * 0.12})`,
              opacity: yearProg,
              filter: "drop-shadow(0 14px 32px rgba(0,0,0,0.65))",
            }}
          >
            2026
          </div>
        </div>

        {/* Minimal Modern Metadata Tag */}
        <div
          style={{
            marginTop: 34,
            display: "flex",
            alignItems: "center",
            gap: 16,
            transform: `translateY(${(1 - subProg) * 24}px)`,
            opacity: subProg,
          }}
        >
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: "50%",
              backgroundColor: SOIL_COLORS.greenSprout,
              boxShadow: `0 0 14px ${SOIL_COLORS.greenSprout}`,
            }}
          />
          <span
            style={{
              fontFamily: SOIL_FONTS.heading,
              fontSize: 24,
              fontWeight: 700,
              letterSpacing: 5,
              color: "rgba(255, 255, 255, 0.85)",
            }}
          >
            DECEMBER 5 • SPECIAL REPORT
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
