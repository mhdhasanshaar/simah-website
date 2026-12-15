import * as THREE from 'three';

export interface OrbitAngleConstraints {
  minPolarAngle: number;
  maxPolarAngle: number;
  minAzimuthAngle: number;
  maxAzimuthAngle: number;
  maxAzimuthSpread: number;
}

/**
 * Luxury exhibition OrbitControls constraints:
 * - Polar angles keep the camera comfortably above the obsidian stage floor
 *   and below the zenith so sculptures always retain strong studio silhouettes.
 * - Azimuth spread (±35°) lets visitors inspect 3D extrusion depth, chamfers,
 *   and parallax while preventing rotation behind the logos (no mirrored text).
 */
export const ORBIT_CONSTRAINT_DEFAULTS = {
  minPolarAngle: Math.PI * 0.28,
  maxPolarAngle: Math.PI * 0.6,
  maxAzimuthSpread: 0.62,
  dampingFactor: 0.06,
  minDistance: 3.5,
  maxDistance: 48,
} as const;

/**
 * Computes symmetric azimuth bounds centered on the camera's front-facing
 * horizontal angle relative to its orbit target.
 */
export function computeOrbitConstraintsForVantage(
  cameraPos: { x: number; y: number; z: number },
  targetPos: { x: number; y: number; z: number },
  spread: number = ORBIT_CONSTRAINT_DEFAULTS.maxAzimuthSpread,
): OrbitAngleConstraints {
  const dx = cameraPos.x - targetPos.x;
  const dz = cameraPos.z - targetPos.z;
  const baseAzimuth = Math.atan2(dx, dz);
  const clampedSpread = Math.min(Math.max(spread, 0.2), Math.PI * 0.42);

  return {
    minPolarAngle: ORBIT_CONSTRAINT_DEFAULTS.minPolarAngle,
    maxPolarAngle: ORBIT_CONSTRAINT_DEFAULTS.maxPolarAngle,
    minAzimuthAngle: baseAzimuth - clampedSpread,
    maxAzimuthAngle: baseAzimuth + clampedSpread,
    maxAzimuthSpread: clampedSpread,
  };
}

export function applyOrbitConstraints(
  controls: {
    minPolarAngle: number;
    maxPolarAngle: number;
    minAzimuthAngle: number;
    maxAzimuthAngle: number;
  },
  constraints: OrbitAngleConstraints,
): void {
  controls.minPolarAngle = constraints.minPolarAngle;
  controls.maxPolarAngle = constraints.maxPolarAngle;
  controls.minAzimuthAngle = constraints.minAzimuthAngle;
  controls.maxAzimuthAngle = constraints.maxAzimuthAngle;
}

export function clampVectorAzimuthDelta(
  cameraPos: THREE.Vector3,
  targetPos: THREE.Vector3,
  constraints: OrbitAngleConstraints,
): number {
  const az = Math.atan2(cameraPos.x - targetPos.x, cameraPos.z - targetPos.z);
  return THREE.MathUtils.clamp(
    az,
    constraints.minAzimuthAngle,
    constraints.maxAzimuthAngle,
  );
}
