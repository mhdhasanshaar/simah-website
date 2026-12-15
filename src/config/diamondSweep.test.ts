import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DIAMOND_SWEEP_DURATION_SEC,
  computeDiamondSweepGeometry,
  evaluateDiamondSweepPoint,
  isPointInsideRotatedRoundedSquare,
  isViewportFullyCoveredByDiamond,
} from './diamondSweep';

const VIEWPORTS = [
  { name: 'desktop-1440x900', width: 1440, height: 900 },
  { name: 'ultrawide-2560x1080', width: 2560, height: 1080 },
  { name: 'tablet-768x1024', width: 768, height: 1024 },
  { name: 'mobile-390x844', width: 390, height: 844 },
  { name: 'small-mobile-360x640', width: 360, height: 640 },
] as const;

test('SIMAH Diamond Sweep duration stays within the 600–800ms target range', () => {
  assert.ok(
    DIAMOND_SWEEP_DURATION_SEC >= 0.6 && DIAMOND_SWEEP_DURATION_SEC <= 0.8,
    `Duration ${DIAMOND_SWEEP_DURATION_SEC}s outside 0.6–0.8s range`,
  );
});

test('sharp diamond enters diagonally from top-right corner, covers 100% across center, and exits bottom-left corner', () => {
  for (const vp of VIEWPORTS) {
    const geo = computeDiamondSweepGeometry(vp.width, vp.height);

    // Sharp corners only (no rounding)
    assert.equal(geo.borderRadius, 0, `${vp.name}: diamond corners must be sharp`);

    // Diagonal corner-to-corner trajectory (top-right -> bottom-left)
    assert.ok(geo.startX > 0 && geo.startY < 0, `${vp.name}: must start outside top-right corner`);
    assert.ok(geo.endX < 0 && geo.endY > 0, `${vp.name}: must exit beyond bottom-left corner`);

    // At t = 0, no viewport corner may be touched by the diamond
    const startPt = evaluateDiamondSweepPoint(geo, 0);
    const hw = vp.width * 0.5;
    const hh = vp.height * 0.5;
    for (const [cx, cy] of [
      [-hw, -hh],
      [hw, -hh],
      [hw, hh],
      [-hw, hh],
    ]) {
      assert.equal(
        isPointInsideRotatedRoundedSquare(
          cx - startPt.x,
          cy - startPt.y,
          geo.side,
          geo.borderRadius,
        ),
        false,
        `${vp.name}: diamond overlaps viewport corner (${cx},${cy}) at t=0`,
      );
    }

    // At t = 1, no viewport corner may remain touched by the diamond
    const endPt = evaluateDiamondSweepPoint(geo, 1);
    for (const [cx, cy] of [
      [-hw, -hh],
      [hw, -hh],
      [hw, hh],
      [-hw, hh],
    ]) {
      assert.equal(
        isPointInsideRotatedRoundedSquare(
          cx - endPt.x,
          cy - endPt.y,
          geo.side,
          geo.borderRadius,
        ),
        false,
        `${vp.name}: diamond still overlaps viewport corner (${cx},${cy}) at t=1`,
      );
    }

    // Across continuous center dwell [0.46, 0.54], all 4 viewport corners stay strictly covered
    assert.ok(
      geo.coverProgressRadius > 0.05,
      `${vp.name}: coverProgressRadius=${geo.coverProgressRadius} too narrow for flash-free swap`,
    );
    for (const sampleT of [0.46, 0.48, 0.5, 0.52, 0.54]) {
      const pt = evaluateDiamondSweepPoint(geo, sampleT);
      assert.equal(
        isViewportFullyCoveredByDiamond(
          vp.width,
          vp.height,
          geo.side,
          geo.borderRadius,
          pt.x,
          pt.y,
        ),
        true,
        `${vp.name}: viewport not fully covered at t=${sampleT} (center=${pt.x.toFixed(1)},${pt.y.toFixed(1)})`,
      );
    }
  }
});
