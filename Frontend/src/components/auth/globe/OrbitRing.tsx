import { useMemo } from 'react';
import * as THREE from 'three';
import type { OrbitData } from './types';

interface OrbitRingProps {
  orbit: OrbitData;
}

const X_AXIS = new THREE.Vector3(1, 0, 0);
const Y_AXIS = new THREE.Vector3(0, 1, 0);

/**
 * Renders a soft, semi-transparent ring outlining a satellite's orbital
 * path. The ring's orientation is derived from the same inclination /
 * longitude values used by `computeOrbitPosition`, so it always lines up
 * exactly with the satellite that travels along it.
 */
function OrbitRing({ orbit }: OrbitRingProps) {
  const geometry = useMemo(
    () => new THREE.RingGeometry(orbit.radius - 0.008, orbit.radius + 0.008, 128),
    [orbit.radius]
  );

  const quaternion = useMemo(() => {
    // RingGeometry is authored flat in the XY plane; rotate it into XZ first
    // so it matches the base circle used for satellite positions, then apply
    // the same inclination + longitude rotations, in the same order.
    const flat = new THREE.Quaternion().setFromAxisAngle(X_AXIS, Math.PI / 2);
    const inclined = new THREE.Quaternion().setFromAxisAngle(X_AXIS, orbit.inclination);
    const rotated = new THREE.Quaternion().setFromAxisAngle(Y_AXIS, orbit.longitude);

    return rotated.multiply(inclined).multiply(flat);
  }, [orbit.inclination, orbit.longitude]);

  return (
    <mesh geometry={geometry} quaternion={quaternion}>
      <meshBasicMaterial
        color="#4fd1ff"
        transparent
        opacity={0.18}
        side={THREE.DoubleSide}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </mesh>
  );
}

export default OrbitRing;
