import { MathUtils, PerspectiveCamera, Vector3 } from 'three';
import { getWorldSpec, UNIVERSE_CAMERA_PRESET, type DivisionId } from '../../config/universeData';

export const HERO_FOV = 36;
const core = getWorldSpec('core').position;

interface HeroBounds {
  copyLeft: number;
  copyTop: number;
  heroHeight: number;
  headerHeight: number;
  chapterRight?: number;
  aboutRight?: number;
  orbit?: OrbitBounds;
}

interface OrbitBounds { left: number; top: number; width: number; height: number }

/** The chapter cards change columns independently of the hero. Size the tilted
 * 2.15-unit orbits and their badges for the shallowest camera stop. */
export function frameChapters(width: number, height: number, headerHeight: number,
  chapterRight = width < 1024 ? width : width * .43, aboutRight = chapterRight, orbit?: OrbitBounds) {
  const stacked = chapterRight > width * .7;
  const stackedAbout = aboutRight > width * .7;
  const halfStage = stacked ? width / 2 : Math.max(1, (width - chapterRight) / 2);
  const radius = Math.max(1, halfStage - Math.max(12, halfStage * .12));
  const halfHeight = Math.max(1, (.43 * height - headerHeight) / 2);
  return {
    offsetX: orbit ? (width - orbit.width) / 2 - orbit.left : stacked ? 0 : -chapterRight / 2,
    offsetY: orbit ? (height - orbit.height) / 2 - orbit.top :
      stacked ? height / 2 - headerHeight - halfHeight : height < 540 ? -headerHeight / 2 : 0,
    scale: orbit ? Math.min(1.12, 1.15 * orbit.width / height, 1.42 * orbit.height / height) :
      Math.min(1, 2.1 * radius / height, stacked ? 2.65 * Math.max(1, halfHeight - 10) / height : 1),
    coreOffsetX: stackedAbout ? 0 : -aboutRight / 2,
    coreScale: Math.min(.9, .93 * (stackedAbout ? width : width - aboutRight) / height),
  };
}

/** Fit the complete orbits into the space left by the Arabic copy. Called on
 * layout changes only. The fixed canvas can be taller than the visible hero. */
export function frameHero(width: number, height: number, bounds: HeroBounds) {
  const { copyLeft, copyTop, heroHeight, headerHeight } = bounds;
  const stacked = copyLeft < width * .25;
  const visibleHeight = Math.min(height, heroHeight);
  const gutter = Math.max(12, Math.min(width, visibleHeight) * .026);
  const top = headerHeight + 12;
  const bottom = stacked
    ? Math.min(copyTop - 16, visibleHeight * .56)
    : visibleHeight - gutter;
  const centerY = stacked ? (top + bottom) / 2 : Math.max(visibleHeight * .47, (top + bottom) / 2 - 28);
  const halfHeight = Math.max(1, Math.min(centerY - top, bottom - centerY, visibleHeight * .38));
  const right = stacked ? width : Math.min(width * .5, copyLeft);
  const halfWidth = Math.max(1, Math.min(right / 2 - gutter, halfHeight * 1.55));
  const centerX = stacked ? width / 2 : right - gutter - halfWidth;

  const { position, target } = UNIVERSE_CAMERA_PRESET;
  const camera = new PerspectiveCamera(HERO_FOV, width / height, .1, 180);
  camera.position.copy(position);
  camera.lookAt(target.x, target.y, target.z);
  camera.updateMatrixWorld();
  const origin = new Vector3().copy(core).applyMatrix4(camera.matrixWorldInverse);
  const distance = -origin.z;
  const unit = height * camera.projectionMatrix.elements[5] / (2 * distance);
  const radius = Math.min(halfWidth * .33, halfHeight * .37, unit * 1.58);
  const gapX = halfWidth - radius;
  const gapY = halfHeight - radius * .84;
  const coreRadius = Math.max(.001, Math.min(halfWidth * .85, halfHeight * .88, unit * 3.39,
    Math.hypot(gapX, gapY) - radius * .91 - Math.min(10, radius * .16)));

  // Keep the upper and lower rows on separate depth planes. They stay clear
  // of the sphere in projection and cast distinct pools of light on the floor.
  const satellites = {} as Record<DivisionId, { position: Vector3; scale: number }>;
  for (const id of ['agency', 'studio', 'training', 'podcast'] as const) {
    const { x, z } = getWorldSpec(id).position;
    const row = Math.sign(z);
    const depth = 1 - row * .07;
    const point = origin.clone();
    point.x += Math.sign(x) * gapX / unit;
    point.y -= row * gapY / unit;
    satellites[id] = {
      position: point.multiplyScalar(depth).applyMatrix4(camera.matrixWorld),
      scale: depth * radius / (2.55 * unit),
    };
  }

  return {
    stacked, satellites,
    chapters: frameChapters(width, height, headerHeight, bounds.chapterRight, bounds.aboutRight, bounds.orbit),
    offsetX: width / 2 + origin.x * unit - centerX,
    offsetY: height / 2 - origin.y * unit - centerY,
    coreScale: coreRadius / (3.16 * unit),
    divisionScale: Math.min(1.53, halfWidth / (2.72 * unit), halfHeight / (2.14 * unit)),
  };
}

// Both renderers sample the same eased scroll position in either direction.
export function homeMarkOpacity(dock: number) {
  return MathUtils.smoothstep(dock, .28, .71);
}

/** On a split screen, rise on the empty side before travelling along the
 * header. Stacked heroes and the agency's right-hand stage have a clear path. */
export function dockProgress(t: number, crossCopy: boolean) {
  const rise = MathUtils.smoothstep(t, 0, crossCopy ? .7 : .88);
  const travel = crossCopy
    ? .1 * rise + .9 * MathUtils.smoothstep(t, .46, 1)
    : MathUtils.smoothstep(t, 0, 1);
  return { rise, travel, shrink: MathUtils.smoothstep(t, 0, crossCopy ? .67 : .9) };
}
