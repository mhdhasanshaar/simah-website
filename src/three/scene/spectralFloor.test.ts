import assert from 'node:assert/strict';
import test from 'node:test';
import { Group, InstancedMesh, PerspectiveCamera, ShaderMaterial, Vector2 } from 'three';
import { createSpectralFloor, FLOOR_Y } from './spectralFloor';

test('the floor follows the pointer and selected sculpture, clearing hidden shadows and motion', () => {
  const root = new Group();
  const camera = new PerspectiveCamera(36, 1, .1, 100);
  camera.position.set(0, 4, 10);
  camera.lookAt(0, FLOOR_Y, 0);
  camera.updateMatrixWorld();
  const core = new Group(), studio = new Group();
  studio.position.set(3, 1, 2);
  let fullCount = 0;
  for (const compact of [false, true]) {
    const floor = createSpectralFloor(root, [{id: 'core', group: core}, {id: 'studio', group: studio}], compact);
    const tiles = root.getObjectByName('spectral-floor');
    assert.ok(tiles instanceof InstancedMesh && tiles.material instanceof ShaderMaterial);
    assert.ok(tiles.count > 0);
    if (compact) assert.ok(tiles.count < fullCount);
    else fullCount = tiles.count;
    const uniforms = tiles.material.uniforms;
    const pointer = new Vector2(0, 0);
    core.visible = true;
    floor.update(1, .1, 'core', null, 1, true, camera, pointer, 1);
    assert.ok(uniforms.cursor.value.length() < 1e-5);
    assert.ok(uniforms.pressure.value > 0 && uniforms.pressure.value < 1);
    assert.ok(uniforms.contacts.value[0].w > 0);
    core.visible = false;
    floor.update(2, .1, 'core', 'studio', 1, true, camera, pointer, 1);
    assert.equal(uniforms.contacts.value[0].w, 0);
    assert.ok(uniforms.focus.value.x > 0 && uniforms.focus.value.x < 3);
    assert.ok(uniforms.cursor.value.x > uniforms.trail.value.x);
    floor.update(3, .1, 'studio', 'studio', 1, false, camera, pointer, 1);
    for (const name of ['clock', 'motion', 'activity', 'pressure']) assert.equal(uniforms[name].value, 0);
    floor.update(4, .1, 'studio', null, 0, true, camera, null, 1);
    assert.equal(tiles.visible, false);
    floor.dispose();
    assert.equal(root.children.length, 0);
  }
});
