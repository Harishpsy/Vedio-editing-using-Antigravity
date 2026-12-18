import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";

const Starfield: React.FC<{ count?: number; radius?: number }> = ({
  count = 550,
  radius = 22,
}) => {
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const u = random(`star-u-${i}`);
      const v = random(`star-v-${i}`);
      const theta = 2 * Math.PI * u;
      const phi = Math.acos(2 * v - 1);
      const r = radius * (0.65 + 0.35 * random(`star-r-${i}`));
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      arr[i * 3 + 2] = r * Math.cos(phi);
    }
    return arr;
  }, [count, radius]);

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial color="#E2E8F0" size={0.055} sizeAttenuation transparent opacity={0.85} />
    </points>
  );
};

export const GaganyaanSpacecraftMesh: React.FC<{
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  showServiceModule?: boolean;
}> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  showServiceModule = true,
}) => {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Crew Module Heat Shield Base */}
      <mesh position={[0, -0.05, 0]}>
        <cylinderGeometry args={[0.52, 0.44, 0.12, 32]} />
        <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.35} />
      </mesh>
      {/* Crew Module Conical Cabin */}
      <mesh position={[0, 0.32, 0]}>
        <cylinderGeometry args={[0.28, 0.52, 0.62, 32]} />
        <meshStandardMaterial color="#E2E8F0" metalness={0.45} roughness={0.28} />
      </mesh>
      {/* Crew Module Orange/Gold Thermal Accent Band */}
      <mesh position={[0, 0.14, 0]}>
        <cylinderGeometry args={[0.45, 0.50, 0.10, 32]} />
        <meshStandardMaterial color="#F97316" metalness={0.35} roughness={0.4} />
      </mesh>
      {/* Forward Docking / Parachute Nose Cap */}
      <mesh position={[0, 0.69, 0]}>
        <cylinderGeometry args={[0.18, 0.28, 0.14, 32]} />
        <meshStandardMaterial color="#94A3B8" metalness={0.65} roughness={0.3} />
      </mesh>
      {/* Observation Viewport */}
      <mesh position={[0, 0.34, 0.41]} rotation={[0.35, 0, 0]}>
        <cylinderGeometry args={[0.075, 0.075, 0.04, 24]} />
        <meshStandardMaterial color="#38BDF8" emissive="#0284C7" emissiveIntensity={0.7} />
      </mesh>

      {showServiceModule && (
        <group position={[0, -0.52, 0]}>
          {/* Service Module Cylinder */}
          <mesh>
            <cylinderGeometry args={[0.48, 0.48, 0.80, 32]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.65} roughness={0.32} />
          </mesh>
          {/* Gold Foil Thermal Ring */}
          <mesh position={[0, 0.18, 0]}>
            <cylinderGeometry args={[0.49, 0.49, 0.18, 32]} />
            <meshStandardMaterial color="#F59E0B" metalness={0.8} roughness={0.25} />
          </mesh>
          {/* Solar Array Left */}
          <mesh position={[-1.18, 0, 0]}>
            <boxGeometry args={[1.4, 0.025, 0.48]} />
            <meshStandardMaterial color="#1E3A8A" metalness={0.7} roughness={0.2} emissive="#0F172A" />
          </mesh>
          {/* Solar Array Right */}
          <mesh position={[1.18, 0, 0]}>
            <boxGeometry args={[1.4, 0.025, 0.48]} />
            <meshStandardMaterial color="#1E3A8A" metalness={0.7} roughness={0.2} emissive="#0F172A" />
          </mesh>
          {/* Main Engine Nozzle */}
          <mesh position={[0, -0.52, 0]}>
            <cylinderGeometry args={[0.10, 0.20, 0.24, 24]} />
            <meshStandardMaterial color="#475569" metalness={0.85} roughness={0.3} />
          </mesh>
          <mesh position={[0, -0.66, 0]}>
            <coneGeometry args={[0.14, 0.22, 20]} />
            <meshBasicMaterial color="#38BDF8" transparent opacity={0.65} />
          </mesh>
        </group>
      )}
    </group>
  );
};

export const EarthOrbit3DScene: React.FC<{
  mode?: "intro" | "mission" | "closing";
  durationFrames?: number;
}> = ({ mode = "intro", durationFrames = 120 }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const t = frame / fps;
  const progress = Math.min(1, frame / Math.max(1, durationFrames));

  const camZ =
    mode === "intro"
      ? interpolate(progress, [0, 1], [6.4, 5.1])
      : mode === "mission"
      ? interpolate(progress, [0, 1], [5.8, 4.9])
      : interpolate(progress, [0, 1], [5.4, 6.2]);

  const earthRotY = t * 0.12 + (mode === "mission" ? 0.6 : 0);
  const orbitAngle = interpolate(progress, [0, 1], [-0.55, 0.65]);
  const shipX = Math.sin(orbitAngle) * 1.95;
  const shipY = mode === "mission" ? -0.35 + Math.cos(orbitAngle) * 0.18 : 0.72 + Math.cos(orbitAngle) * 0.22;
  const shipZ = Math.cos(orbitAngle) * 1.55;

  return (
    <ThreeCanvas
      width={width}
      height={height}
      camera={{ fov: 38, position: [0, 0.4, camZ] }}
      gl={{ antialias: true, preserveDrawingBuffer: true, alpha: true }}
    >
      <ambientLight intensity={0.42} />
      <directionalLight position={[5, 4, 5]} intensity={2.1} color="#FFF3D6" />
      <pointLight position={[-4, -2, 3]} intensity={1.1} color="#38BDF8" />

      <Starfield count={520} radius={20} />

      {/* Earth Sphere */}
      <group position={[0, -2.35, -1.1]} rotation={[0.18, earthRotY, -0.12]}>
        <mesh>
          <sphereGeometry args={[2.55, 48, 48]} />
          <meshStandardMaterial
            color="#1D4ED8"
            roughness={0.55}
            metalness={0.1}
            emissive="#0B1F4D"
            emissiveIntensity={0.45}
          />
        </mesh>
        {/* Atmospheric Fresnel-like Halo */}
        <mesh scale={1.035}>
          <sphereGeometry args={[2.55, 48, 48]} />
          <meshBasicMaterial
            color="#38BDF8"
            transparent
            opacity={0.16}
            side={THREE.BackSide}
          />
        </mesh>
        {/* Orbital Ring Path */}
        <mesh rotation={[Math.PI / 2 - 0.18, 0.12, 0]}>
          <torusGeometry args={[2.98, 0.012, 12, 96]} />
          <meshBasicMaterial color="#FCD34D" transparent opacity={0.45} />
        </mesh>
      </group>

      {/* Gaganyaan Spacecraft */}
      <GaganyaanSpacecraftMesh
        position={[shipX, shipY, shipZ]}
        rotation={[0.35, -orbitAngle + 0.4, -0.25]}
        scale={mode === "mission" ? 0.68 : 0.56}
        showServiceModule={true}
      />
    </ThreeCanvas>
  );
};

export const Parachute3DSimulation: React.FC<{
  stage: "drop" | "drogue" | "main" | "reefing";
  stageProgress: number; // 0..1 within current stage
}> = ({ stage, stageProgress }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  const canopyScale =
    stage === "drop"
      ? 0.01
      : stage === "drogue"
      ? interpolate(stageProgress, [0, 0.35, 1], [0.15, 0.55, 0.58], { extrapolateRight: "clamp" })
      : stage === "main"
      ? interpolate(stageProgress, [0, 0.4, 1], [0.35, 1.0, 1.05], { extrapolateRight: "clamp" })
      : // two-stage reefing: progressive step 1 -> hold -> step 2 full open
        interpolate(stageProgress, [0, 0.28, 0.55, 0.85, 1], [0.28, 0.62, 0.64, 1.12, 1.14], {
          extrapolateRight: "clamp",
        });

  const sway = Math.sin((frame / fps) * 1.8) * 0.06;
  const capsuleY =
    stage === "drop"
      ? interpolate(stageProgress, [0, 1], [1.1, -0.45])
      : -0.78 + Math.sin((frame / fps) * 2.1) * 0.05;

  return (
    <ThreeCanvas
      width={width}
      height={height}
      camera={{ fov: 38, position: [0, 0.15, 7.2] }}
      gl={{ antialias: true, preserveDrawingBuffer: true, alpha: true }}
    >
      <ambientLight intensity={0.55} />
      <directionalLight position={[4, 6, 5]} intensity={1.9} color="#FFF0D4" />
      <pointLight position={[-4, 1, 3]} intensity={0.95} color="#38BDF8" />

      <group position={[0, 0.15, 0]} rotation={[0, 0, sway]} scale={0.78}>
        {/* Parachute Canopy (Drogue / Main / Two-Stage Reefing) */}
        {stage !== "drop" && (
          <group position={[0, 1.15, 0]} scale={[canopyScale, canopyScale * 0.88, canopyScale]}>
            {/* Orange & White Striped Hemisphere */}
            <mesh>
              <sphereGeometry args={[1.25, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
              <meshStandardMaterial
                color={stage === "drogue" ? "#38BDF8" : "#F97316"}
                roughness={0.45}
                metalness={0.1}
                side={THREE.DoubleSide}
              />
            </mesh>
            {/* Reefing Ring / Band */}
            <mesh position={[0, 0.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[1.22, 0.035, 10, 48]} />
              <meshStandardMaterial color="#FCD34D" emissive="#F59E0B" emissiveIntensity={0.4} />
            </mesh>
            {/* Suspension Lines */}
            {[0, 1, 2, 3, 4, 5].map((idx) => {
              const ang = (idx / 6) * Math.PI * 2;
              const x = Math.cos(ang) * 1.12;
              const z = Math.sin(ang) * 1.12;
              return (
                <mesh
                  key={idx}
                  position={[x * 0.48, -0.92, z * 0.48]}
                  rotation={[z * 0.45, 0, -x * 0.45]}
                >
                  <cylinderGeometry args={[0.012, 0.012, 2.05, 6]} />
                  <meshBasicMaterial color="#E2E8F0" transparent opacity={0.7} />
                </mesh>
              );
            })}
          </group>
        )}

        {/* Crew Module Test Article */}
        <GaganyaanSpacecraftMesh
          position={[0, capsuleY, 0]}
          rotation={[0.08, (frame / fps) * 0.35, 0]}
          scale={0.62}
          showServiceModule={false}
        />
      </group>
    </ThreeCanvas>
  );
};
