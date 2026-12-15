export interface DiamondSweepGeometry {
  viewportWidth: number;
  viewportHeight: number;
  /** Square side length in px before 45-degree rotation */
  side: number;
  /** Corner radius in px (0 for crisp, sharp diamond edges) */
  borderRadius: number;
  /** Distance from center to each sharp diamond vertex (side / sqrt(2)) in px */
  tipHalfSpan: number;
  /** Starting center X offset (px from viewport center) outside top-right corner */
  startX: number;
  /** Starting center Y offset (px from viewport center, negative = upper-right) */
  startY: number;
  /** Ending center X offset (px from viewport center) outside bottom-left corner */
  endX: number;
  /** Ending center Y offset (px from viewport center, positive = lower-left) */
  endY: number;
  /** Max normalized progress offset |p - 0.5| around center where all 4 corners stay strictly covered */
  coverProgressRadius: number;
}

/** Target total duration in seconds (740ms — continuous single sweep in 600–800ms window) */
export const DIAMOND_SWEEP_DURATION_SEC = 0.74;

/** Sharp-edged diamond corner radius ratio (0 = razor-sharp 90° corners) */
export const DIAMOND_CORNER_RADIUS_RATIO = 0;

const SQRT2 = Math.SQRT2;
const OFFSCREEN_BUFFER_PX = 36;

/**
 * Evaluates whether a point (dx, dy) relative to the diamond center lies strictly
 * inside a square of side length `side` (and optional `borderRadius`) rotated 45 degrees.
 */
export function isPointInsideRotatedRoundedSquare(
  dx: number,
  dy: number,
  side: number,
  borderRadius: number,
  insetMarginPx = 0,
): boolean {
  const h = side * 0.5 - insetMarginPx;
  if (h <= 0) return false;
  const r = Math.max(0, Math.min(borderRadius, h));
  const inner = h - r;

  // Rotate (dx, dy) by -45deg into the square's axis-aligned local coordinates
  const u = Math.abs(dx + dy) / SQRT2;
  const v = Math.abs(dx - dy) / SQRT2;

  if (u > h || v > h) return false;
  if (r <= 0) return true;
  const qx = Math.max(u - inner, 0);
  const qy = Math.max(v - inner, 0);
  return qx * qx + qy * qy <= r * r + 1e-6;
}

/**
 * Returns true if all four corners of the viewport [-W/2, W/2] x [-H/2, H/2]
 * are strictly covered by the rotated diamond when its center is at (centerX, centerY).
 */
export function isViewportFullyCoveredByDiamond(
  viewportWidth: number,
  viewportHeight: number,
  side: number,
  borderRadius: number,
  centerX: number,
  centerY = 0,
  insetMarginPx = 2,
): boolean {
  const hw = viewportWidth * 0.5;
  const hh = viewportHeight * 0.5;
  const corners: readonly [number, number][] = [
    [-hw, -hh],
    [hw, -hh],
    [hw, hh],
    [-hw, hh],
  ];
  for (const [cx, cy] of corners) {
    if (
      !isPointInsideRotatedRoundedSquare(
        cx - centerX,
        cy - centerY,
        side,
        borderRadius,
        insetMarginPx,
      )
    ) {
      return false;
    }
  }
  return true;
}

/**
 * Computes exact sharp-edged diamond dimensions and diagonal corner-to-corner travel
 * bounds (entering from outside the top-right corner and exiting past the bottom-left
 * corner) for any desktop, tablet, or mobile viewport.
 */
export function computeDiamondSweepGeometry(
  rawViewportWidth: number,
  rawViewportHeight: number,
): DiamondSweepGeometry {
  const viewportWidth = Math.max(240, Math.round(rawViewportWidth));
  const viewportHeight = Math.max(240, Math.round(rawViewportHeight));

  // Minimum sharp square side to cover a W x H rectangle at 45° is (W + H) / sqrt(2).
  // Scale by 1.44 so all 4 corners remain covered across a comfortable dwell around center.
  const minSharpSide = (viewportWidth + viewportHeight) / SQRT2;
  const side = Math.ceil(
    Math.max(minSharpSide * 1.44, Math.max(viewportWidth, viewportHeight) * 1.46),
  );
  const borderRadius = Math.round(side * DIAMOND_CORNER_RADIUS_RATIO);

  // Exact half-diagonal distance from center to sharp vertex of a 45°-rotated square
  const tipHalfSpan = Math.ceil(side / SQRT2);

  // Diagonal entry aligned to the top-right corner (negative Y = upper-right)
  // so the sharp leading diamond vertex visibly pierces inward from the top-right corner
  // and exits smoothly through the bottom-left corner.
  const startY = -Math.round(viewportHeight * 0.52);
  // Guarantee zero overlap with top-right viewport corner (+W/2, -H/2) at t = 0:
  // |(W/2) - startX| + |(-H/2) - startY| > tipHalfSpan + buffer
  const topRightDeltaY = Math.abs(-viewportHeight * 0.5 - startY);
  const startX = Math.ceil(
    viewportWidth * 0.5 + tipHalfSpan + OFFSCREEN_BUFFER_PX - topRightDeltaY,
  );
  const endX = -startX;
  const endY = -startY;

  // Binary search max |p - 0.5| along the linear path where all 4 corners remain covered
  let lo = 0;
  let hi = 0.5;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) * 0.5;
    const sampleX = startX + (endX - startX) * (0.5 - mid);
    const sampleY = startY + (endY - startY) * (0.5 - mid);
    if (
      isViewportFullyCoveredByDiamond(
        viewportWidth,
        viewportHeight,
        side,
        borderRadius,
        sampleX,
        sampleY,
        4,
      )
    ) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  const coverProgressRadius = lo;

  return {
    viewportWidth,
    viewportHeight,
    side,
    borderRadius,
    tipHalfSpan,
    startX,
    startY,
    endX,
    endY,
    coverProgressRadius,
  };
}

/** Sine in-out easing matching GSAP's `sine.inOut` for continuous, controlled cruise */
export function sineInOutEase(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return -0.5 * (Math.cos(Math.PI * clamped) - 1);
}

/** Evaluates diamond center (x, y) offset (px from viewport center) at normalized time t in [0, 1] */
export function evaluateDiamondSweepPoint(
  geometry: DiamondSweepGeometry,
  normalizedTime: number,
): { x: number; y: number } {
  const eased = sineInOutEase(normalizedTime);
  return {
    x: geometry.startX + (geometry.endX - geometry.startX) * eased,
    y: geometry.startY + (geometry.endY - geometry.startY) * eased,
  };
}
