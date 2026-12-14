/**
 * Soft, premium lighting rig for the scene. Deliberately avoids shadows and
 * harsh contrast to keep the enterprise, non-game aesthetic.
 */
function Lights() {
  return (
    <>
      <ambientLight intensity={0.55} color="#a8c6ff" />
      <directionalLight position={[6, 4, 5]} intensity={1.1} color="#ffffff" castShadow={false} />
      <pointLight position={[-6, -2, -4]} intensity={0.6} color="#4fa8ff" />
      <pointLight position={[0, 0, 6]} intensity={0.35} color="#ffffff" />
    </>
  );
}

export default Lights;
