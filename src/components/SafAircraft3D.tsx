import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { random, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";

interface SafAircraft3DProps {
  /** Animation preset for camera angle & flight trajectory */
  mode?: "climb" | "cruise" | "sunset" | "intro";
  /** Background tint (pass transparent to overlay on photos) */
  transparent?: boolean;
  bgColor?: string;
}

const JetModel: React.FC<{ roll: number; pitch: number; yaw: number; engineGlow: string }> = ({
  roll,
  pitch,
  yaw,
  engineGlow,
}) => {
  const frame = useCurrentFrame();
  const strobeOn = frame % 28 < 4;

  // Swept wing shape extruded
  const wingGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0.45, 0);
    s.lineTo(2.75, -1.15);
    s.lineTo(2.75, -1.45);
    s.lineTo(-0.35, -0.58);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, {
      depth: 0.055,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 2,
    });
    g.rotateX(Math.PI / 2);
    return g;
  }, []);

  const tailFinGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.lineTo(-0.95, 1.05);
    s.lineTo(-1.35, 1.05);
    s.lineTo(-0.9, 0);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, {
      depth: 0.05,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 2,
    });
    return g;
  }, []);

  const hStabGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0.1, 0);
    s.lineTo(1.15, -0.52);
    s.lineTo(1.15, -0.72);
    s.lineTo(-0.2, -0.3);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, {
      depth: 0.035,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.01,
      bevelSegments: 2,
    });
    g.rotateX(Math.PI / 2);
    return g;
  }, []);

  return (
    <group rotation={[pitch, yaw, roll]}>
      {/* Main Fuselage (ivory white top + crimson belly band) */}
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <capsuleGeometry args={[0.31, 3.65, 16, 28]} />
        <meshStandardMaterial color="#F8FAFC" metalness={0.35} roughness={0.22} />
      </mesh>

      {/* Air India inspired deep crimson belly accent */}
      <mesh position={[0, -0.14, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.27, 0.27, 3.45, 24]} />
        <meshStandardMaterial color="#9F1239" metalness={0.4} roughness={0.3} />
      </mesh>

      {/* Gold cheatline stripe */}
      <mesh position={[0, -0.02, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.314, 0.314, 3.4, 24, 1, true]} />
        <meshStandardMaterial color="#FCD34D" metalness={0.65} roughness={0.25} side={THREE.DoubleSide} />
      </mesh>

      {/* Cockpit windshield visor */}
      <mesh position={[1.86, 0.14, 0]} rotation={[0, 0, -0.45]}>
        <sphereGeometry args={[0.2, 20, 12, 0, Math.PI, 0, Math.PI * 0.55]} />
        <meshStandardMaterial color="#0F172A" metalness={0.9} roughness={0.12} />
      </mesh>

      {/* Swept Wings (Right & Left) */}
      <group position={[0.1, -0.08, 0.24]}>
        <mesh geometry={wingGeo} rotation={[0, Math.PI / 2, 0]}>
          <meshStandardMaterial color="#E2E8F0" metalness={0.42} roughness={0.24} />
        </mesh>
        {/* Winglet */}
        <mesh position={[-1.25, 0.2, 2.75]} rotation={[0.18, 0, -0.35]}>
          <boxGeometry args={[0.32, 0.42, 0.04]} />
          <meshStandardMaterial color="#E11D48" metalness={0.4} roughness={0.28} />
        </mesh>
        {/* Green nav beacon right */}
        <mesh position={[-1.2, 0.02, 2.77]}>
          <sphereGeometry args={[0.045, 10, 10]} />
          <meshBasicMaterial color={strobeOn ? "#FFFFFF" : "#22C55E"} />
        </mesh>
      </group>

      <group position={[0.1, -0.08, -0.24]} scale={[1, 1, -1]}>
        <mesh geometry={wingGeo} rotation={[0, Math.PI / 2, 0]}>
          <meshStandardMaterial color="#E2E8F0" metalness={0.42} roughness={0.24} />
        </mesh>
        <mesh position={[-1.25, 0.2, 2.75]} rotation={[0.18, 0, -0.35]}>
          <boxGeometry args={[0.32, 0.42, 0.04]} />
          <meshStandardMaterial color="#E11D48" metalness={0.4} roughness={0.28} />
        </mesh>
        {/* Red nav beacon left */}
        <mesh position={[-1.2, 0.02, 2.77]}>
          <sphereGeometry args={[0.045, 10, 10]} />
          <meshBasicMaterial color={strobeOn ? "#FFFFFF" : "#EF4444"} />
        </mesh>
      </group>

      {/* Twin Turbofan Engines */}
      {[-1.08, 1.08].map((zOff, i) => (
        <group key={i} position={[0.15, -0.32, zOff]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.2, 0.17, 0.85, 24]} />
            <meshStandardMaterial color="#F8FAFC" metalness={0.5} roughness={0.2} />
          </mesh>
          {/* Intake lip */}
          <mesh position={[0.42, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.19, 0.03, 12, 24]} />
            <meshStandardMaterial color="#94A3B8" metalness={0.85} roughness={0.2} />
          </mesh>
          {/* Glowing sustainable fuel exhaust shimmer */}
          <mesh position={[-0.65, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <coneGeometry args={[0.15, 0.9, 18, 1, true]} />
            <meshBasicMaterial color={engineGlow} transparent opacity={0.32} side={THREE.DoubleSide} />
          </mesh>
          {/* Contrail ribbon */}
          <mesh position={[-3.2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.05, 0.24, 5.2, 12, 1, true]} />
            <meshBasicMaterial color="#E0F2FE" transparent opacity={0.18} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}

      {/* Vertical Tail Fin (Air India crimson + gold) */}
      <group position={[-1.25, 0.18, -0.025]}>
        <mesh geometry={tailFinGeo}>
          <meshStandardMaterial color="#BE123C" metalness={0.38} roughness={0.28} />
        </mesh>
        <mesh position={[-0.82, 0.55, 0.035]}>
          <boxGeometry args={[0.45, 0.12, 0.02]} />
          <meshStandardMaterial color="#FCD34D" metalness={0.7} roughness={0.22} />
        </mesh>
      </group>

      {/* Horizontal Stabilizers */}
      <group position={[-1.72, 0.06, 0.14]}>
        <mesh geometry={hStabGeo} rotation={[0, Math.PI / 2, 0]}>
          <meshStandardMaterial color="#CBD5E1" metalness={0.45} roughness={0.25} />
        </mesh>
      </group>
      <group position={[-1.72, 0.06, -0.14]} scale={[1, 1, -1]}>
        <mesh geometry={hStabGeo} rotation={[0, Math.PI / 2, 0]}>
          <meshStandardMaterial color="#CBD5E1" metalness={0.45} roughness={0.25} />
        </mesh>
      </group>
    </group>
  );
};

const CloudStreaks: React.FC<{ color: string }> = ({ color }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const clouds = useMemo(() => {
    return Array.from({ length: 24 }).map((_, i) => ({
      x: (random(`cx-${i}`) - 0.5) * 16,
      y: (random(`cy-${i}`) - 0.5) * 9 - 0.6,
      z: -2 - random(`cz-${i}`) * 10,
      sx: 0.9 + random(`csx-${i}`) * 2.2,
      sy: 0.22 + random(`csy-${i}`) * 0.4,
      speed: 2.2 + random(`csp-${i}`) * 2.8,
    }));
  }, []);

  return (
    <group>
      {clouds.map((c, i) => {
        const px = ((c.x - t * c.speed + 8) % 16) - 8;
        return (
          <mesh key={i} position={[px, c.y, c.z]} scale={[c.sx, c.sy, 0.8]}>
            <sphereGeometry args={[0.6, 12, 10]} />
            <meshBasicMaterial color={color} transparent opacity={0.14} />
          </mesh>
        );
      })}
    </group>
  );
};

export const SafAircraft3D: React.FC<SafAircraft3DProps> = ({
  mode = "cruise",
  transparent = true,
  bgColor = "#07152B",
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const t = frame / fps;

  const cfg =
    mode === "intro"
      ? {
          camPos: [3.2 - Math.min(t * 0.55, 1.1), 1.15 - Math.min(t * 0.2, 0.4), 5.6] as [number, number, number],
          yaw: -0.45 + t * 0.14,
          pitch: 0.14 + Math.sin(t * 1.4) * 0.03,
          roll: -0.18 + Math.sin(t * 1.1) * 0.04,
          glow: "#38BDF8",
          keyColor: "#FFE4B5",
          rimColor: "#38BDF8",
          cloudColor: "#E0F2FE",
        }
      : mode === "climb"
      ? {
          camPos: [2.8, 0.55, 5.2 - Math.min(t * 0.22, 1.0)] as [number, number, number],
          yaw: -0.38 + t * 0.06,
          pitch: 0.24 + Math.sin(t * 1.2) * 0.025,
          roll: -0.22 + Math.sin(t * 0.9) * 0.035,
          glow: "#34D399",
          keyColor: "#FFE8C8",
          rimColor: "#38BDF8",
          cloudColor: "#CBD5E1",
        }
      : mode === "sunset"
      ? {
          camPos: [-2.6, 0.9, 5.8] as [number, number, number],
          yaw: 0.42 - t * 0.05,
          pitch: 0.08 + Math.sin(t * 1.0) * 0.02,
          roll: 0.16,
          glow: "#FCD34D",
          keyColor: "#FDBA74",
          rimColor: "#22C55E",
          cloudColor: "#FED7AA",
        }
      : {
          camPos: [2.2, 1.05, 5.4] as [number, number, number],
          yaw: -0.28 + Math.sin(t * 0.6) * 0.12,
          pitch: 0.06 + Math.sin(t * 1.3) * 0.025,
          roll: -0.12 + Math.sin(t * 1.0) * 0.05,
          glow: "#22C55E",
          keyColor: "#FEF3C7",
          rimColor: "#34D399",
          cloudColor: "#DCFCE7",
        };

  const bobY = Math.sin(t * 1.6) * 0.09;

  return (
    <ThreeCanvas
      width={width}
      height={height}
      camera={{ fov: 36, position: cfg.camPos }}
      gl={{ antialias: true, preserveDrawingBuffer: true, alpha: transparent }}
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      {!transparent && <color attach="background" args={[bgColor]} />}
      <ambientLight intensity={0.62} />
      <directionalLight position={[5, 6, 5]} intensity={2.2} color={cfg.keyColor} />
      <directionalLight position={[-5, 2, -4]} intensity={1.35} color={cfg.rimColor} />
      <pointLight position={[0, -3, 3]} intensity={0.75} color="#F8FAFC" />

      <group position={[0, bobY + (mode === "intro" ? 0.35 : 0.25), 0]} scale={0.92}>
        <JetModel roll={cfg.roll} pitch={cfg.pitch} yaw={cfg.yaw} engineGlow={cfg.glow} />
      </group>
      <CloudStreaks color={cfg.cloudColor} />
    </ThreeCanvas>
  );
};
