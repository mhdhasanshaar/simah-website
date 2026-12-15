import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { InterpolatedScrollRig } from '../../config/scrollChoreography';
import {
  AGENCY_FILMS,
  SelectedWorkItem,
  computeGalleryCameraFov,
  computeGalleryCameraRig,
} from '../../config/selectedWorksData';
import {
  DivisionId,
  FocusTargetId,
  LIGHTING_PRESETS,
  LightingPresetId,
  Locale,
  WORLD_SPECS,
  getCameraPresetForTarget,
} from '../../config/universeData';
import {
  ExhibitionGalleryHandle,
  HoveredWorkProjection,
  buildExhibitionGallery,
} from '../gallery/buildExhibitionGallery';
import {
  SimahMaterialLibrary,
  createRadialShadowTexture,
  createSimahMaterials,
} from '../materials/simahMaterials';
import { createSimahStudioEnvironment } from '../materials/simahStudioEnv';
import {
  buildAllDivisionWorlds,
  buildEnergyConduits,
} from '../worlds/buildDivisionWorlds';
import { buildSimahCore } from '../worlds/buildSimahCore';
import {
  UniverseParticlesHandle,
  buildUniverseParticles,
} from '../worlds/buildUniverseParticles';
import {
  EnergyConduitHandle,
  HoveredServiceProjection,
  WorldSculptureHandle,
} from '../worlds/types';
import {
  ORBIT_CONSTRAINT_DEFAULTS,
  applyOrbitConstraints,
  computeOrbitConstraintsForVantage,
} from './orbitConstraints';

export interface SimahEngineCallbacks {
  onSelectWorld: (target: Exclude<FocusTargetId, 'universe'>) => void;
  onHoverWorld: (target: Exclude<FocusTargetId, 'universe'> | null) => void;
  onSelectService: (serviceId: string, divisionId: DivisionId) => void;
  onHoverService: (serviceId: string | null) => void;
  onHoverServiceProjection?: (projection: HoveredServiceProjection | null) => void;
  onSelectWork?: (workId: string) => void;
  onHoverWork?: (projection: HoveredWorkProjection | null) => void;
  onReady?: () => void;
  onWebglError?: (message: string) => void;
}

const _universeColor = new THREE.Color();
const _galleryBgColor = new THREE.Color('#040407');
const _galleryFogColor = new THREE.Color('#040408');

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = (probeCanvas.getContext('webgl2') ||
      probeCanvas.getContext('webgl')) as WebGLRenderingContext | null;
    if (!gl) return false;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const rendererStr = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|Softpipe|Software|Basic Render/i.test(
      rendererStr,
    );
  } catch {
    return false;
  }
}

export class SimahUniverseEngine {
  private container: HTMLElement;
  private callbacks: SimahEngineCallbacks;
  private isSoftwareGl: boolean;

  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private materials: SimahMaterialLibrary;

  private envRT: THREE.WebGLRenderTarget;
  private composer: EffectComposer | null = null;
  private composerRenderTarget: THREE.WebGLRenderTarget | null = null;
  private bloomPass: UnrealBloomPass | null = null;
  private keyLight: THREE.DirectionalLight;
  private fillLight: THREE.HemisphereLight;
  private warmFillLight: THREE.DirectionalLight;
  private rimLight: THREE.DirectionalLight;
  private purpleAccentLight: THREE.PointLight;
  private goldAccentLight: THREE.PointLight;
  private studioSoftboxes: THREE.RectAreaLight[] = [];

  private universeGroup: THREE.Group;
  private worlds: WorldSculptureHandle[] = [];
  private worldHitProxies: THREE.Mesh[] = [];
  private serviceHitProxies: THREE.Mesh[] = [];
  private conduits: EnergyConduitHandle;
  private starField: THREE.InstancedMesh;
  private universeParticles: UniverseParticlesHandle;

  private galleryExhibition: ExhibitionGalleryHandle;
  private galleryKeySpot: THREE.PointLight;
  private galleryPurpleRim: THREE.PointLight;
  private galleryBlend = 0;
  private targetGalleryBlend = 0;
  private galleryProgress = 0;
  private activeLightingId: LightingPresetId = 'obsidian';
  private hoveredWorkId: string | null = null;
  private lastHoverEmitMs = 0;
  private lastProjectedWorkId: string | null = null;
  private lastProjectedServiceId: string | null = null;
  private inspectModeEnabled = false;
  private latestScrollRig: InterpolatedScrollRig | null = null;

  private disposableGeometries: THREE.BufferGeometry[] = [];
  private disposableMaterials: THREE.Material[] = [];
  private disposableTextures: THREE.Texture[] = [];

  private raycaster = new THREE.Raycaster();
  private pointerNdc = new THREE.Vector2();
  private lastHoverCheckMs = 0;
  private hoveredWorldId: Exclude<FocusTargetId, 'universe'> | null = null;
  private hoveredServiceId: string | null = null;
  private selectedServiceId: string | null = null;
  private pointerDownPos = { x: 0, y: 0 };

  private motionEnabled = true;
  private isTransitioningCamera = false;
  private desiredCamPos = new THREE.Vector3();
  private desiredTarget = new THREE.Vector3();

  private resizeObserver: ResizeObserver;
  private rafId = 0;
  private pacingTimerId: number | null = null;
  private running = true;
  private contextLost = false;
  private lastFrameMs = performance.now();
  private elapsedSeconds = 0;

  constructor(container: HTMLElement, callbacks: SimahEngineCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareWebGL();

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);

    this.renderer = new THREE.WebGLRenderer({
      antialias: this.isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.8, Math.sqrt(3200000 / (width * height))),
    );
    this.renderer.setSize(width, height, false);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = LIGHTING_PRESETS.obsidian.exposure;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    const initLighting = LIGHTING_PRESETS.obsidian;
    this.scene.background = new THREE.Color(initLighting.backgroundHex);
    this.scene.fog = new THREE.FogExp2(
      initLighting.fogHex,
      initLighting.fogDensity,
    );

    // Custom dark luxury CGI studio PMREM environment on EVERY device
    this.envRT = createSimahStudioEnvironment(this.renderer);
    this.scene.environment = this.envRT.texture;
    this.scene.environmentIntensity = initLighting.envIntensity;

    // Cinematic telephoto lens (36 deg) with extended far plane for 2.5x zoom-out freedom
    this.camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 180);
    const initialPreset = getCameraPresetForTarget('universe');
    this.camera.position.set(
      initialPreset.position.x,
      initialPreset.position.y,
      initialPreset.position.z,
    );
    this.desiredCamPos.copy(this.camera.position);
    this.desiredTarget.set(
      initialPreset.target.x,
      initialPreset.target.y,
      initialPreset.target.z,
    );

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.copy(this.desiredTarget);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = ORBIT_CONSTRAINT_DEFAULTS.dampingFactor;
    // Website mode: disable OrbitControls completely so mouse wheel & touch scroll
    // always scroll the HTML webpage natively without ever calling preventDefault().
    this.controls.enabled = false;
    this.controls.enablePan = false;
    this.controls.enableZoom = false;
    this.controls.enableRotate = false;
    this.controls.minDistance = ORBIT_CONSTRAINT_DEFAULTS.minDistance;
    this.controls.maxDistance = ORBIT_CONSTRAINT_DEFAULTS.maxDistance;
    this.controls.rotateSpeed = 0.68;
    this.controls.zoomSpeed = 0.9;
    this.renderer.domElement.style.touchAction = 'pan-y';
    this.lockOrbitConstraintsToVantage(this.desiredCamPos, this.desiredTarget);
    this.camera.lookAt(this.controls.target);

    this.controls.addEventListener('start', this.handleControlsStart);

    // Clean 3-point luxury studio lighting rig:
    // 1. Soft Warm Key Light (sculpts bevels & metallic gradients with crisp shadow map)
    this.keyLight = new THREE.DirectionalLight(
      initLighting.keyColor,
      initLighting.keyIntensity,
    );
    this.keyLight.position.set(7.5, 11.5, 9.5);
    if (!this.isSoftwareGl) {
      this.keyLight.castShadow = true;
      this.keyLight.shadow.mapSize.set(1024, 1024);
      this.keyLight.shadow.camera.near = 2;
      this.keyLight.shadow.camera.far = 36;
      this.keyLight.shadow.camera.left = -11;
      this.keyLight.shadow.camera.right = 11;
      this.keyLight.shadow.camera.top = 11;
      this.keyLight.shadow.camera.bottom = -11;
      this.keyLight.shadow.bias = -0.0005;
      this.keyLight.shadow.normalBias = 0.02;
    }
    this.scene.add(this.keyLight);

    // 2. Cool/Purple Rim Light (razor-sharp edge separation from obsidian backdrop)
    this.rimLight = new THREE.DirectionalLight(
      initLighting.rimColor,
      initLighting.rimIntensity,
    );
    this.rimLight.position.set(-9.5, 6.8, -10.0);
    this.scene.add(this.rimLight);

    // 3. Subtle Warm Fill Light + balanced ambient hemisphere bounce (-40% intensity)
    this.warmFillLight = new THREE.DirectionalLight('#f5d8ae', 0.47);
    this.warmFillLight.position.set(-7.8, 3.2, 8.2);
    this.scene.add(this.warmFillLight);

    this.fillLight = new THREE.HemisphereLight(
      initLighting.fillSkyColor,
      initLighting.fillGroundColor,
      initLighting.fillIntensity,
    );
    this.scene.add(this.fillLight);

    // Restrained brand catchlights for chamfer depth
    this.purpleAccentLight = new THREE.PointLight(
      '#b833a8',
      initLighting.accentPurpleIntensity,
      28,
      1.6,
    );
    this.purpleAccentLight.position.set(-6.5, 3.6, 5.4);
    this.scene.add(this.purpleAccentLight);

    this.goldAccentLight = new THREE.PointLight(
      '#e5c158',
      initLighting.accentGoldIntensity,
      28,
      1.6,
    );
    this.goldAccentLight.position.set(6.8, 3.8, 4.8);
    this.scene.add(this.goldAccentLight);

    if (!this.isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const topSoftbox = new THREE.RectAreaLight('#fff7eb', 0.87, 12, 2.2);
      topSoftbox.position.set(0, 9.2, 2.5);
      topSoftbox.lookAt(0, 1.0, 0);
      this.scene.add(topSoftbox);

      const rimSoftbox = new THREE.RectAreaLight('#c884f5', 0.69, 14, 1.8);
      rimSoftbox.position.set(0, 4.5, -8.5);
      rimSoftbox.lookAt(0, 1.2, 0);
      this.scene.add(rimSoftbox);
      this.studioSoftboxes.push(topSoftbox, rimSoftbox);
    }

    const maxAnisotropy = Math.min(
      this.renderer.capabilities.getMaxAnisotropy(),
      8,
    );
    this.materials = createSimahMaterials(this.isSoftwareGl, maxAnisotropy);

    // Encapsulate the entire main SIMAH universe so it can exit completely during Selected Works
    this.universeGroup = new THREE.Group();
    this.universeGroup.name = 'simah-main-universe';
    this.scene.add(this.universeGroup);

    this.buildStudioStage();
    this.starField = this.buildSubtleDepthStars();
    this.universeGroup.add(this.starField);
    this.universeParticles = buildUniverseParticles(this.isSoftwareGl);
    this.universeGroup.add(this.universeParticles.group);

    // Build monumental SIMAH Core + 4 frameless sculpted divisions + subtle meridians
    const coreWorld = buildSimahCore(this.materials);
    const divisionWorlds = buildAllDivisionWorlds(this.materials, maxAnisotropy);
    this.worlds = [coreWorld, ...divisionWorlds];

    for (const w of this.worlds) {
      this.universeGroup.add(w.group);
      this.worldHitProxies.push(w.hitProxy);
      this.serviceHitProxies.push(...w.serviceHitProxies);
    }

    this.conduits = buildEnergyConduits(this.materials);
    this.universeGroup.add(this.conduits.group);

    // Build the separate Creative Exhibition 3D Gallery dimension
    this.galleryExhibition = buildExhibitionGallery({
      initialItems: AGENCY_FILMS,
      viewportAspect: width / height,
      maxAnisotropy,
      isSoftwareGl: this.isSoftwareGl,
    });
    this.scene.add(this.galleryExhibition.group);

    this.galleryKeySpot = new THREE.PointLight('#fff6eb', 0, 34, 1.25);
    this.galleryKeySpot.position.set(0, 4.2, 4.5);
    this.scene.add(this.galleryKeySpot);

    this.galleryPurpleRim = new THREE.PointLight('#972587', 0, 34, 1.35);
    this.galleryPurpleRim.position.set(-4.5, 1.8, -4.0);
    this.scene.add(this.galleryPurpleRim);

    if (!this.isSoftwareGl) {
      // Selective bloom on real GPUs
      // ensures subtle glow ONLY on true HDR highlights, never washing out logos.
      const pixelRatio = this.renderer.getPixelRatio();
      this.composerRenderTarget = new THREE.WebGLRenderTarget(
        Math.max(Math.floor(width * pixelRatio), 1),
        Math.max(Math.floor(height * pixelRatio), 1),
        {
          type: THREE.HalfFloatType,
          samples: pixelRatio < 1.4 && width * height < 2200000 ? 2 : 0,
        },
      );
      this.composer = new EffectComposer(
        this.renderer,
        this.composerRenderTarget,
      );
      this.composer.setPixelRatio(pixelRatio);
      this.composer.setSize(width, height);
      this.composer.addPass(new RenderPass(this.scene, this.camera));
      this.bloomPass = new UnrealBloomPass(
        new THREE.Vector2(width, height),
        0.14,
        0.36,
        1.45,
      );
      this.composer.addPass(this.bloomPass);
      this.composer.addPass(new OutputPass());
      this.renderer.compile(this.scene, this.camera);
    }

    const dom = this.renderer.domElement;
    dom.addEventListener('pointermove', this.handlePointerMove);
    dom.addEventListener('pointerleave', this.handlePointerLeave);
    dom.addEventListener('pointerdown', this.handlePointerDown);
    dom.addEventListener('pointerup', this.handlePointerUp);
    dom.addEventListener('webglcontextlost', this.handleContextLost, false);
    dom.addEventListener(
      'webglcontextrestored',
      this.handleContextRestored,
      false,
    );

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(container);

    this.renderFrame(0);
    this.callbacks.onReady?.();
    this.scheduleNextTick();
  }

  private buildStudioStage(): void {
    const floorY = -2.25;

    // Deep velvety radial-faded charcoal floor (subtle specular pools, zero washed gray)
    const floorGeo = new THREE.PlaneGeometry(40, 40);
    floorGeo.rotateX(-Math.PI / 2);
    this.disposableGeometries.push(floorGeo);
    const floorMesh = new THREE.Mesh(floorGeo, this.materials.stageFloor);
    floorMesh.position.y = floorY;
    floorMesh.receiveShadow = true;
    this.universeGroup.add(floorMesh);

    // One single ultra-fine gold anchor ring directly beneath SIMAH Core on the obsidian floor
    const coreFloorRingGeo = new THREE.RingGeometry(2.68, 2.71, 96);
    coreFloorRingGeo.rotateX(-Math.PI / 2);
    const coreFloorRingMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#d8a234'),
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    this.disposableGeometries.push(coreFloorRingGeo);
    this.disposableMaterials.push(coreFloorRingMat);
    const coreFloorRing = new THREE.Mesh(coreFloorRingGeo, coreFloorRingMat);
    coreFloorRing.position.y = floorY + 0.01;
    this.universeGroup.add(coreFloorRing);

    // Soft radial contact shadow pools anchoring all 5 sculptures in 3D space
    const shadowTex = createRadialShadowTexture();
    this.disposableTextures.push(shadowTex);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    this.disposableMaterials.push(shadowMat);

    const shadowGeo = new THREE.PlaneGeometry(4.6, 4.6);
    shadowGeo.rotateX(-Math.PI / 2);
    this.disposableGeometries.push(shadowGeo);

    for (const spec of WORLD_SPECS) {
      const disc = new THREE.Mesh(shadowGeo, shadowMat);
      const radiusScale = spec.id === 'core' ? 1.35 : 0.86;
      disc.scale.set(radiusScale, 1, radiusScale);
      disc.position.set(spec.position.x, floorY + 0.016, spec.position.z);
      this.universeGroup.add(disc);
    }
  }

  private buildSubtleDepthStars(): THREE.InstancedMesh {
    // Minimal distant depth cues (65% fewer, smaller, softer for clean luxury space)
    const count = 12;
    const geo = new THREE.OctahedronGeometry(0.022, 0);
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#dfdcdd'),
      transparent: true,
      opacity: 0.22,
    });
    this.disposableGeometries.push(geo);
    this.disposableMaterials.push(mat);

    const inst = new THREE.InstancedMesh(geo, mat, count);
    inst.name = 'simah-depth-motes';

    let seed = 2049;
    const nextRand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    const palette = ['#d8a234', '#d794c1', '#dfdcdd'];

    for (let i = 0; i < count; i++) {
      const angle = nextRand() * Math.PI * 2;
      const radius = 14 + nextRand() * 14;
      const y = -0.5 + nextRand() * 10.5;
      dummy.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
      const s = 0.55 + nextRand() * 0.9;
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
      color.set(palette[i % palette.length]);
      inst.setColorAt(i, color);
    }
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    inst.computeBoundingSphere();
    return inst;
  }

  private lockOrbitConstraintsToVantage(
    camPos: THREE.Vector3,
    targetPos: THREE.Vector3,
  ): void {
    applyOrbitConstraints(
      this.controls,
      computeOrbitConstraintsForVantage(camPos, targetPos),
    );
  }

  private relaxAzimuthForScriptedTransition(): void {
    this.controls.minPolarAngle = ORBIT_CONSTRAINT_DEFAULTS.minPolarAngle;
    this.controls.maxPolarAngle = ORBIT_CONSTRAINT_DEFAULTS.maxPolarAngle;
    this.controls.minAzimuthAngle = -Infinity;
    this.controls.maxAzimuthAngle = Infinity;
  }

  public setFocusTarget(target: FocusTargetId, instant = false): void {
    const preset = getCameraPresetForTarget(target);
    this.desiredCamPos.set(
      preset.position.x,
      preset.position.y,
      preset.position.z,
    );
    this.desiredTarget.set(preset.target.x, preset.target.y, preset.target.z);

    const isUniverse = target === 'universe';
    for (const w of this.worlds) {
      w.setFocusState(w.id === target, isUniverse);
    }

    if (instant) {
      this.camera.position.copy(this.desiredCamPos);
      this.controls.target.copy(this.desiredTarget);
      this.lockOrbitConstraintsToVantage(this.desiredCamPos, this.desiredTarget);
      this.controls.update();
      this.isTransitioningCamera = false;
      this.renderFrame(0);
    } else {
      this.relaxAzimuthForScriptedTransition();
      this.isTransitioningCamera = true;
    }
  }

  public setScrollRig(rig: InterpolatedScrollRig, instant = false): void {
    this.latestScrollRig = rig;
    if (this.inspectModeEnabled) return;

    this.syncCameraTargetsFromScroll();

    const isUniverse = rig.focusWorld === null;
    for (const w of this.worlds) {
      w.setFocusState(w.id === rig.focusWorld, isUniverse);
    }

    if (instant) {
      this.camera.position.copy(this.desiredCamPos);
      this.controls.target.copy(this.desiredTarget);
      this.lockOrbitConstraintsToVantage(this.desiredCamPos, this.desiredTarget);
      this.controls.update();
      this.isTransitioningCamera = false;
      this.renderFrame(0);
    } else {
      this.relaxAzimuthForScriptedTransition();
      this.isTransitioningCamera = true;
    }
  }

  public setExhibitionState(state: {
    galleryBlend: number;
    galleryProgress: number;
    items: readonly SelectedWorkItem[];
    itemsChanged: boolean;
  }): void {
    this.targetGalleryBlend = Math.max(0, Math.min(1, state.galleryBlend));
    this.galleryProgress = Math.max(0, Math.min(1, state.galleryProgress));

    if (state.itemsChanged) {
      const aspect = Math.max(
        this.container.clientWidth / Math.max(this.container.clientHeight, 1),
        0.42,
      );
      this.galleryExhibition.setItems(state.items, aspect);
    }

    if (!this.inspectModeEnabled) {
      this.syncCameraTargetsFromScroll();
      this.isTransitioningCamera = true;
    }
  }

  public setHoveredWork(workId: string | null): void {
    if (this.hoveredWorkId === workId) return;
    this.hoveredWorkId = workId;
    this.galleryExhibition.setHoveredWork(workId);
  }

  private syncCameraTargetsFromScroll(): void {
    const rig = this.latestScrollRig;
    if (!rig) return;

    const aspect = Math.max(
      this.container.clientWidth / Math.max(this.container.clientHeight, 1),
      0.42,
    );
    const galleryRig = computeGalleryCameraRig(
      this.galleryProgress,
      this.galleryExhibition.getLayout(),
      aspect,
    );

    // Smooth bidirectional cross-blend between main SIMAH universe vantage and gallery corridor
    const b = this.galleryBlend;
    const camMix =
      b <= 0.18 ? 0 : b >= 0.72 ? 1 : (b - 0.18) / (0.72 - 0.18);
    const smoothMix = camMix * camMix * (3 - 2 * camMix);

    this.desiredCamPos.set(
      THREE.MathUtils.lerp(rig.position.x, galleryRig.position.x, smoothMix),
      THREE.MathUtils.lerp(rig.position.y, galleryRig.position.y, smoothMix),
      THREE.MathUtils.lerp(rig.position.z, galleryRig.position.z, smoothMix),
    );
    this.desiredTarget.set(
      THREE.MathUtils.lerp(rig.target.x, galleryRig.target.x, smoothMix),
      THREE.MathUtils.lerp(rig.target.y, galleryRig.target.y, smoothMix),
      THREE.MathUtils.lerp(rig.target.z, galleryRig.target.z, smoothMix),
    );
  }

  public setInteractiveInspectMode(enabled: boolean): void {
    this.inspectModeEnabled = enabled;
    // Enable full interactive OrbitControls (zoom, rotate, pan) ONLY inside 3D Explore Mode.
    // In normal website mode, keep OrbitControls disabled so wheel events scroll the page.
    this.controls.enabled = enabled;
    this.controls.enableZoom = enabled;
    this.controls.enableRotate = enabled;
    this.controls.enablePan = enabled;
    this.controls.enableDamping = true;
    this.controls.minDistance = ORBIT_CONSTRAINT_DEFAULTS.minDistance;
    this.controls.maxDistance = ORBIT_CONSTRAINT_DEFAULTS.maxDistance;
    this.renderer.domElement.style.touchAction = enabled ? 'none' : 'pan-y';

    if (enabled) {
      this.universeGroup.visible = true;
      this.universeGroup.position.set(0, 0, 0);
      this.universeGroup.scale.setScalar(1);
      this.galleryExhibition.group.visible = false;
      this.setLightingPreset(this.activeLightingId);
      if (this.bloomPass) {
        this.bloomPass.strength = 0.14;
      }
      this.camera.fov = 36;
      this.camera.updateProjectionMatrix();
      this.lockOrbitConstraintsToVantage(this.desiredCamPos, this.desiredTarget);
    } else {
      this.syncCameraTargetsFromScroll();
      this.relaxAzimuthForScriptedTransition();
      this.isTransitioningCamera = true;
    }
  }

  public setSelectedService(serviceId: string | null): void {
    this.selectedServiceId = serviceId;
    for (const w of this.worlds) {
      w.setServiceInteraction(this.hoveredServiceId, this.selectedServiceId);
    }
  }

  public setLocale(locale: Locale): void {
    for (const w of this.worlds) {
      w.setLocale(locale);
    }
    this.galleryExhibition.setLocale(locale);
  }

  public setLightingPreset(presetId: LightingPresetId): void {
    this.activeLightingId = presetId;
    const cfg = LIGHTING_PRESETS[presetId];
    this.scene.background = new THREE.Color(cfg.backgroundHex);
    this.scene.fog = new THREE.FogExp2(cfg.fogHex, cfg.fogDensity);
    this.scene.environmentIntensity = cfg.envIntensity;
    this.renderer.toneMappingExposure = cfg.exposure;

    this.keyLight.color.set(cfg.keyColor);
    this.keyLight.intensity = cfg.keyIntensity;
    this.fillLight.color.set(cfg.fillSkyColor);
    this.fillLight.groundColor.set(cfg.fillGroundColor);
    this.fillLight.intensity = cfg.fillIntensity;
    this.rimLight.color.set(cfg.rimColor);
    this.rimLight.intensity = cfg.rimIntensity;
    this.purpleAccentLight.intensity = cfg.accentPurpleIntensity;
    this.goldAccentLight.intensity = cfg.accentGoldIntensity;
  }

  public setMotionEnabled(enabled: boolean): void {
    this.motionEnabled = enabled;
  }

  private handleControlsStart = (): void => {
    this.isTransitioningCamera = false;
    this.lockOrbitConstraintsToVantage(this.desiredCamPos, this.desiredTarget);
  };

  private handlePointerDown = (e: PointerEvent): void => {
    this.pointerDownPos.x = e.clientX;
    this.pointerDownPos.y = e.clientY;
  };

  private raycastAtClientPos(clientX: number, clientY: number): {
    serviceId: string | null;
    serviceDivisionId: DivisionId | null;
    worldId: Exclude<FocusTargetId, 'universe'> | null;
    workId: string | null;
  } {
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
      return {
        serviceId: null,
        serviceDivisionId: null,
        worldId: null,
        workId: null,
      };
    }
    this.pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);

    // When inside the Selected Works gallery dimension, pick visible exhibition canvases exclusively
    if (!this.inspectModeEnabled && this.galleryBlend >= 0.52) {
      const workHits = this.raycaster.intersectObjects(
        this.galleryExhibition.hitProxies,
        false,
      );
      for (const hit of workHits) {
        if (!hit.object.parent?.parent?.visible) continue;
        const workId = hit.object.userData.workId as string | undefined;
        if (workId) {
          return {
            serviceId: null,
            serviceDivisionId: null,
            worldId: null,
            workId,
          };
        }
      }
      return {
        serviceId: null,
        serviceDivisionId: null,
        worldId: null,
        workId: null,
      };
    }

    // Prioritize crisp service medallion hits first so orbiting services are effortless to pick
    const serviceHits = this.raycaster.intersectObjects(
      this.serviceHitProxies,
      false,
    );
    if (serviceHits.length > 0) {
      const data = serviceHits[0].object.userData as {
        serviceId?: string;
        divisionId?: DivisionId;
      };
      if (data.serviceId && data.divisionId) {
        return {
          serviceId: data.serviceId,
          serviceDivisionId: data.divisionId,
          worldId: null,
          workId: null,
        };
      }
    }

    const worldHits = this.raycaster.intersectObjects(
      this.worldHitProxies,
      false,
    );
    if (worldHits.length > 0) {
      const worldId = worldHits[0].object.userData.worldId as
        | Exclude<FocusTargetId, 'universe'>
        | undefined;
      return {
        serviceId: null,
        serviceDivisionId: null,
        worldId: worldId ?? null,
        workId: null,
      };
    }

    return {
      serviceId: null,
      serviceDivisionId: null,
      worldId: null,
      workId: null,
    };
  }

  private handlePointerMove = (e: PointerEvent): void => {
    const now = performance.now();
    if (now - this.lastHoverCheckMs < 40) return;
    this.lastHoverCheckMs = now;

    const hit = this.raycastAtClientPos(e.clientX, e.clientY);

    if (hit.workId !== this.hoveredWorkId) {
      this.hoveredWorkId = hit.workId;
      this.galleryExhibition.setHoveredWork(hit.workId);
      if (!hit.workId) {
        this.lastProjectedWorkId = null;
        this.callbacks.onHoverWork?.(null);
      }
    }

    if (hit.serviceId !== this.hoveredServiceId) {
      this.hoveredServiceId = hit.serviceId;
      for (const w of this.worlds) {
        w.setServiceInteraction(this.hoveredServiceId, this.selectedServiceId);
      }
      this.callbacks.onHoverService(hit.serviceId);
      if (!hit.serviceId && this.lastProjectedServiceId !== null) {
        this.lastProjectedServiceId = null;
        this.callbacks.onHoverServiceProjection?.(null);
      }
    }

    if (hit.worldId !== this.hoveredWorldId) {
      this.hoveredWorldId = hit.worldId;
      this.callbacks.onHoverWorld(hit.worldId);
    }

    this.renderer.domElement.style.cursor =
      hit.workId || hit.serviceId || hit.worldId
        ? 'pointer'
        : this.inspectModeEnabled
          ? 'grab'
          : 'default';
  };

  private handlePointerLeave = (): void => {
    if (this.hoveredWorkId !== null) {
      this.hoveredWorkId = null;
      this.lastProjectedWorkId = null;
      this.galleryExhibition.setHoveredWork(null);
      this.callbacks.onHoverWork?.(null);
    }
    if (this.hoveredServiceId !== null) {
      this.hoveredServiceId = null;
      for (const w of this.worlds) {
        w.setServiceInteraction(null, this.selectedServiceId);
      }
      this.callbacks.onHoverService(null);
    }
    if (this.lastProjectedServiceId !== null) {
      this.lastProjectedServiceId = null;
      this.callbacks.onHoverServiceProjection?.(null);
    }
    if (this.hoveredWorldId !== null) {
      this.hoveredWorldId = null;
      this.callbacks.onHoverWorld(null);
    }
    this.renderer.domElement.style.cursor = this.inspectModeEnabled
      ? 'grab'
      : 'default';
  };

  private handlePointerUp = (e: PointerEvent): void => {
    const dx = e.clientX - this.pointerDownPos.x;
    const dy = e.clientY - this.pointerDownPos.y;
    if (Math.hypot(dx, dy) > 6) return;

    const hit = this.raycastAtClientPos(e.clientX, e.clientY);
    if (hit.workId) {
      this.callbacks.onSelectWork?.(hit.workId);
      return;
    }
    if (hit.serviceId && hit.serviceDivisionId) {
      this.callbacks.onSelectService(hit.serviceId, hit.serviceDivisionId);
      return;
    }
    if (hit.worldId) {
      this.callbacks.onSelectWorld(hit.worldId);
    }
  };

  private handleResize(): void {
    const w = Math.max(this.container.clientWidth, 1);
    const h = Math.max(this.container.clientHeight, 1);
    const aspect = w / h;
    this.camera.aspect = aspect;
    this.galleryExhibition.setViewportAspect(aspect);
    if (this.hoveredWorkId !== null) {
      this.hoveredWorkId = null;
      this.lastProjectedWorkId = null;
      this.callbacks.onHoverWork?.(null);
    }
    if (this.lastProjectedServiceId !== null) {
      this.lastProjectedServiceId = null;
      this.callbacks.onHoverServiceProjection?.(null);
    }
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    if (this.composer) {
      this.composer.setSize(w, h);
    }
    if (this.bloomPass) {
      this.bloomPass.resolution.set(w, h);
    }
    if (!this.inspectModeEnabled) {
      this.syncCameraTargetsFromScroll();
    }
  }

  private handleContextLost = (e: Event): void => {
    e.preventDefault();
    this.contextLost = true;
    this.callbacks.onWebglError?.(
      'WebGL context was interrupted. Attempting to restore.',
    );
  };

  private handleContextRestored = (): void => {
    this.contextLost = false;
    this.callbacks.onReady?.();
    this.lastFrameMs = performance.now();
    this.scheduleNextTick();
  };

  private applyDimensionTransitionAtmosphere(blend: number): void {
    const cfg = LIGHTING_PRESETS[this.activeLightingId];
    const aspect = Math.max(
      this.container.clientWidth / Math.max(this.container.clientHeight, 1),
      0.42,
    );

    // 1. Dissolve main SIMAH universe completely as visitor enters the gallery
    const universeVisible = blend < 0.58;
    this.universeGroup.visible = universeVisible;
    if (universeVisible) {
      const exitT = Math.min(1, blend / 0.58);
      const easeExit = exitT * exitT;
      this.universeGroup.position.set(0, -easeExit * 1.6, -easeExit * 12);
      this.universeGroup.scale.setScalar(1 - easeExit * 0.24);
    }

    // 2. Reveal the dedicated Creative Exhibition dimension
    const galleryVisible = blend > 0.34;
    this.galleryExhibition.group.visible = galleryVisible;
    if (galleryVisible) {
      const enterT = Math.min(1, (blend - 0.34) / 0.66);
      const easeEnter = 1 - Math.pow(1 - enterT, 3);
      this.galleryExhibition.group.position.set(0, (1 - easeEnter) * -0.5, 0);
    }

    // 3. Transform background, fog, and lighting into cinematic gallery atmosphere
    _universeColor.set(cfg.backgroundHex);
    (_universeColor as THREE.Color).lerp(_galleryBgColor, blend);
    if (this.scene.background instanceof THREE.Color) {
      this.scene.background.copy(_universeColor);
    }

    if (this.scene.fog instanceof THREE.FogExp2) {
      _universeColor.set(cfg.fogHex).lerp(_galleryFogColor, blend);
      this.scene.fog.color.copy(_universeColor);
      const portalFogBoost = Math.sin(Math.PI * blend) * 0.024;
      this.scene.fog.density =
        THREE.MathUtils.lerp(cfg.fogDensity, 0.022, blend) + portalFogBoost;
    }

    // Cross-fade lights so projects carry visual richness under focused exhibition lighting
    this.keyLight.intensity = THREE.MathUtils.lerp(cfg.keyIntensity, 1.55, blend);
    this.warmFillLight.intensity = THREE.MathUtils.lerp(0.47, 0.34, blend);
    this.fillLight.intensity = THREE.MathUtils.lerp(cfg.fillIntensity, 0.38, blend);
    this.rimLight.intensity = THREE.MathUtils.lerp(cfg.rimIntensity, 1.05, blend);
    this.purpleAccentLight.intensity = THREE.MathUtils.lerp(
      cfg.accentPurpleIntensity,
      0.65,
      blend,
    );
    this.goldAccentLight.intensity = THREE.MathUtils.lerp(
      cfg.accentGoldIntensity,
      0.55,
      blend,
    );
    this.scene.environmentIntensity = THREE.MathUtils.lerp(
      cfg.envIntensity,
      0.52,
      blend,
    );
    if (this.bloomPass) {
      this.bloomPass.strength = THREE.MathUtils.lerp(0.14, 0.09, blend);
    }

    // Travelling gallery spotlight & restrained purple edge fill following the camera
    this.galleryKeySpot.intensity = blend * 28;
    this.galleryKeySpot.position.set(
      this.camera.position.x * 0.4,
      4.4,
      this.camera.position.z - 6.8,
    );
    this.galleryPurpleRim.intensity = blend * 14;
    this.galleryPurpleRim.position.set(
      -4.6,
      1.8,
      this.camera.position.z - 10.2,
    );

    // Responsive lens transition (36° universe -> 38..56° gallery framing)
    const targetFov = THREE.MathUtils.lerp(
      36,
      computeGalleryCameraFov(aspect),
      blend,
    );
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov = targetFov;
      this.camera.updateProjectionMatrix();
    }
  }

  private frameOpeningScene(): void {
    const blend = this.inspectModeEnabled ? 0 : this.latestScrollRig?.heroBlend ?? 0;
    const { clientWidth: width, clientHeight: height } = this.container;
    if (!width || !height) return;
    const landscapePhone = width >= 560 && width < 960 && width / height >= 1.3;
    const stacked = !landscapePhone && (width < 960 || width / height <= 1.1);
    const shiftX = stacked ? 0 : Math.min(width * 0.22, height * 0.45) * blend;
    const shiftY = stacked ? height * 0.17 * blend : 0;
    const view = this.camera.view;
    if (blend && (!view?.enabled || view.offsetX !== shiftX || view.offsetY !== shiftY || view.fullWidth !== width || view.fullHeight !== height)) {
      this.camera.setViewOffset(width, height, shiftX, shiftY, width, height);
    } else if (!blend && view?.enabled) {
      this.camera.clearViewOffset();
    }
    for (const world of this.worlds) {
      const spec = WORLD_SPECS.find(item => item.id === world.id)!;
      if (world.id === 'core') {
        const size = stacked
          ? Math.min(0.75, width / height * 1.65, Math.max(0.48, 0.9 - 190 / height))
          : landscapePhone ? 0.87 : Math.min(1.08, width / height * 0.78);
        world.group.scale.setScalar(THREE.MathUtils.lerp(1, size, blend));
        continue;
      }
      const {x, y, z} = spec.position;
      const side = Math.sign(x);
      const gap = Math.min(4.4, width / height * 2.22);
      world.group.position.set(
        THREE.MathUtils.lerp(x, side * (stacked || landscapePhone ? 22 : gap), blend),
        THREE.MathUtils.lerp(y, z > 0 ? -1.6 : 4.65, blend),
        THREE.MathUtils.lerp(z, 0, blend),
      );
      const orbitScale = Math.min(0.61, width / height * 0.37);
      world.group.scale.setScalar(THREE.MathUtils.lerp(1, orbitScale, blend));
    }
    this.conduits.group.visible = blend < 0.05;
  }

  private renderFrame(delta: number, camDelta = delta): void {
    if (this.contextLost) return;

    if (this.motionEnabled) {
      this.elapsedSeconds += delta;
      this.starField.rotation.y += delta * 0.0009;
    }

    if (!this.inspectModeEnabled) {
      const prevBlend = this.galleryBlend;
      const blendLambda = this.isSoftwareGl ? 9 : 5.4;
      const step = Math.max(camDelta, 1 / 60);
      this.galleryBlend = THREE.MathUtils.damp(
        this.galleryBlend,
        this.targetGalleryBlend,
        blendLambda,
        step,
      );
      if (Math.abs(this.galleryBlend - this.targetGalleryBlend) < 0.003) {
        this.galleryBlend = this.targetGalleryBlend;
      }
      if (Math.abs(this.galleryBlend - prevBlend) > 0.0005) {
        this.syncCameraTargetsFromScroll();
        this.isTransitioningCamera = true;
      }
      this.applyDimensionTransitionAtmosphere(this.galleryBlend);
    }

    if (this.isTransitioningCamera) {
      const lambda = this.isSoftwareGl ? 9.5 : 5.6;
      const step = Math.max(camDelta, 1 / 60);
      this.camera.position.x = THREE.MathUtils.damp(
        this.camera.position.x,
        this.desiredCamPos.x,
        lambda,
        step,
      );
      this.camera.position.y = THREE.MathUtils.damp(
        this.camera.position.y,
        this.desiredCamPos.y,
        lambda,
        step,
      );
      this.camera.position.z = THREE.MathUtils.damp(
        this.camera.position.z,
        this.desiredCamPos.z,
        lambda,
        step,
      );

      this.controls.target.x = THREE.MathUtils.damp(
        this.controls.target.x,
        this.desiredTarget.x,
        lambda,
        step,
      );
      this.controls.target.y = THREE.MathUtils.damp(
        this.controls.target.y,
        this.desiredTarget.y,
        lambda,
        step,
      );
      this.controls.target.z = THREE.MathUtils.damp(
        this.controls.target.z,
        this.desiredTarget.z,
        lambda,
        step,
      );

      if (
        this.camera.position.distanceTo(this.desiredCamPos) < 0.025 &&
        this.controls.target.distanceTo(this.desiredTarget) < 0.025
      ) {
        this.camera.position.copy(this.desiredCamPos);
        this.controls.target.copy(this.desiredTarget);
        this.isTransitioningCamera = false;
        this.lockOrbitConstraintsToVantage(
          this.desiredCamPos,
          this.desiredTarget,
        );
      }
    }

    if (this.controls.enabled) {
      this.controls.update();
    } else {
      this.camera.lookAt(this.controls.target);
    }
    this.frameOpeningScene();
    this.camera.updateMatrixWorld();

    if (this.universeGroup.visible) {
      for (const w of this.worlds) {
        w.update(this.elapsedSeconds, delta, this.motionEnabled, this.camera);
      }
      this.conduits.update(this.elapsedSeconds, this.motionEnabled);
      this.universeParticles.update(
        this.elapsedSeconds,
        delta,
        this.motionEnabled,
      );

      // Project hovered diamond badge bottom vertex into 2D screen space for the frosted-glass pill
      if (this.hoveredServiceId) {
        const vw = this.container.clientWidth;
        const vh = this.container.clientHeight;
        let projection: HoveredServiceProjection | null = null;
        for (const w of this.worlds) {
          const hit = w.getHoveredServiceProjection?.(this.camera, vw, vh);
          if (hit) {
            projection = hit;
            break;
          }
        }
        if (projection && projection.visible) {
          this.lastProjectedServiceId = projection.serviceId;
          this.callbacks.onHoverServiceProjection?.(projection);
        } else if (this.lastProjectedServiceId !== null) {
          this.lastProjectedServiceId = null;
          this.callbacks.onHoverServiceProjection?.(null);
        }
      } else if (this.lastProjectedServiceId !== null) {
        this.lastProjectedServiceId = null;
        this.callbacks.onHoverServiceProjection?.(null);
      }
    } else if (
      this.hoveredServiceId !== null ||
      this.lastProjectedServiceId !== null
    ) {
      this.hoveredServiceId = null;
      this.lastProjectedServiceId = null;
      for (const w of this.worlds) {
        w.setServiceInteraction(null, this.selectedServiceId);
      }
      this.callbacks.onHoverService(null);
      this.callbacks.onHoverServiceProjection?.(null);
    }

    if (this.galleryExhibition.group.visible && !this.inspectModeEnabled) {
      const proj = this.galleryExhibition.update(
        this.elapsedSeconds,
        delta,
        this.motionEnabled,
        this.galleryBlend,
        this.camera,
        this.isSoftwareGl,
      );
      const now = performance.now();
      if (proj && (now - this.lastHoverEmitMs >= 55 || proj.item.id !== this.lastProjectedWorkId)) {
        this.lastHoverEmitMs = now;
        this.lastProjectedWorkId = proj.item.id;
        this.callbacks.onHoverWork?.(proj);
      } else if (!proj && this.lastProjectedWorkId !== null) {
        this.lastProjectedWorkId = null;
        this.callbacks.onHoverWork?.(null);
      }
    } else if (this.lastProjectedWorkId !== null || this.hoveredWorkId !== null) {
      this.lastProjectedWorkId = null;
      this.hoveredWorkId = null;
      this.callbacks.onHoverWork?.(null);
    }

    if (this.composer) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  }

  private afterDraw(next: () => void): void {
    if (!this.isSoftwareGl) {
      this.rafId = requestAnimationFrame(next);
      return;
    }

    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (!sync) {
      this.pacingTimerId = window.setTimeout(next, 120);
      return;
    }
    gl.flush();
    const poll = () => {
      if (!this.running) {
        gl.deleteSync(sync);
        return;
      }
      const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.pacingTimerId = window.setTimeout(poll, 10);
      } else {
        gl.deleteSync(sync);
        this.pacingTimerId = window.setTimeout(next, 80);
      }
    };
    this.pacingTimerId = window.setTimeout(poll, 10);
  }

  private scheduleNextTick(): void {
    if (!this.running || this.contextLost) return;
    this.afterDraw(this.tick);
  }

  private paused = false;
  public setPaused(value: boolean): void {
    this.paused = value;
  }

  private tick = (): void => {
    if (!this.running || this.contextLost) return;
    if (this.paused || document.hidden) {
      this.pacingTimerId = window.setTimeout(this.tick, 120);
      return;
    }
    const now = performance.now();
    const realDelta = Math.max((now - this.lastFrameMs) / 1000, 0.001);
    const animDelta = Math.min(realDelta, 0.05);
    const camDelta = this.isSoftwareGl
      ? Math.min(realDelta, 0.35)
      : Math.min(realDelta, 0.12);
    this.lastFrameMs = now;
    this.renderFrame(animDelta, camDelta);
    this.scheduleNextTick();
  };

  public dispose(): void {
    this.running = false;
    cancelAnimationFrame(this.rafId);
    if (this.pacingTimerId !== null) {
      clearTimeout(this.pacingTimerId);
    }
    this.resizeObserver.disconnect();
    this.controls.removeEventListener('start', this.handleControlsStart);
    this.controls.dispose();

    const dom = this.renderer.domElement;
    dom.removeEventListener('pointermove', this.handlePointerMove);
    dom.removeEventListener('pointerleave', this.handlePointerLeave);
    dom.removeEventListener('pointerdown', this.handlePointerDown);
    dom.removeEventListener('pointerup', this.handlePointerUp);
    dom.removeEventListener('webglcontextlost', this.handleContextLost);
    dom.removeEventListener('webglcontextrestored', this.handleContextRestored);

    for (const w of this.worlds) w.dispose();
    this.conduits.dispose();
    this.universeParticles.dispose();
    this.galleryExhibition.dispose();
    this.materials.dispose();
    for (const g of this.disposableGeometries) g.dispose();
    for (const m of this.disposableMaterials) m.dispose();
    for (const t of this.disposableTextures) t.dispose();
    this.composer?.dispose();
    this.composerRenderTarget?.dispose();
    this.envRT.dispose();
    this.renderer.dispose();
    if (dom.parentNode === this.container) {
      this.container.removeChild(dom);
    }
  }
}
