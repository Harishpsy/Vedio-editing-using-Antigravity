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
import { DIPLO_COLORS, DIPLO_FONTS, DIPLO_SAFE } from "../../theme/diplomacyPalette";
import {
  CinematicPhotoBackdrop,
  DiplomaticParticles,
  GoldDivider,
  MetallicSweep,
  TricolourAccentBar,
} from "../../components/DiplomacyComponents";

export const Scene03_AboutInterim: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const bgSwitch = interpolate(frame, [durationInFrames * 0.44, durationInFrames * 0.56], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const aboutProg = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 17, stiffness: 105 },
  });

  const interimProg = spring({
    frame: Math.max(0, frame - 92),
    fps,
    config: { damping: 17, stiffness: 105 },
  });

  const expCount = Math.round(
    interpolate(frame, [14, 64], [0, 30], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );

  return (
    <AbsoluteFill style={{ backgroundColor: DIPLO_COLORS.navyDeep }}>
      {/* Bilateral Diplomatic Meeting */}
      <CinematicPhotoBackdrop
        src="assets/images/pavan_kapoor/scene03/diplomatic_conference.jpg"
        startScale={1.06}
        endScale={1.16}
        panX={[0, -18]}
        overlayOpacity={0.68}
      />

      {/* Cross-fade to UN General Assembly Hall */}
      <AbsoluteFill style={{ opacity: bgSwitch }}>
        <CinematicPhotoBackdrop
          src="assets/images/pavan_kapoor/scene03/un_conference_hall.jpg"
          startScale={1.05}
          endScale={1.15}
          panX={[14, -10]}
          overlayOpacity={0.70}
        />
      </AbsoluteFill>

      <DiplomaticParticles count={24} opacityScale={0.85} />

      <AbsoluteFill
        style={{
          paddingTop: DIPLO_SAFE.top + 18,
          paddingLeft: DIPLO_SAFE.left,
          paddingRight: DIPLO_SAFE.right,
          paddingBottom: DIPLO_SAFE.bottom,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        {/* Top Section: About Pavan Kapoor */}
        <div
          style={{
            opacity: aboutProg,
            transform: `translateY(${interpolate(aboutProg, [0, 1], [24, 0])}px)`,
            background: DIPLO_COLORS.panelBg,
            border: `1.5px solid ${DIPLO_COLORS.gold}66`,
            borderRadius: 22,
            padding: "26px 28px",
            boxShadow: "0 20px 50px rgba(0,0,0,0.68)",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <MetallicSweep delay={18} duration={36} />

          <div
            style={{
              fontFamily: DIPLO_FONTS.heading,
              fontSize: 24,
              fontWeight: 800,
              letterSpacing: 2.4,
              color: DIPLO_COLORS.goldBright,
              marginBottom: 8,
            }}
          >
            02 • ABOUT PAVAN KAPOOR
          </div>
          <TricolourAccentBar width={150} height={4} delay={12} style={{ marginBottom: 20 }} />

          <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
            {/* Animated 30+ Counter */}
            <div
              style={{
                background: "rgba(30, 64, 175, 0.35)",
                border: `2px solid ${DIPLO_COLORS.goldBright}`,
                borderRadius: 18,
                padding: "18px 24px",
                textAlign: "center",
                minWidth: 195,
              }}
            >
              <div
                style={{
                  fontFamily: DIPLO_FONTS.heading,
                  fontSize: 64,
                  fontWeight: 900,
                  color: DIPLO_COLORS.goldBright,
                  lineHeight: 1.0,
                }}
              >
                {expCount}+
              </div>
              <div
                style={{
                  fontFamily: DIPLO_FONTS.heading,
                  fontSize: 16,
                  fontWeight: 800,
                  letterSpacing: 1.4,
                  color: DIPLO_COLORS.white,
                  marginTop: 6,
                }}
              >
                YEARS EXPERIENCE
              </div>
            </div>

            <div style={{ flex: 1 }}>
              <div
                style={{
                  fontFamily: DIPLO_FONTS.heading,
                  fontSize: 32,
                  fontWeight: 900,
                  color: DIPLO_COLORS.white,
                }}
              >
                BATCH: 1990
              </div>
              <div
                style={{
                  fontFamily: DIPLO_FONTS.body,
                  fontSize: 22,
                  fontWeight: 700,
                  color: DIPLO_COLORS.goldLight,
                  marginTop: 4,
                }}
              >
                Indian Foreign Service (IFS)
              </div>
              <GoldDivider delay={24} height={2} style={{ margin: "12px 0" }} />
              <div
                style={{
                  fontFamily: DIPLO_FONTS.body,
                  fontSize: 19,
                  fontWeight: 600,
                  color: DIPLO_COLORS.textSecondary,
                  lineHeight: 1.35,
                }}
              >
                Diplomacy | International Relations | National Security
              </div>
            </div>
          </div>
        </div>

        {/* Middle Visual Showcase: Diplomatic Conferences & Career Span (fills center cleanly) */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 16,
            margin: "14px 0",
          }}
        >
          <div style={{ display: "flex", gap: 16, height: 360 }}>
            <div
              style={{
                flex: 1,
                borderRadius: 20,
                overflow: "hidden",
                border: `1.5px solid ${DIPLO_COLORS.gold}66`,
                position: "relative",
                boxShadow: "0 18px 40px rgba(0,0,0,0.6)",
              }}
            >
              <Img
                src={staticFile("assets/images/pavan_kapoor/scene03/diplomatic_conference.jpg")}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  transform: `scale(${interpolate(frame, [0, durationInFrames], [1.02, 1.12])})`,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  right: 0,
                  padding: "10px 16px",
                  background: "linear-gradient(0deg, rgba(4,10,26,0.92), transparent)",
                  fontFamily: DIPLO_FONTS.heading,
                  fontSize: 15,
                  fontWeight: 800,
                  letterSpacing: 1.2,
                  color: DIPLO_COLORS.goldLight,
                }}
              >
                BILATERAL DIPLOMACY
              </div>
            </div>

            <div
              style={{
                flex: 1,
                borderRadius: 20,
                overflow: "hidden",
                border: `1.5px solid ${DIPLO_COLORS.gold}66`,
                position: "relative",
                boxShadow: "0 18px 40px rgba(0,0,0,0.6)",
              }}
            >
              <Img
                src={staticFile("assets/images/pavan_kapoor/scene03/un_conference_hall.jpg")}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  transform: `scale(${interpolate(frame, [0, durationInFrames], [1.10, 1.02])})`,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  right: 0,
                  padding: "10px 16px",
                  background: "linear-gradient(0deg, rgba(4,10,26,0.92), transparent)",
                  fontFamily: DIPLO_FONTS.heading,
                  fontSize: 15,
                  fontWeight: 800,
                  letterSpacing: 1.2,
                  color: DIPLO_COLORS.goldLight,
                }}
              >
                MULTILATERAL FORUMS
              </div>
            </div>
          </div>

          {/* Career Milestone Strip */}
          <div
            style={{
              background: DIPLO_COLORS.panelGlass,
              border: `1px solid ${DIPLO_COLORS.gold}55`,
              borderRadius: 16,
              padding: "14px 22px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div>
              <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 17, fontWeight: 800, color: DIPLO_COLORS.goldBright }}>
                1990 IFS BATCH
              </div>
              <div style={{ fontFamily: DIPLO_FONTS.body, fontSize: 17, fontWeight: 700, color: DIPLO_COLORS.white }}>
                Joined Foreign Service
              </div>
            </div>
            <div style={{ flex: 1, height: 3, margin: "0 18px", background: `linear-gradient(90deg, ${DIPLO_COLORS.gold}, ${DIPLO_COLORS.saffron})`, borderRadius: 2 }} />
            <div style={{ textAlign: "right" }}>
              <div style={{ fontFamily: DIPLO_FONTS.heading, fontSize: 17, fontWeight: 800, color: DIPLO_COLORS.saffron }}>
                2026 APPOINTMENT
              </div>
              <div style={{ fontFamily: DIPLO_FONTS.body, fontSize: 17, fontWeight: 700, color: DIPLO_COLORS.white }}>
                OSD (MEA) → Foreign Secretary
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section: Interim Assignment + Hyderabad House / MEA Visual */}
        <div
          style={{
            opacity: interimProg,
            transform: `translateY(${interpolate(interimProg, [0, 1], [32, 0])}px)`,
            background: DIPLO_COLORS.panelBg,
            border: `1.5px solid ${DIPLO_COLORS.saffron}88`,
            borderRadius: 22,
            padding: "24px 26px",
            boxShadow: "0 22px 54px rgba(0,0,0,0.72)",
            display: "flex",
            flexDirection: "column",
            gap: 16,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div
                style={{
                  fontFamily: DIPLO_FONTS.heading,
                  fontSize: 23,
                  fontWeight: 800,
                  letterSpacing: 2.2,
                  color: DIPLO_COLORS.saffron,
                }}
              >
                03 • INTERIM ASSIGNMENT
              </div>
              <div
                style={{
                  fontFamily: DIPLO_FONTS.heading,
                  fontSize: 32,
                  fontWeight: 900,
                  color: DIPLO_COLORS.white,
                  marginTop: 6,
                }}
              >
                Officer on Special Duty (OSD)
              </div>
              <div
                style={{
                  fontFamily: DIPLO_FONTS.body,
                  fontSize: 22,
                  fontWeight: 700,
                  color: DIPLO_COLORS.goldLight,
                  marginTop: 2,
                }}
              >
                Ministry of External Affairs (MEA)
              </div>
            </div>

            <div
              style={{
                width: 150,
                height: 110,
                borderRadius: 14,
                overflow: "hidden",
                border: `1.5px solid ${DIPLO_COLORS.gold}88`,
                flexShrink: 0,
              }}
            >
              <Img
                src={staticFile("assets/images/pavan_kapoor/scene03/jawaharlal_nehru_bhawan.jpg")}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>
          </div>

          <GoldDivider delay={102} height={2} />

          <div style={{ display: "flex", gap: 14 }}>
            <div
              style={{
                flex: 1,
                background: DIPLO_COLORS.panelGlass,
                borderRadius: 12,
                padding: "12px 16px",
                border: `1px solid ${DIPLO_COLORS.gold}44`,
              }}
            >
              <div
                style={{
                  fontFamily: DIPLO_FONTS.heading,
                  fontSize: 18,
                  fontWeight: 800,
                  letterSpacing: 1.4,
                  color: DIPLO_COLORS.goldBright,
                }}
              >
                EFFECTIVE
              </div>
              <div
                style={{
                  fontFamily: DIPLO_FONTS.body,
                  fontSize: 22,
                  fontWeight: 800,
                  color: DIPLO_COLORS.white,
                  marginTop: 2,
                }}
              >
                Immediate
              </div>
            </div>

            <div
              style={{
                flex: 2,
                background: DIPLO_COLORS.panelGlass,
                borderRadius: 12,
                padding: "12px 16px",
                border: `1px solid ${DIPLO_COLORS.gold}44`,
              }}
            >
              <div
                style={{
                  fontFamily: DIPLO_FONTS.heading,
                  fontSize: 18,
                  fontWeight: 800,
                  letterSpacing: 1.4,
                  color: DIPLO_COLORS.goldBright,
                }}
              >
                RANK AND PAY
              </div>
              <div
                style={{
                  fontFamily: DIPLO_FONTS.body,
                  fontSize: 20,
                  fontWeight: 700,
                  color: DIPLO_COLORS.white,
                  marginTop: 2,
                }}
              >
                Secretary to the Government of India (GoI)
              </div>
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
