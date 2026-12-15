import * as THREE from 'three';

export interface NeuralStreamSpec {
  id: string;
  baseRadius: number;
  radialHarmonicAmp: number;
  radialHarmonicFreq: number;
  verticalWaveAmp: number;
  verticalWaveFreq: number;
  phase: number;
  tiltX: number;
  tiltY: number;
  tiltZ: number;
  rotSpeedX: number;
  rotSpeedY: number;
  rotSpeedZ: number;
  tubeRadius: number;
  pulseSpeed: number;
  pulseOffset: number;
  colorHex: string;
  pulseColorHex: string;
}

/**
 * Six smooth, organically sculpted 3D orbital energy streams wrapping gracefully
 * around the central SIMAH emblem on staggered tilted axes inside the orb.
 */
export const LIVING_NEURAL_STREAM_SPECS: readonly NeuralStreamSpec[] = [
  {
    id: 'stream-equator-gold',
    baseRadius: 1.98,
    radialHarmonicAmp: 0.13,
    radialHarmonicFreq: 2,
    verticalWaveAmp: 0.26,
    verticalWaveFreq: 2,
    phase: 0.0,
    tiltX: 0.34,
    tiltY: 0.18,
    tiltZ: -0.24,
    rotSpeedX: 0.0055,
    rotSpeedY: 0.012,
    rotSpeedZ: 0.0038,
    tubeRadius: 0.0095,
    pulseSpeed: 0.035,
    pulseOffset: 0.08,
    colorHex: '#a54bd4',
    pulseColorHex: '#E5C158',
  },
  {
    id: 'stream-meridian-violet',
    baseRadius: 2.08,
    radialHarmonicAmp: 0.14,
    radialHarmonicFreq: 3,
    verticalWaveAmp: 0.3,
    verticalWaveFreq: 2,
    phase: 1.05,
    tiltX: -0.68,
    tiltY: 0.42,
    tiltZ: 0.56,
    rotSpeedX: -0.007,
    rotSpeedY: 0.009,
    rotSpeedZ: -0.0045,
    tubeRadius: 0.0088,
    pulseSpeed: 0.029,
    pulseOffset: 0.37,
    colorHex: '#b458df',
    pulseColorHex: '#f5d47a',
  },
  {
    id: 'stream-diagonal-orchid',
    baseRadius: 1.9,
    radialHarmonicAmp: 0.12,
    radialHarmonicFreq: 2,
    verticalWaveAmp: 0.24,
    verticalWaveFreq: 3,
    phase: 2.1,
    tiltX: 0.92,
    tiltY: -0.35,
    tiltZ: -0.72,
    rotSpeedX: 0.0048,
    rotSpeedY: -0.0105,
    rotSpeedZ: 0.006,
    tubeRadius: 0.0085,
    pulseSpeed: 0.04,
    pulseOffset: 0.62,
    colorHex: '#8d36bc',
    pulseColorHex: '#e99ed4',
  },
  {
    id: 'stream-polar-champagne',
    baseRadius: 2.16,
    radialHarmonicAmp: 0.11,
    radialHarmonicFreq: 3,
    verticalWaveAmp: 0.22,
    verticalWaveFreq: 2,
    phase: 3.14,
    tiltX: 1.24,
    tiltY: 0.52,
    tiltZ: 0.28,
    rotSpeedX: -0.004,
    rotSpeedY: 0.008,
    rotSpeedZ: 0.0072,
    tubeRadius: 0.009,
    pulseSpeed: 0.031,
    pulseOffset: 0.19,
    colorHex: '#c89b44',
    pulseColorHex: '#fff0bf',
  },
  {
    id: 'stream-counter-plum',
    baseRadius: 2.02,
    radialHarmonicAmp: 0.13,
    radialHarmonicFreq: 2,
    verticalWaveAmp: 0.28,
    verticalWaveFreq: 3,
    phase: 4.2,
    tiltX: -1.08,
    tiltY: -0.48,
    tiltZ: 0.88,
    rotSpeedX: 0.0065,
    rotSpeedY: -0.0085,
    rotSpeedZ: -0.0052,
    tubeRadius: 0.0082,
    pulseSpeed: 0.036,
    pulseOffset: 0.78,
    colorHex: '#9d43c9',
    pulseColorHex: '#E5C158',
  },
  {
    id: 'stream-crown-rose',
    baseRadius: 2.22,
    radialHarmonicAmp: 0.1,
    radialHarmonicFreq: 3,
    verticalWaveAmp: 0.2,
    verticalWaveFreq: 2,
    phase: 5.25,
    tiltX: 0.54,
    tiltY: -0.78,
    tiltZ: -1.12,
    rotSpeedX: -0.0052,
    rotSpeedY: 0.011,
    rotSpeedZ: 0.0042,
    tubeRadius: 0.008,
    pulseSpeed: 0.032,
    pulseOffset: 0.51,
    colorHex: '#be75b8',
    pulseColorHex: '#f4d990',
  },
];

/**
 * Generates smooth closed 3D harmonic loop control points for a CatmullRomCurve3
 * that wraps gracefully around the SIMAH core emblem without jagged corners.
 */
export function buildLivingNeuralCurvePoints(
  spec: NeuralStreamSpec,
  pointCount = 16,
): THREE.Vector3[] {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i < pointCount; i++) {
    const theta = (i / pointCount) * Math.PI * 2;
    const r =
      spec.baseRadius +
      Math.sin(theta * spec.radialHarmonicFreq + spec.phase) *
        spec.radialHarmonicAmp;
    const y =
      Math.cos(theta * spec.verticalWaveFreq + spec.phase * 1.3) *
      spec.verticalWaveAmp;
    pts.push(new THREE.Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r));
  }
  return pts;
}

export function buildLivingNeuralCurve(
  spec: NeuralStreamSpec,
): THREE.CatmullRomCurve3 {
  return new THREE.CatmullRomCurve3(
    buildLivingNeuralCurvePoints(spec, 16),
    true,
    'centripetal',
    0.5,
  );
}
