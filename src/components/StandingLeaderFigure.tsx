import React from "react";
import { staticFile } from "remotion";

interface StandingLeaderFigureProps {
  /** Unique index 1..36 */
  index: number;
  /** State or UT name (used to locate public/assets/images/cm_governors/leaders/<slug>.png) */
  stateName: string;
  /** Chief Minister or Governor/Admin name */
  personName?: string | null;
  /** Scale multiplier in SVG user-space */
  scale?: number;
  /** Opacity 0..1 */
  opacity?: number;
  /** Whether to show the yellow numbered circle above the head (used in outro overview) */
  showBadge?: boolean;
}

export function stateNameToLeaderSlug(stateName: string): string {
  return stateName.toLowerCase().replace(/&/g, "and").replace(/\s+/g, "_");
}

/**
 * Photorealistic full-body standing leader cutout PNG with ground shadow
 * and optional numbered badge above the head.
 * Anchor point (0, 0) is at the figure's feet on the map.
 */
export const StandingLeaderFigure: React.FC<StandingLeaderFigureProps> = ({
  index,
  stateName,
  scale = 1,
  opacity = 1,
  showBadge = false,
}) => {
  const slug = stateNameToLeaderSlug(stateName);
  const imgSrc = staticFile(`assets/images/cm_governors/leaders/${slug}.png`);

  return (
    <g transform={`scale(${scale})`} opacity={opacity}>
      <image
        href={imgSrc}
        x={-38}
        y={-96}
        width={76}
        height={98}
        preserveAspectRatio="xMidYMax meet"
      />

      {/* Optional Yellow Numbered Circle Badge above head (for Outro map view) */}
      {showBadge && (
        <g transform="translate(0, -106)">
          <circle r={12} fill="#FACC15" stroke="#1E1610" strokeWidth={1.8} />
          <text
            y={4.2}
            textAnchor="middle"
            fontSize={12}
            fontWeight={900}
            fill="#1E1610"
          >
            {index}
          </text>
        </g>
      )}
    </g>
  );
};
