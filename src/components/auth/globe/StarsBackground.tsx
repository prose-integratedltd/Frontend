import { Stars } from '@react-three/drei';

/**
 * Deep-space starfield backdrop, giving the scene depth and context.
 */
function StarsBackground() {
  return <Stars radius={120} depth={60} count={6000} factor={2.4} saturation={0} fade speed={0.4} />;
}

export default StarsBackground;
