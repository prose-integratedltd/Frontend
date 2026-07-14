import { Suspense, useMemo } from "react";
import type { ReactNode } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import Earth from "./Earth";
import Satellites from "./Satellites";
import Lights from "./Lights";
import StarsBackground from "./StarsBackground";
import type { GlobalLogisticsSceneProps } from "./types";

interface ResponsiveSceneGroupProps {
  children: ReactNode;
}

/**
 * Scales the whole scene graph based on the current viewport width so the
 * globe reads well on desktop, tablet, and mobile without maintaining
 * separate scene graphs per breakpoint.
 */
function ResponsiveSceneGroup({ children }: ResponsiveSceneGroupProps) {
  const { viewport } = useThree();

  const scale = useMemo(() => {
    const width = viewport.width;
    if (width < 6) return 0.62; // mobile portrait
    if (width < 10) return 0.8; // tablet
    return 1; // desktop
  }, [viewport.width]);

  return <group scale={scale}>{children}</group>;
}

interface SceneContentsProps {
  logoUrl: string;
  spinning: boolean;
}

function SceneContents({ logoUrl, spinning }: SceneContentsProps) {
  return (
    <ResponsiveSceneGroup>
      <Earth spinning={spinning} />
      <Satellites logoUrl={logoUrl} spinning={spinning} count={1} />
    </ResponsiveSceneGroup>
  );
}

function GlobalLogisticsScene({
  logoUrl,
  spinning = true,
}: GlobalLogisticsSceneProps) {
  return (
    <div className="relative w-full h-full">
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0.6, 8.5], fov: 45, near: 0.1, far: 200 }}
        gl={{ antialias: true, alpha: false }}
        onCreated={({ scene }) => {
          scene.background = new THREE.Color("#02040a");
          scene.fog = new THREE.FogExp2("#02040a", 0.035);
        }}
      >
        <Lights />
        <StarsBackground />

        <Suspense fallback={null}>
          <SceneContents logoUrl={logoUrl} spinning={spinning} />
        </Suspense>
        <OrbitControls
          enablePan={false}
          enableZoom={false}
          enableRotate={true}
        />
      </Canvas>
    </div>
  );
}

export default GlobalLogisticsScene;
