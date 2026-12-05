import React from "react";
import { AbsoluteFill, staticFile } from "remotion";
import {
  AnimatedBackdrop,
  BRAND,
  SwedishFlagSVG,
  SwedenEmblemSVG,
  ThemeProvider,
} from "./components/BrandIdentity";
import { resolveThemeColors, ThemeMode } from "./theme/dynamicPalette";

export const Thumbnail: React.FC<{
  themeMode?: ThemeMode;
  themeSeed?: string;
}> = ({ themeMode = "brand", themeSeed = "sweden-pm-2026" }) => {
  const colors = resolveThemeColors(themeMode, themeSeed);
  return (
    <ThemeProvider colors={colors}>
      <AbsoluteFill
        style={{
          backgroundColor: colors.navyDeep,
          WebkitFontSmoothing: "antialiased",
          textRendering: "geometricPrecision",
        }}
      >
      <AnimatedBackdrop
        imageSrc={staticFile("assets/images/riksdag_building.jpg")}
        opacity={0.28}
        zoomFrom={1.03}
        zoomTo={1.03}
      />

      <div
        style={{
          position: "absolute",
          inset: 0,
          padding: "110px 64px 120px 64px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        {/* Top Tag */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 18,
            background: BRAND.colors.burgundy,
            border: `2.5px solid ${BRAND.colors.gold}`,
            borderRadius: 999,
            padding: "14px 36px",
            boxShadow: "0 12px 32px rgba(0,0,0,0.5)",
          }}
        >
          <span
            style={{
              fontFamily: BRAND.fonts.heading,
              fontSize: 28,
              fontWeight: 900,
              color: BRAND.colors.white,
              letterSpacing: 2,
            }}
          >
            CURRENT AFFAIRS • DEC 2026
          </span>
        </div>

        {/* Portrait + Flag */}
        <div
          style={{
            position: "relative",
            width: 560,
            height: 620,
            borderRadius: 34,
            overflow: "hidden",
            border: `4px solid ${BRAND.colors.gold}`,
            boxShadow: "0 28px 70px rgba(0,0,0,0.65)",
          }}
        >
          <img
            src={staticFile("assets/images/ulf_kristersson.jpg")}
            alt="Ulf Kristersson"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center 18%",
            }}
          />
          <div
            style={{
              position: "absolute",
              top: 24,
              right: 24,
            }}
          >
            <SwedishFlagSVG width={132} height={82} waving={false} />
          </div>
          <div
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              padding: "28px 28px 22px 28px",
              background:
                "linear-gradient(180deg, transparent 0%, rgba(4,24,54,0.95) 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div>
              <div
                style={{
                  fontFamily: BRAND.fonts.heading,
                  fontSize: 34,
                  fontWeight: 900,
                  color: BRAND.colors.white,
                }}
              >
                ULF KRISTERSSON
              </div>
              <div
                style={{
                  fontFamily: BRAND.fonts.heading,
                  fontSize: 22,
                  fontWeight: 700,
                  color: BRAND.colors.goldLight,
                }}
              >
                Moderate Party • 2nd Term
              </div>
            </div>
            <SwedenEmblemSVG size={64} />
          </div>
        </div>

        {/* Big Headline */}
        <div style={{ textAlign: "center" }}>
          <div
            style={{
              fontFamily: BRAND.fonts.heading,
              fontSize: 72,
              fontWeight: 900,
              lineHeight: 1.08,
              color: BRAND.colors.white,
              textTransform: "uppercase",
              textShadow: "0 8px 26px rgba(0,0,0,0.7)",
            }}
          >
            SWEDEN PM
            <br />
            <span style={{ color: BRAND.colors.goldLight }}>RE-ELECTED!</span>
          </div>
          <div
            style={{
              marginTop: 22,
              display: "inline-block",
              background: "rgba(8, 30, 66, 0.92)",
              border: `2px solid ${BRAND.colors.gold}`,
              borderRadius: 18,
              padding: "16px 34px",
              fontFamily: BRAND.fonts.heading,
              fontSize: 28,
              fontWeight: 800,
              color: BRAND.colors.white,
            }}
          >
            Riksdag Vote • 4-Party Coalition • Static GK
          </div>
        </div>

        {/* Bottom Brand */}
        <div
          style={{
            width: 440,
            height: 150,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <img
            src={staticFile("assets/images/Final Logo Svg white (1).svg")}
            alt="CareersCloud Official Logo"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
              filter: "drop-shadow(0 8px 22px rgba(0, 0, 0, 0.55))",
            }}
          />
        </div>
      </div>
      </AbsoluteFill>
    </ThemeProvider>
  );
};
