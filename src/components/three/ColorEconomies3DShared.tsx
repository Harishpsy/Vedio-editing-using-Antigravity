import React, { useMemo } from "react";
import { random } from "remotion";
import { noise2D } from "@remotion/noise";
import * as THREE from "three";

export interface CinemaLightingProps {
  bg: string;
  keyColor?: string;
  rimColor: string;
  fillColor?: string;
  ambientIntensity?: number;
  fogNear?: number;
  fogFar?: number;
}

export const CinemaLighting: React.FC<CinemaLightingProps> = ({
  bg,
  keyColor = "#FFE8C8",
  rimColor,
  fillColor = "#93C5FD",
  ambientIntensity = 0.42,
  fogNear = 7,
  fogFar = 22,
}) => {
  return (
    <>
      <color attach="background" args={[bg]} />
      <fog attach="fog" args={[bg, fogNear, fogFar]} />
      <ambientLight intensity={ambientIntensity + 0.18} />
      <directionalLight position={[6, 8, 6]} intensity={2.3} color={keyColor} />
      <directionalLight position={[-3, 3, 7]} intensity={1.1} color="#FFFFFF" />
      <pointLight position={[-6, 3, -3]} intensity={1.9} color={rimColor} distance={26} />
      <pointLight position={[0, -3, 5]} intensity={0.85} color={fillColor} distance={18} />
    </>
  );
};

export interface SeededParticlesProps {
  count?: number;
  color: string;
  radius?: number;
  height?: number;
  t: number;
  speed?: number;
  size?: number;
  seed?: string;
}

export const SeededParticles: React.FC<SeededParticlesProps> = ({
  count = 260,
  color,
  radius = 8,
  height = 5.5,
  t,
  speed = 0.25,
  size = 0.055,
  seed = "particles",
}) => {
  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = random(`${seed}-a-${i}`) * Math.PI * 2;
      const r = (0.25 + 0.75 * Math.sqrt(random(`${seed}-r-${i}`))) * radius;
      const y = (random(`${seed}-y-${i}`) - 0.5) * height;
      positions[i * 3] = Math.cos(a) * r;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = Math.sin(a) * r;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [count, radius, height, seed]);

  return (
    <points geometry={geometry} rotation={[0, t * speed * 0.22, 0]} position={[0, Math.sin(t * speed) * 0.18, 0]}>
      <pointsMaterial
        color={color}
        size={size}
        transparent
        opacity={0.72}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};

export interface StudioFloorProps {
  color: string;
  gridColor: string;
  y?: number;
}

export const StudioFloor: React.FC<StudioFloorProps> = ({ color, gridColor, y = -2.1 }) => {
  return (
    <group position={[0, y, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[18, 64]} />
        <meshStandardMaterial color={color} metalness={0.55} roughness={0.38} />
      </mesh>
      <gridHelper args={[24, 24, gridColor, gridColor]} position={[0, 0.015, 0]} />
    </group>
  );
};

export function useCinematicCameraMotion(t: number, durationSec: number, seed: string) {
  const p = durationSec > 0 ? Math.min(1, Math.max(0, t / durationSec)) : 0;
  const smooth = p * p * (3 - 2 * p);
  const driftX = noise2D(`${seed}-x`, t * 0.14, 0) * 0.16;
  const driftY = noise2D(`${seed}-y`, 0, t * 0.14) * 0.1;
  return { p, smooth, driftX, driftY };
}

export const ECONOMY_COLORS = [
  "#F97316", // Orange
  "#A855F7", // Purple
  "#22C55E", // Green
  "#0EA5E9", // Blue
  "#F8FAFC", // White
  "#CBD5E1", // Silver
  "#EAB308", // Yellow
  "#EF4444", // Red
  "#6B7280", // Grey
  "#334155", // Black (subtle obsidian rim)
  "#D97706", // Gold
  "#92400E", // Brown
];
