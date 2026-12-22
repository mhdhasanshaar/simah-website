import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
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
  AGENCY_LOGO_WIDTH,
  buildAllDivisionWorlds,
  buildEnergyConduits,
} from '../worlds/buildDivisionWorlds';
import { buildSimahCore, CORE_MARK_HANDOFF } from '../worlds/buildSimahCore';
import { buildSceneStars } from '../worlds/buildUniverseParticles';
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
const _galleryBgColor = new THREE.Color('#0b0711');
const _galleryFogColor = new THREE.Color('#040408');

function detectSoftwareWebGL(gl: WebGLRenderingContext): boolean {
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const rendererStr = String(gl.getParameter(param) || '');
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
  private keyLight: THREE.DirectionalLight;
  private fillLight: THREE.HemisphereLight;
  private warmFillLight: THREE.DirectionalLight;
  private rimLight: THREE.DirectionalLight;
  private purpleAccentLight: THREE.PointLight;
  private goldAccentLight: THREE.PointLight;


  private universeGroup: THREE.Group;
  private worlds: WorldSculptureHandle[] = [];
  private worldHitProxies: THREE.Mesh[] = [];
  private serviceHitProxies: THREE.Mesh[] = [];
  private conduits: EnergyConduitHandle;
  private readonly stars = buildSceneStars();
  private galleryFrame: HTMLElement | null = null;


  private galleryExhibition: ExhibitionGalleryHandle;
  private galleryKeySpot: THREE.PointLight;
  private galleryPurpleRim: THREE.PointLight;
  private galleryBlend = 0;
  private targetGalleryBlend = 0;
  private galleryProgress = 0;
  private lensProgress = 0;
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
  private orbitOffset = {yaw:0, pitch:0};
  private mouseOrbit: {id:number; yaw:number; pitch:number; moved:boolean} | null = null;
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

  private openingBlend = 0;
  private chapterBlend = 0;
  private agencyShift = 0;
  private sceneDock = 0;
  private headerMark: HTMLElement | null = null;
  private readonly stageSurfaces: {material: THREE.Material; opacity: number}[] = [];
  private readonly hoverProgress: Record<DivisionId, number> = {agency:0, studio:0, training:0, podcast:0};
  private readonly worldWeight: Record<DivisionId, number> = {agency:0, studio:0, training:0, podcast:0};
  private introFrame: {width: number; height: number; x: number; y: number; span: number} | null = null;
  private intro = document.querySelector<HTMLDialogElement>('#simah-intro[open]');
  private focusTarget: FocusTargetId = 'universe';
  private portraitOverview = 0;

  constructor(container: HTMLElement, callbacks: SimahEngineCallbacks, initialRig: InterpolatedScrollRig | null = null) {
    this.container = container;
    this.callbacks = callbacks;

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'default',
      alpha: false,
    });
    this.isSoftwareGl = detectSoftwareWebGL(this.renderer.getContext());
    this.resizeBuffer(width, height);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = LIGHTING_PRESETS.obsidian.exposure;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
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
    // 1. Soft Warm Key Light (sculpts bevels & metallic gradients with contact shadows)
    this.keyLight = new THREE.DirectionalLight(
      initLighting.keyColor,
      initLighting.keyIntensity,
    );
    this.keyLight.position.set(7.5, 11.5, 9.5);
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

    const maxAnisotropy = Math.min(
      this.renderer.capabilities.getMaxAnisotropy(),
      8,
    );
    this.materials = createSimahMaterials(maxAnisotropy);

    // Encapsulate the entire main SIMAH universe so it can exit completely during Selected Works
    this.universeGroup = new THREE.Group();
    this.universeGroup.name = 'simah-main-universe';
    this.scene.add(this.universeGroup);

    this.buildStudioStage();
    this.scene.add(this.stars);


    // Build monumental SIMAH Core + 4 frameless sculpted divisions + subtle meridians
    const coreWorld = buildSimahCore(this.materials);
    const divisionWorlds = buildAllDivisionWorlds(this.materials);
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

    const dom = this.renderer.domElement;
    dom.addEventListener('pointermove', this.handlePointerMove);
    dom.addEventListener('pointerleave', this.handlePointerLeave);
    dom.addEventListener('pointerdown', this.handlePointerDown);
    dom.addEventListener('pointerup', this.handlePointerUp);
    dom.addEventListener('lostpointercapture', this.cancelMouseOrbit);
    dom.addEventListener('webglcontextlost', this.handleContextLost, false);
    dom.addEventListener(
      'webglcontextrestored',
      this.handleContextRestored,
      false,
    );

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(container);

    this.openingBlend = initialRig?.heroBlend ?? 0;
    if (initialRig) this.setScrollRig(initialRig, true);
    else this.renderFrame(0);
    this.lastFrameMs = performance.now();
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

    for (const material of [this.materials.stageFloor, coreFloorRingMat, shadowMat]) {
      this.stageSurfaces.push({material, opacity: material.opacity});
    }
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
    this.focusTarget = target;
    const preset = getCameraPresetForTarget(target);
    this.desiredCamPos.set(
      preset.position.x,
      preset.position.y,
      preset.position.z,
    );
    this.desiredTarget.set(preset.target.x, preset.target.y, preset.target.z);

    const isUniverse = target === 'universe';
    // Fit the outer orbit, including the near side of the tilted ring.
    const aspect = Math.max(0.32, this.camera.aspect);
    if (isUniverse) {
      const portrait = aspect < 1;
      const distance = portrait ? 2 + 5.2 / (0.32 * aspect) : 4 + 8.95 / (0.32 * aspect);
      this.desiredCamPos.z = Math.max(preset.position.z, distance);
      if (portrait) {
        this.desiredCamPos.x = 0;
        this.desiredCamPos.y = 3.6;
        this.desiredTarget.y = 1.8;
      }
    } else {
      const radius = target === 'core' ? 3.3 : 2.64;
      const offset = this.desiredCamPos.clone().sub(this.desiredTarget);
      const distance = Math.min(46, radius / (0.32 * Math.min(aspect, 1.35)) + 1.15);
      if (offset.length() < distance) this.desiredCamPos.copy(this.desiredTarget).add(offset.setLength(distance));
    }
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
    if (rig.world !== this.latestScrollRig?.world || rig.focusWorld !== this.latestScrollRig?.focusWorld) {
      this.orbitOffset = {yaw:0, pitch:0};
    }
    this.latestScrollRig = rig;
    if (!this.headerMark?.isConnected) {
      this.headerMark = this.container.closest('[data-world]')?.querySelector('.world-header:not(.inner-header) .world-mark') ?? null;
    }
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
    if (!this.galleryFrame?.isConnected) {
      this.galleryFrame = this.container.closest('[data-world=agency]')?.querySelector('[data-gallery-frame]') ?? null;
    }
    if (this.targetGalleryBlend > 0) this.galleryExhibition.prepare();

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

    // Once through the last work, continue into the same star field behind clients.
    const smoothMix = this.galleryView;
    const depth = this.motionEnabled ? rig.sceneDepth ?? 0 : 0;
    const onward = Math.max(0, depth - 1);
    const approach = THREE.MathUtils.smoothstep(depth, rig.agencyShift == null ? 0 : .26, 1);

    this.desiredCamPos.set(
      THREE.MathUtils.lerp(rig.position.x, galleryRig.position.x, smoothMix),
      THREE.MathUtils.lerp(rig.position.y, galleryRig.position.y, smoothMix),
      THREE.MathUtils.lerp(rig.position.z, galleryRig.position.z, smoothMix),
    );
    const aim = this.container.clientWidth < 1024 && rig.stackedTarget ? rig.stackedTarget : rig.target;
    this.desiredTarget.set(
      THREE.MathUtils.lerp(aim.x, galleryRig.target.x, smoothMix),
      THREE.MathUtils.lerp(aim.y, galleryRig.target.y, smoothMix),
      THREE.MathUtils.lerp(aim.z, galleryRig.target.z, smoothMix),
    );
    this.desiredCamPos.z -= 3 * approach * (1 - smoothMix) + 10 * onward;
    this.desiredTarget.z -= 10 * onward;
    this.desiredCamPos.x += 2.5 * onward;
    this.desiredTarget.x += 1.5 * onward;
    const climb = THREE.MathUtils.smoothstep(onward, .06, .48) * 3.2;
    this.desiredTarget.y += climb;
    this.desiredCamPos.y += climb;
    // Approach from above the corridor. Displacing both camera and aim lets
    // foreground stars pass faster than distant stars during the descent.
    if (depth > .42 && depth < 1 && this.galleryProgress === 0) {
      const layout = this.galleryExhibition.getLayout();
      const framing = this.galleryFrame?.offsetHeight || this.container.clientHeight * .6;
      const fov = computeGalleryCameraFov(this.camera.aspect, framing / this.container.clientHeight, layout, 0);
      const span = 2 * layout.corridorStartZ * Math.tan(THREE.MathUtils.degToRad(fov / 2));
      const rise = .9 * span * THREE.MathUtils.smoothstep(depth, .42, .84) * (1 - this.targetGalleryBlend) ** 1.4;
      this.desiredCamPos.y += rise;
      this.desiredTarget.y += rise;
    }
    // Orbit around the current scroll target without taking over wheel or touch input.
    const {yaw, pitch} = this.orbitOffset;
    // Orbit the actual sculpture and close the camera distance as the card enters.
    const travel = this.motionEnabled ? (rig.agencyShift ?? 0) * (1 - smoothMix) * (1 - .8 * approach) : 0;
    const mobileArc = rig.agencyShift == null ? .18 * Math.sin(Math.PI * Math.min(1, depth)) * (1 - smoothMix) : 0;
    if (yaw || pitch || travel || mobileArc) {
      const orbit = new THREE.Spherical().setFromVector3(this.desiredCamPos.sub(this.desiredTarget));
      const arc = Math.sin(Math.PI * travel);
      orbit.radius *= 1 - .14 * travel;
      orbit.theta += yaw * (1 - smoothMix) + mobileArc + .93 * THREE.MathUtils.smoothstep(travel, 0, 1);
      orbit.phi += .065 * travel - .16 * arc;
      orbit.phi = THREE.MathUtils.clamp(orbit.phi + pitch * (1 - smoothMix), .18, Math.PI - .18);
      this.desiredCamPos.setFromSpherical(orbit).add(this.desiredTarget);
    }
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
    if (!e.isPrimary || e.button !== 0) return;
    if (!this.inspectModeEnabled && e.pointerType === 'mouse') {
      this.mouseOrbit = {id:e.pointerId, ...this.orbitOffset, moved:false};
      this.renderer.domElement.setPointerCapture(e.pointerId);
    }
    this.pointerDownPos.x = e.clientX;
    this.pointerDownPos.y = e.clientY;
  };

  private raycastAtClientPos(clientX: number, clientY: number, precise = false): {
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
      if (this.cardReveal < .8) {
        return {serviceId:null, serviceDivisionId:null, worldId:null, workId:null};
      }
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

    if (!this.universeGroup.visible || this.sceneDock >= .4) {
      return {serviceId:null, serviceDivisionId:null, worldId:null, workId:null};
    }
    // A service's generous touch area must not steal taps on a visible logo.
    const worldHits = this.raycaster.intersectObjects(
      this.worldHitProxies.filter(mesh => mesh.parent?.visible), false,
    );
    if (precise) for (const {object} of worldHits) {
      const id = object.userData.worldId;
      if (!id || id === 'core') continue;
      const logo = object.parent?.getObjectByName('sculpture-' + id);
      if (logo && this.raycaster.intersectObject(logo, true).length) {
        return {worldId: id, serviceId: null, serviceDivisionId: null, workId: null};
      }
    }

    const serviceHits = this.raycaster.intersectObjects(
      this.serviceHitProxies.filter(mesh=>!this.latestScrollRig?.world || this.inspectModeEnabled || mesh.userData.divisionId===this.latestScrollRig.world),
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

  private cancelMouseOrbit = (e: PointerEvent): void => {
    if (this.mouseOrbit?.id !== e.pointerId) return;
    this.mouseOrbit = null;
    this.renderer.domElement.style.cursor = 'grab';
  };

  private handlePointerMove = (e: PointerEvent): void => {
    const drag = this.mouseOrbit;
    if (drag && drag.id === e.pointerId && !this.inspectModeEnabled) {
      const dx = e.clientX - this.pointerDownPos.x;
      const dy = e.clientY - this.pointerDownPos.y;
      if (!drag.moved && Math.hypot(dx,dy) <= 6) return;
      if (!drag.moved) this.handlePointerLeave();
      drag.moved = true;
      this.renderer.domElement.style.cursor = 'grabbing';
      const speed = Math.PI / Math.max(480, this.container.clientHeight);
      this.orbitOffset.yaw = THREE.MathUtils.clamp(drag.yaw - dx * speed, -1.45, 1.45);
      this.orbitOffset.pitch = THREE.MathUtils.clamp(drag.pitch - dy * speed, -.95, .95);
      this.syncCameraTargetsFromScroll();
      this.isTransitioningCamera = true;
      return;
    }
    if (e.pointerType === "touch") return;
    const now = performance.now();
    if (!this.hoveredWorldId && now - this.lastHoverCheckMs < 40) return;
    this.lastHoverCheckMs = now;

    const hit = this.raycastAtClientPos(e.clientX, e.clientY, true);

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
    if (!e.isPrimary || e.button !== 0) return;
    const dragged = this.mouseOrbit?.moved;
    this.cancelMouseOrbit(e);
    if (dragged) return;
    const dx = e.clientX - this.pointerDownPos.x;
    const dy = e.clientY - this.pointerDownPos.y;
    if (Math.hypot(dx, dy) > 6) return;

    const hit = this.raycastAtClientPos(e.clientX, e.clientY, true);
    if (hit.workId) {
      this.callbacks.onSelectWork?.(hit.workId);
      return;
    }
    if (hit.serviceId && hit.serviceDivisionId) {
      this.callbacks.onSelectService(hit.serviceId, hit.serviceDivisionId);
      return;
    }
    if (hit.worldId) {
      if (hit.worldId !== 'core') this.worlds.find(w => w.id === hit.worldId)?.lightLogo?.(true);
      this.callbacks.onSelectWorld(hit.worldId);
    }
  };

  private resizeBuffer(w: number, h: number): boolean {
    const compact = Math.min(w, h) < 600 || navigator.hardwareConcurrency <= 4;
    const pixels = this.isSoftwareGl ? 950000 : compact ? 1550000 : 3600000;
    const ratio = Math.min(window.devicePixelRatio, this.isSoftwareGl ? 1 : 1.8, Math.sqrt(pixels / (w*h)));
    // Setting canvas dimensions clears it, even when the size is unchanged.
    const canvas = this.renderer.domElement;
    if (canvas.width !== Math.floor(w * ratio) || canvas.height !== Math.floor(h * ratio)) {
      this.renderer.setDrawingBufferSize(w, h, ratio);
      return true;
    }
    return false;
  }

  private handleResize(): void {
    const w = Math.max(this.container.clientWidth, 1);
    const h = Math.max(this.container.clientHeight, 1);
    const aspect = w / h;
    const aspectChanged = Math.abs(aspect - this.camera.aspect) > 0.001;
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
    const resized = this.resizeBuffer(w, h);
    if (!this.inspectModeEnabled) this.syncCameraTargetsFromScroll();
    else if (aspectChanged) this.setFocusTarget(this.focusTarget);
    // ResizeObserver runs before paint. Fill the new buffer before it can flash blank.
    if (resized && !this.paused && !document.hidden) this.renderFrame(0);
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

  private get galleryView(): number {
    return Math.max(THREE.MathUtils.smoothstep(this.galleryBlend, 0, .94),
      THREE.MathUtils.smoothstep(this.galleryProgress, 0, .25));
  }

  private get cardReveal(): number {
    return THREE.MathUtils.smoothstep(this.galleryBlend, .16, .86);
  }

  private applyDimensionTransitionAtmosphere(blend: number): void {
    const cfg = LIGHTING_PRESETS[this.activeLightingId];
    this.universeGroup.visible = this.sceneDock < .78 && this.galleryView < .99;
    this.galleryExhibition.group.visible = blend > .001;

    // Blend lighting without swapping environments.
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

    // Fit the whole artwork in the space between the navigation and caption.
    const available = this.galleryFrame?.offsetHeight || this.container.clientHeight;
    const fov = computeGalleryCameraFov(
      this.camera.aspect, available / this.container.clientHeight,
      this.galleryExhibition.getLayout(), this.lensProgress,
    );
    const targetFov = THREE.MathUtils.lerp(36, fov, this.galleryView);
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov = targetFov;
      this.camera.updateProjectionMatrix();
    }
  }

  private updateSceneDock(dt: number): void {
    const active = !this.inspectModeEnabled && Boolean(this.latestScrollRig);
    const target = active ? this.latestScrollRig?.sceneDock ?? 0 : 0;
    if (!active || !this.motionEnabled) {
      this.sceneDock = Number(target >= .6);
    } else if (dt === 0 || Math.abs(target - this.sceneDock) < .001) {
      this.sceneDock = target;
    } else {
      // A single wheel flick can cover the entire approach. Limit the speed of the handoff.
      const next = THREE.MathUtils.damp(this.sceneDock, target, 10, dt);
      this.sceneDock += THREE.MathUtils.clamp(next - this.sceneDock, -2.6 * dt, 2.6 * dt);
    }
    const opacity = 1 - THREE.MathUtils.smoothstep(this.sceneDock, 0, .6);
    for (const surface of this.stageSurfaces) surface.material.opacity = surface.opacity * opacity;
  }

  /** Match the real header anchor in screen space, retaining the sculpture's depth.
   * The white SVG takes over before the mesh passes behind the header blur. */
  private frameWorldMark(world: WorldSculptureHandle, rotationY: number, width: number, height: number): void {
    const t = this.sceneDock;
    const mark = this.headerMark;
    const link = mark?.parentElement;
    const group = world.group;
    group.rotation.set(0, rotationY, 0);
    if (!link || !mark) return;
    if (world.id === 'core') {
      const visible = t >= CORE_MARK_HANDOFF ? '1' : '0';
      if (mark.style.getPropertyValue('--home-mark-visible') !== visible) {
        mark.style.setProperty('--home-mark-visible', visible);
      }
    }
    if (t <= 0 || t >= 1) {
      if (link.style.getPropertyValue('--dock') !== String(t)) {
        link.style.setProperty('--dock', String(t));
        mark.style.transform = '';
      }
      return;
    }
    const rect = link.getBoundingClientRect();
    const endX = rect.left + rect.width * .5;
    const endY = rect.top + rect.height * .5;
    const path = THREE.MathUtils.smoothstep(t, 0, 1);
    const position = group.position.applyMatrix4(this.camera.matrixWorldInverse);
    const pixelsPerUnit = height * this.camera.projectionMatrix.elements[5] / (-2 * position.z);
    const modelWidth = world.id === 'core' ? 3.04 : AGENCY_LOGO_WIDTH;
    const startWidth = group.scale.x * modelWidth * pixelsPerUnit;
    // The exported SVG has transparent margins on either side of the ink.
    const endWidth = mark.offsetWidth * (1095 / 1208.5);
    const logoWidth = THREE.MathUtils.lerp(startWidth, endWidth, path);
    position.applyMatrix4(this.camera.projectionMatrix);
    const dx = ((position.x + 1) * width * .5 - endX) * (1 - path);
    const dy = ((1 - position.y) * height * .5 - endY) * (1 - path);
    position.x = (endX + dx) * 2 / width - 1;
    position.y = 1 - (endY + dy) * 2 / height;
    position.unproject(this.camera);
    group.quaternion.slerp(this.camera.quaternion, THREE.MathUtils.smoothstep(t, .05, .6));
    group.scale.setScalar(logoWidth / (modelWidth * pixelsPerUnit));
    group.scale.z *= 1 - .99 * THREE.MathUtils.smoothstep(t, .35, .65);
    link.style.setProperty('--dock', String(t));
    mark.style.transform = `translate3d(${dx}px,${dy}px,0) scale(${logoWidth / endWidth})`;
  }

  private frameOpeningScene(dt: number): void {
    const target = this.inspectModeEnabled ? 0 : (this.latestScrollRig?.heroBlend ?? 0) * (1 - this.galleryView);
    this.openingBlend = THREE.MathUtils.damp(this.openingBlend, target, 8, dt);
    if (Math.abs(this.openingBlend - target) < 0.0001) this.openingBlend = target;
    const blend = this.openingBlend;
    const { clientWidth: width, clientHeight: height } = this.container;
    if (!width || !height) return;
    const portrait = this.inspectModeEnabled && this.focusTarget === 'universe' && width < height;
    this.portraitOverview = THREE.MathUtils.damp(this.portraitOverview, portrait ? 1 : 0, 8, dt);
    const compact = this.portraitOverview;
    const landscapePhone = width >= 560 && width < 960 && width / height >= 1.3;
    const stacked = !landscapePhone && (width < 960 || width / height <= 1.1);
    // On narrow layouts reserve the upper stage for the logo above its card.
    const chapterTarget = this.inspectModeEnabled ? 0 : this.latestScrollRig?.chapterBlend ?? 0;
    this.chapterBlend = THREE.MathUtils.damp(this.chapterBlend, chapterTarget, 6, dt);
    if (Math.abs(this.chapterBlend - chapterTarget) < .0001) this.chapterBlend = chapterTarget;
    const stage = width < 1024 ? this.chapterBlend : 0;
    const destination = this.inspectModeEnabled ? 0 : this.latestScrollRig?.agencyShift ?? 0;
    this.agencyShift = this.motionEnabled && dt
      ? THREE.MathUtils.damp(this.agencyShift, destination, this.isSoftwareGl ? 9.5 : 5.6, dt)
      : destination;
    if (Math.abs(this.agencyShift - destination) < .0001) this.agencyShift = destination;
    const agencyShift = THREE.MathUtils.smoothstep(this.agencyShift, 0, .8);
    if (agencyShift && this.motionEnabled && !this.inspectModeEnabled) {
      this.camera.rotateZ(-.15 * this.agencyShift * blend);
    }
    const side = THREE.MathUtils.lerp(stacked ? 0 : 1, -1, agencyShift);
    const shiftX = Math.min(width * 0.22, height * 0.45) * blend * side;
    const lift = this.motionEnabled ? .065 * Math.sin(Math.PI * agencyShift) : 0;
    const openingY = stage ? height * .26 * stage : height * blend * (lift + (stacked ? .17 * (1 - agencyShift) : 0));
    const frame = this.inspectModeEnabled ? null : this.galleryFrame;
    const galleryY = frame ? (height - frame.offsetHeight) * .5 - frame.offsetTop : 0;
    const after = this.latestScrollRig?.sceneDepth ?? 0;
    const exit = !this.inspectModeEnabled && this.galleryProgress === 1
      ? (1 - this.galleryBlend) * (1 - THREE.MathUtils.smoothstep(after, 1.09, 1.48)) : 0;
    const shiftY = openingY + this.galleryView * galleryY + exit * height * .38;
    const view = this.camera.view;
    if ((stage || blend || shiftY) && (!view?.enabled || view.offsetX !== shiftX || view.offsetY !== shiftY || view.fullWidth !== width || view.fullHeight !== height)) {
      this.camera.setViewOffset(width, height, shiftX, shiftY, width, height);
    } else if (!stage && !blend && !shiftY && view?.enabled) {
      this.camera.clearViewOffset();
    }
    // Ease the four sculptures into their final size as the night sky clears.
    const start = this.intro?.dataset.depart;
    const now = performance.now();
    const elapsed = start && !this.intro?.dataset.skip ? now - Number(start) : Infinity;
    // Keep satellite marks outside the close-up until the frame can contain them.
    const orbitReveal = Math.max(.0001, THREE.MathUtils.smootherstep(elapsed, 1130, 1740));
    const selected = this.inspectModeEnabled ? undefined : this.latestScrollRig?.world;
    const compactHome = (stacked || landscapePhone) && blend > .05 && !this.inspectModeEnabled;
    let focus = 0;
    for (const id of ['agency','studio','training','podcast'] as const) {
      const target = selected === id ? 1 : 0;
      const weight = this.motionEnabled && dt ? THREE.MathUtils.damp(this.worldWeight[id],target,5.8,dt) : target;
      this.worldWeight[id] = Math.abs(weight-target)<.001 ? target : weight;
      focus += this.worldWeight[id];
    }
    focus = Math.min(1,focus);
    this.camera.updateMatrixWorld();
    for (const world of this.worlds) {
      const spec = WORLD_SPECS.find(item => item.id === world.id)!;
      if (world.id === 'core') {
        const size = stacked
          ? Math.min(0.75, width / height * 1.65, Math.max(0.48, 0.9 - 190 / height))
          : landscapePhone ? 0.87 : Math.min(1.08, width / height * 0.78);
        world.group.position.set(spec.position.x, spec.position.y, spec.position.z);
        world.group.rotation.set(0, spec.rotationY, 0);
        world.group.visible = focus < .999;
        world.group.scale.setScalar(Math.max(.001,1-focus) * (1 - .84 * this.chapterBlend) * THREE.MathUtils.lerp(1 - compact * 0.26, size, blend));
        if (!this.latestScrollRig?.world) this.frameWorldMark(world, spec.rotationY, width, height);
        continue;
      }
      const {x, y, z} = spec.position;
      const side = Math.sign(x);
      const gap = Math.min(4.4, width / height * 2.22);
      world.group.position.set(
        THREE.MathUtils.lerp(THREE.MathUtils.lerp(x, side * 2.72, compact), side * (stacked || landscapePhone ? 22 : gap), blend),
        THREE.MathUtils.lerp(THREE.MathUtils.lerp(y, z > 0 ? -1.35 : 5, compact), z > 0 ? -1.6 : 4.65, blend),
        THREE.MathUtils.lerp(z * (1 - compact), 0, blend),
      );
      const amount = this.worldWeight[world.id];
      const other = Math.max(0,focus-amount);
      let scale = THREE.MathUtils.lerp(1 - compact * 0.1, Math.min(.61,width/height*.37), blend);
      if (compactHome) {
        const factor = stacked ? Math.min(1,width/height*2.25,height/720) : .93;
        world.group.position.set(
          THREE.MathUtils.lerp(x,side*1.72*factor,blend),
          THREE.MathUtils.lerp(y,1.35+(z>0?-1:1)*2.12*factor,blend),
          z*(1-blend));
        scale = THREE.MathUtils.lerp(1,.36*factor,blend);
      }
      const pos = world.group.position;
      pos.set(pos.x*(1-amount),THREE.MathUtils.lerp(pos.y,1.35,amount),pos.z*(1-amount));
      const baseSize = stacked ? Math.min(1.03,width/height*1.96) : landscapePhone ? 1.03 : 1.53;
      // Keep the full orbit within the open half on near-square desktop displays.
      const size = THREE.MathUtils.lerp(baseSize, Math.min(1.53, width / height * .98), agencyShift);
      world.group.visible=other < .999;
      const hovered = !selected && this.hoveredWorldId===world.id && blend>.8;
      const progress = this.motionEnabled ? THREE.MathUtils.clamp(
        this.hoverProgress[world.id] + (hovered ? 1 : -1) * dt / .3, 0, 1
      ) : 0;
      this.hoverProgress[world.id] = progress;
      const zoom = 1 + .045 * THREE.MathUtils.smoothstep(progress, 0, 1);
      world.hitProxy.scale.set(blend>.8 && !selected ? 1.65:1, 1, 1);
      world.group.scale.setScalar(THREE.MathUtils.lerp(scale * orbitReveal * (1 - stage * .59),size,amount) * Math.max(.001,1-other) * zoom * (this.latestScrollRig?.world ? 1 : 1 - THREE.MathUtils.smoothstep(this.sceneDock, 0, .66)));
      if (world.id === this.latestScrollRig?.world) this.frameWorldMark(world, spec.rotationY, width, height);
    }
    this.conduits.group.visible = blend < 0.05 && compact < 0.05;
  }

  private renderFrame(delta: number, camDelta = delta): void {
    if (this.contextLost) return;
    this.updateSceneDock(camDelta);

    if (this.motionEnabled) {
      this.elapsedSeconds += delta;
    }

    if (!this.inspectModeEnabled) {
      const prevBlend = this.galleryBlend;
      const blendLambda = 11;
      const step = camDelta;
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
      // Follow the camera's damping so a fast swipe cannot change lenses ahead of the work.
      this.lensProgress = THREE.MathUtils.damp(this.lensProgress, this.galleryProgress, blendLambda, step);
      this.applyDimensionTransitionAtmosphere(this.galleryBlend);
    }

    if (this.isTransitioningCamera) {
      const lambda = this.mouseOrbit?.moved ? 22 : this.galleryView > 0 ? 11 : this.isSoftwareGl ? 9.5 : 5.6;
      const step = camDelta;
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
        this.camera.position.distanceTo(this.desiredCamPos) < 0.003 &&
        this.controls.target.distanceTo(this.desiredTarget) < 0.003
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
    this.frameOpeningScene(camDelta);

    this.stars.material.uniforms.time.value = this.elapsedSeconds;
    this.stars.material.uniforms.pixelRatio.value = this.renderer.getPixelRatio();
    if (this.universeGroup.visible) {
      for (const w of this.worlds) {
        w.lightLogo?.(this.hoveredWorldId === w.id);
        const activeWorld = this.latestScrollRig?.world ?? 'core';
        w.update(this.elapsedSeconds, delta, this.motionEnabled, this.camera, w.id === activeWorld ? this.sceneDock : 0);
      }
      this.conduits.update(this.elapsedSeconds, this.motionEnabled);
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
        this.cardReveal,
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

    const intro = this.intro;
    if (intro?.open && !intro.dataset.skip) {
      this.frameEmblem(intro);
      this.renderer.render(this.scene, this.camera);
      // Restore the normal projection for hit testing, controls and subsequent frames.
      this.camera.updateProjectionMatrix();
      if (!intro.dataset.ready) intro.dataset.ready = 'true';
    } else {
      this.intro = null;
      this.renderer.render(this.scene, this.camera);
    }
  }

  private frameEmblem(intro: HTMLDialogElement): void {
    const elapsed = performance.now() - Number(intro.dataset.depart || performance.now());
    const pullback = THREE.MathUtils.smootherstep(elapsed, 660, 1800);
    if (pullback === 1) return;
    const emblem = this.worlds[0].group.getObjectByName('core-emblem');
    if (!emblem) return;
    const {clientWidth: width, clientHeight: height} = this.container;
    if (!width || !height) return;
    if (!this.introFrame || width !== this.introFrame.width || height !== this.introFrame.height) {
      const ink = intro.querySelector<SVGUseElement>('.facet')?.getBoundingClientRect();
      if (!ink?.width) return;
      const rect = this.container.getBoundingClientRect();
      this.introFrame = {
        width, height, span: ink.width / width,
        x: (2 * (ink.left - rect.left) + ink.width) / width - 1,
        y: 1 - (2 * (ink.top - rect.top) + ink.height) / height,
      };
    }
    const frame = this.introFrame;
    const center = emblem.getWorldPosition(new THREE.Vector3()).project(this.camera);
    const edge = emblem.localToWorld(new THREE.Vector3(1.52, 0, 0)).project(this.camera);
    const zoom = frame.span / Math.max(.001, Math.abs(edge.x - center.x));
    // Match the SVG's bounds in clip space, then widen the lens and restore
    // the responsive off-axis hero framing as one continuous camera move.
    const lens = THREE.MathUtils.lerp(zoom, 1, pullback);
    const p = this.camera.projectionMatrix.elements;
    p[0] *= lens;
    p[5] *= lens;
    p[8] = p[8] * lens - (frame.x - center.x * zoom) * (1 - pullback);
    p[9] = p[9] * lens - (frame.y - center.y * zoom) * (1 - pullback);
    this.camera.projectionMatrixInverse.copy(this.camera.projectionMatrix).invert();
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
        this.pacingTimerId = window.setTimeout(next, 12);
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
    if (this.paused && !value) this.lastFrameMs = performance.now();
    this.paused = value;
  }

  private tick = (): void => {
    if (!this.running || this.contextLost) return;
    if (this.paused || document.hidden) {
      this.lastFrameMs = performance.now();
      this.pacingTimerId = window.setTimeout(this.tick, 120);
      return;
    }
    const now = performance.now();
    const realDelta = Math.max((now - this.lastFrameMs) / 1000, 0.001);
    // The opening is opaque until departure. Keep a warm frame for a quick skip.
    if (this.intro?.open && !this.intro.dataset.depart && !this.intro.dataset.skip && realDelta < 0.12) {
      this.rafId = requestAnimationFrame(this.tick);
      return;
    }
    // Keep input responsive, but avoid rendering slow orbital motion at 120/144 Hz.
    const resting = !this.inspectModeEnabled && !this.isTransitioningCamera &&
      !this.hoveredServiceId && !this.hoveredWorkId && now - this.lastHoverCheckMs > 350;
    if (!this.isSoftwareGl && resting && realDelta < (this.motionEnabled ? 0.031 : 0.1)) {
      this.rafId = requestAnimationFrame(this.tick);
      return;
    }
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
    dom.removeEventListener('lostpointercapture', this.cancelMouseOrbit);
    dom.removeEventListener('webglcontextlost', this.handleContextLost);
    dom.removeEventListener('webglcontextrestored', this.handleContextRestored);

    for (const w of this.worlds) w.dispose();
    this.conduits.dispose();
    this.stars.geometry.dispose();
    this.stars.material.dispose();

    this.galleryExhibition.dispose();
    this.materials.dispose();
    for (const g of this.disposableGeometries) g.dispose();
    for (const m of this.disposableMaterials) m.dispose();
    for (const t of this.disposableTextures) t.dispose();
    this.envRT.dispose();
    this.renderer.dispose();
    if (dom.parentNode === this.container) {
      this.container.removeChild(dom);
    }
  }
}
