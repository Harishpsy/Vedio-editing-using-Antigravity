import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { feature } from "topojson-client";
import worldAtlas from "world-atlas/countries-110m.json";

interface IndiaGlobe3DProps {
  durationFrames: number;
  mode?: "intro" | "closing";
}

function latLonToVec3(lon: number, lat: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

function buildGlobeLineGeometry(
  geoFeatures: any[],
  radius: number,
  filterIndia: boolean
): THREE.BufferGeometry {
  const positions: number[] = [];

  const addRing = (ring: number[][]) => {
    for (let i = 0; i < ring.length - 1; i++) {
      const [lon1, lat1] = ring[i];
      const [lon2, lat2] = ring[i + 1];
      const p1 = latLonToVec3(lon1, lat1, radius);
      const p2 = latLonToVec3(lon2, lat2, radius);
      positions.push(p1.x, p1.y, p1.z, p2.x, p2.y, p2.z);
    }
  };

  for (const feat of geoFeatures) {
    const id = String(feat.id ?? "");
    const name = String(feat.properties?.name ?? "").toLowerCase();
    const isIndia = id === "356" || name === "india";
    if (filterIndia && !isIndia) continue;
    if (!filterIndia && isIndia) continue;

    const geom = feat.geometry;
    if (!geom) continue;
    if (geom.type === "Polygon") {
      for (const ring of geom.coordinates) addRing(ring);
    } else if (geom.type === "MultiPolygon") {
      for (const poly of geom.coordinates) {
        for (const ring of poly) addRing(ring);
      }
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  return geometry;
}

export const IndiaGlobe3D: React.FC<IndiaGlobe3DProps> = ({
  durationFrames,
  mode = "intro",
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const t = frame / fps;
  const p = Math.min(1, frame / Math.max(1, durationFrames));

  const { worldGeo, indiaGeo, starPositions, indiaBeacon } = useMemo(() => {
    const countries: any = feature(
      worldAtlas as any,
      (worldAtlas as any).objects.countries
    );
    const feats = countries.features || [];
    const worldG = buildGlobeLineGeometry(feats, 2.04, false);
    const indiaG = buildGlobeLineGeometry(feats, 2.055, true);

    const stars: number[] = [];
    for (let i = 0; i < 420; i++) {
      const rx = (random(`st-x-${i}`) - 0.5) * 26;
      const ry = (random(`st-y-${i}`) - 0.5) * 26;
      const rz = -3 - random(`st-z-${i}`) * 14;
      stars.push(rx, ry, rz);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.Float32BufferAttribute(stars, 3));

    const beacon = latLonToVec3(78.96, 21.5, 2.08);
    return { worldGeo: worldG, indiaGeo: indiaG, starPositions: starGeo, indiaBeacon: beacon };
  }, []);

  // Rotate globe so India (79°E, 21°N) faces camera smoothly
  // In latLonToVec3: lon=79 -> theta=259 deg. Facing +Z requires rotY ~ -1.2 rad
  const targetRotY = -1.22;
  const rotY =
    mode === "intro"
      ? interpolate(p, [0, 0.75, 1], [targetRotY - 0.95, targetRotY, targetRotY + 0.08], {
          extrapolateRight: "clamp",
        })
      : targetRotY + t * 0.14;

  const rotX =
    mode === "intro"
      ? interpolate(p, [0, 0.75, 1], [0.15, 0.34, 0.36], { extrapolateRight: "clamp" })
      : 0.34;

  const camZ =
    mode === "intro"
      ? interpolate(p, [0, 0.78, 1], [7.8, 5.1, 4.75], { extrapolateRight: "clamp" })
      : 5.4;

  const camY = mode === "intro" ? interpolate(p, [0, 1], [0.35, 0.15]) : 0.2;
  const pulse = 1 + 0.22 * Math.sin(t * 5.0);

  return (
    <ThreeCanvas
      width={width}
      height={height}
      camera={{ fov: 36, position: [0, camY, camZ] }}
      gl={{ antialias: true, preserveDrawingBuffer: true }}
    >
      <color attach="background" args={[mode === "intro" ? "#0B0D14" : "#110D10"]} />
      <fog attach="fog" args={[mode === "intro" ? "#0B0D14" : "#110D10", 8, 22]} />
      <ambientLight intensity={0.45} />
      <directionalLight position={[5, 6, 5]} intensity={1.9} color="#FFE8C2" />
      <pointLight position={[-5, -2, 4]} intensity={1.1} color="#38BDF8" />

      {/* 3D Starfield */}
      <points geometry={starPositions}>
        <pointsMaterial color="#E2E8F0" size={0.055} transparent opacity={0.7} sizeAttenuation />
      </points>

      {/* Earth Group */}
      <group rotation={[rotX, rotY, 0]} position={[0, -0.15, 0]}>
        {/* Ocean Sphere */}
        <mesh>
          <sphereGeometry args={[2.02, 48, 48]} />
          <meshStandardMaterial
            color="#0B192C"
            metalness={0.35}
            roughness={0.55}
            emissive="#071220"
            emissiveIntensity={0.4}
          />
        </mesh>

        {/* Subtle Atmospheric Rim */}
        <mesh>
          <sphereGeometry args={[2.13, 36, 36]} />
          <meshBasicMaterial
            color="#38BDF8"
            transparent
            opacity={0.09}
            side={THREE.BackSide}
          />
        </mesh>

        {/* World Country Outlines */}
        <lineSegments geometry={worldGeo}>
          <lineBasicMaterial color="#475569" transparent opacity={0.75} />
        </lineSegments>

        {/* Illuminated India Outlines */}
        <lineSegments geometry={indiaGeo}>
          <lineBasicMaterial color="#FCD34D" transparent opacity={1.0} />
        </lineSegments>

        {/* India Capital Beacon */}
        <mesh position={[indiaBeacon.x, indiaBeacon.y, indiaBeacon.z]} scale={[pulse, pulse, pulse]}>
          <sphereGeometry args={[0.055, 16, 16]} />
          <meshStandardMaterial
            color="#FCD34D"
            emissive="#F59E0B"
            emissiveIntensity={1.6}
          />
        </mesh>

        {/* Orbital Rings */}
        <mesh rotation={[Math.PI / 2.2, 0.2, t * 0.2]}>
          <torusGeometry args={[2.45, 0.014, 12, 96]} />
          <meshStandardMaterial color="#FCD34D" emissive="#F59E0B" emissiveIntensity={0.7} transparent opacity={0.55} />
        </mesh>
        <mesh rotation={[Math.PI / 1.7, -0.35, -t * 0.15]}>
          <torusGeometry args={[2.72, 0.01, 12, 96]} />
          <meshStandardMaterial color="#38BDF8" emissive="#38BDF8" emissiveIntensity={0.7} transparent opacity={0.4} />
        </mesh>
      </group>
    </ThreeCanvas>
  );
};
