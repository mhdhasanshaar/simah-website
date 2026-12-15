import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { LUXURY_EXTRUDE_DEFAULTS } from './svgGeometryBuilder.ts';

describe('SIMAH Luxury SVG Extrusion Defaults', () => {
  it('configures sleek chamfered bevels and high-precision curve segments', () => {
    assert.equal(LUXURY_EXTRUDE_DEFAULTS.bevelEnabled, true);
    assert.equal(LUXURY_EXTRUDE_DEFAULTS.bevelThickness, 0.04);
    assert.equal(LUXURY_EXTRUDE_DEFAULTS.bevelSize, 0.03);
    assert.equal(LUXURY_EXTRUDE_DEFAULTS.bevelSegments, 5);
    assert.equal(LUXURY_EXTRUDE_DEFAULTS.curveSegments, 24);
  });
});
