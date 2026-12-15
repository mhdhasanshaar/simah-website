import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ORBIT_CONSTRAINT_DEFAULTS,
  computeOrbitConstraintsForVantage,
} from './orbitConstraints';

test('OrbitControls polar limits stay above floor and below zenith', () => {
  assert.ok(ORBIT_CONSTRAINT_DEFAULTS.minPolarAngle > 0.4);
  assert.ok(ORBIT_CONSTRAINT_DEFAULTS.maxPolarAngle < Math.PI * 0.68);
  assert.ok(
    ORBIT_CONSTRAINT_DEFAULTS.minPolarAngle <
      ORBIT_CONSTRAINT_DEFAULTS.maxPolarAngle,
  );
});

test('OrbitControls azimuth bounds prevent rotating behind front-facing logos', () => {
  const universeBounds = computeOrbitConstraintsForVantage(
    { x: 1.15, y: 3.25, z: 18.2 },
    { x: 0, y: 0.95, z: -0.2 },
  );
  const halfSpan =
    (universeBounds.maxAzimuthAngle - universeBounds.minAzimuthAngle) / 2;

  assert.ok(halfSpan <= 0.65, 'Half-span must stay well below 90° (PI/2)');
  assert.ok(halfSpan >= 0.45, 'Half-span should allow smooth 3D parallax');
  assert.ok(universeBounds.minAzimuthAngle > -Math.PI / 2);
  assert.ok(universeBounds.maxAzimuthAngle < Math.PI / 2);

  // Division angled toward the center (e.g. Agency on the left) centers around its front camera angle
  const agencyBounds = computeOrbitConstraintsForVantage(
    { x: -3.8, y: 0.57, z: 9.7 },
    { x: -5.85, y: -0.4, z: 3.45 },
  );
  const agencyCenter =
    (agencyBounds.minAzimuthAngle + agencyBounds.maxAzimuthAngle) / 2;
  assert.ok(
    Math.abs(agencyCenter - Math.atan2(2.05, 6.25)) < 1e-6,
    'Azimuth window must center on the focused sculpture front normal',
  );
});

test('OrbitControls maxDistance allows full 2.5x camera zoom-out', () => {
  const defaultDist = Math.hypot(1.15, 3.25 - 0.95, 18.2 - -0.2);
  assert.ok(
    ORBIT_CONSTRAINT_DEFAULTS.maxDistance >= defaultDist * 2.5,
    `Expected maxDistance (${ORBIT_CONSTRAINT_DEFAULTS.maxDistance}) >= 2.5x default distance (${(defaultDist * 2.5).toFixed(1)})`,
  );
});

