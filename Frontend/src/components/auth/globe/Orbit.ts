import * as THREE from 'three';
import type { OrbitData } from './types';

const TWO_PI = Math.PI * 2;

const X_AXIS = new THREE.Vector3(1, 0, 0);
const Y_AXIS = new THREE.Vector3(0, 1, 0);

/**
 * Generates randomized orbital parameters for each satellite.
 *
 * IMPORTANT: This must only be called once (e.g. inside a `useMemo` with an
 * empty/stable dependency array) — never inside `useFrame` or the render body
 * on every render, since `Math.random()` calls here are intentionally
 * one-time setup, not per-frame work.
 */
export function generateOrbitData(count: number): OrbitData[] {
  const orbits: OrbitData[] = [];

  for (let i = 0; i < count; i += 1) {
    const radius = 3.4 + Math.random() * 1.8;
    const inclination = (Math.random() - 0.5) * Math.PI; // roughly -90..90 degrees
    const longitude = Math.random() * TWO_PI;
    const speed = 0.08 + Math.random() * 0.14;
    const startAngle = Math.random() * TWO_PI;
    const logoScale = 0.34 + Math.random() * 0.16;
    const spinSpeed = 0.4 + Math.random() * 0.6;

    orbits.push({
      id: i,
      radius,
      inclination,
      longitude,
      speed,
      startAngle,
      logoScale,
      spinSpeed,
    });
  }

  return orbits;
}

/**
 * Computes the world-space point on an orbit for a given angle, writing the
 * result into `target` to avoid allocating a new Vector3 every frame.
 *
 * The base circle lives in the local XZ plane, then is tilted by the orbit's
 * inclination (rotation around X) and rotated around Y to set the orbital
 * plane's longitude — the same sequence `OrbitRing` uses to align its ring
 * geometry to the satellite's actual path.
 */
export function computeOrbitPosition(
  orbit: OrbitData,
  angle: number,
  target: THREE.Vector3
): THREE.Vector3 {
  const x = Math.cos(angle) * orbit.radius;
  const z = Math.sin(angle) * orbit.radius;

  target.set(x, 0, z);
  target.applyAxisAngle(X_AXIS, orbit.inclination);
  target.applyAxisAngle(Y_AXIS, orbit.longitude);

  return target;
}
