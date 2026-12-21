import * as THREE from 'three';
import agencySvgRaw from '../../assets/logos/simah-agency.svg?raw';
import podcastSvgRaw from '../../assets/logos/simah-podcast.svg?raw';
import studioSvgRaw from '../../assets/logos/simah-studio.svg?raw';
import trainingSvgRaw from '../../assets/logos/simah-training.svg?raw';
import {
  DivisionId,
  WORLD_SPECS,
  getWorldSpec,
} from '../../config/universeData';
import { SimahMaterialLibrary } from '../materials/simahMaterials';
import {
  LayerExtrudeStyle,
  buildSculptedLogoGroup,
} from '../svg/svgGeometryBuilder';
import { LogoLayerRole } from '../svg/svgSanitizer';
import { buildServiceOrbitSystem } from './buildServiceOrbits';
import { EnergyConduitHandle, WorldSculptureHandle } from './types';

function createHitProxy(
  id: DivisionId,
  width: number,
  height: number,
  depth: number,
  disposableGeometries: THREE.BufferGeometry[],
  disposableMaterials: THREE.Material[],
): THREE.Mesh {
  const geo = new THREE.BoxGeometry(width, height, depth);
  const mat = new THREE.MeshBasicMaterial({ visible: false });
  disposableGeometries.push(geo);
  disposableMaterials.push(mat);
  const proxy = new THREE.Mesh(geo, mat);
  proxy.name = `hit-proxy-${id}`;
  proxy.userData.worldId = id;
  return proxy;
}

function disposeLogoMeshes(group: THREE.Object3D): void {
  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
    }
  });
}

export const AGENCY_LOGO_WIDTH = 2.38;

function createDivisionSculpture(options: {
  id: DivisionId;
  svgSource: string;
  targetWidth: number;
  layers: Partial<Record<LogoLayerRole, LayerExtrudeStyle>>;
  hitSize: [number, number, number];
  phaseOffset: number;
}): WorldSculptureHandle {
  const {
    id,
    svgSource,
    targetWidth,
    layers,
    hitSize,
    phaseOffset,
  } = options;
  const spec = getWorldSpec(id);
  const root = new THREE.Group();
  root.name = `world-${id}`;
  root.position.set(spec.position.x, spec.position.y, spec.position.z);
  root.rotation.y = spec.rotationY;

  const disposableGeometries: THREE.BufferGeometry[] = [];
  const disposableMaterials: THREE.Material[] = [];

  // Standalone sculpted 3D brand logo — centered pivot for smooth meditative rotation
  const sculpturePivot = new THREE.Group();
  sculpturePivot.name = `sculpture-${id}`;
  root.add(sculpturePivot);

  const { group: logoGroup } = buildSculptedLogoGroup({
    key: id,
    svgSource,
    targetWidth,
    curveDivisions: 10,
    layers,
  });
  sculpturePivot.add(logoGroup);

  // The originals are shared across worlds. Keep illumination local to this logo.
  const logoLight = { value: 0 };
  const surfaces = new Map<THREE.MeshStandardMaterial, THREE.MeshStandardMaterial>();
  function localSurface(source: THREE.Material) {
    if (!(source instanceof THREE.MeshStandardMaterial)) return source;
    const existing = surfaces.get(source);
    if (existing) return existing;
    const copy = source.clone();
    // Boost reflected light, especially on the bevels, before tone mapping.
    copy.onBeforeCompile = shader => {
      shader.uniforms.uLogoLight = logoLight;
      shader.fragmentShader = 'uniform float uLogoLight;\n' + shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `float rim = 1.0 - clamp(abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0);
         outgoingLight *= 1.0 + uLogoLight * (0.52 + 1.25 * rim * rim);
         #include <opaque_fragment>`
      );
    };
    surfaces.set(source, copy);
    disposableMaterials.push(copy);
    return copy;
  }
  logoGroup.traverse(mesh => {
    if (mesh instanceof THREE.Mesh) {
      mesh.material = Array.isArray(mesh.material) ? mesh.material.map(localSurface) : localSurface(mesh.material);
    }
  });
  let lastLit = -Infinity;

  // Refined single-track orbiting service medallions around the division sculpture
  const serviceOrbits = buildServiceOrbitSystem(spec);
  root.add(serviceOrbits.group);

  const hitProxy = createHitProxy(
    id,
    hitSize[0],
    hitSize[1],
    hitSize[2],
    disposableGeometries,
    disposableMaterials,
  );
  root.add(hitProxy);

  return {
    id,
    group: root,
    hitProxy,
    serviceHitProxies: serviceOrbits.hitProxies,
    lightLogo: hovered => {
      const now = performance.now();
      if (hovered) lastLit = now;
      logoLight.value = 1 - THREE.MathUtils.smoothstep(now - lastLit, 0, 250);
    },
    setFocusState: (isFocused, isUniverse) => {
      serviceOrbits.setFocusState(isFocused, isUniverse);
    },
    setServiceInteraction: (hoveredServiceId, selectedServiceId) => {
      serviceOrbits.setInteraction(hoveredServiceId, selectedServiceId);
    },
    setLocale: (locale) => {
      serviceOrbits.setLocale(locale);
    },
    getHoveredServiceProjection: (camera, viewportWidth, viewportHeight) =>
      serviceOrbits.getHoveredServiceProjection(
        camera,
        viewportWidth,
        viewportHeight,
      ),
    update: (
      elapsed: number,
      delta: number,
      motionEnabled: boolean,
      camera?: THREE.Camera,
      dock = 0,
    ) => {
      const orbitOpacity = 1 - THREE.MathUtils.smoothstep(dock, .04, .5);
      // Retire the beveled edges once the agency header mask is fully opaque.
      sculpturePivot.visible = id !== 'agency' || dock < .68 - Number.EPSILON;
      if (motionEnabled) {
        sculpturePivot.position.y = Math.sin(elapsed * 0.18 + phaseOffset) * 0.075 * orbitOpacity;
        sculpturePivot.rotation.y = Math.sin(elapsed * 0.09 + phaseOffset) * 0.085 * orbitOpacity;
      }
      serviceOrbits.update(elapsed, delta, motionEnabled, camera, orbitOpacity);
    },
    dispose: () => {
      disposeLogoMeshes(logoGroup);
      serviceOrbits.dispose();
      for (const g of disposableGeometries) g.dispose();
      for (const m of disposableMaterials) m.dispose();
    },
  };
}

/**
 * Builds all four SIMAH division sculptures with ultra-sleek badge-like depth,
 * simplified outlines, two-step bevels,
 * and luxury PBR metallic finishes.
 */
export function buildAllDivisionWorlds(
  materials: SimahMaterialLibrary,
): WorldSculptureHandle[] {
  // 01 — SIMAH AGENCY: Sleek satin-metallic plum & champagne-gold calligraphic emblem + mirror-chrome wordmark
  const agency = createDivisionSculpture({
    id: 'agency',
    svgSource: agencySvgRaw,
    targetWidth: AGENCY_LOGO_WIDTH,
    phaseOffset: 0.7,
    hitSize: [2.75, 2.75, 1.1],
    layers: {
      primary: {
        depth: 0.12,
        bevelThickness: 0.04,
        bevelSize: 0.03,
        bevelSegments: 2,
        curveSegments: 24,
        zOffset: 0.0,
        frontMaterial: materials.royalPurpleLacquer,
        sideMaterial: materials.liquidGold,
        backingPlate: {
          depth: 0.04,
          bevelSize: 0.014,
          zOffset: -0.055,
          material: materials.obsidianAnodized,
        },
      },
      secondary: {
        depth: 0.11,
        bevelThickness: 0.04,
        bevelSize: 0.03,
        bevelSegments: 2,
        curveSegments: 24,
        zOffset: 0.052,
        frontMaterial: materials.liquidGold,
        sideMaterial: materials.mirrorChrome,
      },
      accent: {
        depth: 0.095,
        bevelThickness: 0.034,
        bevelSize: 0.024,
        bevelSegments: 2,
        curveSegments: 24,
        zOffset: 0.038,
        frontMaterial: materials.rosePinkAccent,
        sideMaterial: materials.liquidGold,
      },
      wordmark: {
        depth: 0.055,
        bevelThickness: 0.016,
        bevelSize: 0.01,
        bevelSegments: 2,
        curveSegments: 24,
        zOffset: 0.032,
        frontMaterial: materials.mirrorChrome,
        sideMaterial: materials.brushedChampagneGold,
      },
    },
  });

  // 02 — SIMAH STUDIO: Sleek Smoked Crystal Prism + Satin Titanium-Plum Shutter + Champagne-Gold Clapper
  const studio = createDivisionSculpture({
    id: 'studio',
    svgSource: studioSvgRaw,
    targetWidth: 2.32,
    phaseOffset: 2.0,
    hitSize: [2.65, 2.75, 1.1],
    layers: {
      secondary: {
        depth: 0.1,
        bevelThickness: 0.04,
        bevelSize: 0.03,
        bevelSegments: 2,
        curveSegments: 24,
        zOffset: -0.035,
        frontMaterial: materials.satinChrome,
        sideMaterial: materials.mirrorChrome,
      },
      primary: {
        depth: 0.13,
        bevelThickness: 0.04,
        bevelSize: 0.03,
        bevelSegments: 2,
        curveSegments: 24,
        zOffset: 0.008,
        normalizeUv: true,
        frontMaterial: materials.studioTitaniumPlum,
        sideMaterial: materials.velvetDeepPlum,
        backingPlate: {
          depth: 0.04,
          bevelSize: 0.014,
          zOffset: -0.052,
          material: materials.obsidianAnodized,
        },
      },
      accent: {
        depth: 0.1,
        bevelThickness: 0.04,
        bevelSize: 0.03,
        bevelSegments: 2,
        curveSegments: 24,
        zOffset: 0.062,
        normalizeUv: true,
        frontMaterial: materials.studioTitaniumPlum,
        sideMaterial: materials.velvetDeepPlum,
      },
      wordmark: {
        depth: 0.055,
        bevelThickness: 0.016,
        bevelSize: 0.01,
        bevelSegments: 2,
        curveSegments: 24,
        zOffset: 0.028,
        frontMaterial: materials.mirrorChrome,
        sideMaterial: materials.satinChrome,
      },
    },
  });

  // 03 — SIMAH TRAINING: Sleek Satin-Metallic Purple Gradient (#3d1b43 -> #972587) & Champagne Gold Chevron
  const training = createDivisionSculpture({
    id: 'training',
    svgSource: trainingSvgRaw,
    targetWidth: 2.42,
    phaseOffset: 3.4,
    hitSize: [2.75, 2.2, 1.1],
    layers: {
      primary: {
        depth: 0.13,
        bevelThickness: 0.04,
        bevelSize: 0.03,
        bevelSegments: 2,
        curveSegments: 24,
        zOffset: 0.01,
        normalizeUv: true,
        frontMaterial: materials.trainingPurpleGradient,
        sideMaterial: materials.liquidGold,
        backingPlate: {
          depth: 0.04,
          bevelSize: 0.014,
          zOffset: -0.052,
          material: materials.obsidianAnodized,
        },
        frontOverlay: {
          depth: 0.024,
          bevelSize: 0.01,
          zOffset: 0.092,
          frontMaterial: materials.trainingPurpleTintedGlass,
          sideMaterial: materials.brushedChampagneGold,
          renderOrder: 6,
        },
      },
      accent: {
        depth: 0.09,
        bevelThickness: 0.026,
        bevelSize: 0.016,
        bevelSegments: 2,
        curveSegments: 24,
        zOffset: 0.025,
        frontMaterial: materials.dichroicPlumMetal,
        sideMaterial: materials.brushedChampagneGold,
      },
      wordmark: {
        depth: 0.06,
        bevelThickness: 0.018,
        bevelSize: 0.011,
        bevelSegments: 2,
        curveSegments: 24,
        zOffset: 0.015,
        frontMaterial: materials.mirrorChrome,
        sideMaterial: materials.obsidianAnodized,
      },
      wordmark_sub: {
        depth: 0.06,
        bevelThickness: 0.018,
        bevelSize: 0.011,
        bevelSegments: 2,
        curveSegments: 24,
        zOffset: 0.032,
        frontMaterial: materials.brushedChampagneGold,
        sideMaterial: materials.liquidGold,
      },
    },
  });

  // 04 — SIMAH PODCAST: Refined Champagne-Gold Diamond & Satin-Metallic Deep Plum Calligraphy
  const podcast = createDivisionSculpture({
    id: 'podcast',
    svgSource: podcastSvgRaw,
    targetWidth: 2.45,
    phaseOffset: 4.8,
    hitSize: [2.75, 2.2, 1.1],
    layers: {
      accent: {
        depth: 0.14,
        bevelThickness: 0.04,
        bevelSize: 0.03,
        bevelSegments: 2,
        curveSegments: 24,
        zOffset: 0.045,
        frontMaterial: materials.liquidGold,
        sideMaterial: materials.brushedChampagneGold,
      },
      primary: {
        depth: 0.11,
        bevelThickness: 0.036,
        bevelSize: 0.024,
        bevelSegments: 2,
        curveSegments: 24,
        zOffset: 0.0,
        frontMaterial: materials.velvetDeepPlum,
        sideMaterial: materials.rosePinkAccent,
        backingPlate: {
          depth: 0.038,
          bevelSize: 0.014,
          zOffset: -0.048,
          material: materials.obsidianAnodized,
        },
      },
      secondary: {
        depth: 0.095,
        bevelThickness: 0.032,
        bevelSize: 0.02,
        bevelSegments: 2,
        curveSegments: 24,
        zOffset: 0.038,
        frontMaterial: materials.rosePinkAccent,
        sideMaterial: materials.liquidGold,
      },
    },
  });

  return [agency, studio, training, podcast];
}

/**
 * Builds 4 ultra-thin, anti-aliased glowing hairline conduits connecting
 * SIMAH Core to each division sculpture with smooth endpoint opacity falloff
 * and a calm HDR traveling pulse.
 */
export function buildEnergyConduits(
  materials: SimahMaterialLibrary,
): EnergyConduitHandle {
  const group = new THREE.Group();
  group.name = 'simah-energy-meridians';

  const disposableGeometries: THREE.BufferGeometry[] = [];
  const disposableMaterials: THREE.Material[] = [];

  const coreSpec = getWorldSpec('core');
  const coreCenter = new THREE.Vector3(
    coreSpec.position.x,
    coreSpec.position.y,
    coreSpec.position.z,
  );

  const meridianMat = new THREE.ShaderMaterial({
    uniforms: {
      uColorA: { value: new THREE.Color('#c886d8') },
      uColorB: { value: new THREE.Color('#E5C158') },
      uTime: { value: 0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      uniform float uTime;
      varying vec2 vUv;

      void main() {
        // Gentle opacity falloff near both ends of each meridian
        float endFade = smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.84, vUv.x);
        float shimmer = 0.88 + 0.12 * sin(vUv.x * 6.2831 - uTime * 0.28);
        vec3 col = mix(uColorA, uColorB, vUv.x * 0.45 + 0.15) * (0.9 + shimmer * 0.22);
        gl_FragColor = vec4(col, endFade * 0.28);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
  disposableMaterials.push(meridianMat);

  const curves: THREE.QuadraticBezierCurve3[] = [];

  for (const world of WORLD_SPECS) {
    if (world.id === 'core') continue;
    const target = new THREE.Vector3(
      world.position.x,
      world.position.y,
      world.position.z,
    );
    const dir = target.clone().sub(coreCenter).normalize();
    const start = coreCenter.clone().addScaledVector(dir, 3.05);
    const end = target.clone().addScaledVector(dir, -1.65);

    const mid = start.clone().lerp(end, 0.5);
    mid.y += 0.35;

    const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
    curves.push(curve);

    const tubeGeo = new THREE.TubeGeometry(curve, 36, 0.0032, 6, false);
    disposableGeometries.push(tubeGeo);
    group.add(new THREE.Mesh(tubeGeo, meridianMat));
  }

  const pulseGeo = new THREE.SphereGeometry(0.028, 10, 10);
  disposableGeometries.push(pulseGeo);
  const pulseInstanced = new THREE.InstancedMesh(
    pulseGeo,
    materials.emissiveGold,
    curves.length,
  );
  pulseInstanced.frustumCulled = false;
  group.add(pulseInstanced);

  const mat4 = new THREE.Matrix4();
  const pos = new THREE.Vector3();
  const quat = new THREE.Quaternion();
  const scl = new THREE.Vector3();

  const updatePulses = (elapsed: number) => {
    for (let c = 0; c < curves.length; c++) {
      const u = (elapsed * 0.045 + c * 0.26) % 1;
      curves[c].getPointAt(u, pos);
      const edgeFade = Math.min(1, u * 8, (1 - u) * 8);
      const breathe = 0.78 + 0.22 * Math.sin(u * Math.PI);
      const s = edgeFade * breathe * 0.96;
      scl.set(s, s, s);
      mat4.compose(pos, quat, scl);
      pulseInstanced.setMatrixAt(c, mat4);
    }
    pulseInstanced.instanceMatrix.needsUpdate = true;
  };

  updatePulses(0.35);

  return {
    group,
    update: (elapsed: number, motionEnabled: boolean) => {
      if (!motionEnabled) return;
      meridianMat.uniforms.uTime.value = elapsed;
      updatePulses(elapsed);
    },
    dispose: () => {
      for (const g of disposableGeometries) g.dispose();
      for (const m of disposableMaterials) m.dispose();
    },
  };
}
