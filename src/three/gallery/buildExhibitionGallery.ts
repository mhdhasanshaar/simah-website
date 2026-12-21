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
  root: THREE.Group;
  pivot: THREE.Group;
  artworkMesh: THREE.Mesh;
  artworkMat: THREE.MeshStandardMaterial;
  playMesh: THREE.Mesh | null;
  playMat: THREE.MeshBasicMaterial | null;
  sheenMat: THREE.MeshBasicMaterial;
  reflection: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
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
  const playBadgeTex = createPlayBadgeTexture();

  // The floor is stationary. Fade by distance so its far edge never meets the sky.
  const floorGeo = new THREE.PlaneGeometry(90, 160);
  floorGeo.rotateX(-Math.PI / 2);
  const floorMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: {blend: {value: 0}},
    vertexShader: `
      varying vec3 eye;
      void main(){
        eye = (modelViewMatrix * vec4(position,1.)).xyz;
        gl_Position = projectionMatrix * vec4(eye,1.);
      }
    `,
    fragmentShader: `
      varying vec3 eye;
      uniform float blend;
      void main(){
        float fade = 1. - smoothstep(8., 26., length(eye));
        float pool = exp(-.035 * eye.x * eye.x - .055 * pow(abs(eye.z + 10.),2.));
        vec3 color = vec3(.047,.031,.067) + pool * vec3(.105,.058,.103);
        gl_FragColor = vec4(color, fade * blend);
      }
    `,
  });
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.position.set(0, -2.25, -42);
  floorMesh.renderOrder = -5;
  group.add(floorMesh);

  const canvasesContainer = new THREE.Group();
  canvasesContainer.name = 'exhibition-canvases';
  group.add(canvasesContainer);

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

  const clearNodes = () => {
    for (const n of nodes) {
      if (n.loadedTexture) {
        n.loadedTexture.dispose();
      }
      group.remove(n.shadowDisc, n.reflection);
      canvasesContainer.remove(n.root);
    }
    for (const g of nodeGeometriesToDispose) g.dispose();
    for (const m of nodeMaterialsToDispose) m.dispose();
    nodeGeometriesToDispose.length = 0;
    nodeMaterialsToDispose.length = 0;
    nodes = [];
    hitProxies = [];
  };

  const buildNodes = (layout: ExhibitionLayoutResult) => {
    clearNodes();
    const reflectionGeo = new THREE.PlaneGeometry(1, 1);
    reflectionGeo.rotateX(-Math.PI / 2);
    nodeGeometriesToDispose.push(reflectionGeo);

    const shadowGeo = new THREE.PlaneGeometry(3.8, 2.2);
    shadowGeo.rotateX(-Math.PI / 2);
    nodeGeometriesToDispose.push(shadowGeo);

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
      const frameH = c.height + framePadTop + framePadBottom;
      const mediaTop = c.height * 0.5;
      const mediaBottom = -c.height * 0.5;
      const chassisCenterY =
        (mediaTop + framePadTop + (mediaBottom - framePadBottom)) *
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
      insetMesh.position.set(0, 0, 0.036);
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

      // Thin metallic lower edge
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
        mediaBottom - 0.024,
        0.044,
      );
      const rightPin = new THREE.Mesh(cornerPinGeo, trimMat);
      rightPin.position.set(
        c.width * 0.5 - 0.045,
        mediaBottom - 0.024,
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
      artworkMesh.position.set(0, 0, 0.046);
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
      sheenMesh.position.set(0, 0, 0.05);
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
        playMesh.position.set(0, 0, 0.055);
        pivot.add(playMesh);
      }

      // Project a soft, short echo of the cover onto the floor, fading towards the viewer.
      const reflectionMat = new THREE.ShaderMaterial({
        uniforms: {cover: {value: null}, strength: {value: 0}},
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        vertexShader: `
          varying vec2 vUv;
          void main(){
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
          }
        `,
        fragmentShader: `
          uniform sampler2D cover;
          uniform float strength;
          varying vec2 vUv;
          void main(){
            vec2 uv = vec2(vUv.x, 1.-vUv.y);
            float edge = smoothstep(0.,.16,min(uv.x,1.-uv.x));
            float fade = smoothstep(0.,.14,uv.y) * (1.-smoothstep(.14,.96,uv.y));
            vec3 tint = textureLod(cover,uv,5.5).rgb;
            gl_FragColor = vec4(sqrt(tint) + vec3(.17,.05,.14), strength * edge * fade);
          }
        `,
      });
      nodeMaterialsToDispose.push(reflectionMat);
      const reflection = new THREE.Mesh(reflectionGeo, reflectionMat);
      reflection.renderOrder = -3;
      group.add(reflection);

      // Ambient exhibition halo behind the sculpted frame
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

      // Grounded soft radial floor shadow beneath floating card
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
      shadowDisc.renderOrder = -4;
      group.add(shadowDisc);

      const hitGeo = new THREE.BoxGeometry(frameW + 0.2, frameH + 0.2, 0.28);
      const hitMat = new THREE.MeshBasicMaterial({ visible: false });
      nodeGeometriesToDispose.push(hitGeo);
      nodeMaterialsToDispose.push(hitMat);
      const hitProxy = new THREE.Mesh(hitGeo, hitMat);
      hitProxy.position.set(0, chassisCenterY, 0);
      hitProxy.userData.workId = c.item.id;
      hitProxy.name = formatExhibitionAriaName(c.item, currentLocale);
      pivot.add(hitProxy);

      canvasesContainer.add(root);
      hitProxies.push(hitProxy);
      nodes.push({
        layout: c,
        baseWidth: c.width,
        baseHeight: c.height,
        root,
        pivot,
        artworkMesh,
        artworkMat,
        playMesh,
        playMat,
        sheenMat,
        reflection,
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
        node.reflection.material.uniforms.cover.value = tex;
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
    node.reflection.material.uniforms.cover.value = null;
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
      for (const n of nodes) n.hitProxy.name = formatExhibitionAriaName(n.layout.item, locale);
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

      floorMat.uniforms.blend.value = galleryBlend;
      if (galleryBlend > 0) {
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
        const distance = distAhead - currentLayout.corridorStartZ;
        const nearFade = THREE.MathUtils.smoothstep(distance, -4.65, -1.4);
        const farFade = 1 - THREE.MathUtils.smoothstep(distance, 1.15, 6.35);
        const attention = 1 - THREE.MathUtils.smoothstep(Math.abs(distance), .2, 4.7);
        n.fadeAlpha = nearFade * farFade * cardReveal;
        const visible = n.fadeAlpha > .015;
        n.root.visible = n.shadowDisc.visible = visible;
        n.reflection.visible = visible && n.textureState === 'loaded';
        if (!visible) {
          if (hoveredWorkId === c.item.id) hoveredWorkId = null;
          continue;
        }
        const isHovered = hoveredWorkId === c.item.id && n.fadeAlpha > .65;
        // Ease the outgoing cover away before its corners can cross the caption.
        const compact = currentAspect < .85;
        const edgeScale = compact ? .65 : .8;
        const targetScale = THREE.MathUtils.lerp(edgeScale, 1, attention)
          * Math.min(1, distAhead / currentLayout.corridorStartZ);
        const idleFloatY = motionEnabled
          ? Math.sin(elapsed * 0.62 + i * 1.15) * 0.048
          : 0;
        const idleSwayY = motionEnabled
          ? Math.cos(elapsed * 0.42 + i * 0.85) * 0.018
          : 0;

        const targetX = c.position.x * (compact ? .72 + .28 * attention : 1);
        const targetY =
          c.position.y + idleFloatY + (isHovered ? 0.08 : 0);
        const targetZ = c.position.z + (isHovered ? .22 : 0);

        const targetRotX = isHovered ? c.rotation.x * 0.25 : c.rotation.x;
        const targetRotY = isHovered
          ? c.rotation.y * 0.22
          : c.rotation.y + idleSwayY;
        const targetRotZ = isHovered ? 0 : c.rotation.z;

        n.root.position.x = targetX;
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
        n.root.scale.setScalar(targetScale);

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
        // Both belong to the floor, independent of the card's pitch and idle float.
        n.shadowDisc.position.set(n.root.position.x, -2.24, n.root.position.z);
        n.shadowDisc.scale.set(c.width * .42 * targetScale, 1, 1);
        n.shadowMat.opacity = .68 * n.fadeAlpha;
        n.reflection.position.set(n.root.position.x, -2.23, n.root.position.z + 1.35);
        n.reflection.scale.set(c.width * targetScale * 1.14, 1, 2.7);
        n.reflection.material.uniforms.strength.value = .16 * n.fadeAlpha;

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

      return hoveredProjection;
    },
    dispose: () => {
      disposed = true;
      clearNodes();
      floorGeo.dispose();
      floorMat.dispose();
      shadowTex.dispose();
      haloTex.dispose();
      sheenTex.dispose();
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
