import React from "react";
import { random } from "remotion";
import {
  CinemaLighting,
  ECONOMY_COLORS,
  SeededParticles,
  StudioFloor,
} from "./ColorEconomies3DShared";

interface StageProps {
  t: number;
  durationSec: number;
}

/**
 * Segment 01: AffairsCloud / CareersCloud 3D Digital Learning Studio
 */
export const ChannelIntro3D: React.FC<StageProps> = ({ t, durationSec }) => {
  const p = Math.min(1, t / Math.max(1, durationSec));
  const orbit = t * 0.28;

  return (
    <group>
      <CinemaLighting bg="#061018" keyColor="#FFF2D6" rimColor="#14B8A6" fillColor="#38BDF8" />
      <StudioFloor color="#091722" gridColor="#134E4A" y={-2.2} />
      <SeededParticles count={240} color="#5EEAD4" radius={9} height={6} t={t} seed="intro" />

      {/* Central Knowledge Core & Orbital Rings */}
      <group position={[1.8, 0.2, -0.8]} rotation={[0, orbit * 0.5, 0]}>
        <mesh>
          <icosahedronGeometry args={[1.05, 1]} />
          <meshStandardMaterial
            color="#0F766E"
            emissive="#14B8A6"
            emissiveIntensity={0.65}
            metalness={0.75}
            roughness={0.18}
            wireframe
          />
        </mesh>
        <mesh>
          <octahedronGeometry args={[0.62, 0]} />
          <meshStandardMaterial
            color="#FACC15"
            emissive="#F59E0B"
            emissiveIntensity={0.45}
            metalness={0.9}
            roughness={0.12}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2.4, 0.2, orbit]}>
          <torusGeometry args={[2.1, 0.035, 16, 80]} />
          <meshStandardMaterial color="#14B8A6" emissive="#2DD4BF" emissiveIntensity={0.8} />
        </mesh>
        <mesh rotation={[Math.PI / 1.8, -0.4, -orbit * 0.8]}>
          <torusGeometry args={[2.55, 0.025, 16, 80]} />
          <meshStandardMaterial color="#FACC15" emissive="#F59E0B" emissiveIntensity={0.6} />
        </mesh>

        {/* Floating Study Books */}
        {[0, 1, 2, 3].map((i) => {
          const ang = (i / 4) * Math.PI * 2 + orbit * 0.65;
          const x = Math.cos(ang) * 2.15;
          const z = Math.sin(ang) * 2.15;
          const y = Math.sin(t * 1.4 + i) * 0.25;
          return (
            <group key={i} position={[x, y, z]} rotation={[0.15, -ang, 0.08]}>
              <mesh>
                <boxGeometry args={[0.56, 0.72, 0.12]} />
                <meshStandardMaterial
                  color={i % 2 === 0 ? "#0EA5E9" : "#F59E0B"}
                  metalness={0.35}
                  roughness={0.35}
                />
              </mesh>
              <mesh position={[0.02, 0, 0.01]}>
                <boxGeometry args={[0.5, 0.66, 0.08]} />
                <meshStandardMaterial color="#F1F5F9" roughness={0.8} />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* Sleek 3D Android Smartphone Silhouette */}
      <group
        position={[-2.3 + p * 0.25, -0.1 + Math.sin(t * 0.9) * 0.15, 0.8]}
        rotation={[0.08, 0.42 + Math.sin(t * 0.35) * 0.08, -0.04]}
      >
        <mesh>
          <boxGeometry args={[1.38, 2.72, 0.14]} />
          <meshStandardMaterial color="#1E293B" metalness={0.88} roughness={0.18} />
        </mesh>
        <mesh position={[0, 0, 0.075]}>
          <planeGeometry args={[1.22, 2.48]} />
          <meshStandardMaterial
            color="#0B2230"
            emissive="#0F766E"
            emissiveIntensity={0.45}
            metalness={0.2}
            roughness={0.15}
          />
        </mesh>
        {/* Minimal abstract quiz bars on screen (no fake app UI) */}
        {[0.55, 0.15, -0.25, -0.65].map((y, idx) => (
          <mesh key={idx} position={[0, y, 0.085]}>
            <boxGeometry args={[0.88, 0.18, 0.02]} />
            <meshStandardMaterial
              color={idx === 0 ? "#FACC15" : "#2DD4BF"}
              emissive={idx === 0 ? "#F59E0B" : "#14B8A6"}
              emissiveIntensity={0.55}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/**
 * Segment 02 & 03: Cinematic Topic Reveal — 12 Coloured Energy Streams & Economic Ecosystem
 */
export const TopicReveal3D: React.FC<StageProps> = ({ t }) => {
  const spin = t * 0.26;
  return (
    <group>
      <CinemaLighting bg="#05070D" keyColor="#FFF3DC" rimColor="#F59E0B" fillColor="#38BDF8" />
      <StudioFloor color="#090D16" gridColor="#1E293B" y={-2.4} />
      <SeededParticles count={340} color="#FDE68A" radius={10} height={7} t={t} seed="reveal" size={0.06} />

      {/* Central Interconnected Economic Core */}
      <group position={[0, 0.15, -0.6]} rotation={[0.2, spin, 0]}>
        <mesh>
          <sphereGeometry args={[0.92, 48, 48]} />
          <meshStandardMaterial
            color="#1E293B"
            emissive="#F59E0B"
            emissiveIntensity={0.28}
            metalness={0.85}
            roughness={0.18}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.55, 0.03, 16, 96]} />
          <meshStandardMaterial color="#38BDF8" emissive="#0EA5E9" emissiveIntensity={0.85} />
        </mesh>

        {/* 12 Distinct Colour Economy Worlds Orbiting in 3D */}
        {ECONOMY_COLORS.map((hex, i) => {
          const ang = (i / 12) * Math.PI * 2 + spin * 0.85;
          const radius = 3.55 + Math.sin(t * 0.8 + i) * 0.18;
          const y = Math.sin(ang * 2 + t * 0.9) * 0.85;
          const x = Math.cos(ang) * radius;
          const z = Math.sin(ang) * radius;
          return (
            <group key={hex + i}>
              <mesh position={[x, y, z]} rotation={[t * 0.6 + i, t * 0.4, 0]}>
                {i % 3 === 0 ? (
                  <octahedronGeometry args={[0.28, 0]} />
                ) : i % 3 === 1 ? (
                  <dodecahedronGeometry args={[0.26, 0]} />
                ) : (
                  <boxGeometry args={[0.36, 0.36, 0.36]} />
                )}
                <meshStandardMaterial
                  color={hex}
                  emissive={hex}
                  emissiveIntensity={0.65}
                  metalness={0.55}
                  roughness={0.22}
                />
              </mesh>
              {/* Subtle connecting beam to center */}
              <mesh
                position={[x * 0.5, y * 0.5, z * 0.5]}
                rotation={[0, -ang, Math.atan2(y, Math.sqrt(x * x + z * z))]}
              >
                <boxGeometry args={[radius, 0.014, 0.014]} />
                <meshStandardMaterial color={hex} emissive={hex} emissiveIntensity={0.5} transparent opacity={0.55} />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
};

/**
 * Segment 05: Comparative Recap — 3D 12-Economy Orbital Classification Ring
 */
export const Recap3D: React.FC<StageProps> = ({ t, durationSec }) => {
  const activeIdx = Math.floor((t / Math.max(1, durationSec)) * 12) % 12;
  const spin = t * 0.18;

  return (
    <group>
      <CinemaLighting bg="#07090F" keyColor="#FFFFFF" rimColor={ECONOMY_COLORS[activeIdx]} fillColor="#60A5FA" />
      <StudioFloor color="#0B0F1A" gridColor="#1E293B" y={-2.3} />
      <SeededParticles count={220} color="#E2E8F0" radius={9} height={6} t={t} seed="recap" />

      <group position={[0, 0.25, -1.2]} rotation={[0.32, spin, 0]}>
        <mesh>
          <torusGeometry args={[3.4, 0.04, 16, 128]} />
          <meshStandardMaterial color="#475569" emissive="#94A3B8" emissiveIntensity={0.4} metalness={0.8} roughness={0.25} />
        </mesh>

        {ECONOMY_COLORS.map((hex, i) => {
          const ang = (i / 12) * Math.PI * 2;
          const x = Math.cos(ang) * 3.4;
          const z = Math.sin(ang) * 3.4;
          const isCurrent = i === activeIdx;
          const s = isCurrent ? 1.55 : 0.9;
          return (
            <group key={hex + i} position={[x, isCurrent ? 0.35 : 0, z]} scale={[s, s, s]}>
              <mesh>
                <sphereGeometry args={[0.32, 32, 32]} />
                <meshStandardMaterial
                  color={hex}
                  emissive={hex}
                  emissiveIntensity={isCurrent ? 1.15 : 0.45}
                  metalness={0.6}
                  roughness={0.2}
                />
              </mesh>
              {isCurrent && (
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[0.52, 0.025, 16, 48]} />
                  <meshStandardMaterial color="#FACC15" emissive="#FACC15" emissiveIntensity={1.2} />
                </mesh>
              )}
            </group>
          );
        })}
      </group>
    </group>
  );
};

/**
 * Segment 06: Static GK Course Promotional Ending — 3D Geography, Wildlife & Quiz Stage
 */
export const StaticGKPromo3D: React.FC<StageProps> = ({ t }) => {
  const spin = t * 0.25;
  return (
    <group>
      <CinemaLighting bg="#05130E" keyColor="#FFF6DA" rimColor="#10B981" fillColor="#FACC15" />
      <StudioFloor color="#071B14" gridColor="#065F46" y={-2.3} />
      <SeededParticles count={240} color="#6EE7B7" radius={9} height={6} t={t} seed="promo" />

      {/* Rotating Stylized Globe (Countries & Capitals, Rivers, Organisations) */}
      <group position={[2.2, 0.25, -0.5]} rotation={[0.18, spin, 0]}>
        <mesh>
          <sphereGeometry args={[1.55, 40, 40]} />
          <meshStandardMaterial
            color="#065F46"
            emissive="#10B981"
            emissiveIntensity={0.35}
            metalness={0.45}
            roughness={0.4}
            wireframe
          />
        </mesh>
        <mesh>
          <sphereGeometry args={[1.38, 32, 32]} />
          <meshStandardMaterial color="#022C22" metalness={0.75} roughness={0.22} />
        </mesh>
        {[0.5, -0.45, 0.1].map((y, idx) => (
          <mesh key={idx} rotation={[Math.PI / 2, 0, idx * 0.5]} position={[0, y, 0]}>
            <torusGeometry args={[1.85 + idx * 0.18, 0.02, 16, 80]} />
            <meshStandardMaterial
              color={idx === 1 ? "#FACC15" : "#34D399"}
              emissive={idx === 1 ? "#F59E0B" : "#10B981"}
              emissiveIntensity={0.75}
            />
          </mesh>
        ))}
      </group>

      {/* Stylized Mountain / National Park / Dam Pillars on Left */}
      <group position={[-2.2, -1.65, -0.6]}>
        {[0, 1, 2, 3, 4].map((i) => {
          const h = 0.8 + random(`pk-${i}`) * 1.6;
          return (
            <mesh key={i} position={[(i - 2) * 0.85, h * 0.5, -Math.abs(i - 2) * 0.35]}>
              <coneGeometry args={[0.58, h, 4]} />
              <meshStandardMaterial
                color={i % 2 === 0 ? "#059669" : "#047857"}
                metalness={0.25}
                roughness={0.55}
              />
            </mesh>
          );
        })}
        {/* Dam & river ribbon */}
        <mesh position={[0, 0.22, 0.9]} rotation={[0, 0, 0]}>
          <boxGeometry args={[3.6, 0.44, 0.35]} />
          <meshStandardMaterial color="#94A3B8" metalness={0.45} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.02, 1.55]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.6, 1.2]} />
          <meshStandardMaterial color="#0EA5E9" emissive="#0284C7" emissiveIntensity={0.55} roughness={0.1} metalness={0.8} />
        </mesh>
      </group>
    </group>
  );
};

/**
 * Segment 07: Final CareersCloud Branded Closing Stage
 */
export const BrandedClosing3D: React.FC<StageProps> = ({ t }) => {
  return (
    <group>
      <CinemaLighting bg="#05080F" keyColor="#FFF6DC" rimColor="#FACC15" fillColor="#14B8A6" />
      <SeededParticles count={260} color="#FDE68A" radius={9} height={6} t={t} seed="closing" size={0.055} />
      <group position={[0, 0, -2.2]} rotation={[0, t * 0.14, 0]}>
        <mesh rotation={[Math.PI / 2.2, 0, t * 0.18]}>
          <torusGeometry args={[3.1, 0.035, 16, 128]} />
          <meshStandardMaterial color="#FACC15" emissive="#F59E0B" emissiveIntensity={0.85} />
        </mesh>
        <mesh rotation={[Math.PI / 1.75, 0.4, -t * 0.12]}>
          <torusGeometry args={[3.8, 0.02, 16, 128]} />
          <meshStandardMaterial color="#14B8A6" emissive="#2DD4BF" emissiveIntensity={0.65} />
        </mesh>
      </group>
    </group>
  );
};
