import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Billboard } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitData } from './types';
import { computeOrbitPosition } from './Orbit';

interface SatelliteProps {
  orbit: OrbitData;
  texture: THREE.Texture;
  spinning: boolean;
}

// Shared scratch vector reused across every satellite's per-frame update to
// avoid allocating a new Vector3 on every render frame.
const scratchPosition = new THREE.Vector3();

/**
 * A single company logo orbiting the Earth on its own orbital plane. Always
 * faces the camera via `Billboard`, spins gently on itself, and sits behind
 * a soft additive glow plane.
 */
function Satellite({ orbit, texture, spinning }: SatelliteProps) {
  const groupRef = useRef<THREE.Group>(null);
  const logoRef = useRef<THREE.Mesh>(null);
  const angleRef = useRef(orbit.startAngle);

  const aspect = useMemo(() => {
    const image = texture.image as { width?: number; height?: number } | undefined;
    if (image?.width && image?.height) {
      return image.width / image.height;
    }
    return 1;
  }, [texture]);

  const initialPosition = useMemo(
    () => computeOrbitPosition(orbit, orbit.startAngle, scratchPosition).clone(),
    [orbit]
  );

  useFrame((_, delta) => {
    if (!spinning) return;

    angleRef.current += orbit.speed * delta;
    computeOrbitPosition(orbit, angleRef.current, scratchPosition);

    if (groupRef.current) {
      groupRef.current.position.copy(scratchPosition);
    }
    if (logoRef.current) {
      logoRef.current.rotation.z += orbit.spinSpeed * delta * 0.35;
    }
  });

  return (
    <group ref={groupRef} position={initialPosition}>
      <Billboard follow>
        {/* Soft glow behind the logo */}
        <mesh scale={orbit.logoScale * 1.9}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial
            color="#7fd8ff"
            transparent
            opacity={0.22}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        {/* Logo plane */}
        <mesh ref={logoRef} scale={[orbit.logoScale * aspect, orbit.logoScale, 1]}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false} />
        </mesh>
      </Billboard>
    </group>
  );
}

export default Satellite;
