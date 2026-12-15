import * as THREE from 'three';
import {
  Locale,
  ServiceIconKey,
  ServiceSpec,
  WorldSpec,
} from '../../config/universeData';
import { SimahMaterialLibrary } from '../materials/simahMaterials';
import {
  DIAMOND_BADGE_CONFIG,
  buildDiamondGlassGeometry,
  buildDiamondRimGeometry,
} from './diamondBadgeGeometry';
import { HoveredServiceProjection } from './types';

export interface ServiceOrbitSystem {
  group: THREE.Group;
  hitProxies: THREE.Mesh[];
  setFocusState: (isFocused: boolean, isUniverse: boolean) => void;
  setInteraction: (
    hoveredServiceId: string | null,
    selectedServiceId: string | null,
  ) => void;
  setLocale: (locale: Locale) => void;
  getHoveredServiceProjection: (
    camera: THREE.Camera,
    viewportWidth: number,
    viewportHeight: number,
  ) => HoveredServiceProjection | null;
  update: (
    elapsed: number,
    delta: number,
    motionEnabled: boolean,
    camera?: THREE.Camera,
  ) => void;
  dispose: () => void;
}

// Pre-allocated math scratchpad (zero GC inside animation loop)
const _parentWorldQuat = new THREE.Quaternion();
const _targetLocalQuat = new THREE.Quaternion();
const _worldPos = new THREE.Vector3();
const _camUp = new THREE.Vector3();
const _projected = new THREE.Vector3();
const _idleRimColor = new THREE.Color(DIAMOND_BADGE_CONFIG.rimIdleHex);
const _hoverBrandPurple = new THREE.Color(
  DIAMOND_BADGE_CONFIG.hoverBrandPurpleHex,
);
const _hoverWarmGold = new THREE.Color(DIAMOND_BADGE_CONFIG.hoverWarmGoldHex);
const _hoverRimBlend = new THREE.Color('#c87696');
const _idleRimEmissive = new THREE.Color('#4a3410');
const _hoverRimEmissive = new THREE.Color()
  .copy(_hoverBrandPurple)
  .lerp(_hoverWarmGold, 0.42);
const _glassIdleEmissive = new THREE.Color('#090512');
const _glassHoverEmissive = new THREE.Color()
  .copy(_hoverBrandPurple)
  .lerp(_hoverWarmGold, 0.22);

/**
 * Generates a soft inner rounded-square glow texture tinted with SIMAH brand
 * purple (#972587) blended into champagne gold (#E5C158) for hover illumination.
 */
function createDiamondInnerGlowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);

  const grad = ctx.createRadialGradient(
    size * 0.5,
    size * 0.48,
    size * 0.04,
    size * 0.5,
    size * 0.5,
    size * 0.48,
  );
  grad.addColorStop(0, 'rgba(229, 193, 88, 0.46)');
  grad.addColorStop(0.42, 'rgba(151, 37, 135, 0.64)');
  grad.addColorStop(0.84, 'rgba(151, 37, 135, 0.34)');
  grad.addColorStop(1, 'rgba(151, 37, 135, 0)');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(14, 14, size - 28, size - 28, 36);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Draws a razor-sharp, high-contrast, pure white (#FFFFFF) upright architectural
 * icon on a transparent 256x256 canvas with a very subtle luminous halo so every
 * service icon reads immediately at a glance inside the dark crystal glass diamond.
 */
function createServiceIconTexture(
  icon: ServiceIconKey,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);

  // Pure crisp white (#FFFFFF) with subtle emissive-style optical bloom halo
  ctx.strokeStyle = '#FFFFFF';
  ctx.fillStyle = '#FFFFFF';
  ctx.shadowColor = 'rgba(255, 255, 255, 0.55)';
  ctx.shadowBlur = 2;
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const cx = 128;
  const cy = 128;

  switch (icon) {
    case 'identity': {
      // Faceted diamond mark + crisp bright core
      ctx.beginPath();
      ctx.moveTo(cx, cy - 66);
      ctx.lineTo(cx + 66, cy);
      ctx.lineTo(cx, cy + 66);
      ctx.lineTo(cx - 66, cy);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, 17, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'strategy': {
      // Architectural compass rose / directional vector
      ctx.beginPath();
      ctx.arc(cx, cy, 60, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 22, cy + 22);
      ctx.lineTo(cx + 38, cy - 38);
      ctx.lineTo(cx + 10, cy - 38);
      ctx.moveTo(cx + 38, cy - 38);
      ctx.lineTo(cx + 38, cy - 10);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx - 22, cy + 22, 11, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'campaigns': {
      // Broadcast signal arcs radiating from origin node
      ctx.beginPath();
      ctx.arc(cx - 32, cy + 28, 13, 0, Math.PI * 2);
      ctx.fill();
      for (const r of [42, 72, 102]) {
        ctx.beginPath();
        ctx.arc(cx - 32, cy + 28, r, -Math.PI * 0.46, 0.04);
        ctx.stroke();
      }
      break;
    }
    case 'content': {
      // Precision fountain pen nib / editorial emblem
      ctx.beginPath();
      ctx.moveTo(cx, cy - 68);
      ctx.lineTo(cx + 46, cy + 10);
      ctx.lineTo(cx + 22, cy + 60);
      ctx.lineTo(cx - 22, cy + 60);
      ctx.lineTo(cx - 46, cy + 10);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, cy - 68);
      ctx.lineTo(cx, cy + 4);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy + 14, 11, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'film': {
      // Minimal cinema frame + crisp play prism
      ctx.beginPath();
      ctx.roundRect(cx - 66, cy - 46, 132, 92, 10);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 14, cy - 24);
      ctx.lineTo(cx + 30, cy);
      ctx.lineTo(cx - 14, cy + 24);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'photography': {
      // Precision camera aperture iris
      ctx.beginPath();
      ctx.arc(cx, cy, 60, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, 26, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + 40, cy - 40, 10, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'motion': {
      // Isometric 3D wireframe cube
      ctx.beginPath();
      ctx.moveTo(cx, cy - 66);
      ctx.lineTo(cx + 58, cy - 33);
      ctx.lineTo(cx + 58, cy + 33);
      ctx.lineTo(cx, cy + 66);
      ctx.lineTo(cx - 58, cy + 33);
      ctx.lineTo(cx - 58, cy - 33);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, cy - 66);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + 58, cy - 33);
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx - 58, cy - 33);
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx, cy + 66);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, 11, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'direction': {
      // Viewfinder brackets + focal center
      const d = 58;
      const b = 28;
      ctx.beginPath();
      ctx.moveTo(cx - d, cy - d + b);
      ctx.lineTo(cx - d, cy - d);
      ctx.lineTo(cx - d + b, cy - d);
      ctx.moveTo(cx + d - b, cy - d);
      ctx.lineTo(cx + d, cy - d);
      ctx.lineTo(cx + d, cy - d + b);
      ctx.moveTo(cx + d, cy + d - b);
      ctx.lineTo(cx + d, cy + d);
      ctx.lineTo(cx + d - b, cy + d);
      ctx.moveTo(cx - d + b, cy + d);
      ctx.lineTo(cx - d, cy + d);
      ctx.lineTo(cx - d, cy + d - b);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, 15, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'labs': {
      // Rising stacked growth chevrons
      for (let i = -1; i <= 1; i++) {
        const yOff = i * 30;
        ctx.beginPath();
        ctx.moveTo(cx - 48, cy + yOff + 18);
        ctx.lineTo(cx, cy + yOff - 18);
        ctx.lineTo(cx + 48, cy + yOff + 18);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(cx, cy - 52, 10, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'bootcamps': {
      // Interlocking architectural knowledge tiers
      ctx.beginPath();
      ctx.roundRect(cx - 58, cy - 54, 116, 30, 6);
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(cx - 44, cy - 8, 88, 30, 6);
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(cx - 30, cy + 38, 60, 20, 6);
      ctx.fill();
      break;
    }
    case 'workshops': {
      // Equilateral triad of connected nodes
      const pts: Array<[number, number]> = [
        [cx, cy - 56],
        [cx + 54, cy + 40],
        [cx - 54, cy + 40],
      ];
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      ctx.lineTo(pts[1][0], pts[1][1]);
      ctx.lineTo(pts[2][0], pts[2][1]);
      ctx.closePath();
      ctx.stroke();
      for (const [px, py] of pts) {
        ctx.beginPath();
        ctx.arc(px, py, 13, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'shows': {
      // Studio condenser mic capsule
      ctx.beginPath();
      ctx.roundRect(cx - 28, cy - 66, 56, 84, 28);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy - 6, 48, 0.14, Math.PI - 0.14);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, cy + 42);
      ctx.lineTo(cx, cy + 68);
      ctx.moveTo(cx - 32, cy + 68);
      ctx.lineTo(cx + 32, cy + 68);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy - 22, 10, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'audio': {
      // Balanced five-bar acoustic waveform
      const heights = [30, 70, 108, 70, 30];
      heights.forEach((h, idx) => {
        const x = cx + (idx - 2) * 28;
        ctx.beginPath();
        ctx.moveTo(x, cy - h / 2);
        ctx.lineTo(x, cy + h / 2);
        ctx.stroke();
      });
      ctx.beginPath();
      ctx.arc(cx, cy, 10, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'video': {
      // Dual-lens broadcast monitor
      ctx.beginPath();
      ctx.roundRect(cx - 66, cy - 42, 90, 84, 12);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx + 30, cy - 18);
      ctx.lineTo(cx + 68, cy - 38);
      ctx.lineTo(cx + 68, cy + 38);
      ctx.lineTo(cx + 30, cy + 18);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx - 21, cy, 14, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

interface OrbitNodeEntry {
  spec: ServiceSpec;
  pivot: THREE.Group;
  billboardGroup: THREE.Group;
  diamondFrameGroup: THREE.Group;
  glassMat: THREE.MeshPhysicalMaterial;
  rimMat: THREE.MeshPhysicalMaterial;
  innerGlowMat: THREE.MeshBasicMaterial;
  iconMat: THREE.MeshStandardMaterial;
  hitProxy: THREE.Mesh;
  baseAngle: number;
  hoverFactor: number;
  hasAlignedOnce: boolean;
}

export function buildServiceOrbitSystem(
  worldSpec: WorldSpec,
  _materials: SimahMaterialLibrary,
  maxAnisotropy: number,
): ServiceOrbitSystem {
  const group = new THREE.Group();
  group.name = `service-orbit-${worldSpec.id}`;

  const orbitRadius = worldSpec.orbitRadius ?? 2.15;
  const tiltX = worldSpec.orbitTiltX ?? 0.4;
  const tiltZ = worldSpec.orbitTiltZ ?? 0.15;

  const disposableGeometries: THREE.BufferGeometry[] = [];
  const disposableMaterials: THREE.Material[] = [];
  const disposableTextures: THREE.Texture[] = [];

  // Tilted orbital plane containing ONE ultra-thin anti-aliased glowing hairline ring
  const planeGroup = new THREE.Group();
  planeGroup.rotation.set(tiltX, 0, tiltZ);
  group.add(planeGroup);

  const ringHalfWidth = 0.024;
  const trackGeo = new THREE.RingGeometry(
    orbitRadius - ringHalfWidth,
    orbitRadius + ringHalfWidth,
    128,
  );
  trackGeo.rotateX(-Math.PI / 2);
  const trackMat = new THREE.ShaderMaterial({
    uniforms: {
      uRadius: { value: orbitRadius },
      uHalfWidth: { value: ringHalfWidth },
      uBaseColor: { value: new THREE.Color('#eae4f2') },
      uAccentColor: { value: new THREE.Color('#E5C158') },
      uOpacity: { value: 0.32 },
      uTime: { value: 0 },
    },
    vertexShader: `
      varying vec3 vLocalPos;
      void main() {
        vLocalPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uRadius;
      uniform float uHalfWidth;
      uniform vec3 uBaseColor;
      uniform vec3 uAccentColor;
      uniform float uOpacity;
      uniform float uTime;
      varying vec3 vLocalPos;

      void main() {
        float radialDist = abs(length(vLocalPos.xz) - uRadius) / uHalfWidth;
        float hairline = exp(-pow(radialDist * 4.6, 2.0));
        float halo = exp(-pow(radialDist * 1.75, 2.0)) * 0.28;

        float theta = atan(vLocalPos.z, vLocalPos.x);
        float arcGlow = 0.5 + 0.5 * cos(theta - uTime * 0.09);
        float secondaryWave = 0.5 + 0.5 * cos(theta * 2.0 + uTime * 0.045);
        float falloff = mix(0.75, 1.0, arcGlow);

        vec3 tint = mix(uBaseColor, uAccentColor, secondaryWave * 0.52);
        vec3 col = tint * (hairline * 1.18 + halo * 0.62);
        float alpha = clamp((hairline + halo) * falloff * uOpacity, 0.0, 0.9);

        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
  disposableGeometries.push(trackGeo);
  disposableMaterials.push(trackMat);
  const trackRing = new THREE.Mesh(trackGeo, trackMat);
  trackRing.renderOrder = 5;
  planeGroup.add(trackRing);

  // Shared luxury 3D Floating Glass Diamond geometries
  const glassGeo = buildDiamondGlassGeometry();
  const rimGeo = buildDiamondRimGeometry();
  const innerGlowGeo = new THREE.PlaneGeometry(
    DIAMOND_BADGE_CONFIG.squareSize * 1.02,
    DIAMOND_BADGE_CONFIG.squareSize * 1.02,
  );
  const iconPlaneGeo = new THREE.PlaneGeometry(
    DIAMOND_BADGE_CONFIG.iconPlaneSize,
    DIAMOND_BADGE_CONFIG.iconPlaneSize,
  );
  // Generous invisible proxy sphere matching the rotated diamond silhouette for effortless picking
  const hitGeo = new THREE.SphereGeometry(0.34, 12, 10);
  disposableGeometries.push(glassGeo, rimGeo, innerGlowGeo, iconPlaneGeo, hitGeo);

  const innerGlowTex = createDiamondInnerGlowTexture();
  disposableTextures.push(innerGlowTex);

  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  disposableMaterials.push(hitMat);

  const entries: OrbitNodeEntry[] = [];
  const hitProxies: THREE.Mesh[] = [];
  let isDivisionFocused = false;
  let isUniverseView = true;
  let hoveredServiceId: string | null = null;
  let selectedServiceId: string | null = null;
  let orbitAngle =
    worldSpec.id === 'agency' ? 0.35 : worldSpec.id === 'studio' ? 1.1 : 0.7;

  const count = worldSpec.services.length;
  worldSpec.services.forEach((service, idx) => {
    const baseAngle = (idx / Math.max(count, 1)) * Math.PI * 2;
    const pivot = new THREE.Group();
    pivot.name = `service-node-${service.id}`;
    group.add(pivot);

    // Camera-facing billboard container (always oriented smoothly toward the viewer)
    const billboardGroup = new THREE.Group();
    billboardGroup.name = `service-billboard-${service.id}`;
    pivot.add(billboardGroup);

    // 45-degree rotated rounded-square frame assembly (forms crisp luxury diamond)
    const diamondFrameGroup = new THREE.Group();
    diamondFrameGroup.rotation.z = DIAMOND_BADGE_CONFIG.diamondRotationZ;
    billboardGroup.add(diamondFrameGroup);

    // 1. Ultra-thin dark crystal glass diamond core
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(DIAMOND_BADGE_CONFIG.glassMaterial.colorHex),
      transparent: DIAMOND_BADGE_CONFIG.glassMaterial.transparent,
      opacity: DIAMOND_BADGE_CONFIG.glassMaterial.opacity,
      roughness: DIAMOND_BADGE_CONFIG.glassMaterial.roughness,
      metalness: DIAMOND_BADGE_CONFIG.glassMaterial.metalness,
      clearcoat: DIAMOND_BADGE_CONFIG.glassMaterial.clearcoat,
      clearcoatRoughness:
        DIAMOND_BADGE_CONFIG.glassMaterial.clearcoatRoughness,
      envMapIntensity: 1.15,
      emissive: _glassIdleEmissive.clone(),
      emissiveIntensity: 0.14,
      depthWrite: false,
    });
    disposableMaterials.push(glassMat);
    const glassMesh = new THREE.Mesh(glassGeo, glassMat);
    glassMesh.renderOrder = 11;
    diamondFrameGroup.add(glassMesh);

    // 2. Subtle hover-illuminated inner brand glow (#972587 + #E5C158)
    const innerGlowMat = new THREE.MeshBasicMaterial({
      map: innerGlowTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    });
    disposableMaterials.push(innerGlowMat);
    const innerGlowMesh = new THREE.Mesh(innerGlowGeo, innerGlowMat);
    innerGlowMesh.position.z = 0.008;
    innerGlowMesh.renderOrder = 12;
    diamondFrameGroup.add(innerGlowMesh);

    // 3. Razor-thin delicate chamfered champagne-gold metallic rim
    const rimMat = new THREE.MeshPhysicalMaterial({
      color: _idleRimColor.clone(),
      emissive: _idleRimEmissive.clone(),
      emissiveIntensity: 0.24,
      metalness: 0.92,
      roughness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.35,
    });
    disposableMaterials.push(rimMat);
    const rimMesh = new THREE.Mesh(rimGeo, rimMat);
    rimMesh.renderOrder = 13;
    diamondFrameGroup.add(rimMesh);

    // 4. Crisp, upright (0 deg rotation) pure-white high-contrast icon centered in diamond
    const iconTex = createServiceIconTexture(service.icon, maxAnisotropy);
    disposableTextures.push(iconTex);
    const iconMat = new THREE.MeshStandardMaterial({
      map: iconTex,
      emissiveMap: iconTex,
      color: new THREE.Color('#FFFFFF'),
      emissive: new THREE.Color('#FFFFFF'),
      emissiveIntensity: 0.95,
      roughness: 0.18,
      metalness: 0.0,
      transparent: true,
      alphaTest: 0.12,
      depthWrite: false,
    });
    disposableMaterials.push(iconMat);
    const iconMesh = new THREE.Mesh(iconPlaneGeo, iconMat);
    iconMesh.rotation.z = DIAMOND_BADGE_CONFIG.iconRotationZ;
    iconMesh.position.z = 0.017;
    iconMesh.renderOrder = 14;
    billboardGroup.add(iconMesh);

    // 5. Invisible hit proxy for smooth hover/click raycasting
    const hitProxy = new THREE.Mesh(hitGeo, hitMat);
    hitProxy.userData.serviceId = service.id;
    hitProxy.userData.divisionId = worldSpec.id;
    pivot.add(hitProxy);
    hitProxies.push(hitProxy);

    entries.push({
      spec: service,
      pivot,
      billboardGroup,
      diamondFrameGroup,
      glassMat,
      rimMat,
      innerGlowMat,
      iconMat,
      hitProxy,
      baseAngle,
      hoverFactor: 0,
      hasAlignedOnce: false,
    });
  });

  // Reusable orbital plane scratchpad
  const localPos = new THREE.Vector3();
  const planeEuler = new THREE.Euler(tiltX, 0, tiltZ, 'XYZ');

  const positionNodes = (
    elapsed: number,
    delta: number,
    motionEnabled: boolean,
    camera?: THREE.Camera,
  ) => {
    const anyHighlightedInThisOrbit = entries.some(
      (e) => e.spec.id === hoveredServiceId || e.spec.id === selectedServiceId,
    );

    if (motionEnabled && !anyHighlightedInThisOrbit) {
      const speed = isDivisionFocused ? 0.055 : 0.04;
      orbitAngle += delta * speed;
    }

    const targetTrackOpacity = isDivisionFocused
      ? 0.72
      : isUniverseView
        ? 0.42
        : 0.16;
    trackMat.uniforms.uOpacity.value = THREE.MathUtils.damp(
      trackMat.uniforms.uOpacity.value,
      targetTrackOpacity,
      6,
      Math.max(delta, 1 / 60),
    );
    trackMat.uniforms.uTime.value = elapsed;

    const dt = Math.max(delta, 1 / 120);
    const slerpFactor = 1 - Math.exp(-11 * dt);

    for (let i = 0; i < entries.length; i++) {
      const e = entries[i];
      const theta = e.baseAngle + orbitAngle;
      localPos.set(
        Math.cos(theta) * orbitRadius,
        Math.sin(elapsed * 0.26 + i * 1.4) * 0.032,
        Math.sin(theta) * orbitRadius * 0.86,
      );
      localPos.applyEuler(planeEuler);
      e.pivot.position.copy(localPos);

      // Smoothly face camera from any angle while keeping upright icon strictly at 0 deg
      if (camera) {
        e.pivot.getWorldQuaternion(_parentWorldQuat);
        _targetLocalQuat
          .copy(_parentWorldQuat)
          .invert()
          .multiply(camera.quaternion);
        if (!e.hasAlignedOnce) {
          e.billboardGroup.quaternion.copy(_targetLocalQuat);
          e.hasAlignedOnce = true;
        } else {
          e.billboardGroup.quaternion.slerp(_targetLocalQuat, slerpFactor);
        }
      }

      const isActive =
        e.spec.id === hoveredServiceId || e.spec.id === selectedServiceId;

      // Smooth damped hover factor (0 -> 1) driving scale, border, and inner glow
      e.hoverFactor = THREE.MathUtils.damp(
        e.hoverFactor,
        isActive ? 1 : 0,
        10.5,
        dt,
      );

      const baseScale = isDivisionFocused
        ? DIAMOND_BADGE_CONFIG.idleScale
        : isUniverseView
          ? 0.9
          : 0.78;
      const targetScale =
        baseScale *
        THREE.MathUtils.lerp(
          DIAMOND_BADGE_CONFIG.idleScale,
          DIAMOND_BADGE_CONFIG.hoverScale,
          e.hoverFactor,
        );
      e.billboardGroup.scale.setScalar(targetScale);

      // Illuminate diamond rim with #972587 + #E5C158 on hover
      e.rimMat.color.copy(_idleRimColor).lerp(_hoverRimBlend, e.hoverFactor * 0.45);
      e.rimMat.emissive
        .copy(_idleRimEmissive)
        .lerp(_hoverRimEmissive, e.hoverFactor);
      e.rimMat.emissiveIntensity = THREE.MathUtils.lerp(
        isDivisionFocused ? 0.32 : 0.22,
        1.52,
        e.hoverFactor,
      );

      // Illuminate dark crystal glass interior subtly on hover
      e.glassMat.opacity = THREE.MathUtils.lerp(
        DIAMOND_BADGE_CONFIG.glassMaterial.opacity,
        DIAMOND_BADGE_CONFIG.glassMaterial.hoverOpacity,
        e.hoverFactor,
      );
      e.glassMat.emissive
        .copy(_glassIdleEmissive)
        .lerp(_glassHoverEmissive, e.hoverFactor);
      e.glassMat.emissiveIntensity = THREE.MathUtils.lerp(
        0.12,
        0.62,
        e.hoverFactor,
      );

      // Soft brand-purple & champagne-gold inner glow layer
      e.innerGlowMat.opacity = e.hoverFactor * 0.38;

      // Crisp pure white upright icon boosts subtly on hover
      e.iconMat.emissiveIntensity = THREE.MathUtils.lerp(
        0.52,
        0.86,
        e.hoverFactor,
      );
    }
  };

  // Position cleanly on frame 0
  positionNodes(0, 0.016, false);

  return {
    group,
    hitProxies,
    setFocusState: (focused, universe) => {
      isDivisionFocused = focused;
      isUniverseView = universe;
    },
    setInteraction: (hoveredId, selectedId) => {
      hoveredServiceId = hoveredId;
      selectedServiceId = selectedId;
    },
    setLocale: (_locale: Locale) => {
      // Labels are rendered cleanly via the HTML frosted-glass hover pill overlay
    },
    getHoveredServiceProjection: (
      camera: THREE.Camera,
      viewportWidth: number,
      viewportHeight: number,
    ): HoveredServiceProjection | null => {
      if (!hoveredServiceId || viewportWidth <= 0 || viewportHeight <= 0) {
        return null;
      }
      const entry = entries.find((item) => item.spec.id === hoveredServiceId);
      if (!entry) return null;

      entry.pivot.getWorldPosition(_worldPos);
      // Offset directly beneath the bottom vertex of the hovered diamond in camera-up space
      _camUp.set(0, 1, 0).applyQuaternion(camera.quaternion);
      const bottomOffset =
        DIAMOND_BADGE_CONFIG.squareSize *
        0.74 *
        entry.billboardGroup.scale.x;
      _projected.copy(_worldPos).addScaledVector(_camUp, -bottomOffset);
      _projected.project(camera);

      const inFront = _projected.z >= -1 && _projected.z <= 1;
      const x = ((_projected.x + 1) / 2) * viewportWidth;
      const y = ((-_projected.y + 1) / 2) * viewportHeight;

      return {
        serviceId: entry.spec.id,
        divisionId: worldSpec.id as HoveredServiceProjection['divisionId'],
        name: entry.spec.name,
        x,
        y,
        visible:
          inFront &&
          x >= -40 &&
          x <= viewportWidth + 40 &&
          y >= -40 &&
          y <= viewportHeight + 40,
      };
    },
    update: (elapsed, delta, motionEnabled, camera) => {
      positionNodes(elapsed, delta, motionEnabled, camera);
    },
    dispose: () => {
      for (const g of disposableGeometries) g.dispose();
      for (const m of disposableMaterials) m.dispose();
      for (const t of disposableTextures) t.dispose();
    },
  };
}
