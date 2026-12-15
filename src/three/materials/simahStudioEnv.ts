import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

function createSoftboxGradientTexture(
  coreHex: string,
  midHex: string,
  edgeHex: string,
): THREE.CanvasTexture {
  const w = 256;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(
    w * 0.5,
    h * 0.48,
    w * 0.04,
    w * 0.5,
    h * 0.5,
    w * 0.5,
  );
  grad.addColorStop(0, coreHex);
  grad.addColorStop(0.45, midHex);
  grad.addColorStop(1, edgeHex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates an ultra-clean procedural Studio HDRI environment map using
 * PMREMGenerator over RoomEnvironment augmented with custom luxury softbox
 * lightformers (overhead gallery strip, warm champagne-gold reflector, cool
 * violet rim strip, and front jeweler's catchlight card) so high-metalness
 * champagne gold and satin metallic purple catch crisp, realistic reflections
 * with zero flat plastic look and zero external HDR dependencies.
 */
export function createSimahStudioEnvironment(
  renderer: THREE.WebGLRenderer,
): THREE.WebGLRenderTarget {
  const envScene = new RoomEnvironment();

  // Slightly darken the neutral RoomEnvironment walls so dark luxury metals retain
  // rich high-contrast specular falloff rather than looking grey or washed out.
  envScene.traverse((obj) => {
    if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshStandardMaterial) {
      obj.material.color.multiplyScalar(0.32);
    }
  });

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const addLightformer = (
    colorHex: string,
    intensity: number,
    width: number,
    height: number,
    pos: [number, number, number],
    lookAt: [number, number, number] = [0, 0, 0],
    gradColors?: [string, string, string],
  ) => {
    const geo = new THREE.PlaneGeometry(width, height);
    const col = new THREE.Color(colorHex).multiplyScalar(intensity);
    let map: THREE.CanvasTexture | undefined;
    if (gradColors) {
      map = createSoftboxGradientTexture(
        gradColors[0],
        gradColors[1],
        gradColors[2],
      );
      textures.push(map);
    }
    const mat = new THREE.MeshBasicMaterial({
      color: col,
      ...(map ? { map } : {}),
      side: THREE.DoubleSide,
      toneMapped: false,
    });
    geometries.push(geo);
    materials.push(mat);

    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.lookAt(lookAt[0], lookAt[1], lookAt[2]);
    envScene.add(mesh);
  };

  // 1. Graduated front jeweler's reflector (gives beveled gold & satin purple rich front catchlights)
  addLightformer(
    '#f8f1e8',
    1.65,
    18,
    9,
    [0, 2.6, 11.5],
    [0, 0, 0],
    ['#ffffff', '#c8bed2', '#120c1a'],
  );
  // Razor-crisp champagne horizon highlight strip across upper front
  addLightformer('#fff6e5', 2.8, 16, 1.5, [0, 5.2, 11.2], [0, 0, 0]);

  // 2. Overhead architectural studio softbox strip (primary specular ribbon on glass & bevels)
  addLightformer('#fff9f0', 4.2, 14, 2.2, [0, 9.2, 2.2], [0, 0, 0]);
  addLightformer('#e9e4f8', 2.4, 11, 1.2, [-2.0, 9.0, -4.0], [0, 0, 0]);

  // 3. Left cool-violet / SIMAH magenta rim lightformer for sculptural edge separation
  addLightformer('#c852bf', 3.0, 4.6, 10.5, [-11.0, 2.4, 4.5], [0, 0, 0]);
  addLightformer('#b79cf2', 2.4, 3.0, 8.5, [-9.8, 4.6, -5.2], [0, 0, 0]);

  // 4. Right warm champagne-gold reflector card
  addLightformer('#e5c158', 3.1, 4.6, 10.5, [11.0, 2.4, 4.5], [0, 0, 0]);
  addLightformer('#fff0cf', 2.6, 2.8, 8.0, [9.6, 4.8, -4.8], [0, 0, 0]);

  // 5. Rear cool-platinum rim horizon bar
  addLightformer('#d5cff0', 2.8, 16, 1.6, [0, 3.4, -11.4], [0, 0, 0]);

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileCubemapShader();
  const envRT = pmrem.fromScene(envScene, 0.035, 0.1, 100, {size: 128});

  for (const g of geometries) g.dispose();
  for (const m of materials) m.dispose();
  for (const t of textures) t.dispose();
  envScene.dispose();
  pmrem.dispose();

  return envRT;
}
