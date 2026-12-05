import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { BRAND } from "./BrandIdentity";
import { TIMELINE } from "../data/timeline";

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export const SubtitleLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const activeCue = TIMELINE.subtitles.find(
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
  const translateY = interpolate(
    frame,
    [activeCue.startFrame, activeCue.startFrame + 5],
    [10, 0],
    { extrapolateRight: "clamp" }
  );

  const renderHighlightedText = (text: string, highlights: readonly string[]) => {
    if (!highlights.length) return text;
    const pattern = new RegExp(`(${highlights.map(escapeRegExp).join("|")})`, "gi");
    const parts = text.split(pattern);
    return parts.map((part, idx) => {
      const isMatch = highlights.some(
        (h) => h.toLowerCase() === part.toLowerCase()
      );
      if (isMatch) {
        return (
          <span
            key={idx}
            style={{
              color: BRAND.colors.goldLight,
              fontWeight: 800,
            }}
          >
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
        bottom: 240,
        left: 56,
        right: 56,
        display: "flex",
        justifyContent: "center",
        zIndex: 40,
        pointerEvents: "none",
        opacity,
        transform: `translateY(${translateY}px)`,
      }}
    >
      <div
        style={{
          background: "rgba(4, 18, 42, 0.86)",
          border: "1.5px solid rgba(214, 173, 67, 0.45)",
          borderRadius: 16,
          padding: "14px 26px",
          maxWidth: 920,
          textAlign: "center",
          boxShadow: "0 10px 30px rgba(0, 0, 0, 0.55)",
          backdropFilter: "blur(6px)",
        }}
      >
        <p
          style={{
            margin: 0,
            color: BRAND.colors.white,
            fontFamily: BRAND.fonts.heading,
            fontSize: 33,
            fontWeight: 700,
            lineHeight: 1.32,
            letterSpacing: 0.3,
            textShadow: "0 2px 6px rgba(0,0,0,0.8)",
          }}
        >
          {renderHighlightedText(activeCue.text, activeCue.highlights)}
        </p>
      </div>
    </div>
  );
};
