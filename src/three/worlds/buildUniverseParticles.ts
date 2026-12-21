import * as THREE from 'three';

export interface UniverseParticlesHandle {
  group: THREE.Group;
  update: (elapsed: number, delta: number, motionEnabled: boolean, opening: number, pixelRatio: number) => void;
  dispose: () => void;
}

interface ParticleStratum {
  points: THREE.Points;
  geometry: THREE.BufferGeometry;
  material: THREE.PointsMaterial;
  count: number;
  basePositions: Float32Array;
  phases: Float32Array;
  speeds: Float32Array;
  amplitudes: Float32Array;
  driftRadius: Float32Array;
}

/**
 * Subtle, refined luxury ambient particle counts (within 120–150 across a wide 3D sphere).
 */
export const UNIVERSE_PARTICLE_COUNTS = {
  gpu: { primary: 95, fine: 45 },
  software: { primary: 90, fine: 40 },
} as const;

export const UNIVERSE_PARTICLE_STYLE = {
  goldHex: '#E5C158',
  purpleHex: '#972587',
  primarySize: 0.24,
  fineSize: 0.14,
  primaryOpacity: 0.42,
  fineOpacity: 0.36,
} as const;

/**
 * Generates a soft circular radial glow sprite so particles read as delicate
 * glowing stardust rather than hard square quads.
 */
function createSoftGlowTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = size * 0.5;

  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
  grad.addColorStop(0.28, 'rgba(255, 255, 255, 0.94)');
  grad.addColorStop(0.55, 'rgba(255, 255, 255, 0.42)');
  grad.addColorStop(0.82, 'rgba(255, 255, 255, 0.1)');
  grad.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function seededNoise(n: number, salt: number): number {
  const v = Math.sin(n * 127.1 + salt * 311.7) * 43758.5453123;
  return v - Math.floor(v);
}

function createSphericalParticleStratum(options: {
  count: number;
  spriteTex: THREE.CanvasTexture;
  size: number;
  opacity: number;
  salt: number;
  minRadius: number;
  maxRadius: number;
}): ParticleStratum {
  const { count, spriteTex, size, opacity, salt, minRadius, maxRadius } =
    options;

  const positions = new Float32Array(count * 3);
  const basePositions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const phases = new Float32Array(count);
  const speeds = new Float32Array(count);
  const amplitudes = new Float32Array(count);
  const driftRadius = new Float32Array(count);

  const warmGold = new THREE.Color(UNIVERSE_PARTICLE_STYLE.goldHex);
  const brandPurple = new THREE.Color(UNIVERSE_PARTICLE_STYLE.purpleHex);
  const blended = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const r1 = seededNoise(i * 7 + 1, salt);
    const r2 = seededNoise(i * 7 + 2, salt);
    const r3 = seededNoise(i * 7 + 3, salt);
    const r4 = seededNoise(i * 7 + 4, salt);
    const r5 = seededNoise(i * 7 + 5, salt);
    const r6 = seededNoise(i * 7 + 6, salt);
    const r7 = seededNoise(i * 7 + 7, salt);

    // Uniform 3D spherical distribution around the SIMAH universe
    const theta = r1 * Math.PI * 2;
    const cosPhi = 2 * r2 - 1;
    const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi));
    const radius = THREE.MathUtils.lerp(minRadius, maxRadius, Math.cbrt(r3));

    const x = radius * sinPhi * Math.cos(theta);
    let y = radius * cosPhi * 0.68 + 1.5;
    let z = radius * sinPhi * Math.sin(theta) - 2.4;

    // Keep particles framing behind & around the sculptures (never obstructing front hero faces)
    if (z > 4.2 && Math.hypot(x, y - 1.2) < 9.2) {
      z = -Math.abs(z) - 2.2;
    }

    // Keep comfortably above the obsidian floor plane
    if (y < -1.6) {
      y = -1.6 + r4 * 4.5;
    }

    const idx3 = i * 3;
    positions[idx3] = x;
    positions[idx3 + 1] = y;
    positions[idx3 + 2] = z;

    basePositions[idx3] = x;
    basePositions[idx3 + 1] = y;
    basePositions[idx3 + 2] = z;

    // Exact SIMAH brand purple (#972587) paired with subtle warm gold (#E5C158)
    if (r4 < 0.46) {
      blended.copy(warmGold);
    } else if (r4 < 0.92) {
      blended.copy(brandPurple);
    } else {
      blended.copy(brandPurple).lerp(warmGold, 0.35);
    }

    const lum = 0.88 + r5 * 0.12;
    colors[idx3] = blended.r * lum;
    colors[idx3 + 1] = blended.g * lum;
    colors[idx3 + 2] = blended.b * lum;

    // Ultra-slow, hypnotic floating drift
    phases[i] = r5 * Math.PI * 2;
    speeds[i] = 0.03 + r6 * 0.042;
    amplitudes[i] = 0.12 + r7 * 0.18;
    driftRadius[i] = 0.08 + r1 * 0.12;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size,
    map: spriteTex,
    sizeAttenuation: true,
    transparent: true,
    opacity,
    vertexColors: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    depthTest: true,
    fog: false,
    toneMapped: false,
  });

  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  points.renderOrder = -2;

  return {
    points,
    geometry,
    material,
    count,
    basePositions,
    phases,
    speeds,
    amplitudes,
    driftRadius,
  };
}

/**
 * Builds 130–140 subtle brand-purple (#972587) & warm-gold (#E5C158) ambient
 * stardust specks distributed in a wide 3D sphere behind and around the SIMAH
 * sculptures, immune to fog attenuation and camera clipping.
 */
// A sparse foreground layer anchored to the opening composition. One draw call,
// fixed seed and slow drift with no brightness pulses or particle respawning.
function createHeroDust() {
  const seeds = new Float32Array(84 * 3);
  for (let i = 0; i < seeds.length; i++) seeds[i] = seededNoise(i, 43);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(seeds, 3));
  const material = new THREE.ShaderMaterial({
    uniforms: {time: {value: 0}, opacity: {value: 0}, density: {value: 1}},
    transparent: true, depthTest: false, depthWrite: false,
    blending: THREE.AdditiveBlending, toneMapped: false,
    vertexShader: `
      uniform float time, density;
      varying vec3 tint;
      void main() {
        vec2 p = position.xy * 2.0 - 1.0;
        float z = position.z;
        p.x += 0.024 * sin(time * 0.16 + z * 35.0);
        p.y += (0.025 + 0.04 * z) * sin(time * 0.21 + position.x * 36.0);
        gl_Position = vec4(p, 0., 1.);
        gl_PointSize = density * (5.5 + 9.0 * z * z);
        tint = mix(vec3(1.,0.68,0.28), vec3(0.78,0.39,0.83), step(0.73, fract(z * 4.0)));
      }
    `,
    fragmentShader: `
      uniform float opacity;
      varying vec3 tint;
      void main() {
        vec2 d = gl_PointCoord - 0.5;
        float r = dot(d,d);
        float light = 0.75 * exp(-115.0 * r) + 0.22 * exp(-20.0 * r);
        gl_FragColor = vec4(tint, light * opacity);
      }
    `,
  });
  const dust = new THREE.Points(geometry, material);
  dust.frustumCulled = false;
  dust.renderOrder = -3;
  return dust;
}

export function buildUniverseParticles(
  isSoftwareGl: boolean,
): UniverseParticlesHandle {
  const group = new THREE.Group();
  group.name = 'simah-universe-atmosphere-particles';

  const dust = createHeroDust();
  group.add(dust);
  const spriteTex = createSoftGlowTexture();
  const counts = isSoftwareGl
    ? UNIVERSE_PARTICLE_COUNTS.software
    : UNIVERSE_PARTICLE_COUNTS.gpu;

  // Primary refined stardust sphere (subtle size & 0.42 opacity)
  const primaryLayer = createSphericalParticleStratum({
    count: counts.primary,
    spriteTex,
    size: UNIVERSE_PARTICLE_STYLE.primarySize,
    opacity: UNIVERSE_PARTICLE_STYLE.primaryOpacity,
    salt: 19.7,
    minRadius: 7.2,
    maxRadius: 24.5,
  });

  // Secondary finer pinpoint dust layer for gentle depth parallax (0.36 opacity)
  const fineLayer = createSphericalParticleStratum({
    count: counts.fine,
    spriteTex,
    size: UNIVERSE_PARTICLE_STYLE.fineSize,
    opacity: UNIVERSE_PARTICLE_STYLE.fineOpacity,
    salt: 61.3,
    minRadius: 6.4,
    maxRadius: 20.5,
  });

  const layers = [primaryLayer, fineLayer];
  for (const layer of layers) {
    group.add(layer.points);
  }

  return {
    group,
    update: (elapsed, delta, motionEnabled, opening, pixelRatio) => {
      dust.visible = opening > 0.01;
      const {uniforms} = dust.material;
      uniforms.time.value = elapsed;
      uniforms.opacity.value = opening * 0.83;
      uniforms.density.value = pixelRatio;
      if (!motionEnabled) return;

      primaryLayer.points.rotation.y += delta * 0.0014;
      fineLayer.points.rotation.y -= delta * 0.0009;

      // Smooth, slow breathing opacity (oscillating gently between 0.78x and 1.0x base opacity)
      const primaryBreath = 0.89 + 0.11 * Math.sin(elapsed * 0.22);
      const fineBreath = 0.89 + 0.11 * Math.cos(elapsed * 0.18 + 1.1);
      primaryLayer.material.opacity =
        UNIVERSE_PARTICLE_STYLE.primaryOpacity * primaryBreath;
      fineLayer.material.opacity =
        UNIVERSE_PARTICLE_STYLE.fineOpacity * fineBreath;

      for (const layer of layers) {
        const posAttr = layer.geometry.getAttribute(
          'position',
        ) as THREE.BufferAttribute;
        const arr = posAttr.array as Float32Array;

        for (let i = 0; i < layer.count; i++) {
          const idx3 = i * 3;
          const phase = layer.phases[i];
          const t = elapsed * layer.speeds[i] + phase;
          const amp = layer.amplitudes[i];
          const drift = layer.driftRadius[i];

          arr[idx3] = layer.basePositions[idx3] + Math.sin(t * 0.65) * drift;
          arr[idx3 + 1] = layer.basePositions[idx3 + 1] + Math.sin(t) * amp;
          arr[idx3 + 2] =
            layer.basePositions[idx3 + 2] + Math.cos(t * 0.55) * drift;
        }
        posAttr.needsUpdate = true;
      }
    },
    dispose: () => {
      for (const layer of layers) {
        layer.geometry.dispose();
        layer.material.dispose();
      }
      dust.material.dispose();
      dust.geometry.dispose();
      spriteTex.dispose();
    },
  };
}


/** One continuous volume shared by all worlds and the exhibition.
 * The view and projection matrices provide parallax, occlusion and lens shift.
 */
export function buildSceneStars() {
  const count = 1450;
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = 68 * seededNoise(i, 71) - 34;
    positions[i * 3 + 1] = 24 * seededNoise(i, 72) - 2.15;
    positions[i * 3 + 2] = 92 * seededNoise(i, 73) - 72;
    seeds[i] = seededNoise(i, 74);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('seed', new THREE.BufferAttribute(seeds, 1));
  const material = new THREE.ShaderMaterial({
    uniforms: {time: {value: 0}, pixelRatio: {value: 1}},
    transparent: true, depthTest: true, depthWrite: false,
    blending: THREE.AdditiveBlending, toneMapped: false,
    vertexShader: `
      attribute float seed;
      uniform float time, pixelRatio;
      varying vec3 tint;
      varying float strength;
      void main() {
        vec3 p = position;
        float phase = time * (.12 + seed * .12) + seed * 181.;
        p.xy += vec2(sin(phase), cos(phase * .8)) * .095;
        vec4 eye = modelViewMatrix * vec4(p,1.);
        gl_Position = projectionMatrix * eye;
        float depth = -eye.z;
        float size = (5. + 16. * pow(seed, 5.)) * 20. / max(4.,depth);
        gl_PointSize = pixelRatio * clamp(size, 2.5, 28.);
        float colorSeed = fract(seed * 41.);
        tint = colorSeed < .4 ? vec3(1.,.79,.4) : colorSeed < .75 ? vec3(.87,.39,.79) : vec3(.98,.94,1.);
        float lens = clamp(projectionMatrix[1][1] * .46, .32, 1.);
        vec2 ndc = gl_Position.xy / max(.1, depth);
        float falloff = mix(.36, .86, smoothstep(.18, .88, length(ndc)));
        strength = falloff * lens * smoothstep(2.,7.,depth) * (1.-smoothstep(24.,49.,depth))
          * (.48 + .32 * seed + .12 * sin(phase * 2.));
      }
    `,
    fragmentShader: `
      varying vec3 tint;
      varying float strength;
      void main() {
        vec2 d = abs(gl_PointCoord - .5) * 2.;
        float star = pow(sqrt(d.x) + sqrt(d.y), 2.);
        float light = 1. - smoothstep(.3,1.,star) + .36 * exp(-6. * dot(d,d));
        gl_FragColor = vec4(tint, light * strength);
      }
    `,
  });
  const points = new THREE.Points(geometry, material);
  points.name = 'scene-stars';
  return points;
}
