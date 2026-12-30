import * as THREE from 'three';
import { brandArtwork } from '../svg/brandArtwork';
import { getWorldSpec } from '../../config/universeData';
import { SimahMaterialLibrary } from '../materials/simahMaterials';
import { buildSculptedLogoGroup } from '../svg/svgGeometryBuilder';
import {
  LIVING_NEURAL_STREAM_SPECS,
  NeuralStreamSpec,
  buildLivingNeuralCurve,
} from './neuralCoreGeometry';
import { WorldSculptureHandle } from './types';

import { homeMarkOpacity } from '../scene/heroFraming';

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
      uOpacity: { value: 1 },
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
      uniform float uOpacity;
      varying vec3 vLocalPos;

      void main() {
        float angle = atan(vLocalPos.y, vLocalPos.x);
        float radius = length(vLocalPos.xy);
        float px = max(fwidth(radius), 0.004);
        float dist = abs(radius - 3.16);
        float line = 1.0 - smoothstep(0.0, px, dist);
        float arc = smoothstep(0.45, 0.64, cos(2.0 * (angle - 0.75)));
        float warmth = 0.4 + 0.2 * sin(angle - uTime * 0.05);
        vec3 tint = mix(uColorViolet, uColorGold, mix(warmth, 1.0, arc));
        float halo = exp(-dist * 50.0) * 0.12;
        gl_FragColor = vec4(tint, (line + halo) * mix(0.32, 0.78, arc) * uOpacity);
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    forceSinglePass: true,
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
      uOpacity: { value: 1 },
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
      uniform float uOpacity;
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

        gl_FragColor = vec4(col, alpha * uOpacity);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
}

// Rasterize the actual lettering once. The soft light follows the emblem
// without a full-screen bloom pass or highlights from the other worlds.
function makeEmblemHalo(emblem: THREE.Group) {
  const mask = document.createElement('canvas');
  mask.width = 384;
  mask.height = 288;
  const ctx = mask.getContext('2d')!;
  ctx.translate(192, 144);
  ctx.scale(88, -88);
  ctx.fillStyle = 'white';
  for (const mesh of emblem.children) {
    if (!(mesh instanceof THREE.Mesh) || mesh.name.endsWith('-backing')) continue;
    const geo = mesh.geometry;
    const pos = geo.getAttribute('position');
    ctx.beginPath();
    for (const cap of geo.groups) {
      if (cap.materialIndex !== 0) continue;
      for (let n = cap.start; n < cap.start + cap.count; n += 3) {
        const first = geo.index ? geo.index.getX(n) : n;
        if (geo.attributes.normal.getZ(first) <= 0) continue;
        for (let k = 0; k < 3; k++) {
          const v = geo.index ? geo.index.getX(n + k) : n + k;
          const x = pos.getX(v) + mesh.position.x;
          const y = pos.getY(v) + mesh.position.y;
          if (k === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
      }
    }
    ctx.fill();
  }
  const canvas = document.createElement('canvas');
  canvas.width = mask.width;
  canvas.height = mask.height;
  const glow = canvas.getContext('2d')!;
  glow.filter = 'blur(18px)';
  glow.drawImage(mask, 0, 0);
  glow.filter = 'blur(5px)';
  glow.globalAlpha = 0.62;
  glow.drawImage(mask, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  const material = new THREE.MeshBasicMaterial({
    map: texture, color: '#ffac3a', transparent: true, opacity: 0.86,
    depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
  });
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(canvas.width / 88, canvas.height / 88), material);
  halo.position.z = -0.16;
  halo.renderOrder = 1;
  return halo;
}

export function buildSimahCore(
  materials: SimahMaterialLibrary,
  compact = false,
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

  // Local finishes keep the agency and other division marks in their own colors.
  const strip = document.createElement('canvas');
  strip.width = 64;
  strip.height = 128;
  const brush = strip.getContext('2d')!;
  const gold = brush.createLinearGradient(0, 0, 14, 128);
  gold.addColorStop(0, '#ffcb62');
  gold.addColorStop(0.26, '#fff3bd');
  gold.addColorStop(0.52, '#bc6313');
  gold.addColorStop(0.76, '#ffca50');
  gold.addColorStop(1, '#e58a18');
  brush.fillStyle = gold;
  brush.fillRect(0, 0, 64, 128);
  const goldMap = new THREE.CanvasTexture(strip);
  goldMap.colorSpace = THREE.SRGBColorSpace;
  const face = materials.liquidGold.clone();
  face.emissiveMap = goldMap;
  face.color.set('#ffca58');
  face.emissive.set('#ffdf9a');
  face.emissiveIntensity = 1.05;
  face.metalness = 0.72;
  face.roughness = 0.28;
  const bevel = materials.brushedChampagneGold.clone();
  bevel.color.set('#ffce72');
  bevel.emissive.set('#f49020');
  bevel.emissiveIntensity = 0.34;
  face.transparent = bevel.transparent = true;
  disposableMaterials.push(face, bevel);

  // 1. Sleek, refined, chamfered central SIMAH calligraphic badge inside the crystal orb
  const { group: emblemGroup, iconWidth, inkWidthRatio } = buildSculptedLogoGroup({
    key: 'core',
    svgSource: brandArtwork.agency,
    targetWidth: 3.04,
    curveDivisions: compact ? 9 : 24,
    compact,
    layers: {
      primary: {
        depth: 0.12,
        bevelThickness: 0.035,
        bevelSize: 0.03,
        bevelSegments: 5,
        curveSegments: 24,
        zOffset: 0.0,
        normalizeUv: true,
        frontMaterial: face,
        sideMaterial: bevel,
        backingPlate: {
          depth: 0.04,
          bevelSize: 0.015,
          zOffset: -0.055,
          material: bevel,
        },
      },
      secondary: {
        depth: 0.1,
        bevelThickness: 0.035,
        bevelSize: 0.03,
        bevelSegments: 5,
        curveSegments: 24,
        zOffset: 0.048,
        normalizeUv: true,
        frontMaterial: face,
        sideMaterial: bevel,
      },
      accent: {
        depth: 0.09,
        bevelThickness: 0.036,
        bevelSize: 0.026,
        bevelSegments: 5,
        curveSegments: 24,
        zOffset: 0.038,
        normalizeUv: true,
        frontMaterial: face,
        sideMaterial: bevel,
      },
    },
  });
  const halo = makeEmblemHalo(emblemGroup);
  emblemGroup.add(halo);
  disposableMaterials.push(halo.material);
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
      compact ? 64 : 128,
      streamSpec.tubeRadius,
      compact ? 4 : 8,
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
  const outerGlassGeo = new THREE.SphereGeometry(2.68, compact ? 36 : 64, compact ? 24 : 48);
  disposableGeometries.push(outerGlassGeo);
  const outerGlassMesh = new THREE.Mesh(
    outerGlassGeo,
    materials.coreCrystalShell,
  );
  outerGlassMesh.name = 'core-outer-crystal-shell';
  outerGlassMesh.renderOrder = 10;
  floatGroup.add(outerGlassMesh);

  // Generous radial clearance (2.72 vs 2.68) prevents any depth Z-fighting at any zoom distance
  const fresnelCoatGeo = new THREE.SphereGeometry(2.72, compact ? 36 : 64, compact ? 24 : 48);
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

  const hairlineHaloGeo = new THREE.RingGeometry(3.09, 3.23, 128);
  const hairlineHaloMat = createCoreHairlineHaloMaterial();
  disposableGeometries.push(hairlineHaloGeo);
  disposableMaterials.push(hairlineHaloMat);
  const hairlineHaloMesh = new THREE.Mesh(hairlineHaloGeo, hairlineHaloMat);
  hairlineHaloMesh.renderOrder = 12;
  meridianGroup.add(hairlineHaloMesh);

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

  // Shrink the small accents in place without touching shared world materials.
  const accents = [...facetsGroup.children, ...meridianGroup.children.slice(1),
    ...filaments.flatMap(f => [f.synapseBeadA, f.synapseBeadB])]
    .map(mesh => ({mesh, scale: mesh.scale.clone()}));
  const shellOpacity = materials.coreCrystalShell.opacity;
  const glowOpacity = halo.material.opacity;
  let lastDock = -1;

  return {
    id: 'core',
    group: root,
    logoWidth: iconWidth,
    inkWidthRatio,
    hitProxy,
    serviceHitProxies: [],
    setFocusState: () => {},
    setServiceInteraction: () => {},
    setLocale: () => {},
    update: (elapsed, delta, motionEnabled, _camera, dock = 0) => {
      const drift = 1 - THREE.MathUtils.smoothstep(dock, .25, .6);
      if (dock !== lastDock) {
        lastDock = dock;
        const glass = 1 - THREE.MathUtils.smoothstep(dock, .1, .56);
        const gold = 1 - homeMarkOpacity(dock);
        floatGroup.visible = gold > 0;
        face.opacity = bevel.opacity = gold;
        halo.material.opacity = glowOpacity * glass;
        materials.coreCrystalShell.opacity = shellOpacity * glass;
        materials.coreFresnelGlass.uniforms.uOpacity.value = glass;
        hairlineHaloMat.uniforms.uOpacity.value = glass;
        for (const f of filaments) f.material.uniforms.uOpacity.value = glass;
        for (const {mesh, scale} of accents) mesh.scale.copy(scale).multiplyScalar(glass);
        neuralGroup.visible = facetsGroup.visible = meridianGroup.visible = glass > 0;
        outerGlassMesh.visible = fresnelCoatMesh.visible = glass > 0;
      }
      emblemGroup.position.y = .06 * drift;
      floatGroup.position.y = motionEnabled ? Math.sin(elapsed * .18) * .07 * drift : 0;
      emblemGroup.rotation.y = motionEnabled ? Math.sin(elapsed * .09) * .11 * drift : 0;
      if (!motionEnabled) return;
      facetsGroup.rotation.y -= delta * 0.011;
      meridianGroup.rotation.z += delta * 0.015;
      materials.coreFresnelGlass.uniforms.uTime.value = elapsed;
      hairlineHaloMat.uniforms.uTime.value = elapsed;
      updateNeuralStreams(elapsed, delta);
    },
    dispose: () => {
      goldMap.dispose();
      halo.material.map?.dispose();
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
