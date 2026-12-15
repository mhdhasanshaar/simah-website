import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {
  DIAMOND_BADGE_CONFIG,
  buildDiamondGlassGeometry,
  buildDiamondRimGeometry,
} from './diamondBadgeGeometry';

test('DIAMOND_BADGE_CONFIG defines exact 45-degree diamond, upright icon, glass PBR, and 1.22 hover scale specs', () => {
  assert.equal(DIAMOND_BADGE_CONFIG.diamondRotationZ, Math.PI / 4);
  assert.equal(DIAMOND_BADGE_CONFIG.iconRotationZ, 0);
  assert.equal(DIAMOND_BADGE_CONFIG.idleScale, 1.0);
  assert.equal(DIAMOND_BADGE_CONFIG.hoverScale, 1.22);

  assert.equal(DIAMOND_BADGE_CONFIG.glassMaterial.transparent, true);
  assert.equal(DIAMOND_BADGE_CONFIG.glassMaterial.opacity, 0.35);
  assert.equal(DIAMOND_BADGE_CONFIG.glassMaterial.roughness, 0.1);
  assert.equal(DIAMOND_BADGE_CONFIG.glassMaterial.metalness, 0.2);
  assert.equal(DIAMOND_BADGE_CONFIG.glassMaterial.clearcoat, 1.0);

  assert.equal(DIAMOND_BADGE_CONFIG.rimIdleHex, '#E5C158');
  assert.equal(DIAMOND_BADGE_CONFIG.hoverBrandPurpleHex, '#972587');
  assert.equal(DIAMOND_BADGE_CONFIG.hoverWarmGoldHex, '#E5C158');
});

test('diamond glass and chamfered metallic rim geometries are ultra-thin, symmetric, and centered at origin', () => {
  const glassGeo = buildDiamondGlassGeometry();
  const rimGeo = buildDiamondRimGeometry();

  glassGeo.computeBoundingBox();
  rimGeo.computeBoundingBox();

  const glassSize = new THREE.Vector3();
  const glassCenter = new THREE.Vector3();
  glassGeo.boundingBox!.getSize(glassSize);
  glassGeo.boundingBox!.getCenter(glassCenter);

  const rimSize = new THREE.Vector3();
  const rimCenter = new THREE.Vector3();
  rimGeo.boundingBox!.getSize(rimSize);
  rimGeo.boundingBox!.getCenter(rimCenter);

  // Ultra-thin badge profile (far thinner than chunky blocks)
  assert.ok(glassSize.z > 0.01 && glassSize.z < 0.035);
  assert.ok(rimSize.z > 0.015 && rimSize.z < 0.045);

  // Square aspect before 45-deg rotation
  assert.ok(Math.abs(glassSize.x - glassSize.y) < 0.002);
  assert.ok(Math.abs(rimSize.x - rimSize.y) < 0.002);

  // Rim frames the glass cleanly
  assert.ok(rimSize.x > glassSize.x);
  assert.ok(rimSize.x - glassSize.x < 0.06);

  // Centered pivots
  assert.ok(glassCenter.length() < 0.001);
  assert.ok(rimCenter.length() < 0.001);

  glassGeo.dispose();
  rimGeo.dispose();
});
