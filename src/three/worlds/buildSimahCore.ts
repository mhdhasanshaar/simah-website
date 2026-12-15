import * as THREE from 'three';
import agencySvgRaw from '../../assets/logos/simah-agency.svg?raw';
import { getWorldSpec } from '../../config/universeData';
import { SimahMaterialLibrary } from '../materials/simahMaterials';
import { buildSculptedLogoGroup } from '../svg/svgGeometryBuilder';
import {
  LIVING_NEURAL_STREAM_SPECS,
  NeuralStreamSpec,
  buildLivingNeuralCurve,
} from './neuralCoreGeometry';
import { WorldSculptureHandle } from './types';

interface NeuralFilamentRuntime {
  spec: NeuralStreamSpec;
  pivot: THREE.Group;
  curve: THREE.CatmullRomCurve3;
  material: THREE.ShaderMaterial;
  synapseBeadA: THREE.Mesh;
  synapseBeadB: THREE.Mesh;
}

/**
 * Creates an ultra-thin, anti-aliased glowing hairline halo shader for the
 * Core's equatorial orbital meridian with gentle angular opacity falloff.
 */
function createCoreHairlineHaloMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColorGold: { value: new THREE.Color('#E5C158') },
      uColorViolet: { value: new THREE.Color('#b66bd6') },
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
      uniform vec3 uColorGold;
      uniform vec3 uColorViolet;
      uniform float uTime;
      varying vec3 vLocalPos;

      void main() {
        float angle = atan(vLocalPos.y, vLocalPos.x);
        float radius = length(vLocalPos.xy);
        float distFromCore = abs(radius - 3.16) / 0.036;

        float coreLine = exp(-pow(distFromCore * 4.4, 2.0));
        float softHalo = exp(-pow(distFromCore * 1.75, 2.0)) * 0.28;

        float waveA = 0.5 + 0.5 * cos(angle * 2.0 - uTime * 0.10);
        float waveB = 0.5 + 0.5 * sin(angle - uTime * 0.05);
        float falloff = mix(0.75, 1.0, waveA);

        vec3 tint = mix(uColorViolet, uColorGold, waveB * 0.65 + 0.2);
        vec3 color = tint * (coreLine * 1.08 + softHalo * 0.52);
        float alpha = clamp((coreLine + softHalo) * falloff * 0.62, 0.0, 0.72);

        gl_FragColor = vec4(color, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    toneMapped: true,
  });
}

/**
 * Living Neural Core stream shader:
 * Renders a silky, continuous translucent energy filament with two smoothly
 * traveling glowing synapse pulses and automatic front-window dimming so the
 * central SIMAH emblem stays 100% sharp and readable at all times.
 */
function createNeuralFilamentMaterial(
  spec: NeuralStreamSpec,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uBaseColor: { value: new THREE.Color(spec.colorHex) },
      uPulseColor: { value: new THREE.Color(spec.pulseColorHex) },
      uTime: { value: 0 },
      uSpeed: { value: spec.pulseSpeed },
      uOffset: { value: spec.pulseOffset },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vViewPos;

      void main() {
        vUv = uv;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vViewPos = mvPosition.xyz;
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 uBaseColor;
      uniform vec3 uPulseColor;
      uniform float uTime;
      uniform float uSpeed;
      uniform float uOffset;

      varying vec2 vUv;
      varying vec3 vViewPos;

      float periodicPulse(float u, float headPos, float tailLen) {
        float d = fract(headPos - u);
        // Smooth asymmetric comet envelope: soft glowing head + velvety trailing tail
        float head = exp(-pow(min(d, 1.0 - d) / 0.026, 2.0));
        float tail = exp(-d / tailLen) * smoothstep(0.0, 0.016, d) * smoothstep(0.42, 0.02, d);
        return clamp(head + tail * 0.78, 0.0, 1.0);
      }

      void main() {
        float headA = fract(uOffset + uTime * uSpeed);
        float headB = fract(uOffset + 0.5 + uTime * uSpeed * 0.92);

        float pulseA = periodicPulse(vUv.x, headA, 0.09);
        float pulseB = periodicPulse(vUv.x, headB, 0.075) * 0.75;
        float pulse = clamp(pulseA + pulseB, 0.0, 1.0);

        // Calm, hypnotic longitudinal breathing shimmer (0.76 -> 1.0)
        float breath = 0.88 + 0.12 * sin(vUv.x * 12.56637 - uTime * 0.20 + uOffset * 6.2831);

        // Base filament stays refined & below bloom threshold; traveling synapse peaks gently
        vec3 col = uBaseColor * (0.58 * breath) + uPulseColor * (pulse * 1.24);
        float alpha = clamp(0.24 * breath + pulse * 0.56, 0.0, 0.86);

        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
}

export function buildSimahCore(
  materials: SimahMaterialLibrary,
): WorldSculptureHandle {
  const spec = getWorldSpec('core');
  const root = new THREE.Group();
  root.name = 'world-core';
  root.position.set(spec.position.x, spec.position.y, spec.position.z);

  const disposableGeometries: THREE.BufferGeometry[] = [];
  const disposableMaterials: THREE.Material[] = [];

  const floatGroup = new THREE.Group();
  floatGroup.name = 'core-float-assembly';
  root.add(floatGroup);

  // 1. Sleek, refined, chamfered central SIMAH calligraphic badge inside the crystal orb
  const { group: emblemGroup } = buildSculptedLogoGroup({
    key: 'core',
    svgSource: agencySvgRaw,
    targetWidth: 3.04,
    curveDivisions: 24,
    layers: {
      primary: {
        depth: 0.12,
        bevelThickness: 0.035,
        bevelSize: 0.03,
        bevelSegments: 5,
        curveSegments: 24,
        zOffset: 0.0,
        frontMaterial: materials.royalPurpleLacquer,
        sideMaterial: materials.liquidGold,
        backingPlate: {
          depth: 0.04,
          bevelSize: 0.015,
          zOffset: -0.055,
          material: materials.obsidianAnodized,
        },
      },
      secondary: {
        depth: 0.1,
        bevelThickness: 0.035,
        bevelSize: 0.03,
        bevelSegments: 5,
        curveSegments: 24,
        zOffset: 0.048,
        frontMaterial: materials.liquidGold,
        sideMaterial: materials.mirrorChrome,
      },
      accent: {
        depth: 0.09,
        bevelThickness: 0.036,
        bevelSize: 0.026,
        bevelSegments: 5,
        curveSegments: 24,
        zOffset: 0.038,
        frontMaterial: materials.rosePinkAccent,
        sideMaterial: materials.liquidGold,
      },
    },
  });
  emblemGroup.name = 'core-emblem';
  emblemGroup.position.set(0, 0.06, 0);
  emblemGroup.renderOrder = 2;
  floatGroup.add(emblemGroup);

  // 2. Smooth "Living Neural Core": 6 continuous curved CatmullRomCurve3 orbital energy streams
  const neuralGroup = new THREE.Group();
  neuralGroup.name = 'core-living-neural-streams';
  floatGroup.add(neuralGroup);

  const synapseBeadGeo = new THREE.SphereGeometry(0.026, 12, 12);
  disposableGeometries.push(synapseBeadGeo);

  const filaments: NeuralFilamentRuntime[] = [];

  for (let i = 0; i < LIVING_NEURAL_STREAM_SPECS.length; i++) {
    const streamSpec = LIVING_NEURAL_STREAM_SPECS[i];
    const pivot = new THREE.Group();
    pivot.name = streamSpec.id;
    pivot.rotation.set(streamSpec.tiltX, streamSpec.tiltY, streamSpec.tiltZ);
    neuralGroup.add(pivot);

    const curve = buildLivingNeuralCurve(streamSpec);
    const tubeGeo = new THREE.TubeGeometry(
      curve,
      128,
      streamSpec.tubeRadius,
      8,
      true,
    );
    const tubeMat = createNeuralFilamentMaterial(streamSpec);
    disposableGeometries.push(tubeGeo);
    disposableMaterials.push(tubeMat);

    const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
    tubeMesh.renderOrder = 5;
    pivot.add(tubeMesh);

    const beadMat =
      i % 2 === 0 ? materials.emissiveGold : materials.emissiveViolet;
    const synapseBeadA = new THREE.Mesh(synapseBeadGeo, beadMat);
    const synapseBeadB = new THREE.Mesh(synapseBeadGeo, materials.emissiveRose);
    synapseBeadA.scale.setScalar(1.0);
    synapseBeadB.scale.setScalar(0.76);
    synapseBeadA.renderOrder = 6;
    synapseBeadB.renderOrder = 6;
    pivot.add(synapseBeadA, synapseBeadB);

    filaments.push({
      spec: streamSpec,
      pivot,
      curve,
      material: tubeMat,
      synapseBeadA,
      synapseBeadB,
    });
  }

  // 3. Six subtle floating geometric crystal facets framing the inner rim
  const facetsGroup = new THREE.Group();
  facetsGroup.name = 'core-floating-facets';
  floatGroup.add(facetsGroup);

  const diamondFacetShape = new THREE.Shape();
  diamondFacetShape.moveTo(0, 0.2);
  diamondFacetShape.lineTo(0.09, 0);
  diamondFacetShape.lineTo(0, -0.2);
  diamondFacetShape.lineTo(-0.09, 0);
  diamondFacetShape.closePath();

  const facetGeo = new THREE.ExtrudeGeometry(diamondFacetShape, {
    depth: 0.022,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.008,
    bevelSegments: 4,
    curveSegments: 16,
  });
  facetGeo.center();
  disposableGeometries.push(facetGeo);

  const facetCount = 6;
  for (let i = 0; i < facetCount; i++) {
    const angle = (i / facetCount) * Math.PI * 2 + 0.42;
    const elev = (i % 2 === 0 ? 1 : -1) * 0.44;
    const r = 2.18;
    const mesh = new THREE.Mesh(
      facetGeo,
      i % 2 === 0 ? materials.crystalPrismFacet : materials.brushedChampagneGold,
    );
    mesh.position.set(
      Math.cos(angle) * r,
      elev * 1.4,
      Math.sin(angle) * r,
    );
    mesh.lookAt(0, 0, 0);
    mesh.rotateZ(0.35 * (i % 2 === 0 ? 1 : -1));
    mesh.renderOrder = 7;
    facetsGroup.add(mesh);
  }

  // 4. Clean, flicker-free dark-tinted crystal orb + smooth Fresnel rim shell
  const outerGlassGeo = new THREE.SphereGeometry(2.68, 64, 48);
  disposableGeometries.push(outerGlassGeo);
  const outerGlassMesh = new THREE.Mesh(
    outerGlassGeo,
    materials.coreCrystalShell,
  );
  outerGlassMesh.name = 'core-outer-crystal-shell';
  outerGlassMesh.renderOrder = 10;
  floatGroup.add(outerGlassMesh);

  // Generous radial clearance (2.72 vs 2.68) prevents any depth Z-fighting at any zoom distance
  const fresnelCoatGeo = new THREE.SphereGeometry(2.72, 64, 48);
  disposableGeometries.push(fresnelCoatGeo);
  const fresnelCoatMesh = new THREE.Mesh(
    fresnelCoatGeo,
    materials.coreFresnelGlass,
  );
  fresnelCoatMesh.name = 'core-fresnel-coat';
  fresnelCoatMesh.renderOrder = 11;
  floatGroup.add(fresnelCoatMesh);

  // 5. Ultra-thin anti-aliased glowing hairline equatorial meridian
  const meridianGroup = new THREE.Group();
  meridianGroup.rotation.set(0.32, 0.14, -0.22);
  floatGroup.add(meridianGroup);

  const meridianGeo = new THREE.TorusGeometry(3.16, 0.007, 16, 128);
  disposableGeometries.push(meridianGeo);
  const meridianMesh = new THREE.Mesh(meridianGeo, materials.obsidianAnodized);
  meridianGroup.add(meridianMesh);

  const hairlineHaloGeo = new THREE.RingGeometry(3.124, 3.196, 128);
  const hairlineHaloMat = createCoreHairlineHaloMaterial();
  disposableGeometries.push(hairlineHaloGeo);
  disposableMaterials.push(hairlineHaloMat);
  const hairlineHaloMesh = new THREE.Mesh(hairlineHaloGeo, hairlineHaloMat);
  hairlineHaloMesh.renderOrder = 12;
  meridianGroup.add(hairlineHaloMesh);

  // Two opposing sleek champagne-gold hairline arcs integrated flush on the meridian
  const goldArcGeo = new THREE.TorusGeometry(
    3.162,
    0.01,
    16,
    64,
    Math.PI * 0.32,
  );
  disposableGeometries.push(goldArcGeo);
  const goldArcA = new THREE.Mesh(goldArcGeo, materials.liquidGold);
  goldArcA.rotation.z = 0.25;
  const goldArcB = new THREE.Mesh(goldArcGeo, materials.liquidGold);
  goldArcB.rotation.z = Math.PI + 0.25;
  meridianGroup.add(goldArcA, goldArcB);

  // Four minimal cardinal diamond markers seated on the meridian
  const markerGeo = new THREE.OctahedronGeometry(0.042, 0);
  disposableGeometries.push(markerGeo);
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2;
    const marker = new THREE.Mesh(
      markerGeo,
      k % 2 === 0 ? materials.liquidGold : materials.mirrorChrome,
    );
    marker.position.set(Math.cos(a) * 3.16, Math.sin(a) * 3.16, 0);
    meridianGroup.add(marker);
  }

  // 6. Invisible bounding raycast sphere
  const hitGeo = new THREE.SphereGeometry(2.85, 16, 12);
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  disposableGeometries.push(hitGeo);
  disposableMaterials.push(hitMat);
  const hitProxy = new THREE.Mesh(hitGeo, hitMat);
  hitProxy.name = 'hit-proxy-core';
  hitProxy.userData.worldId = 'core';
  root.add(hitProxy);

  const updateNeuralStreams = (elapsed: number, delta: number) => {
    for (const f of filaments) {
      f.material.uniforms.uTime.value = elapsed;

      if (delta > 0) {
        f.pivot.rotation.x += delta * f.spec.rotSpeedX;
        f.pivot.rotation.y += delta * f.spec.rotSpeedY;
        f.pivot.rotation.z += delta * f.spec.rotSpeedZ;
      }

      const uA = (f.spec.pulseOffset + elapsed * f.spec.pulseSpeed) % 1;
      const uB =
        (f.spec.pulseOffset + 0.5 + elapsed * f.spec.pulseSpeed * 0.92) % 1;
      f.curve.getPointAt(uA, f.synapseBeadA.position);
      f.curve.getPointAt(uB, f.synapseBeadB.position);
    }
  };

  updateNeuralStreams(0.35, 0);

  return {
    id: 'core',
    group: root,
    hitProxy,
    serviceHitProxies: [],
    setFocusState: () => {},
    setServiceInteraction: () => {},
    setLocale: () => {},
    update: (elapsed: number, delta: number, motionEnabled: boolean) => {
      if (!motionEnabled) return;
      floatGroup.position.y = Math.sin(elapsed * 0.18) * 0.07;
      emblemGroup.rotation.y = Math.sin(elapsed * 0.09) * 0.11;
      facetsGroup.rotation.y -= delta * 0.011;
      meridianGroup.rotation.z += delta * 0.015;
      materials.coreFresnelGlass.uniforms.uTime.value = elapsed;
      hairlineHaloMat.uniforms.uTime.value = elapsed;
      updateNeuralStreams(elapsed, delta);
    },
    dispose: () => {
      emblemGroup.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
        }
      });
      for (const g of disposableGeometries) g.dispose();
      for (const m of disposableMaterials) m.dispose();
    },
  };
}
