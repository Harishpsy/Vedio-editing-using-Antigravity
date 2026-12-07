import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ApexAcademyLogo, BRAND } from "../components/BrandIdentity";

const CornerRibbons: React.FC<{ progress: number }> = ({ progress }) => {
  const slideTL = Math.round((1 - progress) * -90);
  const slideBR = Math.round((1 - progress) * 90);

  return (
    <>
      {/* Top-Left Diagonal Red & Gold Ribbons */}
      <svg
        width="420"
        height="340"
        viewBox="0 0 420 340"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          pointerEvents: "none",
          transform: `translate(${slideTL}px, ${slideTL}px)`,
          zIndex: 5,
        }}
      >
        <defs>
          <linearGradient id="redRibbonTL" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E31837" />
            <stop offset="100%" stopColor="#9E0B22" />
          </linearGradient>
          <linearGradient id="goldRibbonTL" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFE14D" />
            <stop offset="100%" stopColor="#E0A800" />
          </linearGradient>
        </defs>
        <polygon points="0,0 320,0 0,250" fill="url(#goldRibbonTL)" />
        <polygon points="0,0 265,0 0,205" fill="url(#redRibbonTL)" />
        <polygon points="0,0 185,0 0,145" fill="#B80D27" opacity="0.55" />
      </svg>

      {/* Bottom-Right Diagonal Gold & Red Ribbons */}
      <svg
        width="440"
        height="360"
        viewBox="0 0 440 360"
        style={{
          position: "absolute",
          bottom: 0,
          right: 0,
          pointerEvents: "none",
          transform: `translate(${slideBR}px, ${slideBR}px)`,
          zIndex: 5,
        }}
      >
        <defs>
          <linearGradient id="redRibbonBR" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E31837" />
            <stop offset="100%" stopColor="#8F091D" />
          </linearGradient>
          <linearGradient id="goldRibbonBR" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFE14D" />
            <stop offset="100%" stopColor="#D99B00" />
          </linearGradient>
        </defs>
        <polygon points="440,360 110,360 440,95" fill="url(#goldRibbonBR)" />
        <polygon points="440,360 175,360 440,150" fill="url(#redRibbonBR)" />
        <polygon points="440,360 270,360 440,225" fill="#7D0718" opacity="0.5" />
      </svg>
    </>
  );
};

const DotGrid: React.FC<{ style?: React.CSSProperties }> = ({ style }) => (
  <svg width="150" height="150" viewBox="0 0 150 150" style={style}>
    {Array.from({ length: 6 }).map((_, row) =>
      Array.from({ length: 6 }).map((__, col) => (
        <circle
          key={`${row}-${col}`}
          cx={12 + col * 24}
          cy={12 + row * 24}
          r="2.6"
          fill="#60A5FA"
          opacity="0.22"
        />
      ))
    )}
  </svg>
);

const NewspaperIcon: React.FC = () => (
  <svg width="56" height="56" viewBox="0 0 64 64" fill="none">
    <rect x="8" y="12" width="40" height="42" rx="4" fill="#FFFFFF" stroke="#082B59" strokeWidth="2.5" />
    <path d="M48 20H54C55.6 20 57 21.4 57 23V48C57 51.3 54.3 54 51 54H48" fill="#DBEAFE" stroke="#082B59" strokeWidth="2.5" />
    <rect x="14" y="19" width="16" height="13" rx="2" fill="#1D4ED8" />
    <line x1="34" y1="21" x2="43" y2="21" stroke="#082B59" strokeWidth="3" strokeLinecap="round" />
    <line x1="34" y1="28" x2="43" y2="28" stroke="#082B59" strokeWidth="3" strokeLinecap="round" />
    <line x1="14" y1="38" x2="43" y2="38" stroke="#082B59" strokeWidth="3" strokeLinecap="round" />
    <line x1="14" y1="45" x2="36" y2="45" stroke="#082B59" strokeWidth="3" strokeLinecap="round" />
  </svg>
);

const InstitutionIcon: React.FC = () => (
  <svg width="58" height="58" viewBox="0 0 64 64" fill="none">
    <polygon points="32,10 10,23 54,23" fill="#F0CE75" stroke="#FFFFFF" strokeWidth="2" strokeLinejoin="round" />
    <rect x="12" y="23" width="40" height="5" rx="1.5" fill="#FFFFFF" />
    {[17, 26, 35, 44].map((x) => (
      <rect key={x} x={x} y="28" width="4.5" height="18" rx="1" fill="#FFFFFF" />
    ))}
    <rect x="10" y="46" width="44" height="5" rx="1.5" fill="#F0CE75" />
    <rect x="7" y="51" width="50" height="4" rx="1.5" fill="#FFFFFF" />
  </svg>
);

const ChecklistIcon: React.FC = () => (
  <svg width="56" height="56" viewBox="0 0 64 64" fill="none">
    <rect x="12" y="12" width="34" height="42" rx="4" fill="#FFFFFF" />
    <rect x="22" y="8" width="14" height="7" rx="2.5" fill="#F0CE75" />
    {[24, 34, 44].map((y, idx) => (
      <g key={y}>
        <rect x="17" y={y - 3} width="7" height="7" rx="1.5" fill="#1D4ED8" />
        <path
          d={`M18.5 ${y + 0.5} L20 ${y + 2} L23 ${y - 1.5}`}
          stroke="#FFFFFF"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <line
          x1="28"
          y1={y + 0.5}
          x2={idx === 2 ? 36 : 41}
          y2={y + 0.5}
          stroke="#082B59"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>
    ))}
    {/* Pen */}
    <g transform="translate(49, 25) rotate(30)">
      <rect x="-2.5" y="0" width="5" height="22" rx="1.5" fill="#F5C518" stroke="#082B59" strokeWidth="1.5" />
      <polygon points="-2.5,22 2.5,22 0,27" fill="#FFFFFF" />
    </g>
  </svg>
);

const StudyCenterpiece: React.FC<{ floatOffset: number; glowPulse: number }> = ({
  floatOffset,
  glowPulse,
}) => (
  <div
    style={{
      position: "relative",
      width: 940,
      height: 580,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    }}
  >
    {/* Subtle breathing aura behind the 3D globe */}
    <div
      style={{
        position: "absolute",
        width: 560,
        height: 560,
        borderRadius: "50%",
        background:
          "radial-gradient(circle, rgba(59, 130, 246, 0.38) 0%, rgba(20, 86, 160, 0.14) 50%, transparent 74%)",
        filter: "blur(14px)",
        transform: `scale(${1 + glowPulse * 0.05})`,
      }}
    />

    {/* 3D-lit Editorial Centerpiece Illustration (Transparent PNG) */}
    <Img
      src={staticFile("assets/images/outro_centerpiece.png")}
      alt="Current Affairs Globe & Study Materials"
      style={{
        position: "absolute",
        bottom: -10,
        width: 880,
        height: 660,
        objectFit: "contain",
        pointerEvents: "none",
        filter: "drop-shadow(0 18px 34px rgba(0, 0, 0, 0.45))",
      }}
    />

    {/* Orbital Arc + Dots */}
    <svg
      width="840"
      height="360"
      viewBox="0 0 840 360"
      style={{ position: "absolute", top: 6, pointerEvents: "none" }}
    >
      <path
        d="M 110 315 A 315 265 0 0 1 730 315"
        fill="none"
        stroke="rgba(191, 219, 254, 0.55)"
        strokeWidth="2.5"
        strokeDasharray="6 6"
      />
      {[
        { cx: 180, cy: 175 },
        { cx: 295, cy: 92 },
        { cx: 545, cy: 92 },
        { cx: 660, cy: 175 },
      ].map((p, idx) => (
        <circle key={idx} cx={p.cx} cy={p.cy} r="5.5" fill="#F0CE75" />
      ))}
    </svg>

    {/* 3 Circular Gold-Bordered Badges */}
    {[
      { Icon: NewspaperIcon, left: 105, top: 150, offset: floatOffset },
      { Icon: InstitutionIcon, left: 400, top: 6, offset: -floatOffset * 0.8 },
      { Icon: ChecklistIcon, left: 695, top: 150, offset: floatOffset * 0.9 },
    ].map(({ Icon, left, top, offset }, i) => (
      <div
        key={i}
        style={{
          position: "absolute",
          left,
          top: top + offset,
          width: 140,
          height: 140,
          borderRadius: "50%",
          background: "linear-gradient(145deg, #0E3A7A 0%, #051A40 100%)",
          border: "4px solid #F0CE75",
          boxShadow: "0 14px 32px rgba(0,0,0,0.55), 0 0 22px rgba(240, 206, 117, 0.3)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Icon />
      </div>
    ))}
  </div>
);

export const OutroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const ribbonSpring = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 105 },
  });

  const logoSpring = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: { damping: 15, stiffness: 100 },
  });

  const cardSpring = spring({
    frame: Math.max(0, frame - 10),
    fps,
    config: { damping: 14, stiffness: 110 },
  });

  const globeSpring = spring({
    frame: Math.max(0, frame - 18),
    fps,
    config: { damping: 15, stiffness: 95 },
  });

  const socialSpring = spring({
    frame: Math.max(0, frame - 26),
    fps,
    config: { damping: 16, stiffness: 115 },
  });

  const floatOffset = Math.sin(frame * 0.08) * 6;
  const glowPulse = (Math.sin(frame * 0.1) + 1) / 2;

  const fadeOut = interpolate(
    frame,
    [durationInFrames - 14, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        opacity: fadeOut,
        background:
          "radial-gradient(circle at 50% 56%, #0D3E8F 0%, #062152 52%, #020E28 100%)",
      }}
    >
      {/* Subtle Dot Grids */}
      <DotGrid style={{ position: "absolute", top: 75, right: 32, opacity: 0.7 }} />
      <DotGrid style={{ position: "absolute", bottom: 135, left: 26, opacity: 0.7 }} />

      {/* Corner Diagonal Ribbons */}
      <CornerRibbons progress={ribbonSpring} />

      {/* Main Content Stack */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          paddingTop: 88,
          zIndex: 10,
        }}
      >
        {/* Top CareersCloud Official Logo */}
        <div
          style={{
            opacity: logoSpring,
            transform: `translateY(${Math.round((1 - logoSpring) * -20)}px)`,
          }}
        >
          <ApexAcademyLogo size={115} variant="dark" />
        </div>

        {/* Hero Tilted White Card + Overlapping Red Ribbon */}
        <div
          style={{
            position: "relative",
            marginTop: 34,
            width: 900,
            zIndex: 15,
            opacity: cardSpring,
            transform: `translateY(${Math.round((1 - cardSpring) * 28)}px) scale(${0.92 + cardSpring * 0.08})`,
          }}
        >
          {/* 3 Yellow Comic Burst Rays at Top-Right */}
          <svg
            width="90"
            height="90"
            viewBox="0 0 90 90"
            style={{
              position: "absolute",
              top: -46,
              right: -20,
              zIndex: 4,
              transform: `scale(${0.9 + glowPulse * 0.14})`,
            }}
          >
            <line x1="16" y1="64" x2="30" y2="20" stroke="#F5C518" strokeWidth="7" strokeLinecap="round" />
            <line x1="34" y1="72" x2="62" y2="34" stroke="#F5C518" strokeWidth="7" strokeLinecap="round" />
            <line x1="46" y1="82" x2="80" y2="62" stroke="#F5C518" strokeWidth="7" strokeLinecap="round" />
          </svg>

          {/* Yellow Offset Frame */}
          <div
            style={{
              position: "absolute",
              inset: -4,
              borderRadius: 24,
              border: "5px solid #F5C518",
              transform: "rotate(-1.5deg) skewX(-6deg) translate(10px, -6px)",
              pointerEvents: "none",
            }}
          />

          {/* White Skewed Card */}
          <div
            style={{
              position: "relative",
              background: "linear-gradient(180deg, #FFFFFF 0%, #F1F5F9 100%)",
              borderRadius: 24,
              padding: "40px 54px 58px",
              boxShadow: "0 24px 48px rgba(0, 0, 0, 0.45)",
              transform: "rotate(-1.5deg) skewX(-6deg)",
              textAlign: "center",
            }}
          >
            <div
              style={{
                transform: "skewX(6deg)",
                fontFamily: BRAND.fonts.heading,
              }}
            >
              <div
                style={{
                  fontSize: 48,
                  fontWeight: 900,
                  color: "#082B59",
                  lineHeight: 1.15,
                  letterSpacing: -0.5,
                }}
              >
                Stay Updated.
              </div>
              <div
                style={{
                  marginTop: 6,
                  fontSize: 52,
                  fontWeight: 900,
                  color: "#1456A0",
                  lineHeight: 1.15,
                  letterSpacing: -0.5,
                }}
              >
                Stay Exam Ready.
              </div>
            </div>
          </div>

          {/* Overlapping Skewed Crimson Ribbon */}
          <div
            style={{
              position: "relative",
              marginTop: -34,
              marginLeft: "auto",
              marginRight: "auto",
              width: 780,
              background: "linear-gradient(90deg, #B80D27 0%, #E31837 50%, #A60B22 100%)",
              borderRadius: 14,
              padding: "16px 32px",
              boxShadow: "0 14px 30px rgba(0, 0, 0, 0.5)",
              transform: "rotate(-1.5deg) skewX(-8deg)",
              textAlign: "center",
              zIndex: 3,
            }}
          >
            <div
              style={{
                transform: "skewX(8deg)",
                fontFamily: BRAND.fonts.heading,
                fontSize: 25,
                fontWeight: 800,
                color: "#FFFFFF",
                letterSpacing: 2.2,
              }}
            >
              UPSC • SSC • BANKING • STATE PSC
            </div>
          </div>
        </div>

        {/* Centerpiece: Globe + 3 Badges + Books + Calendar */}
        <div
          style={{
            marginTop: 32,
            opacity: globeSpring,
            transform: `translateY(${Math.round((1 - globeSpring) * 30)}px) scale(${0.94 + globeSpring * 0.06})`,
          }}
        >
          <StudyCenterpiece floatOffset={floatOffset} glowPulse={glowPulse} />
        </div>
      </div>

      {/* Bottom Social Capsule (Positioned safely below SubtitleLayer at bottom: 240) */}
      <div
        style={{
          position: "absolute",
          bottom: 108,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          zIndex: 20,
          opacity: socialSpring,
          transform: `translateY(${Math.round((1 - socialSpring) * 20)}px)`,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 24,
            background: "rgba(3, 18, 48, 0.94)",
            border: "2.5px solid #F0CE75",
            borderRadius: 999,
            padding: "16px 40px",
            boxShadow: "0 12px 32px rgba(0, 0, 0, 0.55)",
          }}
        >
          {/* Instagram */}
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <svg width="34" height="34" viewBox="0 0 36 36">
              <defs>
                <linearGradient id="igGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#F58529" />
                  <stop offset="50%" stopColor="#DD2A7B" />
                  <stop offset="100%" stopColor="#8134AF" />
                </linearGradient>
              </defs>
              <rect width="36" height="36" rx="9" fill="url(#igGrad)" />
              <rect x="7" y="7" width="22" height="22" rx="6" fill="none" stroke="#FFFFFF" strokeWidth="2.4" />
              <circle cx="18" cy="18" r="5" fill="none" stroke="#FFFFFF" strokeWidth="2.4" />
              <circle cx="24.5" cy="11.5" r="1.6" fill="#FFFFFF" />
            </svg>
            <span
              style={{
                fontFamily: BRAND.fonts.heading,
                fontSize: 24,
                fontWeight: 700,
                color: "#FFFFFF",
              }}
            >
              @careerscloud_official
            </span>
          </div>

          <div style={{ width: 2, height: 28, background: "rgba(240, 206, 117, 0.6)" }} />

          {/* YouTube */}
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <svg width="42" height="30" viewBox="0 0 42 30">
              <rect width="42" height="30" rx="8" fill="#FF0000" />
              <polygon points="17,8 29,15 17,22" fill="#FFFFFF" />
            </svg>
            <span
              style={{
                fontFamily: BRAND.fonts.heading,
                fontSize: 24,
                fontWeight: 700,
                color: "#FFFFFF",
              }}
            >
              CareersCloud
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
