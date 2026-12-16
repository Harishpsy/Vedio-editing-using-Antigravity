---
name: threejs-cinematic
description: Build 3D WebGL cinematic scenes in Remotion using Three.js, @react-three/fiber, @react-three/drei, and @remotion/three. Use whenever creating 3D globes, camera flythroughs, volumetric-style particle fields, parallax depth rigs, procedural geometry, or shader-driven hero shots for Reels, Shorts, or YouTube documentaries.
---

# Three.js Cinematic Skill (Remotion + React 18)

## Installed Stack
- `three@0.169.0` & `@types/three@0.169.0`
- `@react-three/fiber@8.17.10` (React 18 compatible)
- `@react-three/drei@9.117.3` (React 18 compatible)
- `@remotion/three@4.0.548`
- `@remotion/motion-blur@4.0.548`, `@remotion/noise@4.0.548`, `@remotion/transitions@4.0.548`

## Golden Rules for Deterministic Remotion 3D Renders
1. **Never use `useFrame()` with wall-clock `delta` or `Date.now()`.** Every rotation, camera path, particle drift, and shader uniform **must** be computed purely from `useCurrentFrame()` and `useVideoConfig().fps`.
2. **Use `<ThreeCanvas>` from `@remotion/three`**, never raw R3F `<Canvas>`:
   ```tsx
   import { ThreeCanvas } from "@remotion/three";
   import { useCurrentFrame, useVideoConfig } from "remotion";

   export const Cinematic3DScene: React.FC = () => {
     const frame = useCurrentFrame();
     const { width, height, fps } = useVideoConfig();
     const t = frame / fps;

     return (
       <ThreeCanvas
         width={width}
         height={height}
         camera={{ fov: 38, position: [0, 0.8, 6 - Math.min(t * 0.25, 1.5)] }}
         gl={{ antialias: true, preserveDrawingBuffer: true }}
       >
         <color attach="background" args={["#070B14"]} />
         <fog attach="fog" args={["#070B14", 6, 18]} />
         <ambientLight intensity={0.45} />
         <directionalLight position={[4, 6, 5]} intensity={1.8} color="#FFE7C2" />
         <pointLight position={[-4, -2, 3]} intensity={0.9} color="#3B82F6" />
         {/* Frame-synced meshes go here */}
       </ThreeCanvas>
     );
   };
   ```
3. **Seeded Randomness Only**: Use Remotion's `random("seed-" + i)` instead of `Math.random()` so parallel render workers produce identical frames.
4. **Cinematic Lighting Formula (3-Point + Atmospheric Fog)**:
   - Key light: warm directional light (`#FFE7C2` / `#FFD599`) angled 35–45° off camera axis.
   - Rim/Back light: cool accent light (`#38BDF8` / `#60A5FA` or topic accent color) to carve silhouettes.
   - Ambient/Fill: low intensity (`0.25–0.45`) for rich shadows and contrast.
   - Depth fog: match scene background color for clean atmospheric separation.
5. **Render Flag Reminder**: When rendering WebGL compositions headlessly with Remotion, pass `--gl=angle` (or `--gl=swiftshader` if no GPU) if frames render black.
6. **Keep Particle Counts Lean**: 300–1200 instanced meshes or `Points` look cinematic without slowing Chromium software rendering.
7. **Brand Integration**: Overlay `<BrandLogo />` or `<BrandWatermark />` in standard 2D `<AbsoluteFill>` layer *above* `<ThreeCanvas>` so it stays crisp and unaffected by 3D fog/perspective.
