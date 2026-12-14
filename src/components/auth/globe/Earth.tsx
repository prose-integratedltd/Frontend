import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import earth_atmos from "@/assets/earth_atmos_2048.jpg";

// Official three.js example texture — swap for a self-hosted asset if you
// need to avoid the external request in production.
const EARTH_TEXTURE = earth_atmos;

interface EarthProps {
  spinning: boolean;
}

/**
 * The central rotating Earth. Uses `meshStandardMaterial` with a single
 * color map for a premium-but-not-photorealistic look, plus two additive
 * back-face spheres to fake a soft atmospheric glow without custom shaders.
 */
function Earth({ spinning }: EarthProps) {
  const earthRef = useRef<THREE.Mesh>(null);
  const atmosphereRef = useRef<THREE.Mesh>(null);
  const earthMap = useTexture(EARTH_TEXTURE);

  useFrame((_, delta) => {
    if (!spinning) return;
    if (earthRef.current) {
      earthRef.current.rotation.y += delta * 0.045;
    }
    if (atmosphereRef.current) {
      atmosphereRef.current.rotation.y += delta * 0.02;
    }
  });

  return (
    <group>
      <mesh ref={earthRef}>
        <sphereGeometry args={[2, 64, 64]} />
        <meshStandardMaterial
          map={earthMap}
          roughness={0.85}
          metalness={0.05}
        />
      </mesh>

      {/* Inner atmosphere glow */}
      <mesh ref={atmosphereRef} scale={1.06}>
        <sphereGeometry args={[2, 64, 64]} />
        <meshBasicMaterial
          color="#4fa8ff"
          transparent
          opacity={0.18}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Faint outer rim for extra depth */}
      <mesh scale={1.14}>
        <sphereGeometry args={[2, 64, 64]} />
        <meshBasicMaterial
          color="#1e6fd9"
          transparent
          opacity={0.06}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

export default Earth;
