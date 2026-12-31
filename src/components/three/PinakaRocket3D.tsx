import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";

interface PinakaRocket3DProps {
  /** Local canvas pixel width & height inside the scene layout */
  width: number;
  height: number;
  /** Optional highlight mode synchronized with narration / warhead showcase */
  highlightSection?: "all" | "warhead" | "guidance" | "motor";
}

const RocketAssembly: React.FC<{
  spinY: number;
  tiltZ: number;
  tiltX: number;
  highlightSection: "all" | "warhead" | "guidance" | "motor";
}> = ({ spinY, tiltZ, tiltX, highlightSection }) => {
  const frame = useCurrentFrame();
  const pulse = 0.5 + 0.5 * Math.sin(frame * 0.22);

  // Realistic ogive nose cone via LatheGeometry (radius 0.22 -> 0 over length 1.15)
  const noseGeo = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    const steps = 20;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps; // 0 = base, 1 = tip
      const r = 0.215 * Math.pow(Math.max(0, 1 - t), 0.72);
      pts.push(new THREE.Vector2(r, t * 1.18));
    }
    return new THREE.LatheGeometry(pts, 40);
  }, []);

  // Cruciform rear stabilizer fin extruded
  const rearFinGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.lineTo(0.46, -0.14);
    s.lineTo(0.46, -0.62);
    s.lineTo(0.08, -0.78);
    s.lineTo(0, -0.72);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, {
      depth: 0.028,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 2,
    });
  }, []);

  // Forward guidance canard fin (smaller, steerable)
  const canardGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.lineTo(0.24, -0.09);
    s.lineTo(0.24, -0.26);
    s.lineTo(0, -0.34);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, {
      depth: 0.022,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.006,
      bevelSegments: 2,
    });
  }, []);

  const warheadGlow = highlightSection === "warhead" ? 0.55 + pulse * 0.45 : 0.16;
  const motorGlow = highlightSection === "motor" ? 0.35 + pulse * 0.25 : 0;

  // Rocket is built vertically along Y from -3.1 to +3.1 (~6.2 units total) then tilted heroically
  return (
    <group rotation={[tiltX, spinY, tiltZ]}>
      {/* === 1. OGIVE NOSE CONE (Guidance & Seeker Tip) === */}
      <group position={[0, 1.98, 0]}>
        <mesh geometry={noseGeo}>
          <meshStandardMaterial color="#3A4236" metalness={0.58} roughness={0.32} />
        </mesh>
        {/* Brushed titanium aerodynamic tip probe */}
        <mesh position={[0, 1.17, 0]}>
          <coneGeometry args={[0.045, 0.26, 20]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.92} roughness={0.18} />
        </mesh>
        {/* Red tactical warning collar */}
        <mesh position={[0, 0.18, 0]}>
          <cylinderGeometry args={[0.194, 0.205, 0.08, 36]} />
          <meshStandardMaterial color="#B91C1C" metalness={0.35} roughness={0.38} />
        </mesh>
      </group>

      {/* === 2. GUIDANCE & CONTROL SECTION (DRDO Avionics) === */}
      <mesh position={[0, 1.72, 0]}>
        <cylinderGeometry args={[0.215, 0.215, 0.54, 40]} />
        <meshStandardMaterial
          color={highlightSection === "guidance" ? "#1E4B63" : "#4A5243"}
          metalness={0.62}
          roughness={0.28}
        />
      </mesh>
      {/* Metallic avionics flange rings */}
      {[1.98, 1.45].map((y, idx) => (
        <mesh key={`gf-${idx}`} position={[0, y, 0]}>
          <cylinderGeometry args={[0.226, 0.226, 0.055, 40]} />
          <meshStandardMaterial color="#94A3B8" metalness={0.85} roughness={0.22} />
        </mesh>
      ))}
      {/* Forward cruciform guidance canards (4) */}
      {[0, 1, 2, 3].map((idx) => (
        <group key={`can-${idx}`} rotation={[0, (idx * Math.PI) / 2 + Math.PI / 4, 0]}>
          <mesh geometry={canardGeo} position={[0.208, 1.84, -0.011]}>
            <meshStandardMaterial color="#CBD5E1" metalness={0.78} roughness={0.24} />
          </mesh>
        </group>
      ))}

      {/* === 3. WARHEAD SECTION (110 kg — 4 Compatible Types) === */}
      <mesh position={[0, 0.86, 0]}>
        <cylinderGeometry args={[0.218, 0.218, 1.14, 40]} />
        <meshStandardMaterial
          color="#556247"
          metalness={0.5}
          roughness={0.36}
          emissive="#F59E0B"
          emissiveIntensity={warheadGlow * 0.45}
        />
      </mesh>
      {/* Twin golden-amber tactical warhead stencil bands */}
      {[1.18, 0.54].map((y, i) => (
        <mesh key={`wb-${i}`} position={[0, y, 0]}>
          <cylinderGeometry args={[0.223, 0.223, 0.065, 40]} />
          <meshStandardMaterial
            color="#FCD34D"
            metalness={0.68}
            roughness={0.26}
            emissive="#F59E0B"
            emissiveIntensity={0.25 + warheadGlow * 0.4}
          />
        </mesh>
      ))}
      {/* Cutaway technical collar ring between warhead & propulsion */}
      <mesh position={[0, 0.28, 0]}>
        <cylinderGeometry args={[0.23, 0.23, 0.075, 40]} />
        <meshStandardMaterial color="#64748B" metalness={0.86} roughness={0.22} />
      </mesh>

      {/* === 4. MAIN PROPULSION / COMPOSITE ROCKET MOTOR (300 mm calibre) === */}
      <mesh position={[0, -1.25, 0]}>
        <cylinderGeometry args={[0.215, 0.215, 3.0, 44]} />
        <meshStandardMaterial
          color="#3F4B36"
          metalness={0.48}
          roughness={0.4}
          emissive="#38BDF8"
          emissiveIntensity={motorGlow}
        />
      </mesh>
      {/* Tricolour subtle Indian defence identity stripe around mid-body */}
      <mesh position={[0, -0.35, 0]}>
        <cylinderGeometry args={[0.22, 0.22, 0.055, 40]} />
        <meshStandardMaterial color="#FF9933" metalness={0.3} roughness={0.4} />
      </mesh>
      <mesh position={[0, -0.405, 0]}>
        <cylinderGeometry args={[0.22, 0.22, 0.055, 40]} />
        <meshStandardMaterial color="#F8FAFC" metalness={0.3} roughness={0.4} />
      </mesh>
      <mesh position={[0, -0.46, 0]}>
        <cylinderGeometry args={[0.22, 0.22, 0.055, 40]} />
        <meshStandardMaterial color="#138808" metalness={0.3} roughness={0.4} />
      </mesh>

      {/* Structural machined clamp rings along propulsion body */}
      {[-0.95, -1.65, -2.35].map((y, idx) => (
        <mesh key={`mr-${idx}`} position={[0, y, 0]}>
          <cylinderGeometry args={[0.225, 0.225, 0.05, 40]} />
          <meshStandardMaterial color="#7C8794" metalness={0.85} roughness={0.25} />
        </mesh>
      ))}

      {/* Mounting guide lugs (slide into Pinaka pod rails) */}
      {[0, Math.PI].map((ang, i) => (
        <group key={`lug-${i}`} rotation={[0, ang, 0]}>
          <mesh position={[0.23, -0.1, 0]}>
            <boxGeometry args={[0.045, 0.14, 0.06]} />
            <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.28} />
          </mesh>
          <mesh position={[0.23, -1.9, 0]}>
            <boxGeometry args={[0.045, 0.14, 0.06]} />
            <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.28} />
          </mesh>
        </group>
      ))}

      {/* === 5. REAR TAIL STABILIZER ASSEMBLY (4 Cruciform Fins) === */}
      {[0, 1, 2, 3].map((idx) => (
        <group key={`rf-${idx}`} rotation={[0, (idx * Math.PI) / 2, 0]}>
          <mesh geometry={rearFinGeo} position={[0.205, -2.02, -0.014]}>
            <meshStandardMaterial color="#2E362B" metalness={0.68} roughness={0.3} />
          </mesh>
          {/* Metallic leading edge strip */}
          <mesh position={[0.42, -2.18, 0]} rotation={[0, 0, 1.28]}>
            <boxGeometry args={[0.03, 0.45, 0.032]} />
            <meshStandardMaterial color="#94A3B8" metalness={0.88} roughness={0.2} />
          </mesh>
        </group>
      ))}

      {/* === 6. AFT BOATTAIL & ROCKET NOZZLE === */}
      <mesh position={[0, -2.86, 0]}>
        <cylinderGeometry args={[0.215, 0.158, 0.28, 36]} />
        <meshStandardMaterial color="#27303F" metalness={0.88} roughness={0.28} />
      </mesh>
      <mesh position={[0, -3.08, 0]}>
        <cylinderGeometry args={[0.135, 0.195, 0.22, 36]} />
        <meshStandardMaterial color="#1E293B" metalness={0.94} roughness={0.22} />
      </mesh>

      {/* Subtle volumetric warm amber ignition glow plume at nozzle */}
      <mesh position={[0, -3.45, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.15, 0.62, 24, 1, true]} />
        <meshBasicMaterial
          color="#F59E0B"
          transparent
          opacity={0.28 + pulse * 0.16}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, -3.32, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.09, 0.34, 20, 1, true]} />
        <meshBasicMaterial
          color="#FEF08A"
          transparent
          opacity={0.44 + pulse * 0.18}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
};

const RadarParticles: React.FC = () => {
  const frame = useCurrentFrame();
  const points = useMemo(() => {
    const arr: { x: number; y: number; z: number; s: number }[] = [];
    for (let i = 0; i < 64; i++) {
      arr.push({
        x: (random(`pkx-${i}`) - 0.5) * 9,
        y: (random(`pky-${i}`) - 0.5) * 7,
        z: -1.5 - random(`pkz-${i}`) * 5,
        s: 0.015 + random(`pks-${i}`) * 0.024,
      });
    }
    return arr;
  }, []);

  return (
    <group>
      {points.map((p, i) => (
        <mesh key={i} position={[p.x, p.y + Math.sin(frame * 0.03 + i) * 0.18, p.z]}>
          <sphereGeometry args={[p.s, 8, 8]} />
          <meshBasicMaterial color={i % 3 === 0 ? "#FCD34D" : "#38BDF8"} transparent opacity={0.42} />
        </mesh>
      ))}
    </group>
  );
};

/**
 * Deterministic 3D rotating Pinaka LRGR-120 rocket showcase using @remotion/three.
 * Rendered strictly from frame/fps — zero wall-clock animation deltas.
 */
export const PinakaRocket3D: React.FC<PinakaRocket3DProps> = ({
  width,
  height,
  highlightSection = "all",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const entryP = spring({ frame, fps, config: { damping: 16, stiffness: 70 } });
  // Smooth continuous inspection spin on Y axis + heroic diagonal engineering tilt
  const spinY = t * 0.92;
  const tiltZ = interpolate(entryP, [0, 1], [-0.4, -0.58]); // ~33° sleek heroic angle
  const tiltX = 0.14 + Math.sin(t * 0.65) * 0.05;

  return (
    <div style={{ width, height, position: "relative" }}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ fov: 35, position: [0, 0.1, 10.6] }}
        gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
      >
        <ambientLight intensity={0.55} />
        {/* Warm key light carving metallic bevels */}
        <directionalLight position={[5, 6, 6]} intensity={2.3} color="#FFE7C2" />
        {/* Cool cyan tactical rim light */}
        <directionalLight position={[-6, 2, -3]} intensity={1.5} color="#38BDF8" />
        {/* Warm amber bounce from lower aft */}
        <pointLight position={[2, -3.5, 3]} intensity={1.35} color="#F59E0B" distance={14} />

        {/* Subtle wireframe calibration rings behind the rocket */}
        <group rotation={[Math.PI / 2.25, 0, t * 0.12]} position={[0, 0.4, -1.8]}>
          <mesh>
            <ringGeometry args={[2.65, 2.68, 64]} />
            <meshBasicMaterial color="#38BDF8" transparent opacity={0.3} side={THREE.DoubleSide} />
          </mesh>
          <mesh>
            <ringGeometry args={[3.45, 3.48, 64]} />
            <meshBasicMaterial color="#FCD34D" transparent opacity={0.24} side={THREE.DoubleSide} />
          </mesh>
        </group>

        <RadarParticles />
        <group position={[0, 0.72, 0]}>
          <RocketAssembly spinY={spinY} tiltZ={tiltZ - 0.18} tiltX={tiltX} highlightSection={highlightSection} />
        </group>
      </ThreeCanvas>
    </div>
  );
};
