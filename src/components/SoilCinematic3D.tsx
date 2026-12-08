import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { SOIL_COLORS } from "../theme/soilPalette";

/**
 * Multi-depth 3D particle system for macro soil fall, golden explosions, and organic dust.
 */
export const ParticleField3D: React.FC<{
  mode: "soilFall" | "goldenBurst" | "ambient";
  count?: number;
  progress?: number; // 0..1 for burst/transition
  centerX?: number;
  centerY?: number;
}> = ({ mode, count = 42, progress = 0, centerX = 540, centerY = 960 }) => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      {Array.from({ length: count }).map((_, i) => {
        const seedX = random(`pf-x-${mode}-${i}`);
        const seedY = random(`pf-y-${mode}-${i}`);
        const seedS = random(`pf-s-${mode}-${i}`);
        const seedD = random(`pf-d-${mode}-${i}`);

        if (mode === "soilFall") {
          const depth = seedD; // 0=far, 1=macro foreground
          const size = 6 + depth * 28;
          const speed = 2.5 + depth * 7.5;
          const x = seedX * 1080 + Math.sin(frame * 0.04 + i) * (12 + depth * 18);
          const y = ((seedY * 1920 + frame * speed) % 2100) - 90;
          const rot = frame * (1.2 + seedS * 3.5) * (i % 2 === 0 ? 1 : -1);
          const blur = depth > 0.72 ? 4 : depth < 0.25 ? 2 : 0;
          const isGoldFleck = i % 7 === 0;

          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: x,
                top: y,
                width: size,
                height: size * (0.72 + seedS * 0.45),
                borderRadius: isGoldFleck ? "50%" : `${35 + seedS * 30}% ${50 - seedS * 20}%`,
                background: isGoldFleck
                  ? `radial-gradient(circle, ${SOIL_COLORS.goldLight}, ${SOIL_COLORS.gold})`
                  : `radial-gradient(circle at 30% 30%, #6D4428, ${SOIL_COLORS.earthDark})`,
                opacity: 0.35 + depth * 0.55,
                transform: `rotate(${rot}deg)`,
                filter: blur ? `blur(${blur}px)` : undefined,
                boxShadow: isGoldFleck
                  ? `0 0 12px ${SOIL_COLORS.gold}`
                  : "0 4px 10px rgba(0,0,0,0.45)",
              }}
            />
          );
        }

        if (mode === "goldenBurst") {
          const angle = seedX * Math.PI * 2;
          const radius = (120 + seedS * 780) * interpolate(progress, [0, 1], [0.05, 1]);
          const swirl = progress * (1.4 + seedD * 1.2) * (i % 2 === 0 ? 1 : -1);
          const px = centerX + Math.cos(angle + swirl) * radius;
          const py = centerY + Math.sin(angle + swirl) * radius * 1.15;
          const size = 4 + seedD * 14 * (1 - progress * 0.4);
          const alpha = interpolate(progress, [0, 0.2, 0.85, 1], [0, 0.95, 0.75, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });

          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: px - size / 2,
                top: py - size / 2,
                width: size,
                height: size,
                borderRadius: "50%",
                background:
                  i % 4 === 0
                    ? "#FFF8DC"
                    : `radial-gradient(circle, ${SOIL_COLORS.goldLight}, ${SOIL_COLORS.gold})`,
                opacity: alpha,
                boxShadow: `0 0 ${10 + seedD * 14}px ${SOIL_COLORS.goldLight}`,
              }}
            />
          );
        }

        // ambient floating motes
        const x = seedX * 1040 + 20 + Math.sin(frame * 0.03 + i) * 18;
        const y = ((seedY * 1920 - frame * (0.6 + seedS * 1.1)) % 1920 + 1920) % 1920;
        const size = 3 + seedD * 6;
        const isGold = i % 3 === 0;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: size,
              height: size,
              borderRadius: "50%",
              backgroundColor: isGold ? SOIL_COLORS.goldLight : SOIL_COLORS.greenSprout,
              opacity: 0.22 + seedD * 0.35,
              boxShadow: isGold ? `0 0 8px ${SOIL_COLORS.gold}` : undefined,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/**
 * Realistic SVG + 3D-shaded plant root system and growing sprout.
 */
export const OrganicRootAndPlant: React.FC<{
  rootGrowth: number; // 0..1
  sproutGrowth: number; // 0..1
  leafSpread?: number; // 0..1 (expands towards camera)
  compacted?: boolean;
  width?: number;
  height?: number;
}> = ({
  rootGrowth,
  sproutGrowth,
  leafSpread = 0,
  compacted = false,
  width = 520,
  height = 760,
}) => {
  const frame = useCurrentFrame();
  const sway = Math.sin(frame * 0.06) * (compacted ? 0.6 : 2.5);

  const rootPaths = compacted
    ? [
        "M 260 320 C 260 365, 250 385, 238 405",
        "M 260 345 C 282 360, 292 372, 298 385",
        "M 255 360 C 235 372, 222 380, 214 392",
      ]
    : [
        "M 260 320 C 260 400, 254 480, 262 620",
        "M 260 360 C 225 405, 175 430, 125 485",
        "M 260 375 C 300 415, 348 445, 398 498",
        "M 257 440 C 215 478, 172 525, 140 585",
        "M 259 465 C 305 505, 345 545, 378 605",
        "M 185 435 C 165 462, 152 488, 145 512",
        "M 332 440 C 352 470, 366 498, 374 526",
        "M 260 520 C 232 558, 210 595, 195 645",
        "M 261 535 C 292 575, 315 612, 330 658",
      ];

  const stemTopY = interpolate(sproutGrowth, [0, 1], [320, compacted ? 248 : 135]);
  const leafScale = interpolate(sproutGrowth, [0.25, 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  }) * (1 + leafSpread * 1.35);

  return (
    <svg width={width} height={height} viewBox="0 0 520 760" style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="rootGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={compacted ? "#A68B6B" : "#E8D5B5"} />
          <stop offset="100%" stopColor={compacted ? "#6E5840" : "#B89362"} />
        </linearGradient>
        <linearGradient id="leafGradL" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={compacted ? "#9EA35E" : SOIL_COLORS.greenSprout} />
          <stop offset="100%" stopColor={compacted ? "#6B6F38" : SOIL_COLORS.greenRich} />
        </linearGradient>
        <linearGradient id="leafGradR" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={compacted ? "#8C914F" : "#87E87A"} />
          <stop offset="100%" stopColor={compacted ? "#595D2D" : SOIL_COLORS.greenDeep} />
        </linearGradient>
        <filter id="rootGlow">
          <feDropShadow dx="0" dy="0" stdDeviation="4" floodColor="#E8D5B5" floodOpacity="0.4" />
        </filter>
      </defs>

      {/* Roots */}
      <g filter={compacted ? undefined : "url(#rootGlow)"}>
        {rootPaths.map((d, idx) => {
          const len = 420;
          const localProg = interpolate(
            rootGrowth,
            [idx * 0.06, Math.min(1, idx * 0.06 + 0.55)],
            [0, 1],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          );
          return (
            <path
              key={idx}
              d={d}
              fill="none"
              stroke="url(#rootGrad)"
              strokeWidth={idx === 0 ? (compacted ? 5 : 8) : compacted ? 3 : 4.5 - (idx % 3) * 0.8}
              strokeLinecap="round"
              strokeDasharray={len}
              strokeDashoffset={len * (1 - localProg)}
            />
          );
        })}
      </g>

      {/* Stem */}
      {sproutGrowth > 0.02 && (
        <path
          d={`M 260 322 Q ${260 + sway * 1.4} ${(322 + stemTopY) / 2}, ${260 + sway} ${stemTopY}`}
          fill="none"
          stroke={compacted ? "#88914E" : SOIL_COLORS.greenLeaf}
          strokeWidth={compacted ? 6 : 10}
          strokeLinecap="round"
        />
      )}

      {/* Left & Right 3D-shaded Leaves */}
      {leafScale > 0.02 && (
        <g
          transform={`translate(${260 + sway}, ${stemTopY}) scale(${leafScale})`}
        >
          <path
            d={`M 0 10 C ${-48 - leafSpread * 35} -18, ${-108 - leafSpread * 40} -45, ${-116 - leafSpread * 45} -92 C ${-64} -88, ${-18} -48, 0 10 Z`}
            fill="url(#leafGradL)"
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="1.5"
          />
          <path
            d={`M 0 6 C ${48 + leafSpread * 35} -22, ${108 + leafSpread * 40} -48, ${118 + leafSpread * 45} -96 C ${64} -90, ${18} -50, 0 6 Z`}
            fill="url(#leafGradR)"
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="1.5"
          />
          {!compacted && (
            <path
              d="M 0 0 C -18 -54, -8 -104, 4 -128 C 20 -96, 22 -48, 0 0 Z"
              fill="url(#leafGradL)"
              opacity={0.92}
            />
          )}
        </g>
      )}
    </svg>
  );
};

/**
 * 3D Perspective-Shaded Rotating Globe with Central Asia / Tashkent zoom & glowing pin.
 */
export const Globe3D: React.FC<{
  size?: number;
  rotationDeg?: number;
  zoom?: number;
  showPin?: boolean;
  pinPulse?: number;
}> = ({ size = 460, rotationDeg = 69, zoom = 1, showPin = false, pinPulse = 0 }) => {
  const frame = useCurrentFrame();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [texData, setTexData] = useState<{ data: Uint8ClampedArray; w: number; h: number } | null>(null);
  const [handle] = useState(() => delayRender("Loading Earth Blue Marble texture"));

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = staticFile("assets/images/soil/earth_texture.jpg");
    img.onload = () => {
      const off = document.createElement("canvas");
      off.width = img.width;
      off.height = img.height;
      const ctx = off.getContext("2d");
      if (ctx) {
        ctx.drawImage(img, 0, 0);
        const imgData = ctx.getImageData(0, 0, off.width, off.height);
        setTexData({ data: imgData.data, w: off.width, h: off.height });
      }
      continueRender(handle);
    };
    img.onerror = () => {
      continueRender(handle);
    };
  }, [handle]);

  // Axial tilt so Central Asia (41.3° N) is nicely framed
  const tiltRad = (18 * Math.PI) / 180;
  const cosT = Math.cos(tiltRad);
  const sinT = Math.sin(tiltRad);
  const rotRad = (rotationDeg * Math.PI) / 180;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !texData) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = size;
    const h = size;
    const out = ctx.createImageData(w, h);
    const dst = out.data;
    const src = texData.data;
    const tw = texData.w;
    const th = texData.h;

    const r = w * 0.49;
    const cx = w * 0.5;
    const cy = h * 0.5;

    // Directional sunlight from upper-left front
    const lx = -0.45;
    const ly = -0.35;
    const lz = 0.82;

    for (let py = 0; py < h; py++) {
      const ny = -(py - cy) / r; // +1 at top (North), -1 at bottom (South)
      const ny2 = ny * ny;
      for (let px = 0; px < w; px++) {
        const nx = (px - cx) / r;
        const d2 = nx * nx + ny2;
        const idx = (py * w + px) * 4;

        if (d2 >= 1.0) {
          dst[idx + 3] = 0;
          continue;
        }

        const nz = Math.sqrt(1.0 - d2);

        // Apply axial tilt around X axis
        const ty = ny * cosT + nz * sinT;
        const tz = -ny * sinT + nz * cosT;

        // Spherical coordinates -> equirectangular UV
        const lat = Math.asin(Math.max(-1, Math.min(1, ty)));
        const lon = Math.atan2(nx, tz) + rotRad;

        let u = (lon / (2 * Math.PI) + 0.5) % 1.0;
        if (u < 0) u += 1.0;
        const v = 0.5 - lat / Math.PI;

        const tx = Math.min(tw - 1, Math.max(0, Math.floor(u * tw)));
        const tyTex = Math.min(th - 1, Math.max(0, Math.floor(v * th)));
        const sIdx = (tyTex * tw + tx) * 4;

        // Diffuse sunlight + ambient + Rayleigh atmospheric limb glow
        const dot = Math.max(0, nx * lx + ny * ly + nz * lz);
        const light = 0.24 + 0.88 * Math.pow(dot, 0.85);
        const rim = Math.pow(1.0 - nz, 3.2);

        const rCol = src[sIdx] * light + rim * 65;
        const gCol = src[sIdx + 1] * light + rim * 155;
        const bCol = src[sIdx + 2] * light + rim * 255;

        dst[idx] = Math.min(255, rCol);
        dst[idx + 1] = Math.min(255, gCol);
        dst[idx + 2] = Math.min(255, bCol);
        dst[idx + 3] = d2 > 0.96 ? Math.floor(((1.0 - d2) / 0.04) * 255) : 255;
      }
    }

    ctx.putImageData(out, 0, 0);
  }, [texData, size, rotationDeg, cosT, sinT, rotRad]);

  // Project Tashkent (41.3° N, 69.2° E) onto the 2D globe surface
  const tashLat = (41.3 * Math.PI) / 180;
  const tashLon = (69.2 * Math.PI) / 180;
  const dLon = tashLon - rotRad;
  const px3 = Math.cos(tashLat) * Math.sin(dLon);
  const py3 = Math.sin(tashLat);
  const pz3 = Math.cos(tashLat) * Math.cos(dLon);

  // Inverse tilt to screen space
  const scrX = px3;
  const scrY = py3 * cosT - pz3 * sinT;
  const scrZ = py3 * sinT + pz3 * cosT;

  const pinLeftPct = 50 + scrX * 49;
  const pinTopPct = 50 - scrY * 49;
  const pinVisible = showPin && scrZ > 0.05;
  const pulse = 1 + Math.sin(frame * 0.18) * 0.18;

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        position: "relative",
        transform: `scale(${zoom})`,
        transformOrigin: `${pinLeftPct}% ${pinTopPct}%`,
        boxShadow:
          "0 0 90px rgba(56, 189, 248, 0.38), 0 0 140px rgba(16, 185, 129, 0.22)",
      }}
    >
      <canvas
        ref={canvasRef}
        width={size}
        height={size}
        style={{
          width: size,
          height: size,
          borderRadius: "50%",
          display: "block",
        }}
      />

      {/* Glowing Tashkent Location Marker */}
      {pinVisible && (
        <div
          style={{
            position: "absolute",
            left: `${pinLeftPct}%`,
            top: `${pinTopPct}%`,
            transform: "translate(-50%, -50%)",
          }}
        >
          <div
            style={{
              width: 54 * pulse,
              height: 54 * pulse,
              borderRadius: "50%",
              border: `2.5px solid ${SOIL_COLORS.goldLight}`,
              opacity: 0.78 * pinPulse,
              position: "absolute",
              left: "50%",
              top: "50%",
              transform: "translate(-50%, -50%)",
            }}
          />
          <div
            style={{
              width: 18,
              height: 18,
              borderRadius: "50%",
              background: `radial-gradient(circle, #FFF, ${SOIL_COLORS.goldLight}, ${SOIL_COLORS.gold})`,
              boxShadow: `0 0 24px 8px ${SOIL_COLORS.goldLight}`,
              opacity: pinPulse,
            }}
          />
        </div>
      )}
    </div>
  );
};

/**
 * 3D Metallic Award Medal / Crest with realistic specular reflections & orbital spin.
 */
export const AwardMedal3D: React.FC<{
  variant: "gold" | "purple";
  rotateY: number;
  scale?: number;
}> = ({ variant, rotateY, scale = 1 }) => {
  const frame = useCurrentFrame();
  const sheenPos = ((frame * 3.5) % 240) - 60;
  const isGold = variant === "gold";

  const outerGrad = isGold
    ? "linear-gradient(135deg, #FFF3B0 0%, #D6AD43 38%, #8F6B1A 68%, #F0CE75 100%)"
    : "linear-gradient(135deg, #E9D5FF 0%, #7C3AED 36%, #250E44 72%, #D6AD43 100%)";

  const innerGrad = isGold
    ? "radial-gradient(circle at 35% 30%, #FBE6A2 0%, #C6962C 60%, #785512 100%)"
    : "radial-gradient(circle at 35% 30%, #6D28D9 0%, #3B0764 68%, #1E0736 100%)";

  return (
    <div
      style={{
        perspective: 1200,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transform: `scale(${scale})`,
      }}
    >
      <div
        style={{
          width: 240,
          height: 240,
          borderRadius: "50%",
          background: outerGrad,
          padding: 14,
          transform: `rotateY(${rotateY}deg) rotateX(8deg)`,
          transformStyle: "preserve-3d",
          boxShadow: isGold
            ? "0 24px 55px rgba(214, 173, 67, 0.45), inset 0 0 18px rgba(255,255,255,0.6)"
            : "0 24px 55px rgba(167, 139, 250, 0.45), inset 0 0 18px rgba(214, 173, 67, 0.5)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Inner Embossed Medallion */}
        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: "50%",
            background: innerGrad,
            border: `3px solid ${isGold ? "#FFF8DC" : SOIL_COLORS.goldLight}`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "inset 0 8px 20px rgba(0,0,0,0.45)",
          }}
        >
          <svg width="110" height="110" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="42"
              fill="none"
              stroke={isGold ? "#FFF8DC" : SOIL_COLORS.goldLight}
              strokeWidth="2"
              strokeDasharray="4 4"
            />
            {/* Wheat / Soil Emblem */}
            <path
              d="M 50 76 L 50 28 M 50 62 C 36 58, 30 46, 32 34 C 42 40, 48 50, 50 62 Z M 50 62 C 64 58, 70 46, 68 34 C 58 40, 52 50, 50 62 Z M 50 44 C 40 38, 38 28, 42 20 C 48 26, 50 35, 50 44 Z M 50 44 C 60 38, 62 28, 58 20 C 52 26, 50 35, 50 44 Z"
              fill={isGold ? "#FFF8DC" : SOIL_COLORS.goldLight}
              stroke={isGold ? "#8F6B1A" : "#4C1D95"}
              strokeWidth="1.5"
            />
          </svg>
        </div>

        {/* Specular Metallic Sweep */}
        <div
          style={{
            position: "absolute",
            top: -40,
            left: sheenPos,
            width: 56,
            height: 320,
            background:
              "linear-gradient(90deg, transparent, rgba(255,255,255,0.55), transparent)",
            transform: "rotate(24deg)",
            pointerEvents: "none",
          }}
        />
      </div>
    </div>
  );
};
