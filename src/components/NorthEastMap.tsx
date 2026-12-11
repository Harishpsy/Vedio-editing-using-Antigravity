import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { NE_COLORS } from "../data/northeastTimeline";

interface NorthEastMapProps {
  compact?: boolean;
}

export const NorthEastMap: React.FC<NorthEastMapProps> = ({ compact = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const mapReveal = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 90 },
  });

  const pulse = 0.5 + 0.5 * Math.sin(frame * 0.16);

  return (
    <div
      style={{
        width: compact ? 480 : 620,
        height: compact ? 380 : 480,
        position: "relative",
        borderRadius: 24,
        overflow: "hidden",
        border: `2.5px solid ${NE_COLORS.gold}`,
        background: "rgba(7, 20, 38, 0.85)",
        transform: `perspective(950px) rotateX(${interpolate(mapReveal, [0, 1], [22, 8])}deg) scale(${interpolate(mapReveal, [0, 1], [0.85, 1])})`,
        opacity: mapReveal,
        boxShadow: `0 18px 44px rgba(0,0,0,0.65), 0 0 ${18 + pulse * 14}px rgba(245,197,66,0.35)`,
      }}
    >
      <Img
        src={staticFile("assets/images/northeast/ne_real_map.png")}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "contain",
          padding: 12,
          filter: "brightness(1.05) contrast(1.08)",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 12,
          right: 16,
          background: "rgba(7, 20, 38, 0.9)",
          border: `1px solid ${NE_COLORS.gold}`,
          borderRadius: 8,
          padding: "4px 12px",
          fontSize: 15,
          fontWeight: 800,
          color: NE_COLORS.gold,
        }}
      >
        8 NORTH EASTERN STATES
      </div>
    </div>
  );
};
