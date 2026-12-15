import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  LIGHTING_PRESETS,
  UNIVERSE_CAMERA_PRESET,
  WORLD_SPECS,
  computeDepthSpread,
  computeMinimumWorldClearance,
  getCameraPresetForTarget,
  getServiceById,
  getWorldSpec,
} from './universeData.ts';

describe('SIMAH Universe Spatial Configuration & Orbital Services', () => {
  it('defines dominant SIMAH Core plus 4 divisions with generous 3D clearance and real Z-depth spread', () => {
    assert.equal(WORLD_SPECS.length, 5);
    const ids = WORLD_SPECS.map((w) => w.id);
    assert.deepEqual(ids, ['core', 'agency', 'studio', 'training', 'podcast']);

    const minClearance = computeMinimumWorldClearance();
    assert.ok(
      minClearance >= 5.0,
      `Expected >= 5.0 units clearance between worlds, got ${minClearance.toFixed(2)}`,
    );

    const depthSpread = computeDepthSpread();
    assert.ok(
      depthSpread >= 7.0,
      `Expected genuine 3D Z-depth spread >= 7.0 units, got ${depthSpread.toFixed(2)}`,
    );
  });

  it('provides verified orbiting services (3-5) with bilingual names and summaries for every division', () => {
    for (const world of WORLD_SPECS) {
      if (world.id === 'core') {
        assert.equal(world.services.length, 0);
        continue;
      }
      assert.ok(
        world.services.length >= 3 && world.services.length <= 5,
        `Division ${world.id} should have 3-5 orbiting services`,
      );
      for (const srv of world.services) {
        assert.equal(srv.divisionId, world.id);
        assert.ok(srv.name.en.length > 0 && srv.name.ar.length > 0);
        assert.ok(srv.summary.en.length > 10 && srv.summary.ar.length > 10);
        assert.deepEqual(getServiceById(srv.id), srv);
      }
    }
    assert.equal(getServiceById('non-existent'), null);
  });

  it('computes valid cinematic camera presets and lighting configs', () => {
    const uni = getCameraPresetForTarget('universe');
    assert.deepEqual(uni, UNIVERSE_CAMERA_PRESET);

    for (const world of WORLD_SPECS) {
      const preset = getCameraPresetForTarget(world.id);
      const dist = Math.hypot(
        preset.position.x - preset.target.x,
        preset.position.y - preset.target.y,
        preset.position.z - preset.target.z,
      );
      assert.ok(
        dist >= 4.5 && dist <= 8.2,
        `Camera distance for ${world.id} should frame sculpture + orbiting services cleanly (got ${dist.toFixed(2)})`,
      );
      const found = getWorldSpec(world.id);
      assert.ok(found.materialNotes.en.length > 10 && found.materialNotes.ar.length > 10);
    }

    for (const preset of Object.values(LIGHTING_PRESETS)) {
      assert.ok(preset.exposure > 0.8 && preset.exposure < 2.0);
      assert.ok(preset.keyIntensity > 1.5);
    }
  });
});
