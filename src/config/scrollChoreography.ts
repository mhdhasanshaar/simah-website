import {
  CameraPreset,
  DivisionId,
  FocusTargetId,
  Locale,
  Vec3Tuple,
} from './universeData';

export interface ScrollCameraKeyFrame {
  progress: number;
  position: Vec3Tuple;
  target: Vec3Tuple;
  veilOpacity: number;
  focusWorld: Exclude<FocusTargetId, 'universe'> | null;
}

/**
 * Right-half stage framing presets: positions each 3D sculpture comfortably inside
 * the right ~54% of the viewport so left-column editorial copy never covers the logos.
 */
export const WORLD_RIGHT_STAGE_PRESETS: Record<
  Exclude<FocusTargetId, 'universe'>,
  CameraPreset
> = {
  core: {
    position: { x: -1.65, y: 2.05, z: 10.8 },
    target: { x: -2.25, y: 1.25, z: 0.0 },
  },
  agency: {
    position: { x: -1.93, y: 0.95, z: 11.78 },
    target: { x: -7.84, y: 0.05, z: 4.39 },
  },
  studio: {
    position: { x: 1.85, y: 1.55, z: 10.9 },
    target: { x: 4.52, y: 0.65, z: 1.85 },
  },
  training: {
    position: { x: -1.7, y: 3.25, z: 4.34 },
    target: { x: -6.77, y: 2.55, z: -3.42 },
  },
  podcast: {
    position: { x: 1.85, y: 2.95, z: 4.95 },
    target: { x: 3.65, y: 2.25, z: -4.15 },
  },
};

/**
 * Spatial choreography curve guiding the 3D camera from the opening Hero
 * constellation, sweeping the SIMAH Core to the right of Who We Are, framing
 * each of the four division worlds cleanly in the right-hand stage window during
 * Our Worlds, and dimming smoothly behind Services, Works, and Let's Create.
 */
export const SCROLL_CAMERA_KEYFRAMES: readonly ScrollCameraKeyFrame[] = [
  {
    progress: 0.0,
    position: { x: 1.15, y: 3.25, z: 18.2 },
    target: { x: 0, y: 0.95, z: -0.2 },
    veilOpacity: 0.0,
    focusWorld: null,
  },
  {
    progress: 0.1,
    position: WORLD_RIGHT_STAGE_PRESETS.core.position,
    target: WORLD_RIGHT_STAGE_PRESETS.core.target,
    veilOpacity: 0.34,
    focusWorld: 'core',
  },
  {
    progress: 0.19,
    position: { x: 0.0, y: 7.4, z: 22.5 },
    target: { x: 0.0, y: -1.6, z: -2.0 },
    veilOpacity: 0.78,
    focusWorld: null,
  },
  {
    progress: 0.32,
    position: { x: 0.0, y: 7.1, z: 21.8 },
    target: { x: 0.0, y: -1.4, z: -1.8 },
    veilOpacity: 0.78,
    focusWorld: null,
  },
  {
    progress: 0.39,
    position: WORLD_RIGHT_STAGE_PRESETS.agency.position,
    target: WORLD_RIGHT_STAGE_PRESETS.agency.target,
    veilOpacity: 0.3,
    focusWorld: 'agency',
  },
  {
    progress: 0.48,
    position: WORLD_RIGHT_STAGE_PRESETS.studio.position,
    target: WORLD_RIGHT_STAGE_PRESETS.studio.target,
    veilOpacity: 0.28,
    focusWorld: 'studio',
  },
  {
    progress: 0.57,
    position: WORLD_RIGHT_STAGE_PRESETS.training.position,
    target: WORLD_RIGHT_STAGE_PRESETS.training.target,
    veilOpacity: 0.28,
    focusWorld: 'training',
  },
  {
    progress: 0.65,
    position: WORLD_RIGHT_STAGE_PRESETS.podcast.position,
    target: WORLD_RIGHT_STAGE_PRESETS.podcast.target,
    veilOpacity: 0.28,
    focusWorld: 'podcast',
  },
  {
    progress: 0.74,
    position: { x: -0.9, y: 5.3, z: 15.6 },
    target: { x: 0.4, y: 1.15, z: -0.3 },
    veilOpacity: 0.78,
    focusWorld: null,
  },
  {
    progress: 0.88,
    position: { x: 2.2, y: 3.8, z: 16.4 },
    target: { x: 0, y: 1.1, z: -0.2 },
    veilOpacity: 0.86,
    focusWorld: null,
  },
  {
    progress: 1.0,
    position: { x: -1.35, y: 2.05, z: 11.4 },
    target: { x: 1.1, y: 1.25, z: 0 },
    veilOpacity: 0.88,
    focusWorld: 'core',
  },
];

export interface InterpolatedScrollRig extends CameraPreset {
  world?: import('./universeData').DivisionId;
  heroBlend?: number;
  veilOpacity: number;
  focusWorld: Exclude<FocusTargetId, 'universe'> | null;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothStep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0 || 1)));
  return t * t * (3 - 2 * t);
}

/**
 * Evaluates the continuous 3D camera rig at normalized document scroll progress
 * in [0, 1]. Keeps sculpted logos consistently framed on the open right stage
 * opposite the left-side editorial column across both English and Arabic.
 */
export function evaluateScrollCameraRig(
  rawProgress: number,
  _locale: Locale,
  activeDivisionHighlight: DivisionId | null = null,
): InterpolatedScrollRig {
  const p = Math.max(0, Math.min(1, rawProgress));
  const frames = SCROLL_CAMERA_KEYFRAMES;

  let start = frames[0];
  let end = frames[frames.length - 1];

  for (let i = 0; i < frames.length - 1; i++) {
    if (p >= frames[i].progress && p <= frames[i + 1].progress) {
      start = frames[i];
      end = frames[i + 1];
      break;
    }
  }

  const localT = smoothStep(start.progress, end.progress, p);

  if (activeDivisionHighlight && p <= 0.72) {
    const stagePreset = WORLD_RIGHT_STAGE_PRESETS[activeDivisionHighlight];
    return {
      position: { ...stagePreset.position },
      target: { ...stagePreset.target },
      veilOpacity: 0.28,
      focusWorld: activeDivisionHighlight,
    };
  }

  return {
    heroBlend: 1 - smoothStep(0, 0.095, p),
    position: {
      x: lerp(start.position.x, end.position.x, localT),
      y: lerp(start.position.y, end.position.y, localT),
      z: lerp(start.position.z, end.position.z, localT),
    },
    target: {
      x: lerp(start.target.x, end.target.x, localT),
      y: lerp(start.target.y, end.target.y, localT),
      z: lerp(start.target.z, end.target.z, localT),
    },
    veilOpacity: lerp(start.veilOpacity, end.veilOpacity, localT),
    focusWorld: localT < 0.5 ? start.focusWorld : end.focusWorld,
  };
}
