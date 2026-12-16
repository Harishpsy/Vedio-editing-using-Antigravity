import React from "react";
import { random } from "remotion";
import { CinemaLighting, SeededParticles, StudioFloor } from "./ColorEconomies3DShared";

interface WorldProps {
  t: number;
  durationSec: number;
}

/** 01. ORANGE ECONOMY — Artist Easel, Cinema Camera, Game Controller, IP Shield */
const OrangeWorld: React.FC<WorldProps> = ({ t }) => {
  return (
    <group>
      <CinemaLighting bg="#140903" keyColor="#FFE4C4" rimColor="#F97316" fillColor="#FB923C" />
      <StudioFloor color="#1E0E05" gridColor="#9A3412" y={-2.2} />
      <SeededParticles count={200} color="#FDBA74" radius={8.5} height={5.5} t={t} seed="orange" />

      {/* 1) Artist Easel + Painted Canvas (Arts & Design) */}
      <group position={[0.5, -1.2, -0.3]} rotation={[0, 0.25, 0]}>
        {/* Easel legs */}
        <mesh position={[-0.45, 0.1, -0.1]} rotation={[0.12, 0, -0.15]}>
          <boxGeometry args={[0.08, 2.2, 0.08]} />
          <meshStandardMaterial color="#78350F" roughness={0.65} />
        </mesh>
        <mesh position={[0.45, 0.1, -0.1]} rotation={[0.12, 0, 0.15]}>
          <boxGeometry args={[0.08, 2.2, 0.08]} />
          <meshStandardMaterial color="#78350F" roughness={0.65} />
        </mesh>
        <mesh position={[0, 0.15, -0.55]} rotation={[-0.35, 0, 0]}>
          <boxGeometry args={[0.08, 2.1, 0.08]} />
          <meshStandardMaterial color="#78350F" roughness={0.65} />
        </mesh>
        {/* Canvas */}
        <mesh position={[0, 0.65, 0.05]} rotation={[-0.1, 0, 0]}>
          <boxGeometry args={[1.15, 0.85, 0.05]} />
          <meshStandardMaterial color="#FFF7ED" roughness={0.8} />
        </mesh>
        {/* Colourful paint strokes on canvas */}
        {[
          { pos: [-0.25, 0.78, 0.09] as [number, number, number], col: "#F97316" },
          { pos: [0.18, 0.62, 0.09] as [number, number, number], col: "#38BDF8" },
          { pos: [-0.05, 0.48, 0.09] as [number, number, number], col: "#FACC15" },
        ].map((s, idx) => (
          <mesh key={idx} position={s.pos} rotation={[-0.1, 0, idx * 0.4]}>
            <boxGeometry args={[0.42, 0.14, 0.02]} />
            <meshStandardMaterial color={s.col} emissive={s.col} emissiveIntensity={0.25} />
          </mesh>
        ))}
      </group>

      {/* 2) 3D Cinema Camera with Dual Film Reels (Media & Filmmaking) */}
      <group position={[2.6, -0.25, 0.35]} rotation={[0.08, -0.45 + Math.sin(t * 0.4) * 0.1, 0]}>
        <mesh>
          <boxGeometry args={[1.0, 0.55, 0.55]} />
          <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.25} />
        </mesh>
        {/* Lens barrel */}
        <mesh position={[-0.68, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.2, 0.24, 0.42, 24]} />
          <meshStandardMaterial color="#334155" metalness={0.9} roughness={0.18} />
        </mesh>
        <mesh position={[-0.9, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.22, 0.22, 0.04, 24]} />
          <meshStandardMaterial color="#38BDF8" emissive="#0EA5E9" emissiveIntensity={0.6} metalness={0.9} roughness={0.1} />
        </mesh>
        {/* Twin film reels on top */}
        {[-0.24, 0.24].map((x, i) => (
          <mesh key={i} position={[x, 0.55, 0]} rotation={[Math.PI / 2, 0, t * 1.4]}>
            <cylinderGeometry args={[0.3, 0.3, 0.1, 20]} />
            <meshStandardMaterial color="#EA580C" metalness={0.75} roughness={0.25} />
          </mesh>
        ))}
      </group>

      {/* 3) 3D Video Game Controller */}
      <group position={[1.45, -1.55, 1.35]} rotation={[-0.35, Math.sin(t * 0.6) * 0.25, 0]}>
        <mesh>
          <boxGeometry args={[1.1, 0.22, 0.56]} />
          <meshStandardMaterial color="#475569" metalness={0.55} roughness={0.3} />
        </mesh>
        <mesh position={[-0.5, -0.15, 0.16]} rotation={[0.4, 0, 0.25]}>
          <cylinderGeometry args={[0.14, 0.11, 0.45, 16]} />
          <meshStandardMaterial color="#64748B" metalness={0.55} roughness={0.3} />
        </mesh>
        <mesh position={[0.5, -0.15, 0.16]} rotation={[0.4, 0, -0.25]}>
          <cylinderGeometry args={[0.14, 0.11, 0.45, 16]} />
          <meshStandardMaterial color="#64748B" metalness={0.55} roughness={0.3} />
        </mesh>
        {[
          { pos: [0.3, 0.13, -0.08] as [number, number, number], col: "#22C55E" },
          { pos: [0.42, 0.13, 0.02] as [number, number, number], col: "#EF4444" },
          { pos: [0.3, 0.13, 0.12] as [number, number, number], col: "#38BDF8" },
          { pos: [0.18, 0.13, 0.02] as [number, number, number], col: "#FACC15" },
        ].map((b, i) => (
          <mesh key={i} position={b.pos}>
            <sphereGeometry args={[0.055, 12, 12]} />
            <meshStandardMaterial color={b.col} emissive={b.col} emissiveIntensity={0.8} />
          </mesh>
        ))}
      </group>

    </group>
  );
};

/** 02. PURPLE ECONOMY — 1) Accessible Ramp & Building, 2) Care Pavilion, 3) Cultural Diversity */
const PurpleWorld: React.FC<WorldProps> = ({ t }) => {
  return (
    <group>
      <CinemaLighting bg="#0E0518" keyColor="#F3E8FF" rimColor="#A855F7" fillColor="#EC4899" />
      <StudioFloor color="#170A26" gridColor="#6B21A8" y={-2.2} />
      <SeededParticles count={200} color="#E9D5FF" radius={8.5} height={5.5} t={t} seed="purple" />

      {/* Dimension 1: Accessible Building Entrance with Sloped Ramp & Handrails */}
      <group position={[0.7, -2.2, 0.25]}>
        <mesh position={[0.75, 0.9, -0.5]}>
          <boxGeometry args={[1.6, 1.8, 1.3]} />
          <meshStandardMaterial color="#7C3AED" metalness={0.35} roughness={0.4} />
        </mesh>
        {/* Glowing doorway */}
        <mesh position={[0.75, 0.65, 0.16]}>
          <boxGeometry args={[0.62, 1.25, 0.04]} />
          <meshStandardMaterial color="#E9D5FF" emissive="#C084FC" emissiveIntensity={0.7} />
        </mesh>
        {/* Landing platform + wheelchair ramp */}
        <mesh position={[0.75, 0.22, 0.6]}>
          <boxGeometry args={[1.6, 0.44, 0.9]} />
          <meshStandardMaterial color="#7E22CE" roughness={0.4} />
        </mesh>
        <mesh position={[-0.75, 0.14, 0.6]} rotation={[0, 0, 0.22]}>
          <boxGeometry args={[1.65, 0.12, 0.85]} />
          <meshStandardMaterial color="#C084FC" roughness={0.35} />
        </mesh>
        {/* Handrails */}
        <mesh position={[-0.75, 0.48, 0.98]} rotation={[0, 0, 0.22]}>
          <boxGeometry args={[1.65, 0.05, 0.05]} />
          <meshStandardMaterial color="#FACC15" metalness={0.8} roughness={0.2} />
        </mesh>
      </group>

      {/* Dimension 2: Care Work Pavilion (Childcare & Eldercare Heart Beacon) */}
      <group position={[3.35, -1.65, 0.5]} rotation={[0, Math.sin(t * 0.4) * 0.12, 0]}>
        <mesh position={[0, 0.45, 0]}>
          <cylinderGeometry args={[0.75, 0.85, 0.9, 24]} />
          <meshStandardMaterial color="#831843" metalness={0.3} roughness={0.4} />
        </mesh>
        {/* Glowing Care Cross / Beacon */}
        <mesh position={[0, 1.3, 0]}>
          <boxGeometry args={[0.72, 0.22, 0.2]} />
          <meshStandardMaterial color="#F472B6" emissive="#EC4899" emissiveIntensity={0.8} />
        </mesh>
        <mesh position={[0, 1.3, 0]}>
          <boxGeometry args={[0.22, 0.72, 0.2]} />
          <meshStandardMaterial color="#F472B6" emissive="#EC4899" emissiveIntensity={0.8} />
        </mesh>
      </group>

      {/* Dimension 3: Culture & Diversity Multi-Hued Community Figures */}
      <group position={[2.2, -2.2, 1.55]}>
        {["#F97316", "#FACC15", "#38BDF8", "#A855F7", "#22C55E"].map((col, i) => (
          <group key={col} position={[(i - 2) * 0.44, 0, Math.sin(i) * 0.15]}>
            <mesh position={[0, 0.36, 0]}>
              <cylinderGeometry args={[0.11, 0.14, 0.72, 14]} />
              <meshStandardMaterial color={col} roughness={0.45} />
            </mesh>
            <mesh position={[0, 0.86, 0]}>
              <sphereGeometry args={[0.13, 16, 16]} />
              <meshStandardMaterial color="#FDE68A" roughness={0.5} />
            </mesh>
          </group>
        ))}
      </group>

    </group>
  );
};

/** 03. GREEN ECONOMY — Wind Turbines, Solar Farm, EV Charging */
const GreenWorld: React.FC<WorldProps> = ({ t }) => {
  return (
    <group>
      <CinemaLighting bg="#04140B" keyColor="#ECFDF5" rimColor="#22C55E" fillColor="#38BDF8" />
      <StudioFloor color="#062112" gridColor="#15803D" y={-2.2} />
      <SeededParticles count={190} color="#86EFAC" radius={9} height={5.5} t={t} seed="green" />

      {/* Wind Turbines */}
      {[
        [0.8, -2.2, -0.7],
        [3.1, -2.2, -1.6],
      ].map(([x, y, z], idx) => (
        <group key={idx} position={[x, y, z]}>
          <mesh position={[0, 1.9, 0]}>
            <cylinderGeometry args={[0.07, 0.14, 3.8, 16]} />
            <meshStandardMaterial color="#F1F5F9" metalness={0.4} roughness={0.35} />
          </mesh>
          <mesh position={[0, 3.82, 0.08]}>
            <boxGeometry args={[0.24, 0.24, 0.48]} />
            <meshStandardMaterial color="#E2E8F0" />
          </mesh>
          <group position={[0, 3.82, 0.34]} rotation={[0, 0, t * (1.35 + idx * 0.2) + idx]}>
            {[0, 1, 2].map((b) => (
              <mesh key={b} rotation={[0, 0, (b * Math.PI * 2) / 3]}>
                <boxGeometry args={[0.11, 1.75, 0.04]} />
                <meshStandardMaterial color="#FFFFFF" emissive="#4ADE80" emissiveIntensity={0.2} />
              </mesh>
            ))}
          </group>
        </group>
      ))}

      {/* Tilted Solar Panel Array */}
      <group position={[1.4, -1.85, 1.25]}>
        {[-0.95, 0, 0.95].map((x, i) => (
          <group key={i} position={[x, 0, 0]}>
            <mesh position={[0, 0.2, 0]}>
              <cylinderGeometry args={[0.05, 0.05, 0.4, 8]} />
              <meshStandardMaterial color="#94A3B8" metalness={0.8} />
            </mesh>
            <mesh position={[0, 0.42, 0]} rotation={[-0.55, 0, 0]}>
              <boxGeometry args={[0.85, 0.05, 0.65]} />
              <meshStandardMaterial color="#0284C7" emissive="#0EA5E9" emissiveIntensity={0.35} metalness={0.9} roughness={0.12} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Stylized Electric Vehicle + Charging Pillar */}
      <group position={[3.3, -1.9, 1.2]} rotation={[0, -0.5, 0]}>
        <mesh position={[0, 0.22, 0]}>
          <boxGeometry args={[1.15, 0.32, 0.56]} />
          <meshStandardMaterial color="#22C55E" metalness={0.75} roughness={0.2} />
        </mesh>
        <mesh position={[0.08, 0.48, 0]}>
          <boxGeometry args={[0.65, 0.24, 0.48]} />
          <meshStandardMaterial color="#86EFAC" metalness={0.6} roughness={0.2} />
        </mesh>
        <mesh position={[0.85, 0.45, 0]}>
          <boxGeometry args={[0.18, 0.9, 0.18]} />
          <meshStandardMaterial color="#0F172A" />
        </mesh>
        <mesh position={[0.85, 0.65, 0.1]}>
          <boxGeometry args={[0.12, 0.2, 0.02]} />
          <meshStandardMaterial color="#4ADE80" emissive="#22C55E" emissiveIntensity={1.0} />
        </mesh>
      </group>

    </group>
  );
};

/** 04. BLUE ECONOMY — Cargo Ship, Port Crane, Ocean Waves & Underwater Coral */
const BlueWorld: React.FC<WorldProps> = ({ t }) => (
  <group>
    <CinemaLighting bg="#02101C" keyColor="#E0F2FE" rimColor="#0EA5E9" fillColor="#38BDF8" />
    <SeededParticles count={240} color="#7DD3FC" radius={9} height={6} t={t} seed="blue" size={0.065} />

    {/* Ocean Surface */}
    <group position={[2.0, -0.75, 0.2]}>
      {Array.from({ length: 12 }).map((_, i) => (
        <mesh key={i} position={[(i - 5.5) * 0.52, Math.sin(t * 1.8 + i * 0.5) * 0.16, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <boxGeometry args={[0.48, 3.8, 0.07]} />
          <meshStandardMaterial color="#0284C7" emissive="#0EA5E9" emissiveIntensity={0.35} transparent opacity={0.75} />
        </mesh>
      ))}
    </group>

    {/* Cargo / Fishing Vessel on Waves */}
    <group position={[1.4, -0.45 + Math.sin(t * 1.8) * 0.1, 0.6]} rotation={[0, -0.25, Math.sin(t * 1.6) * 0.05]}>
      <mesh>
        <boxGeometry args={[2.1, 0.42, 0.72]} />
        <meshStandardMaterial color="#0F172A" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[0.55, 0.42, 0]}>
        <boxGeometry args={[0.52, 0.46, 0.56]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.3} />
      </mesh>
      {/* Containers */}
      <mesh position={[-0.35, 0.35, 0]}>
        <boxGeometry args={[0.95, 0.3, 0.56]} />
        <meshStandardMaterial color="#0EA5E9" roughness={0.4} />
      </mesh>
    </group>

    {/* Underwater Coral Spires */}
    <group position={[2.2, -2.2, 0.3]}>
      {[-1.4, -0.5, 0.4, 1.3].map((x, i) => {
        const h = 0.65 + random(`coral-${i}`) * 0.7;
        return (
          <mesh key={i} position={[x, h * 0.5, Math.sin(i) * 0.6]}>
            <cylinderGeometry args={[0.07, 0.24, h, 8]} />
            <meshStandardMaterial color={i % 2 === 0 ? "#38BDF8" : "#2DD4BF"} emissive="#0284C7" emissiveIntensity={0.45} />
          </mesh>
        );
      })}
    </group>

  </group>
);

/** 05. WHITE ECONOMY — Hospital Building, DNA Helix & Pharma Capsules */
const WhiteWorld: React.FC<WorldProps> = ({ t }) => {
  return (
    <group>
      <CinemaLighting bg="#07131E" keyColor="#FFFFFF" rimColor="#38BDF8" fillColor="#E2E8F0" />
      <StudioFloor color="#0E1E2E" gridColor="#334155" y={-2.2} />
      <SeededParticles count={200} color="#E0F2FE" radius={8} height={5.5} t={t} seed="white" />

      {/* Modern Hospital Building with Medical Cross */}
      <group position={[0.9, -2.2, 0.1]}>
        <mesh position={[0, 1.1, 0]}>
          <boxGeometry args={[1.8, 2.2, 1.2]} />
          <meshStandardMaterial color="#F1F5F9" metalness={0.25} roughness={0.35} />
        </mesh>
        {/* Glowing Red/Cyan Medical Cross */}
        <mesh position={[0, 1.55, 0.63]}>
          <boxGeometry args={[0.62, 0.2, 0.06]} />
          <meshStandardMaterial color="#EF4444" emissive="#DC2626" emissiveIntensity={0.85} />
        </mesh>
        <mesh position={[0, 1.55, 0.63]}>
          <boxGeometry args={[0.2, 0.62, 0.06]} />
          <meshStandardMaterial color="#EF4444" emissive="#DC2626" emissiveIntensity={0.85} />
        </mesh>
      </group>

      {/* Rotating DNA Double Helix */}
      <group position={[3.35, -0.35, 0.35]} rotation={[0.12, t * 0.55, 0.1]}>
        {Array.from({ length: 12 }).map((_, i) => {
          const y = (i - 5.5) * 0.24;
          const a = i * 0.5;
          const r = 0.55;
          return (
            <group key={i} position={[0, y, 0]}>
              <mesh position={[Math.cos(a) * r, 0, Math.sin(a) * r]}>
                <sphereGeometry args={[0.09, 14, 14]} />
                <meshStandardMaterial color="#FFFFFF" emissive="#BAE6FD" emissiveIntensity={0.5} />
              </mesh>
              <mesh position={[-Math.cos(a) * r, 0, -Math.sin(a) * r]}>
                <sphereGeometry args={[0.09, 14, 14]} />
                <meshStandardMaterial color="#38BDF8" emissive="#0EA5E9" emissiveIntensity={0.75} />
              </mesh>
              <mesh rotation={[0, -a, Math.PI / 2]}>
                <cylinderGeometry args={[0.02, 0.02, r * 2, 8]} />
                <meshStandardMaterial color="#CBD5E1" />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* Floating Pharma Capsules */}
      <group position={[1.95, -1.65, 1.45]} rotation={[0.2, t * 0.4, 0.5]}>
        <mesh position={[0, 0.18, 0]}>
          <cylinderGeometry args={[0.16, 0.16, 0.36, 16]} />
          <meshStandardMaterial color="#0EA5E9" metalness={0.3} roughness={0.2} />
        </mesh>
        <mesh position={[0, -0.18, 0]}>
          <cylinderGeometry args={[0.16, 0.16, 0.36, 16]} />
          <meshStandardMaterial color="#F8FAFC" metalness={0.3} roughness={0.2} />
        </mesh>
      </group>

    </group>
  );
};

/** 06. SILVER ECONOMY — Senior-Friendly Accessible Homes, Bench & Care Beacon */
const SilverWorld: React.FC<WorldProps> = ({ t }) => {
  return (
    <group>
      <CinemaLighting bg="#0B0F17" keyColor="#F8FAFC" rimColor="#CBD5E1" fillColor="#94A3B8" />
      <StudioFloor color="#141B27" gridColor="#475569" y={-2.2} />
      <SeededParticles count={180} color="#E2E8F0" radius={8.5} height={5} t={t} seed="silver" />

      {/* Warm Accessible Residential Homes with Ramp */}
      <group position={[1.6, -2.2, 0.35]}>
        <mesh position={[-0.9, 0.65, 0]}>
          <boxGeometry args={[1.45, 1.3, 1.1]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.45} />
        </mesh>
        <mesh position={[-0.9, 1.55, 0]} rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[1.15, 0.65, 4]} />
          <meshStandardMaterial color="#475569" roughness={0.5} />
        </mesh>
        {/* Accessible Ramp */}
        <mesh position={[-0.9, 0.14, 0.92]} rotation={[0.22, 0, 0]}>
          <boxGeometry args={[0.7, 0.1, 0.9]} />
          <meshStandardMaterial color="#94A3B8" />
        </mesh>
        {/* Park Bench */}
        <mesh position={[0.9, 0.25, 0.7]}>
          <boxGeometry args={[1.05, 0.1, 0.42]} />
          <meshStandardMaterial color="#92400E" roughness={0.65} />
        </mesh>
        <mesh position={[0.9, 0.48, 0.52]}>
          <boxGeometry args={[1.05, 0.36, 0.08]} />
          <meshStandardMaterial color="#92400E" roughness={0.65} />
        </mesh>
      </group>

    </group>
  );
};

/** 07. YELLOW ECONOMY — Desert Dunes, Solar Power Tower, Green Agri-Dome */
const YellowWorld: React.FC<WorldProps> = ({ t }) => {
  return (
    <group>
      <CinemaLighting bg="#171002" keyColor="#FEF08A" rimColor="#EAB308" fillColor="#F59E0B" />
      <StudioFloor color="#291D04" gridColor="#A16207" y={-2.2} />
      <SeededParticles count={200} color="#FDE047" radius={9} height={5.5} t={t} seed="yellow" />

      {/* Concentrated Solar Power Tower */}
      <group position={[1.1, -2.2, 0.15]}>
        <mesh position={[0, 1.4, 0]}>
          <cylinderGeometry args={[0.16, 0.28, 2.8, 16]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.4} />
        </mesh>
        <mesh position={[0, 2.88, 0]}>
          <cylinderGeometry args={[0.26, 0.26, 0.35, 16]} />
          <meshStandardMaterial color="#FACC15" emissive="#F59E0B" emissiveIntensity={1.25} />
        </mesh>
        {/* Heliostat mirror ring */}
        {[-1.1, -0.55, 0.55, 1.1].map((x, i) => (
          <mesh key={i} position={[x, 0.28, 0.75]} rotation={[-0.55, -x * 0.25, 0]}>
            <boxGeometry args={[0.45, 0.05, 0.45]} />
            <meshStandardMaterial color="#FDE047" metalness={0.95} roughness={0.08} />
          </mesh>
        ))}
      </group>

      {/* Sustainable Desert Agriculture Greenhouse Dome */}
      <group position={[3.15, -2.2, 0.85]}>
        <mesh>
          <sphereGeometry args={[0.85, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#22C55E" emissive="#15803D" emissiveIntensity={0.4} transparent opacity={0.78} />
        </mesh>
      </group>

    </group>
  );
};

/** 08. RED ECONOMY — Factory Hall, Moving Conveyor Boxes & Robotic Arm */
const RedWorld: React.FC<WorldProps> = ({ t }) => {
  return (
    <group>
      <CinemaLighting bg="#170606" keyColor="#FEE2E2" rimColor="#EF4444" fillColor="#F97316" />
      <StudioFloor color="#240A0A" gridColor="#991B1B" y={-2.2} />
      <SeededParticles count={200} color="#FCA5A5" radius={8.5} height={5.5} t={t} seed="red" />

      {/* Factory Building + Smokestacks */}
      <group position={[0.9, -2.2, -0.1]}>
        <mesh position={[0, 0.85, 0]}>
          <boxGeometry args={[2.1, 1.7, 1.2]} />
          <meshStandardMaterial color="#7F1D1D" metalness={0.55} roughness={0.4} />
        </mesh>
        {[-0.6, 0.2].map((x, i) => (
          <mesh key={i} position={[x, 2.25, -0.2]}>
            <cylinderGeometry args={[0.14, 0.2, 1.3, 14]} />
            <meshStandardMaterial color="#450A0A" metalness={0.7} roughness={0.35} />
          </mesh>
        ))}
      </group>

      {/* Moving Conveyor Belt + Manufactured Consumer Boxes */}
      <group position={[2.1, -1.85, 1.35]}>
        <mesh>
          <boxGeometry args={[3.4, 0.22, 0.68]} />
          <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.3} />
        </mesh>
        {[0, 1, 2, 3].map((i) => {
          const x = (((t * 0.9 + i * 0.85) % 3.2) - 1.6);
          return (
            <mesh key={i} position={[x, 0.3, 0]}>
              <boxGeometry args={[0.38, 0.38, 0.38]} />
              <meshStandardMaterial color="#EF4444" roughness={0.45} />
            </mesh>
          );
        })}
      </group>

    </group>
  );
};

/** 09. GREY ECONOMY — Street Vendor Cart & Cash vs Transparent Formal Ledger */
const GreyWorld: React.FC<WorldProps> = ({ t }) => {
  return (
    <group>
      <CinemaLighting bg="#0F1115" keyColor="#F1F5F9" rimColor="#94A3B8" fillColor="#64748B" />
      <StudioFloor color="#181B21" gridColor="#475569" y={-2.2} />
      <SeededParticles count={180} color="#CBD5E1" radius={8.5} height={5} t={t} seed="grey" />

      {/* Informal Street Vendor Market Stall */}
      <group position={[1.1, -2.2, 0.45]}>
        <mesh position={[0, 0.48, 0]}>
          <boxGeometry args={[1.65, 0.72, 0.9]} />
          <meshStandardMaterial color="#78350F" roughness={0.65} />
        </mesh>
        {/* Wheels */}
        {[-0.65, 0.65].map((x, i) => (
          <mesh key={i} position={[x, 0.2, 0.46]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.2, 0.2, 0.08, 16]} />
            <meshStandardMaterial color="#1E293B" />
          </mesh>
        ))}
        {/* Canopy poles + striped awning */}
        {[-0.75, 0.75].map((x, i) => (
          <mesh key={i} position={[x, 1.25, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 1.1, 8]} />
            <meshStandardMaterial color="#94A3B8" />
          </mesh>
        ))}
        <mesh position={[0, 1.82, 0]} rotation={[0.15, 0, 0]}>
          <boxGeometry args={[1.85, 0.1, 1.15]} />
          <meshStandardMaterial color="#64748B" roughness={0.5} />
        </mesh>
      </group>

      {/* Cash Coins vs Unrecorded Wireframe Ledger Box */}
      <group position={[3.35, -1.45, 0.9]}>
        <mesh position={[0, 0.4, 0]}>
          <boxGeometry args={[1.2, 1.2, 1.2]} />
          <meshStandardMaterial color="#94A3B8" wireframe transparent opacity={0.55} />
        </mesh>
        {[0, 0.15, 0.3].map((y, i) => (
          <mesh key={i} position={[0, y - 0.3, 0]}>
            <cylinderGeometry args={[0.28, 0.28, 0.08, 20]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.85} roughness={0.2} />
          </mesh>
        ))}
      </group>

    </group>
  );
};

/** 10. BLACK ECONOMY — Dark Locked Underground Vault & Contraband Crates */
const BlackWorld: React.FC<WorldProps> = ({ t }) => (
  <group>
    <CinemaLighting bg="#040507" keyColor="#94A3B8" rimColor="#DC2626" fillColor="#334155" ambientIntensity={0.24} />
    <StudioFloor color="#090B10" gridColor="#1F2937" y={-2.2} />
    <SeededParticles count={170} color="#EF4444" radius={8} height={5} t={t} seed="black" size={0.045} />

    {/* Underground Vault Door + Locked Barricade */}
    <group position={[1.45, -0.85, 0.2]} rotation={[0, -0.25, 0]}>
      <mesh>
        <boxGeometry args={[2.1, 2.3, 0.32]} />
        <meshStandardMaterial color="#0F172A" metalness={0.9} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0, 0.2]}>
        <cylinderGeometry args={[0.68, 0.68, 0.14, 24]} />
        <meshStandardMaterial color="#1E293B" metalness={0.95} roughness={0.18} />
      </mesh>
      <mesh position={[0, 0, 0.28]} rotation={[0, 0, t * 0.2]}>
        <torusGeometry args={[0.45, 0.05, 12, 32]} />
        <meshStandardMaterial color="#991B1B" emissive="#EF4444" emissiveIntensity={0.85} />
      </mesh>
    </group>

    {/* Shadowed Crates */}
    <group position={[3.35, -1.85, 0.9]}>
      <mesh position={[0, 0.35, 0]}>
        <boxGeometry args={[0.72, 0.72, 0.72]} />
        <meshStandardMaterial color="#1E293B" roughness={0.6} />
      </mesh>
      <mesh position={[0.45, 0.25, 0.45]}>
        <boxGeometry args={[0.5, 0.5, 0.5]} />
        <meshStandardMaterial color="#0F172A" roughness={0.6} />
      </mesh>
    </group>

  </group>
);

/** 11. GOLD ECONOMY — Bank Columns, Bullion Pyramid, Gold Coins & Luxury Gem */
const GoldWorld: React.FC<WorldProps> = ({ t }) => {
  return (
    <group>
      <CinemaLighting bg="#120C03" keyColor="#FFF7D6" rimColor="#F59E0B" fillColor="#FACC15" />
      <StudioFloor color="#1E1505" gridColor="#B45309" y={-2.2} />
      <SeededParticles count={220} color="#FDE68A" radius={9} height={5.5} t={t} seed="gold" />

      {/* Classical Bank Columns */}
      <group position={[1.8, -2.2, -0.35]}>
        {[-1.3, 1.3].map((x, i) => (
          <mesh key={i} position={[x, 1.35, 0]}>
            <cylinderGeometry args={[0.2, 0.24, 2.7, 16]} />
            <meshStandardMaterial color="#FDE68A" metalness={0.65} roughness={0.28} />
          </mesh>
        ))}
        <mesh position={[0, 2.8, 0]}>
          <boxGeometry args={[3.2, 0.28, 0.8]} />
          <meshStandardMaterial color="#F59E0B" metalness={0.85} roughness={0.2} />
        </mesh>
      </group>

      {/* Stacked Gold Bullion Bars + Luxury Diamond */}
      <group position={[1.8, -1.95, 0.8]} rotation={[0, 0.2, 0]}>
        {[
          [-0.52, 0.16, 0],
          [0, 0.16, 0],
          [0.52, 0.16, 0],
          [-0.26, 0.48, 0],
          [0.26, 0.48, 0],
          [0, 0.8, 0],
        ].map(([x, y, z], i) => (
          <mesh key={i} position={[x, y, z]}>
            <boxGeometry args={[0.46, 0.28, 1.05]} />
            <meshStandardMaterial color="#F59E0B" emissive="#B45309" emissiveIntensity={0.2} metalness={0.96} roughness={0.12} />
          </mesh>
        ))}
        <mesh position={[0, 1.65 + Math.sin(t * 1.4) * 0.12, 0]} rotation={[t * 0.4, t * 0.6, 0]}>
          <octahedronGeometry args={[0.42, 0]} />
          <meshStandardMaterial color="#FEF08A" emissive="#FACC15" emissiveIntensity={0.85} metalness={0.95} roughness={0.08} />
        </mesh>
      </group>

    </group>
  );
};

/** 12. BROWN ECONOMY — Animated Oil Pumpjack, Coal Cart, Pipelines & Smokestacks */
const BrownWorld: React.FC<WorldProps> = ({ t }) => {
  const nod = Math.sin(t * 1.6) * 0.28;
  return (
    <group>
      <CinemaLighting bg="#120B06" keyColor="#FDE68A" rimColor="#B45309" fillColor="#78350F" />
      <StudioFloor color="#1E140B" gridColor="#78350F" y={-2.2} />
      <SeededParticles count={220} color="#D6D3D1" radius={9} height={6} t={t} seed="brown" size={0.075} />

      {/* Animated Oil Pumpjack */}
      <group position={[1.1, -2.2, 0.4]}>
        <mesh position={[0, 0.9, 0]} rotation={[0, 0, 0.18]}>
          <boxGeometry args={[0.14, 1.9, 0.14]} />
          <meshStandardMaterial color="#92400E" metalness={0.7} roughness={0.4} />
        </mesh>
        <mesh position={[0.45, 0.9, 0]} rotation={[0, 0, -0.18]}>
          <boxGeometry args={[0.14, 1.9, 0.14]} />
          <meshStandardMaterial color="#92400E" metalness={0.7} roughness={0.4} />
        </mesh>
        <mesh position={[0.22, 1.85, 0]} rotation={[0, 0, nod]}>
          <boxGeometry args={[1.95, 0.18, 0.2]} />
          <meshStandardMaterial color="#B45309" metalness={0.75} roughness={0.35} />
        </mesh>
      </group>

      {/* Industrial Smokestacks + Oil/Gas Pipelines */}
      <group position={[3.15, -2.2, 0.2]}>
        {[-0.45, 0.45].map((x, i) => (
          <mesh key={i} position={[x, 1.25 + i * 0.35, 0]}>
            <cylinderGeometry args={[0.18, 0.28, 2.5 + i * 0.7, 16]} />
            <meshStandardMaterial color="#44403C" metalness={0.6} roughness={0.5} />
          </mesh>
        ))}
      </group>

    </group>
  );
};

export const Economy3DWorld: React.FC<{ id: string; t: number; durationSec: number }> = ({
  id,
  t,
  durationSec,
}) => {
  switch (id) {
    case "econ_01_orange":
      return <OrangeWorld t={t} durationSec={durationSec} />;
    case "econ_02_purple":
      return <PurpleWorld t={t} durationSec={durationSec} />;
    case "econ_03_green":
      return <GreenWorld t={t} durationSec={durationSec} />;
    case "econ_04_blue":
      return <BlueWorld t={t} durationSec={durationSec} />;
    case "econ_05_white":
      return <WhiteWorld t={t} durationSec={durationSec} />;
    case "econ_06_silver":
      return <SilverWorld t={t} durationSec={durationSec} />;
    case "econ_07_yellow":
      return <YellowWorld t={t} durationSec={durationSec} />;
    case "econ_08_red":
      return <RedWorld t={t} durationSec={durationSec} />;
    case "econ_09_grey":
      return <GreyWorld t={t} durationSec={durationSec} />;
    case "econ_10_black":
      return <BlackWorld t={t} durationSec={durationSec} />;
    case "econ_11_gold":
      return <GoldWorld t={t} durationSec={durationSec} />;
    case "econ_12_brown":
      return <BrownWorld t={t} durationSec={durationSec} />;
    default:
      return <OrangeWorld t={t} durationSec={durationSec} />;
  }
};
