import { useMemo } from 'react';
import { useTexture } from '@react-three/drei';
import { generateOrbitData } from './Orbit';
import Satellite from './Satellite';
import OrbitRing from './OrbitRing';

interface SatellitesProps {
  logoUrl: string;
  spinning: boolean;
  count?: number;
}

/**
 * Renders every orbit ring and its corresponding logo satellite. Orbit
 * parameters are generated exactly once per mount, and the logo texture is
 * loaded a single time and shared across all satellite instances.
 */
function Satellites({ logoUrl, spinning, count = 10 }: SatellitesProps) {
  const orbits = useMemo(() => generateOrbitData(count), [count]);
  const texture = useTexture(logoUrl);

  return (
    <group>
      {orbits.map((orbit) => (
        <OrbitRing key={orbit.id} orbit={orbit} />
      ))}
      {orbits.map((orbit) => (
        <Satellite key={orbit.id} orbit={orbit} texture={texture} spinning={spinning} />
      ))}
    </group>
  );
}

export default Satellites;
