import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { BrandLogo } from "./components/BrandLogo";
import { SthdrIndiaMap } from "./components/SthdrIndiaMap";
import { STHDR_COLORS, STHDR_FONTS } from "./theme/sthdrPalette";

/**
 * Dedicated 1080×1920 Instagram Reels Cover Thumbnail.
 * All critical text, hero score, Sikkim topographic map, and official BrandLogo
 * sit strictly inside the central 1080×1080 (y: 420–1500) 1:1 profile-grid crop!
 */
export const SthdrThumbnail: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0F1215",
        fontFamily: STHDR_FONTS.display,
        overflow: "hidden",
      }}
    >
      {/* Full-bleed Kanchenjunga hero backdrop */}
      <Img
        src={staticFile("assets/images/sthdr/sikkim_himalaya_hero.jpg")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          filter: "contrast(1.12) saturate(1.22) brightness(0.72)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(16,14,11,0.72) 0%, rgba(16,14,11,0.34) 36%, rgba(12,18,22,0.58) 68%, rgba(10,12,14,0.92) 100%)",
        }}
      />

      {/* Accent top bar */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 10,
          background: "linear-gradient(90deg, #FF9933 0%, #FFFFFF 50%, #138808 100%)",
        }}
      />

      {/* Center 1:1 & 4:5 Profile-Grid Safe Zone (y: 430..1490, left/right: 116px) */}
      <div
        style={{
          position: "absolute",
          top: 430,
          left: 116,
          right: 116,
          height: 1060,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
          textAlign: "center",
        }}
      >
        {/* Official CareersCloud Logo */}
        <BrandLogo variant="dark" height={116} width="auto" shadow={true} />

        {/* Topic Title */}
        <div>
          <div
            style={{
              display: "inline-block",
              padding: "10px 26px",
              borderRadius: 999,
              backgroundColor: "rgba(56, 189, 248, 0.20)",
              border: `2px solid ${STHDR_COLORS.cyan}`,
              fontSize: 26,
              fontWeight: 900,
              letterSpacing: 3,
              color: STHDR_COLORS.cyan,
              marginBottom: 18,
            }}
          >
            ST-HDR 2025 • RANK #1
          </div>
          <div
            style={{
              fontSize: 70,
              fontWeight: 900,
              lineHeight: 1.04,
              color: STHDR_COLORS.white,
              textShadow: "0 10px 30px rgba(0,0,0,0.9)",
            }}
          >
            SIKKIM TOPS
          </div>
          <div
            style={{
              fontSize: 42,
              fontWeight: 900,
              color: STHDR_COLORS.gold,
              letterSpacing: 0.6,
              marginTop: 8,
              textShadow: "0 6px 22px rgba(0,0,0,0.9)",
            }}
          >
            ST HUMAN DEVELOPMENT INDEX
          </div>
        </div>

        {/* Hero Visual Card: Topographic Sikkim Map + Huge 0.89 */}
        <div
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 20,
            padding: "32px 30px",
            borderRadius: 32,
            background: "linear-gradient(135deg, rgba(12,22,28,0.90), rgba(18,16,12,0.88))",
            border: `3px solid ${STHDR_COLORS.gold}`,
            boxShadow: "0 24px 60px rgba(0,0,0,0.75)",
          }}
        >
          <div
            style={{
              width: 260,
              height: 280,
              borderRadius: 22,
              backgroundColor: "rgba(10,18,24,0.90)",
              border: `2px solid ${STHDR_COLORS.borderCyan}`,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <SthdrIndiaMap width={240} height={240} mode="sikkim-zoom" />
            <span style={{ fontSize: 16, fontWeight: 900, color: STHDR_COLORS.cyan, letterSpacing: 1.6 }}>
              SIKKIM
            </span>
          </div>

          <div style={{ flex: 1, textAlign: "left" }}>
            <div style={{ fontSize: 24, fontWeight: 800, color: STHDR_COLORS.cyan, letterSpacing: 2 }}>
              TOP SCORE
            </div>
            <div
              style={{
                fontSize: 168,
                fontWeight: 900,
                lineHeight: 0.92,
                color: STHDR_COLORS.gold,
                textShadow: "0 0 42px rgba(252,211,77,0.58), 0 10px 26px rgba(0,0,0,0.9)",
                marginTop: 6,
              }}
            >
              0.89
            </div>
            <div style={{ fontSize: 26, fontWeight: 800, color: STHDR_COLORS.white, marginTop: 12 }}>
              22 States • 2019–21
            </div>
          </div>
        </div>

        {/* Footer cultural pill */}
        <div
          style={{
            padding: "14px 32px",
            borderRadius: 999,
            backgroundColor: "rgba(12, 14, 18, 0.88)",
            border: `2px solid ${STHDR_COLORS.borderGold}`,
            fontSize: 26,
            fontWeight: 900,
            letterSpacing: 1.8,
            color: STHDR_COLORS.gold,
          }}
        >
          MoTA &amp; IHD • INAUGURAL REPORT
        </div>
      </div>
    </AbsoluteFill>
  );
};
