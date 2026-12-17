import {siteUrl} from '../../sitePath';
import * as THREE from 'three';
import {
  ExhibitionCanvasLayout,
  ExhibitionLayoutResult,
  SelectedWorkItem,
  computeExhibitionLayout,
  selectVisibleExhibitionWindow,
} from '../../config/selectedWorksData';
import { Locale } from '../../config/universeData';
import { createRadialShadowTexture } from '../materials/simahMaterials';

export interface HoveredWorkProjection {
  item: SelectedWorkItem;
  /** Viewport normalized [0..1] screen coordinates for floating caption positioning */
  screenX: number;
  screenY: number;
  visible: boolean;
}

export interface ExhibitionGalleryHandle {
  group: THREE.Group;
  hitProxies: THREE.Mesh[];
  setItems: (items: readonly SelectedWorkItem[], viewportAspect: number) => void;
  prepare: () => void;
  getLayout: () => ExhibitionLayoutResult;
  setHoveredWork: (workId: string | null) => void;
  setViewportAspect: (aspect: number) => void;
  setLocale: (locale: Locale) => void;
  update: (
    elapsed: number,
    delta: number,
    motionEnabled: boolean,
    galleryBlend: number,
    cardReveal: number,
    camera: THREE.PerspectiveCamera,
    isSoftwareGl: boolean,
  ) => HoveredWorkProjection | null;
  dispose: () => void;
}

interface CanvasNode {
  layout: ExhibitionCanvasLayout;
  baseWidth: number;
  baseHeight: number;
  captionWorldWidth: number;
  captionWorldHeight: number;
  root: THREE.Group;
  pivot: THREE.Group;
  artworkMesh: THREE.Mesh;
  artworkMat: THREE.MeshStandardMaterial;
  playMesh: THREE.Mesh | null;
  playMat: THREE.MeshBasicMaterial | null;
  sheenMat: THREE.MeshBasicMaterial;
  captionMesh: THREE.Mesh;
  captionMat: THREE.MeshBasicMaterial;
  captionCanvas: HTMLCanvasElement;
  captionTex: THREE.CanvasTexture;
  haloMesh: THREE.Mesh;
  haloMat: THREE.MeshBasicMaterial;
  frameMat: THREE.MeshPhysicalMaterial;
  insetMat: THREE.MeshStandardMaterial;
  trimMat: THREE.MeshStandardMaterial;
  shadowMat: THREE.MeshBasicMaterial;
  hitProxy: THREE.Mesh;
  shadowDisc: THREE.Mesh;
  textureState: 'unloaded' | 'loading' | 'loaded' | 'error';
  loadedTexture: THREE.Texture | null;
  currentBrightness: number;
  currentGlow: number;
  fadeAlpha: number;
}

const _projVec = new THREE.Vector3();
const _colorTarget = new THREE.Color();

function createChamferedFrameShape(
  width: number,
  height: number,
  chamfer: number,
  offsetY = 0,
): THREE.Shape {
  const hw = width / 2;
  const hh = height / 2;
  const c = Math.min(chamfer, hw * 0.25, hh * 0.25);
  const s = new THREE.Shape();
  s.moveTo(-hw + c, -hh + offsetY);
  s.lineTo(hw - c, -hh + offsetY);
  s.lineTo(hw, -hh + c + offsetY);
  s.lineTo(hw, hh - c + offsetY);
  s.lineTo(hw - c, hh + offsetY);
  s.lineTo(-hw + c, hh + offsetY);
  s.lineTo(-hw, hh - c + offsetY);
  s.lineTo(-hw, -hh + c + offsetY);
  s.closePath();
  return s;
}

function createGlassSheenTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, w, h * 0.85);
  grad.addColorStop(0, 'rgba(245, 240, 250, 0.28)');
  grad.addColorStop(0.28, 'rgba(215, 148, 193, 0.08)');
  grad.addColorStop(0.55, 'rgba(255, 255, 255, 0)');
  grad.addColorStop(1, 'rgba(216, 162, 52, 0.07)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSpaceDustSpriteTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = size * 0.5;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.28, 'rgba(255, 248, 236, 0.55)');
  grad.addColorStop(0.62, 'rgba(220, 175, 225, 0.14)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPlayBadgeTexture(): THREE.CanvasTexture {
  const size = 160;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const c = size * 0.5;
  const r = size * 0.38;

  // Soft outer ambient shadow ring
  const glow = ctx.createRadialGradient(c, c, r * 0.65, c, c, size * 0.48);
  glow.addColorStop(0, 'rgba(6, 5, 10, 0.52)');
  glow.addColorStop(1, 'rgba(6, 5, 10, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(c, c, size * 0.48, 0, Math.PI * 2);
  ctx.fill();

  // Translucent dark obsidian disc
  ctx.fillStyle = 'rgba(9, 7, 15, 0.74)';
  ctx.beginPath();
  ctx.arc(c, c, r, 0, Math.PI * 2);
  ctx.fill();

  // Subtle champagne-gold hairline border
  ctx.strokeStyle = 'rgba(246, 207, 120, 0.85)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(c, c, r - 1.5, 0, Math.PI * 2);
  ctx.stroke();

  // Crisp centered play triangle
  ctx.fillStyle = '#f6cf78';
  ctx.beginPath();
  const triR = r * 0.42;
  const offsetX = triR * 0.14;
  ctx.moveTo(c - triR * 0.62 + offsetX, c - triR * 0.78);
  ctx.lineTo(c + triR * 0.96 + offsetX, c);
  ctx.lineTo(c - triR * 0.62 + offsetX, c + triR * 0.78);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  return tex;
}

interface SpaceDustLayer {
  points: THREE.Points;
  geometry: THREE.BufferGeometry;
  material: THREE.PointsMaterial;
  count: number;
  basePositions: Float32Array;
  phases: Float32Array;
  speeds: Float32Array;
  amplitudes: Float32Array;
  baseOpacity: number;
}

function createExhibitionDustLayer(options: {
  count: number;
  spriteTex: THREE.CanvasTexture;
  size: number;
  baseOpacity: number;
  seedOffset: number;
  spreadX: number;
  minY: number;
  maxY: number;
  zStart: number;
  zEnd: number;
}): SpaceDustLayer {
  const {
    count,
    spriteTex,
    size,
    baseOpacity,
    seedOffset,
    spreadX,
    minY,
    maxY,
    zStart,
    zEnd,
  } = options;

  const positions = new Float32Array(count * 3);
  const basePositions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const phases = new Float32Array(count);
  const speeds = new Float32Array(count);
  const amplitudes = new Float32Array(count);

  const palette = [
    new THREE.Color('#E5C158'), // warm gold
    new THREE.Color('#972587'), // exact brand purple
    new THREE.Color('#972587'), // exact brand purple
    new THREE.Color('#E5C158'), // warm gold
  ];

  const rand = (n: number) => {
    const x = Math.sin(n * 127.1 + seedOffset * 311.7) * 43758.5453123;
    return x - Math.floor(x);
  };

  for (let i = 0; i < count; i++) {
    const r1 = rand(i * 5 + 1);
    const r2 = rand(i * 5 + 2);
    const r3 = rand(i * 5 + 3);
    const r4 = rand(i * 5 + 4);
    const r5 = rand(i * 5 + 5);

    let x = (r1 * 2 - 1) * spreadX;
    // Keep very tight center lens bore slightly lighter so dust frames rather than obscures center focus
    if (Math.abs(x) < 0.45 && r4 > 0.35) {
      x += x >= 0 ? 0.65 : -0.65;
    }
    const y = THREE.MathUtils.lerp(minY, maxY, r2);
    const z = THREE.MathUtils.lerp(zStart, zEnd, r3);

    const idx3 = i * 3;
    positions[idx3] = x;
    positions[idx3 + 1] = y;
    positions[idx3 + 2] = z;

    basePositions[idx3] = x;
    basePositions[idx3 + 1] = y;
    basePositions[idx3 + 2] = z;

    const tint =
      r4 < 0.4
        ? palette[0]
        : r4 < 0.72
          ? palette[1]
          : r4 < 0.88
            ? palette[2]
            : palette[3];
    const lum = 0.72 + r5 * 0.28;
    colors[idx3] = tint.r * lum;
    colors[idx3 + 1] = tint.g * lum;
    colors[idx3 + 2] = tint.b * lum;

    phases[i] = r5 * Math.PI * 2;
    speeds[i] = 0.24 + r1 * 0.34;
    amplitudes[i] = 0.08 + r2 * 0.14;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size,
    map: spriteTex,
    transparent: true,
    opacity: baseOpacity,
    vertexColors: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });

  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;

  return {
    points,
    geometry,
    material,
    count,
    basePositions,
    phases,
    speeds,
    amplitudes,
    baseOpacity,
  };
}

function drawEllipsizedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let trimmed = text.trim();
  while (trimmed.length > 4 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
    trimmed = trimmed.slice(0, -1).trimEnd();
  }
  return `${trimmed}…`;
}

function renderCardCaptionCanvas(
  canvas: HTMLCanvasElement,
  item: SelectedWorkItem,
  locale: Locale,
  worldWidth: number,
  worldHeight: number,
): void {
  const targetH = 144;
  const targetW = Math.max(460, Math.round(targetH * (worldWidth / worldHeight)));
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, targetW, targetH);

  // Soft translucent obsidian gradient lip integrating seamlessly with lower chassis
  const bgGrad = ctx.createLinearGradient(0, 0, 0, targetH);
  bgGrad.addColorStop(0, 'rgba(13, 10, 20, 0.64)');
  bgGrad.addColorStop(0.35, 'rgba(9, 7, 15, 0.88)');
  bgGrad.addColorStop(1, 'rgba(6, 5, 10, 0.96)');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, targetW, targetH);

  // Delicate ambient glow tint along the leading corner
  const isArabic = locale === 'ar';
  const accentX = isArabic ? targetW * 0.88 : targetW * 0.12;
  const cornerGlow = ctx.createRadialGradient(
    accentX,
    targetH * 0.5,
    4,
    accentX,
    targetH * 0.5,
    targetW * 0.42,
  );
  cornerGlow.addColorStop(0, 'rgba(216, 162, 52, 0.12)');
  cornerGlow.addColorStop(0.55, 'rgba(151, 37, 135, 0.06)');
  cornerGlow.addColorStop(1, 'rgba(6, 5, 10, 0)');
  ctx.fillStyle = cornerGlow;
  ctx.fillRect(0, 0, targetW, targetH);

  const isNarrowCard = targetW < 820;
  const padX = isNarrowCard ? 28 : 38;
  const midY = targetH * 0.52;
  const formatTag = item.aspectPreset === 'portrait' ? '9:16' : '16:9';

  // Subtle index marker + soft title anchored smoothly at bottom corner
  ctx.textBaseline = 'middle';

  if (isArabic) {
    ctx.direction = 'ltr';
    ctx.textAlign = 'left';
    ctx.font = `500 ${isNarrowCard ? 21 : 23}px "Outfit", sans-serif`;
    ctx.fillStyle = 'rgba(215, 148, 193, 0.55)';
    ctx.fillText(formatTag, padX, midY);

    ctx.textAlign = 'right';
    ctx.font = `600 ${isNarrowCard ? 24 : 27}px "Outfit", sans-serif`;
    ctx.fillStyle = 'rgba(216, 162, 52, 0.9)';
    ctx.fillText(item.index, targetW - padX, midY);

    const indexW = ctx.measureText(item.index).width;
    const tagW = ctx.measureText(formatTag).width;
    const titleStartX = targetW - padX - indexW - 22;
    const maxTitleW = Math.max(140, titleStartX - (padX + tagW + 24));

    ctx.direction = 'rtl';
    ctx.textAlign = 'right';
    ctx.font = `500 ${isNarrowCard ? 33 : 38}px "Thmanyah Serif Display", "Setar VF", sans-serif`;
    ctx.fillStyle = 'rgba(245, 242, 244, 0.92)';
    const displayTitle = drawEllipsizedText(ctx, item.title.ar, maxTitleW);
    ctx.fillText(displayTitle, titleStartX, midY - 1);
  } else {
    ctx.direction = 'ltr';
    ctx.textAlign = 'left';
    ctx.font = `600 ${isNarrowCard ? 24 : 27}px "Outfit", sans-serif`;
    ctx.fillStyle = 'rgba(216, 162, 52, 0.9)';
    ctx.fillText(item.index, padX, midY);
    const indexW = ctx.measureText(item.index).width;

    ctx.textAlign = 'right';
    ctx.font = `500 ${isNarrowCard ? 21 : 23}px "Outfit", sans-serif`;
    ctx.fillStyle = 'rgba(215, 148, 193, 0.55)';
    ctx.fillText(formatTag, targetW - padX, midY);
    const tagW = ctx.measureText(formatTag).width;

    const titleStartX = padX + indexW + 22;
    const maxTitleW = Math.max(140, targetW - padX - tagW - 24 - titleStartX);

    ctx.textAlign = 'left';
    ctx.font = `500 ${isNarrowCard ? 28 : 33}px "Plus Jakarta Sans", "Outfit", sans-serif`;
    ctx.fillStyle = 'rgba(245, 242, 244, 0.92)';
    const displayTitle = drawEllipsizedText(ctx, item.title.en, maxTitleW);
    ctx.fillText(displayTitle, titleStartX, midY);
  }
}

export function buildExhibitionGallery(options: {
  initialItems: readonly SelectedWorkItem[];
  viewportAspect: number;
  maxAnisotropy: number;
  isSoftwareGl: boolean;
  onTextureLoaded?: () => void;
}): ExhibitionGalleryHandle {
  const {
    initialItems,
    viewportAspect: initAspect,
    maxAnisotropy,
    isSoftwareGl,
  } = options;

  const group = new THREE.Group();
  group.name = 'simah-creative-exhibition';
  group.visible = false;

  const textureLoader = new THREE.TextureLoader();
  const shadowTex = createRadialShadowTexture();
  const haloTex = createRadialShadowTexture();
  const sheenTex = createGlassSheenTexture();
  const spaceDustTex = createSpaceDustSpriteTexture();
  const playBadgeTex = createPlayBadgeTexture();

  // Deep near-black gallery floor plane catching soft shadow pools across full corridor
  const floorGeo = new THREE.PlaneGeometry(58, 150);
  floorGeo.rotateX(-Math.PI / 2);
  const floorMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#040407'),
    roughness: 0.68,
    metalness: 0.28,
    envMapIntensity: 0.28,
  });
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.position.set(0, -2.25, -42);
  floorMesh.receiveShadow = !isSoftwareGl;
  group.add(floorMesh);

  const canvasesContainer = new THREE.Group();
  canvasesContainer.name = 'exhibition-canvases';
  group.add(canvasesContainer);

  const dustContainer = new THREE.Group();
  dustContainer.name = 'exhibition-space-particles';
  group.add(dustContainer);

  let dustLayers: SpaceDustLayer[] = [];

  let currentAspect = initAspect;
  let currentLocale: Locale = 'en';
  let currentItems: readonly SelectedWorkItem[] = initialItems;
  let currentLayout = computeExhibitionLayout(currentItems, currentAspect);
  let nodes: CanvasNode[] = [];
  let hitProxies: THREE.Mesh[] = [];
  let hoveredWorkId: string | null = null;
  let disposed = false;

  const nodeGeometriesToDispose: THREE.BufferGeometry[] = [];
  const nodeMaterialsToDispose: THREE.Material[] = [];

  const redrawAllCaptions = (locale: Locale) => {
    for (const n of nodes) {
      renderCardCaptionCanvas(
        n.captionCanvas,
        n.layout.item,
        locale,
        n.captionWorldWidth,
        n.captionWorldHeight,
      );
      n.captionTex.needsUpdate = true;
    }
  };

  if (typeof document !== 'undefined' && document.fonts?.ready) {
    document.fonts.ready.then(() => {
      if (!disposed) {
        redrawAllCaptions(currentLocale);
      }
    });
  }

  const clearNodes = () => {
    for (const n of nodes) {
      if (n.loadedTexture) {
        n.loadedTexture.dispose();
      }
      n.captionTex.dispose();
      canvasesContainer.remove(n.root);
    }
    for (const g of nodeGeometriesToDispose) g.dispose();
    for (const m of nodeMaterialsToDispose) m.dispose();
    nodeGeometriesToDispose.length = 0;
    nodeMaterialsToDispose.length = 0;
    nodes = [];
    hitProxies = [];
  };

  const clearDustLayers = () => {
    for (const layer of dustLayers) {
      dustContainer.remove(layer.points);
      layer.geometry.dispose();
      layer.material.dispose();
    }
    dustLayers = [];
  };

  const rebuildDustLayers = (layout: ExhibitionLayoutResult) => {
    clearDustLayers();
    const lastCanvasZ =
      layout.canvases.length > 0
        ? layout.canvases[layout.canvases.length - 1].position.z
        : -24;
    const zStart = layout.corridorStartZ + 5;
    const zEnd = lastCanvasZ - 16;

    const nearLayer = createExhibitionDustLayer({
      count: 85,
      spriteTex: spaceDustTex,
      size: 0.11,
      baseOpacity: 0.4,
      seedOffset: 11,
      spreadX: 8.6,
      minY: -1.65,
      maxY: 3.6,
      zStart,
      zEnd,
    });
    const farLayer = createExhibitionDustLayer({
      count: 55,
      spriteTex: spaceDustTex,
      size: 0.19,
      baseOpacity: 0.34,
      seedOffset: 29,
      spreadX: 17.5,
      minY: -2.8,
      maxY: 5.8,
      zStart: zStart + 4,
      zEnd: zEnd - 8,
    });

    dustContainer.add(nearLayer.points, farLayer.points);
    dustLayers = [nearLayer, farLayer];
  };

  const buildNodes = (layout: ExhibitionLayoutResult) => {
    clearNodes();
    rebuildDustLayers(layout);

    const shadowGeo = new THREE.PlaneGeometry(3.8, 2.2);
    shadowGeo.rotateX(-Math.PI / 2);
    nodeGeometriesToDispose.push(shadowGeo);

    const mediaOffsetY = 0.16;
    const footerHeight = 0.34;
    const framePadX = 0.14;
    const framePadTop = 0.08;
    const framePadBottom = 0.06;

    for (const c of layout.canvases) {
      const root = new THREE.Group();
      root.name = `exhibition-work-${c.item.id}`;
      root.position.set(c.position.x, c.position.y, c.position.z);
      root.rotation.set(c.rotation.x, c.rotation.y, c.rotation.z);

      const pivot = new THREE.Group();
      root.add(pivot);

      const frameW = c.width + framePadX;
      const frameH = c.height + footerHeight + framePadTop + framePadBottom;
      const mediaTop = mediaOffsetY + c.height * 0.5;
      const mediaBottom = mediaOffsetY - c.height * 0.5;
      const chassisCenterY =
        (mediaTop + framePadTop + (mediaBottom - footerHeight - framePadBottom)) *
        0.5;

      // 1. Sculpted beveled obsidian anodized chassis with chamfered corners
      const frameShape = createChamferedFrameShape(
        frameW,
        frameH,
        0.072,
        chassisCenterY,
      );
      const slabGeo = new THREE.ExtrudeGeometry(frameShape, {
        depth: 0.044,
        bevelEnabled: true,
        bevelThickness: 0.015,
        bevelSize: 0.015,
        bevelSegments: 2,
      });
      slabGeo.translate(0, 0, -0.022);
      const frameMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#130f1c'),
        metalness: 0.8,
        roughness: 0.26,
        clearcoat: 0.72,
        clearcoatRoughness: 0.12,
        envMapIntensity: 0.88,
      });
      nodeGeometriesToDispose.push(slabGeo);
      nodeMaterialsToDispose.push(frameMat);
      const slabMesh = new THREE.Mesh(slabGeo, frameMat);
      slabMesh.castShadow = !isSoftwareGl;
      pivot.add(slabMesh);

      // 2. Precision recessed dark shadow bed behind the media plane
      const insetGeo = new THREE.BoxGeometry(
        c.width + 0.032,
        c.height + 0.032,
        0.016,
      );
      const insetMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color('#06050a'),
        roughness: 0.85,
        metalness: 0.18,
      });
      nodeGeometriesToDispose.push(insetGeo);
      nodeMaterialsToDispose.push(insetMat);
      const insetMesh = new THREE.Mesh(insetGeo, insetMat);
      insetMesh.position.set(0, mediaOffsetY, 0.036);
      pivot.add(insetMesh);

      // 3. Fine champagne-gold + division accent metallic architectural trim rules
      const trimColor = new THREE.Color('#d8a234').lerp(
        new THREE.Color(c.item.accentHex),
        0.38,
      );
      const trimMat = new THREE.MeshStandardMaterial({
        color: trimColor,
        emissive: trimColor,
        emissiveIntensity: 0.16,
        metalness: 0.9,
        roughness: 0.22,
      });
      nodeMaterialsToDispose.push(trimMat);

      // Hairline divider separating video frame from soft lower title lip
      const dividerGeo = new THREE.BoxGeometry(c.width + 0.02, 0.009, 0.008);
      nodeGeometriesToDispose.push(dividerGeo);
      const dividerMesh = new THREE.Mesh(dividerGeo, trimMat);
      dividerMesh.position.set(0, mediaBottom - 0.018, 0.044);
      pivot.add(dividerMesh);

      // Subtle top crest bar & lower corner precision micro-pins
      const crestW = Math.min(0.86, c.width * 0.26);
      const crestGeo = new THREE.BoxGeometry(crestW, 0.011, 0.008);
      nodeGeometriesToDispose.push(crestGeo);
      const crestMesh = new THREE.Mesh(crestGeo, trimMat);
      crestMesh.position.set(0, mediaTop + 0.036, 0.044);
      pivot.add(crestMesh);

      const cornerPinGeo = new THREE.BoxGeometry(0.11, 0.01, 0.008);
      nodeGeometriesToDispose.push(cornerPinGeo);
      const leftPin = new THREE.Mesh(cornerPinGeo, trimMat);
      leftPin.position.set(
        -c.width * 0.5 + 0.045,
        mediaBottom - footerHeight - 0.024,
        0.044,
      );
      const rightPin = new THREE.Mesh(cornerPinGeo, trimMat);
      rightPin.position.set(
        c.width * 0.5 - 0.045,
        mediaBottom - footerHeight - 0.024,
        0.044,
      );
      pivot.add(leftPin, rightPin);

      // 4. Crisp media surface (lazy WebP thumbnail loaded inside visibility window)
      const artGeo = new THREE.PlaneGeometry(c.width, c.height);
      const artworkMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color('#1a1423'),
        roughness: 0.36,
        metalness: 0.05,
        envMapIntensity: 0.5,
      });
      nodeGeometriesToDispose.push(artGeo);
      nodeMaterialsToDispose.push(artworkMat);
      const artworkMesh = new THREE.Mesh(artGeo, artworkMat);
      artworkMesh.position.set(0, mediaOffsetY, 0.046);
      pivot.add(artworkMesh);

      // 5. Restrained diagonal anti-reflective glass sheen overlay
      const sheenMat = new THREE.MeshBasicMaterial({
        map: sheenTex,
        transparent: true,
        opacity: 0.13,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      nodeMaterialsToDispose.push(sheenMat);
      const sheenMesh = new THREE.Mesh(artGeo, sheenMat);
      sheenMesh.position.set(0, mediaOffsetY, 0.05);
      pivot.add(sheenMesh);

      // 5b. Subtle centered Play badge so thumbnails read cleanly as playable videos
      let playMesh: THREE.Mesh | null = null;
      let playMat: THREE.MeshBasicMaterial | null = null;
      if (c.item.mediaType === 'video') {
        const badgeSize = Math.min(c.width, c.height) * 0.28;
        const playGeo = new THREE.PlaneGeometry(badgeSize, badgeSize);
        playMat = new THREE.MeshBasicMaterial({
          map: playBadgeTex,
          transparent: true,
          opacity: 0.84,
          depthWrite: false,
        });
        nodeGeometriesToDispose.push(playGeo);
        nodeMaterialsToDispose.push(playMat);
        playMesh = new THREE.Mesh(playGeo, playMat);
        playMesh.position.set(0, mediaOffsetY, 0.055);
        pivot.add(playMesh);
      }

      // 6. Soft translucent lower edge title plate ("بطرف البطاقة تحت")
      const captionW = c.width;
      const captionH = footerHeight - 0.035;
      const captionCanvas = document.createElement('canvas');
      renderCardCaptionCanvas(
        captionCanvas,
        c.item,
        currentLocale,
        captionW,
        captionH,
      );
      const captionTex = new THREE.CanvasTexture(captionCanvas);
      captionTex.colorSpace = THREE.SRGBColorSpace;
      captionTex.anisotropy = maxAnisotropy;
      captionTex.minFilter = THREE.LinearFilter;
      captionTex.magFilter = THREE.LinearFilter;

      const captionGeo = new THREE.PlaneGeometry(captionW, captionH);
      const captionMat = new THREE.MeshBasicMaterial({
        map: captionTex,
        transparent: true,
        opacity: 1,
        depthWrite: false,
      });
      nodeGeometriesToDispose.push(captionGeo);
      nodeMaterialsToDispose.push(captionMat);
      const captionMesh = new THREE.Mesh(captionGeo, captionMat);
      captionMesh.position.set(
        0,
        mediaBottom - 0.025 - captionH * 0.5,
        0.047,
      );
      pivot.add(captionMesh);

      // 7. Ambient exhibition halo behind the sculpted frame
      const haloGeo = new THREE.PlaneGeometry(frameW * 1.42, frameH * 1.42);
      const haloMat = new THREE.MeshBasicMaterial({
        map: haloTex,
        color: new THREE.Color(c.item.accentHex),
        transparent: true,
        opacity: 0.11,
        depthWrite: false,
      });
      nodeGeometriesToDispose.push(haloGeo);
      nodeMaterialsToDispose.push(haloMat);
      const haloMesh = new THREE.Mesh(haloGeo, haloMat);
      haloMesh.position.set(0, chassisCenterY, -0.055);
      pivot.add(haloMesh);

      // 8. Grounded soft radial floor shadow beneath floating card
      const shadowMat = new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0.62,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      nodeMaterialsToDispose.push(shadowMat);
      const shadowDisc = new THREE.Mesh(shadowGeo, shadowMat);
      shadowDisc.position.set(0, -2.23 - c.position.y, 0);
      shadowDisc.scale.set(frameW * 0.34, 1, 1);
      root.add(shadowDisc);

      // 9. Generous invisible raycast target covering entire sculpted card + title lip
      const hitGeo = new THREE.BoxGeometry(frameW + 0.2, frameH + 0.2, 0.28);
      const hitMat = new THREE.MeshBasicMaterial({ visible: false });
      nodeGeometriesToDispose.push(hitGeo);
      nodeMaterialsToDispose.push(hitMat);
      const hitProxy = new THREE.Mesh(hitGeo, hitMat);
      hitProxy.position.set(0, chassisCenterY, 0);
      hitProxy.userData.workId = c.item.id;
      pivot.add(hitProxy);

      canvasesContainer.add(root);
      hitProxies.push(hitProxy);
      nodes.push({
        layout: c,
        baseWidth: c.width,
        baseHeight: c.height,
        captionWorldWidth: captionW,
        captionWorldHeight: captionH,
        root,
        pivot,
        artworkMesh,
        artworkMat,
        playMesh,
        playMat,
        sheenMat,
        captionMesh,
        captionMat,
        captionCanvas,
        captionTex,
        haloMesh,
        haloMat,
        frameMat,
        insetMat,
        trimMat,
        shadowMat,
        hitProxy,
        shadowDisc,
        textureState: 'unloaded',
        loadedTexture: null,
        currentBrightness: 1,
        currentGlow: 0.11,
        fadeAlpha: 1,
      });
    }
  };

  const loadNodeMedia = (node: CanvasNode) => {
    if (node.textureState === 'loading' || node.textureState === 'loaded') {
      return;
    }
    node.textureState = 'loading';
    const item = node.layout.item;
    const isCompactViewport = currentAspect < 0.85;
    const imageUrl = siteUrl(isCompactViewport ? item.thumbSrc : item.gallerySrc);

    textureLoader.load(
      imageUrl,
      (tex) => {
        if (disposed || !nodes.includes(node)) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = maxAnisotropy;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.needsUpdate = true;

        node.loadedTexture = tex;
        node.artworkMat.map = tex;
        node.artworkMat.emissiveMap = tex;
        node.artworkMat.emissive.set('#ffffff');
        node.artworkMat.emissiveIntensity = 0.16;
        node.artworkMat.color.set('#ffffff');
        node.artworkMat.needsUpdate = true;
        node.textureState = 'loaded';
        options.onTextureLoaded?.();
      },
      undefined,
      () => {
        node.textureState = 'error';
      },
    );
  };

  const unloadNodeMedia = (node: CanvasNode) => {
    if (node.textureState === 'unloaded') return;
    if (node.loadedTexture) {
      node.loadedTexture.dispose();
      node.loadedTexture = null;
    }
    node.artworkMat.map = null;
    node.artworkMat.emissiveMap = null;
    node.artworkMat.emissiveIntensity = 0;
    node.artworkMat.color.set('#1a1423');
    node.artworkMat.needsUpdate = true;
    node.textureState = 'unloaded';
  };

  // Layout is needed by the camera immediately. Defer media geometry and canvases
  // until the visitor approaches the exhibition.
  let prepared = false;
  const repositionExistingNodes = (
    layout: ExhibitionLayoutResult,
    tierChanged: boolean,
  ) => {
    if (tierChanged || nodes.length !== layout.canvases.length) {
      buildNodes(layout);
      return;
    }
    for (let i = 0; i < layout.canvases.length; i++) {
      if (nodes[i].layout.item.id !== layout.canvases[i].item.id) {
        buildNodes(layout);
        return;
      }
      const c = layout.canvases[i];
      nodes[i].layout = c;
      nodes[i].pivot.scale.set(
        c.width / nodes[i].baseWidth,
        c.height / nodes[i].baseHeight,
        1,
      );
      nodes[i].shadowDisc.position.set(0, -2.23 - c.position.y, 0);
      nodes[i].shadowDisc.scale.set((c.width + 0.14) * 0.34, 1, 1);
    }
  };

  return {
    group,
    get hitProxies() {
      return hitProxies;
    },
    setItems: (items, viewportAspect) => {
      currentItems = items;
      currentAspect = viewportAspect;
      currentLayout = computeExhibitionLayout(currentItems, currentAspect);
      hoveredWorkId = null;
      if (prepared) buildNodes(currentLayout);
    },
    prepare: () => {
      if (prepared) return;
      buildNodes(currentLayout);
      prepared = true;
    },
    getLayout: () => currentLayout,
    setHoveredWork: (workId) => {
      hoveredWorkId = workId;
    },
    setViewportAspect: (aspect) => {
      if (Math.abs(aspect - currentAspect) < 0.03) return;
      const wasCompact = currentAspect < 0.85;
      const isCompact = aspect < 0.85;
      currentAspect = aspect;
      hoveredWorkId = null;
      currentLayout = computeExhibitionLayout(currentItems, currentAspect);
      if (prepared) repositionExistingNodes(currentLayout, wasCompact !== isCompact);
    },
    setLocale: (locale) => {
      if (currentLocale === locale) return;
      currentLocale = locale;
      redrawAllCaptions(locale);
    },
    update: (
      elapsed,
      delta,
      motionEnabled,
      galleryBlend,
      cardReveal,
      camera,
    ) => {
      if (galleryBlend < 0.45 && hoveredWorkId !== null) {
        hoveredWorkId = null;
      }

      const { activeIds, disposeIds } = selectVisibleExhibitionWindow(
        currentLayout,
        camera.position.z,
      );

      if (galleryBlend > 0.15) {
        for (const n of nodes) {
          if (activeIds.has(n.layout.item.id)) {
            loadNodeMedia(n);
          } else if (disposeIds.has(n.layout.item.id)) {
            unloadNodeMedia(n);
          }
        }
      }

      const lambda = isSoftwareGl ? 10 : 6.2;
      const step = Math.max(delta, 1 / 60);
      const anyHovered = hoveredWorkId !== null;
      let hoveredProjection: HoveredWorkProjection | null = null;

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const c = n.layout;

        // Distance ahead of camera along corridor (-Z)
        const distAhead = camera.position.z - c.position.z;
        // Foreground dissolve before a passed card slices the viewport edges
        const nearFadeRaw = Math.max(0, Math.min(1, (distAhead - 4.1) / (6.4 - 4.1)));
        const nearFade = nearFadeRaw * nearFadeRaw * (3 - 2 * nearFadeRaw);
        // Gradual far-corridor depth emergence as incoming canvases glide forward
        const farFadeRaw = Math.max(0, Math.min(1, (27.0 - distAhead) / (27.0 - 19.2)));
        const farFade = farFadeRaw * farFadeRaw * (3 - 2 * farFadeRaw);
        const targetFade = nearFade * farFade * cardReveal;
        n.fadeAlpha = targetFade;
        if (n.fadeAlpha <= 0.02) {
          n.root.visible = false;
          if (hoveredWorkId === c.item.id) {
            hoveredWorkId = null;
          }
          continue;
        }
        n.root.visible = true;

        const isHovered = hoveredWorkId === c.item.id && n.fadeAlpha > 0.65;
        const lateralTuck =
          (1 - nearFade) * (c.side === 'left' ? -0.95 : 0.95);
        const depthRiseY = (1 - farFade) * -0.34;
        const targetScale = 0.94 + 0.06 * farFade;

        const idleFloatY = motionEnabled
          ? Math.sin(elapsed * 0.62 + i * 1.15) * 0.048
          : 0;
        const idleSwayY = motionEnabled
          ? Math.cos(elapsed * 0.42 + i * 0.85) * 0.018
          : 0;

        const targetX = c.position.x + lateralTuck;
        const targetY =
          c.position.y + depthRiseY + idleFloatY + (isHovered ? 0.08 : 0);
        const targetZ = c.position.z + (isHovered ? 0.58 : 0);

        const targetRotX = isHovered ? c.rotation.x * 0.25 : c.rotation.x;
        const targetRotY = isHovered
          ? c.rotation.y * 0.22
          : c.rotation.y + idleSwayY;
        const targetRotZ = isHovered ? 0 : c.rotation.z;

        n.root.position.x = THREE.MathUtils.damp(
          n.root.position.x,
          targetX,
          lambda,
          step,
        );
        n.root.position.y = THREE.MathUtils.damp(
          n.root.position.y,
          targetY,
          lambda,
          step,
        );
        n.root.position.z = THREE.MathUtils.damp(
          n.root.position.z,
          targetZ,
          lambda,
          step,
        );
        const dampedScale = THREE.MathUtils.damp(
          n.root.scale.x,
          targetScale,
          lambda,
          step,
        );
        n.root.scale.setScalar(dampedScale);

        n.root.rotation.x = THREE.MathUtils.damp(
          n.root.rotation.x,
          targetRotX,
          lambda,
          step,
        );
        n.root.rotation.y = THREE.MathUtils.damp(
          n.root.rotation.y,
          targetRotY,
          lambda,
          step,
        );
        n.root.rotation.z = THREE.MathUtils.damp(
          n.root.rotation.z,
          targetRotZ,
          lambda,
          step,
        );

        const needsAlpha = n.artworkMat.transparent
          ? n.fadeAlpha < 0.998
          : n.fadeAlpha < 0.96;
        if (n.artworkMat.transparent !== needsAlpha) {
          n.artworkMat.transparent = needsAlpha;
          n.artworkMat.depthWrite = !needsAlpha;
          n.artworkMat.needsUpdate = true;

          n.frameMat.transparent = needsAlpha;
          n.frameMat.depthWrite = !needsAlpha;
          n.frameMat.needsUpdate = true;

          n.insetMat.transparent = needsAlpha;
          n.insetMat.depthWrite = !needsAlpha;
          n.insetMat.needsUpdate = true;

          n.trimMat.transparent = needsAlpha;
          n.trimMat.depthWrite = !needsAlpha;
          n.trimMat.needsUpdate = true;
        }
        n.artworkMat.opacity = n.fadeAlpha;
        n.frameMat.opacity = n.fadeAlpha;
        n.insetMat.opacity = n.fadeAlpha;
        n.trimMat.opacity = n.fadeAlpha;
        n.captionMat.opacity = (isHovered ? 1.0 : anyHovered ? 0.72 : 0.95) * n.fadeAlpha;
        n.sheenMat.opacity = (isHovered ? 0.22 : 0.12) * n.fadeAlpha;
        if (n.playMat && n.playMesh) {
          n.playMat.opacity =
            (isHovered ? 1.0 : anyHovered ? 0.56 : 0.84) * n.fadeAlpha;
          const targetPlayScale = isHovered ? 1.12 : 1.0;
          const nextPlayScale = THREE.MathUtils.damp(
            n.playMesh.scale.x,
            targetPlayScale,
            lambda,
            step,
          );
          n.playMesh.scale.setScalar(nextPlayScale);
        }
        n.shadowMat.opacity = 0.62 * n.fadeAlpha;

        // Subtle metallic trim glow response when hovered
        n.trimMat.emissiveIntensity = isHovered ? 0.56 : anyHovered ? 0.09 : 0.18;

        const targetBrightness = isHovered ? 1.04 : anyHovered ? 0.68 : 1.0;
        n.currentBrightness = THREE.MathUtils.damp(
          n.currentBrightness,
          targetBrightness,
          lambda,
          step,
        );

        if (n.textureState === 'loaded') {
          _colorTarget.setScalar(n.currentBrightness);
          n.artworkMat.color.copy(_colorTarget);
          n.artworkMat.emissiveIntensity = isHovered
            ? 0.34
            : anyHovered
              ? 0.1
              : 0.18;
        }

        const targetGlow = isHovered ? 0.34 : anyHovered ? 0.06 : 0.11;
        n.currentGlow = THREE.MathUtils.damp(
          n.currentGlow,
          targetGlow,
          lambda,
          step,
        );
        n.haloMat.opacity = n.currentGlow * n.fadeAlpha;

        if (isHovered && galleryBlend > 0.6) {
          _projVec.set(0, -c.height * 0.5 - 0.36, 0.06);
          n.root.localToWorld(_projVec);
          _projVec.project(camera);
          hoveredProjection = {
            item: c.item,
            screenX: (_projVec.x + 1) * 0.5,
            screenY: (1 - _projVec.y) * 0.5,
            visible: _projVec.z < 1,
          };
        }
      }

      // Drift gentle space-dust particles between & around floating artworks
      for (let l = 0; l < dustLayers.length; l++) {
        const layer = dustLayers[l];
        layer.material.opacity = layer.baseOpacity * galleryBlend;
        if (motionEnabled && galleryBlend > 0.05) {
          const posAttr = layer.geometry.getAttribute(
            'position',
          ) as THREE.BufferAttribute;
          const arr = posAttr.array as Float32Array;
          for (let i = 0; i < layer.count; i++) {
            const idx3 = i * 3;
            const phase = layer.phases[i];
            const spd = layer.speeds[i];
            const amp = layer.amplitudes[i];
            arr[idx3] =
              layer.basePositions[idx3] + Math.sin(elapsed * spd + phase) * amp;
            arr[idx3 + 1] =
              layer.basePositions[idx3 + 1] +
              Math.cos(elapsed * (spd * 0.85) + phase * 1.3) * (amp * 0.85);
            arr[idx3 + 2] =
              layer.basePositions[idx3 + 2] +
              Math.sin(elapsed * (spd * 0.6) + phase * 0.7) * (amp * 0.65);
          }
          posAttr.needsUpdate = true;
        }
      }

      return hoveredProjection;
    },
    dispose: () => {
      disposed = true;
      clearNodes();
      clearDustLayers();
      floorGeo.dispose();
      floorMat.dispose();
      shadowTex.dispose();
      haloTex.dispose();
      sheenTex.dispose();
      spaceDustTex.dispose();
      playBadgeTex.dispose();
    },
  };
}

export function formatExhibitionAriaName(
  item: SelectedWorkItem,
  locale: Locale,
): string {
  return `${item.index} · ${item.title[locale]} (${item.category[locale]})`;
}
