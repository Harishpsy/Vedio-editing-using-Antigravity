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
import { DEFENCE_COLORS, DEFENCE_FONTS, DEFENCE_SAFE } from "../../theme/defencePalette";
import {
  GoldDivider,
  HudFrame,
  MetallicSweep,
  ParticleField,
  TechGridOverlay,
} from "../../components/DefenceComponents";

const MONTAGE_FRAMES = [
  {
    src: "assets/images/defence/defence_manufacturing.jpg",
    start: 0,
    end: 32,
    tag: "PRECISION MANUFACTURING",
  },
  {
    src: "assets/images/defence/wind_tunnel_high.jpg",
    start: 28,
    end: 62,
    tag: "AEROSPACE TESTING",
  },
  {
    src: "assets/images/defence/aircraft_model.jpg",
    start: 58,
    end: 94,
    tag: "INDIGENOUS DESIGN",
  },
];

export const Scene06_Ending: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Aerial finale from frame 86 -> 330
  const aerialOpacity = interpolate(frame, [86, 102], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const aerialScale = interpolate(frame, [86, durationInFrames], [1.22, 1.03], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const aerialPanY = interpolate(frame, [86, durationInFrames], [16, -12], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 3D metallic typography springs (first ~220 frames)
  const targetBadgeProg = spring({
    frame: Math.max(0, frame - 74),
    fps,
    config: { damping: 15, stiffness: 120 },
  });
  const bigNumberProg = spring({
    frame: Math.max(0, frame - 86),
    fps,
    config: { damping: 14, stiffness: 110 },
  });
  const subtitleProg = spring({
    frame: Math.max(0, frame - 102),
    fps,
    config: { damping: 16, stiffness: 115 },
  });
  const pillarsProg = spring({
    frame: Math.max(0, frame - 122),
    fps,
    config: { damping: 16, stiffness: 110 },
  });

  // Cross-dissolve from 2029 Target -> Final Brand Reveal (~frame 216-234)
  const targetFadeOut = interpolate(frame, [214, 232], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const targetExitScale = interpolate(frame, [214, 232], [1, 0.96], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Final Brand Reveal springs (synced to Cue 3 at local frame 234 -> 330)
  const brandEnterProg = spring({
    frame: Math.max(0, frame - 224),
    fps,
    config: { damping: 14, stiffness: 105 },
  });
  const brandTitleProg = spring({
    frame: Math.max(0, frame - 232),
    fps,
    config: { damping: 15, stiffness: 115 },
  });
  const brandTaglineProg = spring({
    frame: Math.max(0, frame - 244),
    fps,
    config: { damping: 16, stiffness: 115 },
  });

  // Montage HUD flash on cuts
  const cutFlash = (cutFrame: number) =>
    interpolate(frame, [cutFrame - 2, cutFrame + 2, cutFrame + 10], [0, 0.35, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

  const totalFlash = Math.max(cutFlash(30), cutFlash(60), cutFlash(90));

  // Smooth, subtle broadcast fade at the very end (final 12 frames)
  const endFade = interpolate(
    frame,
    [Math.max(0, durationInFrames - 12), durationInFrames],
    [1, 0.06],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  const rotateX3D = interpolate(bigNumberProg, [0, 1], [24, 0]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: DEFENCE_COLORS.obsidian,
        perspective: 1400,
        overflow: "hidden",
        opacity: endFade,
      }}
    >
      {/* Fast Cinematic Montage (0 - 94 frames) */}
      {MONTAGE_FRAMES.map((clip) => {
        const clipOpacity = interpolate(
          frame,
          [clip.start, clip.start + 5, clip.end - 5, clip.end],
          [0, 1, 1, 0],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        );
        const clipScale = interpolate(frame, [clip.start, clip.end], [1.04, 1.18], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

        if (clipOpacity <= 0.01) return null;

        return (
          <AbsoluteFill key={clip.src} style={{ opacity: clipOpacity }}>
            <Img
              src={staticFile(clip.src)}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transform: `scale(${clipScale})`,
                filter: "saturate(1.08) contrast(1.12) brightness(0.76)",
              }}
            />
            <div
              style={{
                position: "absolute",
                top: 210,
                left: DEFENCE_SAFE.left,
                padding: "8px 18px",
                borderRadius: 999,
                background: DEFENCE_COLORS.panelDark,
                border: `1px solid ${DEFENCE_COLORS.borderCyan}`,
                fontFamily: DEFENCE_FONTS.mono,
                fontSize: 16,
                fontWeight: 700,
                letterSpacing: 2,
                color: DEFENCE_COLORS.cyanBright,
              }}
            >
              {clip.tag}
            </div>
          </AbsoluteFill>
        );
      })}

      {/* Dramatic Aerial Hyderabad Finale (86 - 330 frames) */}
      <AbsoluteFill style={{ opacity: aerialOpacity }}>
        <Img
          src={staticFile("assets/images/defence/hyderabad_aerial.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${aerialScale}) translateY(${aerialPanY}px)`,
            filter: "saturate(1.04) contrast(1.14) brightness(0.68)",
          }}
        />
      </AbsoluteFill>

      {/* Multi-stop Cinematic Vignette */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(4,7,13,0.90) 0%, rgba(8,16,32,0.58) 46%, rgba(4,7,13,0.95) 100%)",
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 50% 42%, rgba(212, 168, 67, 0.22) 0%, transparent 58%)",
        }}
      />

      <TechGridOverlay gridSize={80} opacity={0.32} scanline accentColor={DEFENCE_COLORS.gold} />
      <ParticleField count={28} mode="ascend" />

      {/* Optical Cut Flash */}
      {totalFlash > 0.01 && (
        <AbsoluteFill
          style={{
            backgroundColor: DEFENCE_COLORS.goldBright,
            opacity: totalFlash,
            pointerEvents: "none",
          }}
        />
      )}

      {/* Part 1: 2029 Target Content (frames 74 -> 232) */}
      {targetFadeOut > 0.01 && (
        <AbsoluteFill
          style={{
            paddingTop: DEFENCE_SAFE.top + 20,
            paddingBottom: DEFENCE_SAFE.bottom,
            paddingLeft: DEFENCE_SAFE.left,
            paddingRight: DEFENCE_SAFE.right,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            gap: 28,
            opacity: targetFadeOut,
            transform: `scale(${targetExitScale})`,
          }}
        >
          {/* Top Tag */}
          <div
            style={{
              opacity: targetBadgeProg,
              transform: `translateY(${(1 - targetBadgeProg) * 20}px)`,
              padding: "8px 22px",
              borderRadius: 999,
              background: "rgba(212, 168, 67, 0.16)",
              border: `1.5px solid ${DEFENCE_COLORS.borderGold}`,
              fontFamily: DEFENCE_FONTS.mono,
              fontSize: 18,
              fontWeight: 800,
              letterSpacing: 2.4,
              color: DEFENCE_COLORS.goldLight,
            }}
          >
            NATIONAL STRATEGIC GOAL
          </div>

          {/* 3D Metallic Typography Hero Card */}
          <HudFrame
            label="2029 DEFENCE ROADMAP"
            statusText="TARGET LOCKED"
            accentColor={DEFENCE_COLORS.gold}
            delay={78}
            style={{
              width: "100%",
              padding: "38px 28px",
              textAlign: "center",
              transform: `scale(${0.92 + bigNumberProg * 0.08}) rotateX(${rotateX3D}deg)`,
              transformStyle: "preserve-3d",
            }}
          >
            {/* USD 32.35 BILLION */}
            <div
              style={{
                fontFamily: DEFENCE_FONTS.heading,
                fontSize: 82,
                fontWeight: 900,
                lineHeight: 1.0,
                letterSpacing: 1.5,
                background: `linear-gradient(180deg, ${DEFENCE_COLORS.white} 0%, ${DEFENCE_COLORS.goldBright} 45%, ${DEFENCE_COLORS.gold} 100%)`,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                filter: `drop-shadow(0 10px 26px rgba(212, 168, 67, 0.45))`,
                opacity: bigNumberProg,
              }}
            >
              USD 32.35 BILLION
            </div>

            <GoldDivider width="78%" delay={94} height={3} style={{ margin: "20px auto" }} />

            {/* DEFENCE PRODUCTION TARGET BY 2029 */}
            <div
              style={{
                fontFamily: DEFENCE_FONTS.heading,
                fontSize: 32,
                fontWeight: 800,
                letterSpacing: 2.2,
                color: DEFENCE_COLORS.white,
                opacity: subtitleProg,
                transform: `translateY(${(1 - subtitleProg) * 16}px)`,
              }}
            >
              DEFENCE PRODUCTION TARGET BY 2029
            </div>

            <MetallicSweep
              delay={96}
              duration={36}
              repeatEvery={90}
              width={220}
              color="rgba(255, 244, 200, 0.28)"
            />
          </HudFrame>

          {/* Three Pillars Strip */}
          <div
            style={{
              width: "100%",
              padding: "18px 22px",
              borderRadius: 14,
              background: DEFENCE_COLORS.panelDark,
              border: `1px solid ${DEFENCE_COLORS.borderCyan}`,
              textAlign: "center",
              opacity: pillarsProg,
              transform: `translateY(${(1 - pillarsProg) * 20}px)`,
            }}
          >
            <div
              style={{
                fontFamily: DEFENCE_FONTS.mono,
                fontSize: 19,
                fontWeight: 700,
                letterSpacing: 1.6,
                lineHeight: 1.45,
                color: DEFENCE_COLORS.cyanBright,
              }}
            >
              INDIGENOUS DEFENCE INNOVATION | TECHNOLOGY DEVELOPMENT | SELF-RELIANCE
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* Part 2: Final Brand Reveal (frames 224 -> 330) */}
      {frame >= 220 && (
        <AbsoluteFill
          style={{
            paddingTop: DEFENCE_SAFE.top,
            paddingBottom: DEFENCE_SAFE.bottom,
            paddingLeft: DEFENCE_SAFE.left,
            paddingRight: DEFENCE_SAFE.right,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            opacity: brandEnterProg,
          }}
        >
          <div
            style={{
              position: "relative",
              overflow: "hidden",
              width: "100%",
              padding: "52px 32px",
              borderRadius: 24,
              background:
                "linear-gradient(155deg, rgba(12, 24, 46, 0.92) 0%, rgba(5, 10, 20, 0.96) 100%)",
              border: `2px solid ${DEFENCE_COLORS.borderGold}`,
              boxShadow:
                "0 28px 68px rgba(0, 0, 0, 0.72), inset 0 0 42px rgba(212, 168, 67, 0.14)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
              transform: `scale(${0.92 + brandEnterProg * 0.08})`,
            }}
          >
            {/* Prominent Centered CareersCloud Logo */}
            <Img
              src={staticFile("assets/images/Final Logo Svg white (1).svg")}
              alt="CareersCloud"
              style={{
                height: 112,
                width: "auto",
                objectFit: "contain",
                marginBottom: 26,
                filter: "drop-shadow(0 8px 26px rgba(212, 168, 67, 0.35))",
              }}
            />

            {/* Bold Crisp Title: CAREERSCLOUD */}
            <div
              style={{
                fontFamily: DEFENCE_FONTS.heading,
                fontSize: 66,
                fontWeight: 900,
                letterSpacing: 4,
                lineHeight: 1.05,
                background: `linear-gradient(180deg, ${DEFENCE_COLORS.white} 0%, ${DEFENCE_COLORS.goldBright} 55%, ${DEFENCE_COLORS.gold} 100%)`,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                opacity: brandTitleProg,
                transform: `translateY(${(1 - brandTitleProg) * 16}px)`,
              }}
            >
              CAREERSCLOUD
            </div>

            <GoldDivider width="62%" delay={236} height={3} style={{ margin: "22px auto" }} />

            {/* Clean Tagline: Stay Updated. Stay Ahead. */}
            <div
              style={{
                fontFamily: DEFENCE_FONTS.heading,
                fontSize: 32,
                fontWeight: 700,
                letterSpacing: 1.8,
                color: DEFENCE_COLORS.goldLight,
                opacity: brandTaglineProg,
                transform: `translateY(${(1 - brandTaglineProg) * 14}px)`,
              }}
            >
              Stay Updated. Stay Ahead.
            </div>

            <MetallicSweep
              delay={232}
              duration={42}
              width={240}
              color="rgba(255, 244, 200, 0.26)"
            />
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
