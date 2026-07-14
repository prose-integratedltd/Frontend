export interface GlobalLogisticsSceneProps {
  logoUrl: string;
  spinning?: boolean;
}

export interface OrbitData {
  /** Stable identifier used as the React key. */
  id: number;
  /** Distance from Earth's center. */
  radius: number;
  /** Tilt of the orbital plane around the X axis, in radians. */
  inclination: number;
  /** Rotation of the orbital plane around the Y axis, in radians. */
  longitude: number;
  /** Orbital angular speed, in radians per second. */
  speed: number;
  /** Initial angle along the orbit, in radians. */
  startAngle: number;
  /** Uniform scale applied to the logo plane. */
  logoScale: number;
  /** Self-rotation (spin) speed of the logo, in radians per second. */
  spinSpeed: number;
}
