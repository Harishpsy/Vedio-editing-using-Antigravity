import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CHESS_COLORS, CHESS_FONTS, CHESS_SAFE } from "../../theme/chessPalette";
import {
  ChessAmbientParticles,
  ChessCinematicBackdrop,
  ChessSectionBadge,
  ChessWorldMap,
  GoldRule,
} from "../../components/ChessComponents";

const RANKINGS = [
  {
    rank: "1st",
    name: "Magnus Carlsen",
    country: "Norway",
    rating: 2840,
    photo: "assets/images/chess2026/players/magnus_carlsen.jpg",
    flag: "assets/images/chess2026/flags/norway.png",
    highlight: CHESS_COLORS.goldBright,
  },
  {
    rank: "2nd",
    name: "Hikaru Nakamura",
    country: "USA",
    rating: 2792,
    photo: "assets/images/chess2026/players/hikaru_nakamura.jpg",
    flag: "assets/images/chess2026/flags/usa.png",
    highlight: CHESS_COLORS.cyanBright,
  },
  {
    rank: "3rd",
    name: "Fabiano Caruana",
    country: "USA",
    rating: 2792,
    photo: "assets/images/chess2026/players/fabiano_caruana.jpg",
    flag: "assets/images/chess2026/flags/usa.png",
    highlight: CHESS_COLORS.cyanBright,
  },
  {
    rank: "4th",
    name: "Javokhir Sindarov",
    country: "Uzbekistan",
    rating: 2782,
    photo: "assets/images/chess2026/players/javokhir_sindarov.jpg",
    flag: "assets/images/chess2026/flags/uzbekistan.png",
    highlight: CHESS_COLORS.goldBright,
  },
  {
    rank: "28th",
    name: "D Gukesh",
    country: "India",
    rating: 2710,
    photo: "assets/images/chess2026/players/d_gukesh.jpg",
    flag: "assets/images/chess2026/flags/india.png",
    highlight: CHESS_COLORS.white,
  },
] as const;

const MAP_PINS = [
  { label: "NOR", sublabel: "1st", lat: 60.5, lon: 8.5, color: CHESS_COLORS.goldBright, anchor: "top" as const },
  { label: "USA", sublabel: "2nd/3rd", lat: 39.8, lon: -98.5, color: CHESS_COLORS.cyanBright, anchor: "bottom" as const },
  { label: "UZB", sublabel: "4th", lat: 41.4, lon: 64.5, color: CHESS_COLORS.goldBright, anchor: "top" as const },
  { label: "IND", sublabel: "28th", lat: 21.1, lon: 79.0, color: CHESS_COLORS.white, anchor: "bottom" as const },
];

export const Scene05_WorldRankings: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const exitFade = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const formatNum = (n: number) => n.toLocaleString("en-US");

  return (
    <AbsoluteFill style={{ opacity: exitFade }}>
      <ChessCinematicBackdrop
        src="assets/images/chess2026/scenes/chessboard_dramatic.jpg"
        overlayOpacity={0.78}
        blurPx={2}
      />
      <ChessAmbientParticles count={20} opacityScale={0.75} />

      <div
        style={{
          position: "absolute",
          top: 148,
          left: CHESS_SAFE.left,
          right: CHESS_SAFE.left,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <ChessSectionBadge label="GLOBAL FIDE STANDINGS" />

        <div
          style={{
            marginTop: 12,
            fontFamily: CHESS_FONTS.heading,
            fontSize: 44,
            fontWeight: 900,
            color: CHESS_COLORS.white,
            letterSpacing: 1.5,
            textShadow: "0 6px 22px rgba(0,0,0,0.8)",
          }}
        >
          WORLD CHESS RANKINGS
        </div>

        <GoldRule width={660} delay={6} style={{ marginTop: 12, marginBottom: 18 }} />

        {/* World Map */}
        <div style={{ marginBottom: 20 }}>
          <ChessWorldMap width={940} height={245} pins={MAP_PINS} />
        </div>

        {/* Dynamic Ranking Board */}
        <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 14 }}>
          {RANKINGS.map((p, idx) => {
            const delay = 14 + idx * 12;
            const prog = spring({
              frame: Math.max(0, frame - delay),
              fps,
              config: { damping: 16, stiffness: 120 },
            });
            const countProg = interpolate(frame, [delay, delay + 36], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            const displayRating = Math.round(2500 + (p.rating - 2500) * countProg);
            const barWidth = interpolate(p.rating, [2650, 2860], [32, 100], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });

            return (
              <div
                key={p.name}
                style={{
                  opacity: prog,
                  transform: `translateX(${(1 - prog) * -32}px)`,
                  display: "flex",
                  alignItems: "center",
                  gap: 18,
                  padding: "12px 22px",
                  borderRadius: 16,
                  background: "rgba(18, 14, 11, 0.88)",
                  border: `1.5px solid ${p.rank === "4th" ? CHESS_COLORS.goldBright : `${CHESS_COLORS.gold}44`}`,
                  boxShadow:
                    p.rank === "4th"
                      ? "0 10px 28px rgba(245,197,66,0.22)"
                      : "0 10px 24px rgba(0,0,0,0.5)",
                }}
              >
                {/* Rank Pill */}
                <div
                  style={{
                    width: 82,
                    fontFamily: CHESS_FONTS.heading,
                    fontSize: 28,
                    fontWeight: 900,
                    color: p.highlight,
                    textAlign: "center",
                    flexShrink: 0,
                  }}
                >
                  {p.rank}
                </div>

                {/* Authentic Portrait */}
                <div
                  style={{
                    width: 66,
                    height: 66,
                    borderRadius: "50%",
                    overflow: "hidden",
                    border: `2px solid ${p.highlight}`,
                    flexShrink: 0,
                  }}
                >
                  <Img
                    src={staticFile(p.photo)}
                    style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 20%" }}
                  />
                </div>

                {/* Name + Country + Rating bar */}
                <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 5 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span
                      style={{
                        fontFamily: CHESS_FONTS.heading,
                        fontSize: 26,
                        fontWeight: 800,
                        color: CHESS_COLORS.white,
                      }}
                    >
                      {p.name}
                    </span>
                    <Img
                      src={staticFile(p.flag)}
                      style={{ width: 28, height: 18, objectFit: "cover", borderRadius: 2 }}
                    />
                    <span
                      style={{
                        fontFamily: CHESS_FONTS.body,
                        fontSize: 18,
                        fontWeight: 600,
                        color: CHESS_COLORS.textMuted,
                      }}
                    >
                      ({p.country})
                    </span>
                  </div>
                  <div style={{ width: "100%", height: 7, borderRadius: 4, background: "rgba(255,255,255,0.12)", overflow: "hidden" }}>
                    <div
                      style={{
                        width: `${barWidth * countProg}%`,
                        height: "100%",
                        background: `linear-gradient(90deg, ${CHESS_COLORS.cyan}, ${p.highlight})`,
                        borderRadius: 4,
                      }}
                    />
                  </div>
                </div>

                {/* Exact Rating Counter */}
                <div
                  style={{
                    fontFamily: CHESS_FONTS.mono,
                    fontSize: 32,
                    fontWeight: 900,
                    color: p.highlight,
                    minWidth: 96,
                    textAlign: "right",
                  }}
                >
                  {formatNum(displayRating)}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
