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
import { DEFENCE_TIMELINE } from "../../data/defenceTimeline";
import {
  DefenceBackdrop,
  GoldDivider,
  HudFrame,
  MetallicSweep,
  ParticleField,
  TechGridOverlay,
} from "../../components/DefenceComponents";

const HighPressurePart: React.FC<{ localFrame: number; partDuration: number }> = ({
  localFrame,
  partDuration,
}) => {
  const { fps } = useVideoConfig();

  const headerProg = spring({
    frame: localFrame,
    fps,
    config: { damping: 16, stiffness: 125 },
  });
  const cardProg = spring({
    frame: Math.max(0, localFrame - 6),
    fps,
    config: { damping: 16, stiffness: 115 },
  });
  const telemetryProg = spring({
    frame: Math.max(0, localFrame - 14),
    fps,
    config: { damping: 16, stiffness: 120 },
  });

  const machValue = interpolate(localFrame, [8, partDuration - 20], [1.4, 4.2], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  }).toFixed(2);
  const pressureValue = Math.round(
    interpolate(localFrame, [8, partDuration - 20], [320, 980], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );

  const aircraftFloatY = Math.sin(localFrame * 0.09) * 8;
  const aircraftTilt = Math.sin(localFrame * 0.06) * 2.2;
  const flowOffset = (localFrame * 18) % 120;

  const partExit = interpolate(
    localFrame,
    [Math.max(0, partDuration - 10), partDuration],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill style={{ opacity: partExit }}>
      <DefenceBackdrop
        imageSrc="assets/images/defence/wind_tunnel_high.jpg"
        zoomFrom={1.02}
        zoomTo={1.16}
        panXFrom={-10}
        panXTo={18}
        imageOpacity={0.62}
        imageFilter="saturate(1.08) contrast(1.12) brightness(0.78)"
        overlayTop="rgba(4, 7, 13, 0.88)"
        overlayMid="rgba(8, 20, 38, 0.58)"
        overlayBottom="rgba(4, 7, 13, 0.94)"
        glowColor="rgba(56, 189, 248, 0.22)"
        particleCount={0}
      />

      <TechGridOverlay gridSize={72} opacity={0.36} />
      <ParticleField count={26} mode="stream" primaryColor={DEFENCE_COLORS.cyanBright} />

      <div
        style={{
          position: "absolute",
          top: DEFENCE_SAFE.top,
          left: DEFENCE_SAFE.left,
          right: DEFENCE_SAFE.right,
          bottom: DEFENCE_SAFE.bottom,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 24,
          perspective: 1100,
        }}
      >
        {/* Sequence Header */}
        <div
          style={{
            transform: `translateY(${(1 - headerProg) * -28}px)`,
            opacity: headerProg,
          }}
        >
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              padding: "8px 18px",
              borderRadius: 999,
              background: DEFENCE_COLORS.panelHud,
              border: `1px solid ${DEFENCE_COLORS.borderCyan}`,
              marginBottom: 14,
            }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                backgroundColor: DEFENCE_COLORS.cyanBright,
                boxShadow: `0 0 10px ${DEFENCE_COLORS.cyanBright}`,
              }}
            />
            <span
              style={{
                fontFamily: DEFENCE_FONTS.mono,
                fontSize: 16,
                fontWeight: 700,
                letterSpacing: 2.2,
                color: DEFENCE_COLORS.cyanBright,
              }}
            >
              AEROSPACE TESTING INFRASTRUCTURE
            </span>
          </div>

          <div
            style={{
              fontFamily: DEFENCE_FONTS.heading,
              fontSize: 44,
              fontWeight: 900,
              lineHeight: 1.12,
              letterSpacing: 0.6,
              color: DEFENCE_COLORS.white,
              textShadow: "0 8px 26px rgba(0, 0, 0, 0.65)",
            }}
          >
            <span style={{ color: DEFENCE_COLORS.goldLight }}>01 – </span>
            HIGH-DYNAMIC PRESSURE WIND TUNNEL
          </div>
          <GoldDivider width="78%" delay={4} style={{ marginTop: 14 }} />
        </div>

        {/* 3D Aerodynamic Test Chamber Card */}
        <HudFrame
          label="SHOCKWAVE & PRESSURE CHAMBER"
          statusText={`MACH ${machValue}`}
          accentColor={DEFENCE_COLORS.cyan}
          delay={6}
          style={{
            overflow: "hidden",
            transform: `translateY(${(1 - cardProg) * 30}px) rotateX(${(1 - cardProg) * 8}deg)`,
          }}
        >
          <div
            style={{
              position: "relative",
              height: 540,
              overflow: "hidden",
              background: DEFENCE_COLORS.navyDeep,
            }}
          >
            {/* Background tunnel photo */}
            <Img
              src={staticFile("assets/images/defence/wind_tunnel_high.jpg")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                opacity: 0.45,
                transform: `scale(${interpolate(localFrame, [0, partDuration], [1.0, 1.1])})`,
              }}
            />

            {/* Aircraft model in test section */}
            <div
              style={{
                position: "absolute",
                inset: 28,
                borderRadius: 12,
                overflow: "hidden",
                border: `1px solid ${DEFENCE_COLORS.borderGold}`,
                boxShadow: "0 18px 42px rgba(0, 0, 0, 0.7)",
                transform: `translateY(${aircraftFloatY}px) rotate(${aircraftTilt}deg)`,
              }}
            >
              <Img
                src={staticFile("assets/images/defence/aircraft_model.jpg")}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  filter: "contrast(1.12) saturate(1.08)",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "linear-gradient(90deg, rgba(4, 10, 22, 0.72) 0%, transparent 38%, rgba(4, 10, 22, 0.72) 100%)",
                }}
              />
            </div>

            {/* Animated High-Velocity Aerodynamic Flow Lines SVG */}
            <svg
              width="100%"
              height="100%"
              viewBox="0 0 960 540"
              style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
            >
              {[80, 145, 210, 270, 330, 395, 460].map((y, idx) => {
                const isCenter = idx === 2 || idx === 3 || idx === 4;
                const curveOffset = isCenter ? (idx === 3 ? 0 : idx === 2 ? -34 : 34) : 0;
                const d = `M -40,${y} C 260,${y} 420,${y + curveOffset} 1000,${y}`;
                return (
                  <path
                    key={y}
                    d={d}
                    fill="none"
                    stroke={idx % 2 === 0 ? DEFENCE_COLORS.cyanBright : DEFENCE_COLORS.goldLight}
                    strokeWidth={isCenter ? 3.2 : 2}
                    strokeDasharray="44 26"
                    strokeDashoffset={-flowOffset * (1 + idx * 0.08)}
                    opacity={isCenter ? 0.85 : 0.55}
                  />
                );
              })}

              {/* Shockwave cone around model nose */}
              <path
                d="M 320,270 L 660,115 M 320,270 L 660,425"
                stroke={DEFENCE_COLORS.goldBright}
                strokeWidth="2.5"
                strokeDasharray="10 8"
                opacity={0.72}
              />
            </svg>

            <MetallicSweep delay={12} duration={40} width={180} />
          </div>
        </HudFrame>

        {/* HUD Pressure / Mach Telemetry Strip */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            gap: 16,
            transform: `translateY(${(1 - telemetryProg) * 24}px)`,
            opacity: telemetryProg,
          }}
        >
          {[
            { label: "DYNAMIC PRESSURE", value: `${pressureValue} kPa`, accent: DEFENCE_COLORS.cyanBright },
            { label: "FLOW VELOCITY", value: `MACH ${machValue}`, accent: DEFENCE_COLORS.goldLight },
            { label: "TEST REGIME", value: "SUPERSONIC", accent: DEFENCE_COLORS.emeraldHud },
          ].map((item) => (
            <div
              key={item.label}
              style={{
                background: DEFENCE_COLORS.panelHud,
                border: `1px solid ${item.accent}45`,
                borderRadius: 12,
                padding: "16px 18px",
                boxShadow: "0 10px 26px rgba(0,0,0,0.45)",
              }}
            >
              <div
                style={{
                  fontFamily: DEFENCE_FONTS.mono,
                  fontSize: 13,
                  fontWeight: 700,
                  letterSpacing: 1.5,
                  color: DEFENCE_COLORS.silverMuted,
                  marginBottom: 6,
                }}
              >
                {item.label}
              </div>
              <div
                style={{
                  fontFamily: DEFENCE_FONTS.mono,
                  fontSize: 27,
                  fontWeight: 800,
                  color: item.accent,
                }}
              >
                {item.value}
              </div>
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const SubsonicPart: React.FC<{ localFrame: number; partDuration: number }> = ({
  localFrame,
  partDuration,
}) => {
  const { fps } = useVideoConfig();

  const headerProg = spring({
    frame: localFrame,
    fps,
    config: { damping: 16, stiffness: 125 },
  });
  const chamberProg = spring({
    frame: Math.max(0, localFrame - 6),
    fps,
    config: { damping: 16, stiffness: 115 },
  });
  const telemetryProg = spring({
    frame: Math.max(0, localFrame - 14),
    fps,
    config: { damping: 16, stiffness: 120 },
  });

  const turbineAngle = localFrame * 7.5;
  const laminarOffset = (localFrame * 11) % 100;
  const airspeed = Math.round(
    interpolate(localFrame, [6, partDuration - 18], [120, 340], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );

  const partExit = interpolate(
    localFrame,
    [Math.max(0, partDuration - 10), partDuration],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill style={{ opacity: partExit }}>
      <DefenceBackdrop
        imageSrc="assets/images/defence/wind_tunnel_subsonic.jpg"
        zoomFrom={1.04}
        zoomTo={1.18}
        panXFrom={14}
        panXTo={-16}
        imageOpacity={0.62}
        imageFilter="saturate(1.06) contrast(1.1) brightness(0.78)"
        overlayTop="rgba(4, 7, 13, 0.88)"
        overlayMid="rgba(8, 22, 38, 0.58)"
        overlayBottom="rgba(4, 7, 13, 0.94)"
        glowColor="rgba(212, 168, 67, 0.20)"
        particleCount={0}
      />

      <TechGridOverlay gridSize={76} opacity={0.34} accentColor={DEFENCE_COLORS.goldLight} />
      <ParticleField
        count={24}
        mode="stream"
        primaryColor={DEFENCE_COLORS.goldLight}
        secondaryColor={DEFENCE_COLORS.cyanBright}
      />

      <div
        style={{
          position: "absolute",
          top: DEFENCE_SAFE.top,
          left: DEFENCE_SAFE.left,
          right: DEFENCE_SAFE.right,
          bottom: DEFENCE_SAFE.bottom,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 24,
          perspective: 1100,
        }}
      >
        {/* Sequence Header */}
        <div
          style={{
            transform: `translateY(${(1 - headerProg) * -28}px)`,
            opacity: headerProg,
          }}
        >
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              padding: "8px 18px",
              borderRadius: 999,
              background: DEFENCE_COLORS.panelHud,
              border: `1px solid ${DEFENCE_COLORS.borderGold}`,
              marginBottom: 14,
            }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                backgroundColor: DEFENCE_COLORS.goldLight,
                boxShadow: `0 0 10px ${DEFENCE_COLORS.goldLight}`,
              }}
            />
            <span
              style={{
                fontFamily: DEFENCE_FONTS.mono,
                fontSize: 16,
                fontWeight: 700,
                letterSpacing: 2.2,
                color: DEFENCE_COLORS.goldLight,
              }}
            >
              LAMINAR &amp; WAKE FLOW ANALYSIS
            </span>
          </div>

          <div
            style={{
              fontFamily: DEFENCE_FONTS.heading,
              fontSize: 46,
              fontWeight: 900,
              lineHeight: 1.12,
              letterSpacing: 0.6,
              color: DEFENCE_COLORS.white,
              textShadow: "0 8px 26px rgba(0, 0, 0, 0.65)",
            }}
          >
            <span style={{ color: DEFENCE_COLORS.cyanBright }}>02 – </span>
            SUBSONIC WIND TUNNEL
          </div>
          <GoldDivider width="74%" delay={4} style={{ marginTop: 14 }} />
        </div>

        {/* Subsonic Chamber + Rotating Intake Turbine + Laminar-to-Wake Airflow */}
        <HudFrame
          label="SUBSONIC INTAKE & WAKE"
          statusText={`${airspeed} KM/H`}
          accentColor={DEFENCE_COLORS.goldLight}
          delay={6}
          style={{
            overflow: "hidden",
            transform: `translateY(${(1 - chamberProg) * 30}px) rotateX(${(1 - chamberProg) * 8}deg)`,
          }}
        >
          <div
            style={{
              position: "relative",
              height: 540,
              overflow: "hidden",
              background: DEFENCE_COLORS.navyDeep,
            }}
          >
            <Img
              src={staticFile("assets/images/defence/wind_tunnel_subsonic.jpg")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                opacity: 0.68,
                transform: `scale(${interpolate(localFrame, [0, partDuration], [1.02, 1.12])})`,
              }}
            />
            <div
              style={{
                position: "absolute",
                inset: 0,
                background:
                  "linear-gradient(90deg, rgba(4, 10, 22, 0.85) 0%, rgba(8, 18, 36, 0.38) 50%, rgba(4, 10, 22, 0.85) 100%)",
              }}
            />

            {/* Rotating Intake Turbine SVG (left side) + Laminar-to-Wake Airflow around Aircraft */}
            <svg
              width="100%"
              height="100%"
              viewBox="0 0 960 540"
              style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
            >
              <defs>
                <radialGradient id="turbineGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor={DEFENCE_COLORS.cyanBright} stopOpacity="0.32" />
                  <stop offset="100%" stopColor={DEFENCE_COLORS.navyDeep} stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Intake Turbine Assembly on Left */}
              <circle cx="170" cy="270" r="145" fill="url(#turbineGlow)" />
              <circle
                cx="170"
                cy="270"
                r="118"
                fill="rgba(6, 14, 28, 0.72)"
                stroke={DEFENCE_COLORS.goldLight}
                strokeWidth="3.5"
              />
              <circle
                cx="170"
                cy="270"
                r="102"
                fill="none"
                stroke={DEFENCE_COLORS.cyan}
                strokeWidth="1.5"
                strokeDasharray="8 6"
              />
              <g transform={`translate(170, 270) rotate(${turbineAngle})`}>
                {Array.from({ length: 10 }).map((_, i) => (
                  <path
                    key={i}
                    d="M0,0 L-12,-90 L14,-94 Z"
                    fill={i % 2 === 0 ? DEFENCE_COLORS.cyanBright : DEFENCE_COLORS.goldLight}
                    opacity={0.78}
                    transform={`rotate(${i * 36})`}
                  />
                ))}
                <circle
                  cx="0"
                  cy="0"
                  r="24"
                  fill={DEFENCE_COLORS.navyDeep}
                  stroke={DEFENCE_COLORS.white}
                  strokeWidth="2.5"
                />
              </g>

              {/* Laminar-to-Wake Airflow Lines flowing from Turbine around Aircraft Silhouette */}
              {[135, 185, 235, 270, 305, 355, 405].map((y, idx) => {
                const isWake = idx >= 2 && idx <= 4;
                const bend = idx < 3 ? -32 : idx > 3 ? 32 : 0;
                const wakeWave = Math.sin(localFrame * 0.16 + idx) * (isWake ? 16 : 6);
                const d = isWake
                  ? `M 285,${y} C 430,${y + bend} 560,${y + bend * 0.6} 690,${y + wakeWave} S 850,${y - wakeWave} 960,${y + wakeWave * 0.5}`
                  : `M 285,${y} C 450,${y + bend * 0.5} 650,${y + bend * 0.3} 960,${y}`;
                return (
                  <path
                    key={y}
                    d={d}
                    fill="none"
                    stroke={isWake ? DEFENCE_COLORS.goldLight : DEFENCE_COLORS.cyanBright}
                    strokeWidth={isWake ? 3 : 2}
                    strokeDasharray={isWake ? "28 16" : "36 18"}
                    strokeDashoffset={-laminarOffset * (1 + idx * 0.05)}
                    opacity={isWake ? 0.9 : 0.65}
                  />
                );
              })}

              {/* Stylized Aircraft Test Model Silhouette in Center-Right */}
              <g transform="translate(565, 270)">
                <path
                  d="M-110,0 L-30,-16 L55,-76 L76,-76 L32,-14 L92,-8 L112,-34 L126,-34 L114,0 L126,34 L112,34 L92,8 L32,14 L76,76 L55,76 L-30,16 Z"
                  fill="rgba(14, 27, 51, 0.88)"
                  stroke={DEFENCE_COLORS.cyanBright}
                  strokeWidth="2.5"
                />
                <circle cx="-55" cy="0" r="5" fill={DEFENCE_COLORS.goldBright} />
              </g>
            </svg>

            <MetallicSweep delay={10} duration={40} width={180} />
          </div>
        </HudFrame>

        {/* Subsonic Telemetry Strip */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            gap: 16,
            transform: `translateY(${(1 - telemetryProg) * 24}px)`,
            opacity: telemetryProg,
          }}
        >
          {[
            { label: "INTAKE FLOW", value: `${airspeed} KM/H`, accent: DEFENCE_COLORS.goldLight },
            { label: "TURBINE RPM", value: "2,400 RPM", accent: DEFENCE_COLORS.cyanBright },
            { label: "FLOW PROFILE", value: "LAMINAR → WAKE", accent: DEFENCE_COLORS.emeraldHud },
          ].map((item) => (
            <div
              key={item.label}
              style={{
                background: DEFENCE_COLORS.panelHud,
                border: `1px solid ${item.accent}45`,
                borderRadius: 12,
                padding: "16px 18px",
                boxShadow: "0 10px 26px rgba(0,0,0,0.45)",
              }}
            >
              <div
                style={{
                  fontFamily: DEFENCE_FONTS.mono,
                  fontSize: 13,
                  fontWeight: 700,
                  letterSpacing: 1.5,
                  color: DEFENCE_COLORS.silverMuted,
                  marginBottom: 6,
                }}
              >
                {item.label}
              </div>
              <div
                style={{
                  fontFamily: DEFENCE_FONTS.mono,
                  fontSize: 24,
                  fontWeight: 800,
                  color: item.accent,
                }}
              >
                {item.value}
              </div>
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Scene03_WindTunnels: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const splitFrame =
    (DEFENCE_TIMELINE.scenes.scene3 as { splitFrame?: number }).splitFrame ?? 135;

  const isSecondPart = frame >= splitFrame;

  return (
    <AbsoluteFill style={{ backgroundColor: DEFENCE_COLORS.obsidian, overflow: "hidden" }}>
      {!isSecondPart ? (
        <HighPressurePart localFrame={frame} partDuration={splitFrame} />
      ) : (
        <SubsonicPart
          localFrame={frame - splitFrame}
          partDuration={Math.max(1, durationInFrames - splitFrame)}
        />
      )}
    </AbsoluteFill>
  );
};
