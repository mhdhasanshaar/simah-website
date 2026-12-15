import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  LIVING_NEURAL_STREAM_SPECS,
  buildLivingNeuralCurve,
  buildLivingNeuralCurvePoints,
} from './neuralCoreGeometry.ts';
import {
  UNIVERSE_PARTICLE_COUNTS,
  UNIVERSE_PARTICLE_STYLE,
} from './buildUniverseParticles.ts';

describe('SIMAH Living Neural Core Filaments', () => {
  it('defines 5 to 7 smooth continuous closed 3D curved orbital streams on distinct tilted axes', () => {
    assert.ok(
      LIVING_NEURAL_STREAM_SPECS.length >= 5 &&
        LIVING_NEURAL_STREAM_SPECS.length <= 7,
      `Expected 5-7 neural streams, got ${LIVING_NEURAL_STREAM_SPECS.length}`,
    );

    const uniqueAxes = new Set(
      LIVING_NEURAL_STREAM_SPECS.map(
        (s) => `${s.tiltX.toFixed(2)},${s.tiltY.toFixed(2)},${s.tiltZ.toFixed(2)}`,
      ),
    );
    assert.equal(uniqueAxes.size, LIVING_NEURAL_STREAM_SPECS.length);

    for (const spec of LIVING_NEURAL_STREAM_SPECS) {
      const pts = buildLivingNeuralCurvePoints(spec, 16);
      assert.equal(pts.length, 16);
      const curve = buildLivingNeuralCurve(spec);
      assert.equal(curve.closed, true);

      // Every sampled point stays cleanly outside the central emblem core (>1.55) and inside the 2.68 crystal orb (<2.55)
      for (let i = 0; i <= 24; i++) {
        const p = curve.getPointAt(i / 24);
        const r = p.length();
        assert.ok(
          r > 1.55 && r < 2.55,
          `Stream ${spec.id} radius ${r.toFixed(2)} out of safe cavity bounds`,
        );
      }

      // Calm luxury pacing ceilings (prevents fast distracting flickering/pulsing)
      assert.ok(
        spec.pulseSpeed > 0 && spec.pulseSpeed <= 0.05,
        `Stream ${spec.id} pulseSpeed ${spec.pulseSpeed} should stay calm (<= 0.05)`,
      );
      assert.ok(
        Math.abs(spec.rotSpeedX) <= 0.015 &&
          Math.abs(spec.rotSpeedY) <= 0.015 &&
          Math.abs(spec.rotSpeedZ) <= 0.015,
        `Stream ${spec.id} rotation speeds should remain serene (<= 0.015)`,
      );
    }
  });

  it('maintains subtle refined brand-colored ambient particles (120-150 count, 0.35-0.45 opacity, #972587 & #E5C158)', () => {
    const totalGpu =
      UNIVERSE_PARTICLE_COUNTS.gpu.primary + UNIVERSE_PARTICLE_COUNTS.gpu.fine;
    const totalSoftware =
      UNIVERSE_PARTICLE_COUNTS.software.primary +
      UNIVERSE_PARTICLE_COUNTS.software.fine;

    assert.ok(
      totalGpu >= 120 && totalGpu <= 150,
      `GPU particle count ${totalGpu} should be in [120, 150]`,
    );
    assert.ok(
      totalSoftware >= 120 && totalSoftware <= 150,
      `Software particle count ${totalSoftware} should be in [120, 150]`,
    );
    assert.equal(UNIVERSE_PARTICLE_STYLE.purpleHex.toLowerCase(), '#972587');
    assert.equal(UNIVERSE_PARTICLE_STYLE.goldHex.toLowerCase(), '#e5c158');
    assert.ok(
      UNIVERSE_PARTICLE_STYLE.primaryOpacity >= 0.35 &&
        UNIVERSE_PARTICLE_STYLE.primaryOpacity <= 0.45,
    );
    assert.ok(
      UNIVERSE_PARTICLE_STYLE.fineOpacity >= 0.35 &&
        UNIVERSE_PARTICLE_STYLE.fineOpacity <= 0.45,
    );
    assert.ok(UNIVERSE_PARTICLE_STYLE.primarySize <= 0.28);
    assert.ok(UNIVERSE_PARTICLE_STYLE.fineSize <= 0.18);
  });
});
