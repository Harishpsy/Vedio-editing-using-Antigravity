import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import {
  DocumentaryBadge,
  SnowBackdrop,
} from "../../components/SnowLeopardComponents";
import { SNOW_COLORS, SNOW_FONTS, SNOW_SAFE } from "../../theme/snowLeopardPalette";

interface ThreatItem {
  title: string;
  subtitle: string;
  color: string;
  delay: number;
  icon: React.ReactNode;
}

const THREATS: ThreatItem[] = [
  {
    title: "Habitat Loss & Inbreeding",
    subtitle: "Fragmented mountain corridors isolate populations",
    color: SNOW_COLORS.coral,
    delay: 14,
    icon: (
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
        <path d="M3 20h18L14 6l-4 7-3-4-4 11z" />
        <path d="M12 2v4M8 4l2 2M16 4l-2 2" />
      </svg>
    ),
  },
  {
    title: "Illegal Hunting & Trade",
    subtitle: "Poaching for pelts, bones & retaliatory killings",
    color: SNOW_COLORS.crimson,
    delay: 46,
    icon: (
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 3v4M12 17v4M3 12h4M17 12h4" />
        <circle cx="12" cy="12" r="2.5" />
      </svg>
    ),
  },
  {
    title: "Mining & Infrastructure",
    subtitle: "Roads, railways & extraction disrupt alpine zones",
    color: SNOW_COLORS.goldLight,
    delay: 78,
    icon: (
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
        <path d="M14 6l4 4-9 9H5v-4l9-9z" />
        <path d="M3 21h18" />
      </svg>
    ),
  },
  {
    title: "Free-Ranging Dogs",
    subtitle: "Predation, competition & disease transmission",
    color: SNOW_COLORS.iceCyan,
    delay: 112,
    icon: (
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
        <path d="M12 9v4M12 17h.01" />
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      </svg>
    ),
  },
];

export const Scene5_MajorThreats: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill>
      <SnowBackdrop
        imageSrc="assets/images/snow_leopard/glacier_himalaya.jpg"
        zoomFrom={1.08}
        zoomTo={1.18}
        panXFrom={6}
        panXTo={-10}
        overlayTop="rgba(8, 18, 30, 0.86)"
        overlayMid="rgba(22, 18, 28, 0.78)"
        overlayBottom="rgba(8, 18, 30, 0.94)"
        snowCount={14}
      />

      <AbsoluteFill
        style={{
          paddingTop: SNOW_SAFE.top + 8,
          paddingBottom: SNOW_SAFE.bottom,
          paddingLeft: SNOW_SAFE.left,
          paddingRight: SNOW_SAFE.right,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", justifyContent: "center" }}>
          <DocumentaryBadge label="MAJOR THREATS" accentColor={SNOW_COLORS.crimsonLight} delay={0} />
        </div>

        <div
          style={{
            textAlign: "center",
            fontFamily: SNOW_FONTS.heading,
            fontSize: 36,
            fontWeight: 800,
            color: SNOW_COLORS.snowWhite,
            marginBottom: 4,
          }}
        >
          Four Critical Pressures on Survival
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 26, flex: 1, justifyContent: "space-evenly" }}>
          {THREATS.map((item) => {
            const enter = spring({
              frame: Math.max(0, frame - item.delay),
              fps,
              config: { damping: 15, stiffness: 125 },
            });
            return (
              <div
                key={item.title}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 24,
                  padding: "30px 28px",
                  borderRadius: 24,
                  backgroundColor: SNOW_COLORS.panelGlass,
                  border: `1.5px solid ${item.color}`,
                  boxShadow: "0 14px 36px rgba(0, 0, 0, 0.5)",
                  transform: `translateX(${(1 - enter) * 44}px) scale(${0.95 + enter * 0.05})`,
                  opacity: enter,
                }}
              >
                <div
                  style={{
                    width: 82,
                    height: 82,
                    borderRadius: 20,
                    backgroundColor: "rgba(8, 18, 30, 0.85)",
                    border: `1.5px solid ${item.color}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: item.color,
                    flexShrink: 0,
                  }}
                >
                  {item.icon}
                </div>

                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      fontFamily: SNOW_FONTS.heading,
                      fontSize: 30,
                      fontWeight: 800,
                      color: SNOW_COLORS.snowWhite,
                      lineHeight: 1.2,
                    }}
                  >
                    {item.title}
                  </div>
                  <div
                    style={{
                      fontFamily: SNOW_FONTS.body,
                      fontSize: 22,
                      fontWeight: 500,
                      color: SNOW_COLORS.snowSoft,
                      marginTop: 6,
                    }}
                  >
                    {item.subtitle}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
