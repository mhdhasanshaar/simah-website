import { WORLD_SPECS } from './universeData';
import type {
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

// Follow the perimeter of the 3D constellation instead of crossing its centre.
export const WORLD_ROUTE = ['agency', 'training', 'podcast', 'studio'] as const;
const WORLD_STOPS = [.39, .48, .57, .65] as const;

export interface ScrollStop { y: number; progress: number }

interface SectionBounds { top: number; height: number }

// Move beside the agency card first, then rise into the header. The same
// curve applies if the user scrolls before the lower sections have mounted.
export function agencyStageAtScroll(distance: number, span: number, height: number) {
  if (span <= 0 || height <= 0) return 0;
  const clamp = (t: number) => Math.max(0, Math.min(1, t));
  const dock = Math.min(height * .82, span * .52);
  const dockStart = span - dock;
  const crossing = Math.min(height * .72, dockStart * .86);
  const stage = .8 * clamp(distance / crossing)
    + .2 * clamp((distance - crossing) / (dockStart - crossing))
    + clamp((distance - dockStart) / dock);
  return Math.round(stage * 500) / 500;
}

export function homeScrollStops(
  about: SectionBounds, numbers: SectionBounds, cards: (SectionBounds | number)[], worlds: SectionBounds,
  contactTop: number, end: number, height: number, stacked: boolean, pinnedHeight = 0,
): ScrollStop[] {
  // Pinned stops are absolute scroll targets. In the static list each card
  // still has a separate bounding box.
  const cardStop = (card: SectionBounds | number) => typeof card === 'number' ? card : stacked
    ? card.top - Math.min(.49 * height, Math.max(.43 * height, .65 * height - card.height / 2))
    : card.top + card.height / 2 - (height < 540 ? height / 2 + 24 : .49 * height);
  const positions = [
    0,
    about.top + about.height / 2 - height * 0.5,
    numbers.top + numbers.height * 0.18 - height * 0.5,
    numbers.top + numbers.height * 0.86 - height * 0.5,
    ...cards.map(cardStop),
    worlds.top + worlds.height + height * 0.12,
    contactTop - height * 0.65,
    end,
  ];
  let last = -1;
  const stops = SCROLL_CAMERA_KEYFRAMES.map(({ progress }, i) => {
    last = Math.max(last + 1, positions[i]);
    return { y: last, progress };
  });
  // Hold the final logo until the sticky stage actually starts to leave.
  if (pinnedHeight) {
    const release = worlds.top + worlds.height - pinnedHeight;
    const final = stops.findIndex(stop => stop.progress === WORLD_STOPS[WORLD_STOPS.length - 1]);
    if (release > stops[final].y && release < stops[final + 1].y) {
      stops.splice(final + 1, 0, {y: release, progress: stops[final].progress});
    }
  }
  return stops;
}

// If the visitor stops between two logos, finish the turn without moving the
// page. Only the camera settles, so scrolling can reverse at any time.
export function nearestWorldStop(progress: number): number | null {
  if (progress < WORLD_STOPS[0] || progress > WORLD_STOPS[WORLD_STOPS.length - 1]) return null;
  return WORLD_STOPS.reduce((nearest, stop) =>
    Math.abs(progress - nearest) <= Math.abs(progress - stop) ? nearest : stop);
}

// Interpolate from absolute scroll position so reversing follows exactly the same path.
export function progressAtScroll(stops: ScrollStop[], y: number): number {
  for (let i = 1; i < stops.length; i++) {
    const a = stops[i - 1], b = stops[i];
    if (y <= b.y) {
      const t = Math.max(0, (y - a.y) / Math.max(1, b.y - a.y));
      return lerp(a.progress, b.progress, t);
    }
  }
  return stops[stops.length - 1].progress;
}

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
  ...WORLD_ROUTE.map((id, i) => ({
    progress: WORLD_STOPS[i],
    ...WORLD_RIGHT_STAGE_PRESETS[id],
    veilOpacity: 0.28,
    focusWorld: id,
  })),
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
  aboutBlend?: number;
  chapterBlend?: number;
  agencyShift?: number;
  sceneDock?: number;
  sceneDepth?: number;
  stackedTarget?: Vec3Tuple;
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

  // Pause briefly at each logo. Pull back between worlds to clear the foreground orbits.
  const betweenWorlds = start.progress >= 0.39 && end.progress <= 0.65;
  const edge = betweenWorlds ? (end.progress - start.progress) * 0.20 : 0;
  const localT = smoothStep(start.progress + edge, end.progress - edge, p);
  const arc = betweenWorlds ? 4 * localT * (1 - localT) : 0;

  if (activeDivisionHighlight && p <= 0.72) {
    const stagePreset = WORLD_RIGHT_STAGE_PRESETS[activeDivisionHighlight];
    return {
      position: { ...stagePreset.position },
      target: { ...stagePreset.target },
      veilOpacity: 0.28,
      focusWorld: activeDivisionHighlight,
    };
  }

  const stackedTarget = (frame: ScrollCameraKeyFrame) =>
    frame.focusWorld
      ? WORLD_SPECS.find(world => world.id === frame.focusWorld)!.position
      : frame.target;
  const from = stackedTarget(start), to = stackedTarget(end);
  return {
    stackedTarget: {
      x: lerp(from.x, to.x, localT),
      y: lerp(from.y, to.y, localT),
      z: lerp(from.z, to.z, localT),
    },
    chapterBlend: smoothStep(0.32, 0.39, p) * (1 - smoothStep(0.65, 0.74, p)),
    aboutBlend: smoothStep(0, .1, p) * (1 - smoothStep(.1, .19, p)),
    heroBlend: 1 - smoothStep(0, 0.095, p),
    position: {
      x: lerp(start.position.x, end.position.x, localT),
      y: lerp(start.position.y, end.position.y, localT) + arc * 0.65,
      z: lerp(start.position.z, end.position.z, localT) + arc * 1.8,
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
