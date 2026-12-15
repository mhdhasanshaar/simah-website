import * as THREE from 'three';
import { SIMAH_PALETTE } from '../../config/universeData';

export interface SimahMaterialLibrary {
  // Core & Agency
  royalPurpleLacquer: THREE.MeshPhysicalMaterial;
  dichroicPlumMetal: THREE.MeshPhysicalMaterial;
  liquidGold: THREE.MeshPhysicalMaterial;
  brushedChampagneGold: THREE.MeshPhysicalMaterial;
  satinChrome: THREE.MeshPhysicalMaterial;
  mirrorChrome: THREE.MeshPhysicalMaterial;
  rosePinkAccent: THREE.MeshPhysicalMaterial;
  velvetDeepPlum: THREE.MeshPhysicalMaterial;
  obsidianAnodized: THREE.MeshPhysicalMaterial;
  // Studio
  smokedCrystalGlass: THREE.MeshPhysicalMaterial;
  studioTitaniumPlum: THREE.MeshPhysicalMaterial;
  // Training
  forestEmeraldLacquer: THREE.MeshPhysicalMaterial;
  emeraldTintedGlass: THREE.MeshPhysicalMaterial;
  trainingPurpleGradient: THREE.MeshPhysicalMaterial;
  trainingPurpleTintedGlass: THREE.MeshPhysicalMaterial;
  // Core optical glass & subtle Fresnel rim shader
  coreCrystalShell: THREE.MeshPhysicalMaterial;
  coreFresnelGlass: THREE.ShaderMaterial;
  crystalPrismFacet: THREE.MeshPhysicalMaterial;
  // Luminous HDR accents (selected by UnrealBloomPass threshold >= 1.0)
  emissiveGold: THREE.MeshStandardMaterial;
  emissiveViolet: THREE.MeshStandardMaterial;
  emissiveRose: THREE.MeshStandardMaterial;
  // Floor
  stageFloor: THREE.MeshStandardMaterial;
  dispose: () => void;
}

function createBrushedMetalTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  let seed = 4219;
  const nextRand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let y = 0; y < size; y++) {
    const luma = Math.floor(118 + nextRand() * 22);
    ctx.fillStyle = `rgb(${luma},${luma},${luma})`;
    ctx.fillRect(0, y, size, 1);
  }
  for (let i = 0; i < 420; i++) {
    const x = nextRand() * size;
    const y = nextRand() * size;
    const len = 24 + nextRand() * 76;
    const bright = nextRand() > 0.5 ? 168 : 96;
    ctx.fillStyle = `rgba(${bright},${bright},${bright},0.18)`;
    ctx.fillRect(x, y, len, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createMicroGrainTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const imgData = ctx.createImageData(size, size);

  let seed = 9187;
  const nextRand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < imgData.data.length; i += 4) {
    const v = Math.floor(122 + nextRand() * 16);
    imgData.data[i] = v;
    imgData.data[i + 1] = v;
    imgData.data[i + 2] = v;
    imgData.data[i + 3] = 255;
  }
  ctx.putImageData(imgData, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 5);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createRadialShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.04,
    size / 2,
    size / 2,
    size * 0.5,
  );
  grad.addColorStop(0, 'rgba(2, 1, 4, 0.85)');
  grad.addColorStop(0.5, 'rgba(4, 2, 8, 0.36)');
  grad.addColorStop(1, 'rgba(4, 2, 8, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createFloorFadeAlphaTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.05,
    size / 2,
    size / 2,
    size * 0.49,
  );
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.45, '#8c8c8c');
  grad.addColorStop(0.76, '#262626');
  grad.addColorStop(1, '#000000');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  return new THREE.CanvasTexture(canvas);
}

/**
 * Subtle Optical Crystal Fresnel Rim Shader:
 * Keeps the central aperture 100% optically clear so the sculpted SIMAH logo
 * inside never looks hazy or soapy, while adding a razor-refined violet/platinum
 * Fresnel grazing-angle rim and soft overhead studio catchlight.
 */
function createOpticalCrystalRimShader(options: {
  rimViolet: string;
  rimPlatinum: string;
  rimGold: string;
  rimStrength: number;
  fresnelPower: number;
}): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uRimViolet: { value: new THREE.Color(options.rimViolet) },
      uRimPlatinum: { value: new THREE.Color(options.rimPlatinum) },
      uRimGold: { value: new THREE.Color(options.rimGold) },
      uRimStrength: { value: options.rimStrength },
      uFresnelPower: { value: options.fresnelPower },
      uTime: { value: 0 },
    },
    vertexShader: `
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;

      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uRimViolet;
      uniform vec3 uRimPlatinum;
      uniform vec3 uRimGold;
      uniform float uRimStrength;
      uniform float uFresnelPower;
      uniform float uTime;

      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;

      void main() {
        vec3 N = normalize(vWorldNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);
        float ndotv = clamp(abs(dot(N, V)), 0.0, 1.0);

        // Tight optical Fresnel edge (crystal clear center, refined grazing halo)
        float fresnel = pow(1.0 - ndotv, uFresnelPower);
        float fineEdge = smoothstep(0.76, 0.99, 1.0 - ndotv);

        // Subtle directional studio tint: cool violet left, champagne right, platinum crown
        float sideMix = smoothstep(-0.7, 0.7, N.x);
        vec3 edgeTint = mix(uRimViolet, uRimGold, sideMix * 0.42);
        edgeTint = mix(edgeTint, uRimPlatinum, smoothstep(0.25, 0.92, N.y) * 0.55);

        // Clean architectural overhead softbox specular ribbon (subtle, never blows out)
        float softbox =
          exp(-pow((N.y - 0.68) * 6.8, 2.0)) *
          exp(-pow((N.x - 0.14) * 2.8, 2.0)) *
          smoothstep(0.14, 0.58, N.z);
        softbox = pow(clamp(softbox, 0.0, 1.0), 2.1);

        // Subtle secondary studio rim specular on left shoulder
        vec3 L = normalize(vec3(-0.76, 0.42, 0.50));
        vec3 H = normalize(L + V);
        float spec = pow(max(dot(N, H), 0.0), 84.0);

        vec3 col = edgeTint * (fresnel * uRimStrength + fineEdge * 0.24);
        col += vec3(0.96, 0.94, 0.98) * (softbox * 0.26 + spec * 0.18);

        float alpha = clamp(
          fresnel * 0.44 + fineEdge * 0.22 + softbox * 0.18 + spec * 0.12,
          0.0,
          0.56
        );

        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
    blending: THREE.AdditiveBlending,
    toneMapped: true,
  });
}

function createPurpleGradientTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, size, size, 0);
  grad.addColorStop(0, '#3d1b43');
  grad.addColorStop(1, '#972587');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.anisotropy = Math.min(4, maxAnisotropy);
  texture.needsUpdate = true;
  return texture;
}

export function createSimahMaterials(
  isSoftwareGl: boolean,
  maxAnisotropy: number,
): SimahMaterialLibrary {
  const brushedMap = createBrushedMetalTexture(maxAnisotropy);
  const grainMap = createMicroGrainTexture(maxAnisotropy);
  const floorAlphaMap = createFloorFadeAlphaTexture();
  const trainingGradientMap = createPurpleGradientTexture(maxAnisotropy);

  // Deep satin metallic purple/magenta (replaces flat plastic purple)
  const royalPurpleLacquer = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#972587'),
    metalness: 0.54,
    roughness: 0.32,
    clearcoat: 0.66,
    clearcoatRoughness: 0.12,
    envMapIntensity: 1.25,
    emissive: new THREE.Color('#240620'),
    emissiveIntensity: 0.08,
    bumpMap: grainMap,
    bumpScale: 0.0012,
  });

  const dichroicPlumMetal = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#7f1f74'),
    metalness: 0.64,
    roughness: 0.25,
    clearcoat: 0.8,
    clearcoatRoughness: 0.12,
    envMapIntensity: 1.3,
    emissive: new THREE.Color('#20061d'),
    emissiveIntensity: 0.08,
    bumpMap: brushedMap,
    bumpScale: 0.0022,
  });

  // Luxury warm champagne-gold metallic PBR
  const liquidGold = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#edc273'),
    metalness: 0.9,
    roughness: 0.18,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1,
    anisotropy: 0.6,
    envMapIntensity: 1.17,
    emissive: new THREE.Color('#3a2706'),
    emissiveIntensity: 0.05,
    bumpMap: brushedMap,
    bumpScale: 0.0016,
  });

  const brushedChampagneGold = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#edc273'),
    metalness: 0.9,
    roughness: 0.2,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1,
    anisotropy: 0.78,
    envMapIntensity: 1.35,
    emissive: new THREE.Color('#352305'),
    emissiveIntensity: 0.04,
    bumpMap: brushedMap,
    bumpScale: 0.003,
  });

  const satinChrome = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#e8e5ec'),
    metalness: 0.9,
    roughness: 0.2,
    clearcoat: 0.85,
    clearcoatRoughness: 0.1,
    anisotropy: 0.5,
    envMapIntensity: 1.25,
    emissive: new THREE.Color('#14121a'),
    emissiveIntensity: 0.04,
    bumpMap: brushedMap,
    bumpScale: 0.0018,
  });

  const mirrorChrome = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#f4f1f8'),
    metalness: 0.92,
    roughness: 0.14,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    envMapIntensity: 1.35,
    emissive: new THREE.Color('#16131e'),
    emissiveIntensity: 0.04,
  });

  const rosePinkAccent = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(SIMAH_PALETTE.pink),
    metalness: 0.62,
    roughness: 0.24,
    clearcoat: 0.85,
    clearcoatRoughness: 0.1,
    envMapIntensity: 1.25,
    emissive: new THREE.Color('#331128'),
    emissiveIntensity: 0.06,
  });

  const velvetDeepPlum = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#5a2266'),
    metalness: 0.54,
    roughness: 0.32,
    clearcoat: 0.66,
    clearcoatRoughness: 0.12,
    envMapIntensity: 1.25,
    emissive: new THREE.Color('#210927'),
    emissiveIntensity: 0.09,
    bumpMap: grainMap,
    bumpScale: 0.0016,
  });

  const obsidianAnodized = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#14101c'),
    metalness: 0.84,
    roughness: 0.28,
    clearcoat: 0.7,
    clearcoatRoughness: 0.14,
    envMapIntensity: 1.15,
    bumpMap: brushedMap,
    bumpScale: 0.0022,
  });

  const smokedCrystalGlass = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#ddd0e8'),
    metalness: 0.05,
    roughness: 0.08,
    transmission: isSoftwareGl ? 0 : 0.86,
    transparent: true,
    opacity: isSoftwareGl ? 0.5 : 1.0,
    ior: 1.48,
    thickness: 0.75,
    attenuationColor: new THREE.Color('#7a2f7f'),
    attenuationDistance: 2.2,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    envMapIntensity: 1.35,
  });

  const studioTitaniumPlum = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#7d2176'),
    metalness: 0.54,
    roughness: 0.32,
    clearcoat: 0.66,
    clearcoatRoughness: 0.11,
    envMapIntensity: 1.28,
    emissive: new THREE.Color('#20061e'),
    emissiveIntensity: 0.08,
    bumpMap: brushedMap,
    bumpScale: 0.0025,
  });

  const forestEmeraldLacquer = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#2d662a'),
    metalness: 0.55,
    roughness: 0.24,
    clearcoat: 0.85,
    clearcoatRoughness: 0.1,
    emissive: new THREE.Color('#0c210b'),
    emissiveIntensity: 0.08,
    bumpMap: grainMap,
    bumpScale: 0.0018,
  });

  const emeraldTintedGlass = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#8ac996'),
    metalness: 0.08,
    roughness: 0.07,
    transmission: isSoftwareGl ? 0 : 0.82,
    transparent: true,
    opacity: isSoftwareGl ? 0.3 : 1.0,
    ior: 1.48,
    thickness: 0.5,
    attenuationColor: new THREE.Color(SIMAH_PALETTE.darkGreen),
    attenuationDistance: 1.8,
    clearcoat: 1.0,
  });

  // SIMAH Training Center gradient (#3d1b43 -> #972587) in satin metallic physical finish
  const trainingPurpleGradient = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#ffffff'),
    map: trainingGradientMap,
    metalness: 0.54,
    roughness: 0.32,
    clearcoat: 0.66,
    clearcoatRoughness: 0.1,
    envMapIntensity: 1.28,
    emissive: new THREE.Color('#ffffff'),
    emissiveMap: trainingGradientMap,
    emissiveIntensity: 0.14,
    bumpMap: grainMap,
    bumpScale: 0.0015,
  });

  const trainingPurpleTintedGlass = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#c892c6'),
    metalness: 0.04,
    roughness: 0.07,
    transmission: isSoftwareGl ? 0 : 0.86,
    transparent: true,
    opacity: isSoftwareGl ? 0.16 : 1.0,
    ior: 1.46,
    thickness: 0.45,
    attenuationColor: new THREE.Color('#8a2d82'),
    attenuationDistance: 2.6,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
  });

  // Clean, dark-tinted crystal orb (zero transmission Z-fighting/flicker with Bloom;
  // inner SIMAH emblem remains 100% sharp and clearly readable at all angles)
  const coreCrystalShell = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#1c1229'),
    transparent: true,
    opacity: 0.15,
    roughness: 0.1,
    metalness: 0.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    envMapIntensity: 0.35,
    depthWrite: false,
  });

  // Smooth, subtle Fresnel rim glow shell around the dark-tinted crystal orb
  const coreFresnelGlass = createOpticalCrystalRimShader({
    rimViolet: '#a75bd6',
    rimPlatinum: '#ddd4ee',
    rimGold: '#E5C158',
    rimStrength: 0.46,
    fresnelPower: 4.35,
  });

  const crystalPrismFacet = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#cbbce0'),
    metalness: 0.14,
    roughness: 0.1,
    transparent: true,
    opacity: 0.24,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    envMapIntensity: 0.55,
    depthWrite: false,
  });

  // Selective HDR emissive accents (peak > 1.3 luminanceThreshold for subtle Bloom highlights only)
  const emissiveGold = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffefc2'),
    emissive: new THREE.Color('#E5C158'),
    emissiveIntensity: 1.22,
    roughness: 0.18,
    metalness: 0.2,
    toneMapped: false,
  });

  const emissiveViolet = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#eab0eb'),
    emissive: new THREE.Color('#b642c2'),
    emissiveIntensity: 1.18,
    roughness: 0.18,
    metalness: 0.15,
    toneMapped: false,
  });

  const emissiveRose = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#f4c8e6'),
    emissive: new THREE.Color(SIMAH_PALETTE.pink),
    emissiveIntensity: 1.55,
    roughness: 0.2,
    metalness: 0.15,
    toneMapped: false,
  });

  // Deep velvety charcoal floor that catches subtle specular pools without ever turning gray
  const stageFloor = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#07060b'),
    metalness: 0.36,
    roughness: 0.56,
    envMapIntensity: 0.35,
    bumpMap: grainMap,
    bumpScale: 0.0025,
    alphaMap: floorAlphaMap,
    transparent: true,
    depthWrite: false,
  });

  const allMaterials: THREE.Material[] = [
    royalPurpleLacquer,
    dichroicPlumMetal,
    liquidGold,
    brushedChampagneGold,
    satinChrome,
    mirrorChrome,
    rosePinkAccent,
    velvetDeepPlum,
    obsidianAnodized,
    smokedCrystalGlass,
    studioTitaniumPlum,
    forestEmeraldLacquer,
    emeraldTintedGlass,
    trainingPurpleGradient,
    trainingPurpleTintedGlass,
    coreCrystalShell,
    coreFresnelGlass,
    crystalPrismFacet,
    emissiveGold,
    emissiveViolet,
    emissiveRose,
    stageFloor,
  ];

  return {
    royalPurpleLacquer,
    dichroicPlumMetal,
    liquidGold,
    brushedChampagneGold,
    satinChrome,
    mirrorChrome,
    rosePinkAccent,
    velvetDeepPlum,
    obsidianAnodized,
    smokedCrystalGlass,
    studioTitaniumPlum,
    forestEmeraldLacquer,
    emeraldTintedGlass,
    trainingPurpleGradient,
    trainingPurpleTintedGlass,
    coreCrystalShell,
    coreFresnelGlass,
    crystalPrismFacet,
    emissiveGold,
    emissiveViolet,
    emissiveRose,
    stageFloor,
    dispose: () => {
      brushedMap.dispose();
      grainMap.dispose();
      floorAlphaMap.dispose();
      trainingGradientMap.dispose();
      for (const m of allMaterials) {
        m.dispose();
      }
    },
  };
}
