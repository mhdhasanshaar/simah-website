import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { WORLD_SPECS } from '../../config/universeData';
import { buildServiceOrbitSystem } from './buildServiceOrbits';

test('all services follow their rendered ring for a full revolution and pause on focus', () => {
  for (const spec of WORLD_SPECS.filter(w => w.id !== 'core')) {
    const orbit = buildServiceOrbitSystem(spec, () => new THREE.Texture());
    const plane = orbit.group.children[0];
    const ring = plane.children[0] as THREE.Mesh<THREE.RingGeometry>;
    const { innerRadius, outerRadius } = ring.geometry.parameters;
    const radius = (innerRadius + outerRadius) / 2;
    assert.equal(orbit.hitProxies.length, spec.services.length);
    for (let frame = 0; frame < 4000; frame++) {
      orbit.update(frame / 20, 0.05, true);
      for (const hit of orbit.hitProxies) {
        const node = hit.parent!;
        assert.equal(node.parent, plane);
        assert.equal(node.position.y, 0);
        assert.ok(Math.abs(node.position.length() - radius) < 1e-8);
      }
    }
    const hit = orbit.hitProxies[0];
    const pos = hit.parent!.position.clone();
    orbit.setInteraction(hit.userData.serviceId, null);
    orbit.update(201, 0.05, true);
    assert.ok(pos.equals(hit.parent!.position));
    orbit.setInteraction(null, null);
    orbit.update(202, 0.05, false);
    assert.ok(pos.equals(hit.parent!.position));
    orbit.dispose();
  }
});

test('agency badges and orbit fade together and recover on reverse scroll', () => {
  const agency = WORLD_SPECS.find(w => w.id === 'agency')!;
  const orbit = buildServiceOrbitSystem(agency, () => new THREE.Texture());
  const plane = orbit.group.children[0];
  const track = plane.children[0] as THREE.Mesh<THREE.RingGeometry, THREE.ShaderMaterial>;
  const initial = track.material.uniforms.uOpacity.value;
  for (const visibility of [1, .5, 0, .5, 1]) {
    orbit.update(0, 0, false, undefined, visibility);
    assert.equal(track.material.uniforms.uOpacity.value, initial * visibility);
    for (const hit of orbit.hitProxies) {
      const badge = hit.parent!.children.find(child => child instanceof THREE.Sprite) as THREE.Sprite;
      assert.equal(badge.material.opacity, visibility);
    }
  }
  orbit.dispose();
});
