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
  createSimahMaterials,
} from '../materials/simahMaterials';
import { createSimahStudioEnvironment } from '../materials/simahStudioEnv';
import {
  buildAllDivisionWorlds,
  buildEnergyConduits,
} from '../worlds/buildDivisionWorlds';
import { buildSimahCore } from '../worlds/buildSimahCore';
import { buildSceneStars } from '../worlds/buildUniverseParticles';
import { dockProgress, frameHero, HERO_FOV, homeMarkOpacity } from './heroFraming';
import { createSpectralFloor, FLOOR_Y } from './spectralFloor';
import { WorldFlight } from './worldFlight';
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
  private lastPointerMove = 0;
  private readonly pointerClient = new THREE.Vector2();
  private pointerDirty = false;
  private hoveredWorldId: Exclude<FocusTargetId, 'universe'> | null = null;
  private hoveredServiceId: string | null = null;
  private selectedServiceId: string | null = null;
  private previewWorld: DivisionId | null = null;
  private orbitOffset = {yaw:0, pitch:0};
  private mouseOrbit: {id:number; yaw:number; pitch:number; moved:boolean} | null = null;
  private pointerDownPos = { id: -1, x: 0, y: 0 };
  private tapped = false;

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
  private aboutBlend = 0;
  private chapterBlend = 0;
  private agencyShift = 0;
  private sceneDock = 0;
  private headerMark: HTMLElement | null = null;
  private heroCopy: HTMLElement | null = null;
  private chapterOrbit: HTMLElement | null = null;
  private chapterTravel = 0;
  private alignedCard: HTMLElement | null = null;
  private heroLayout: ReturnType<typeof frameHero>;
  private readonly flight = new WorldFlight();
  private readonly floor: ReturnType<typeof createSpectralFloor>;
  private floorReveal = 1;
  private readonly pointer = new THREE.Vector2();
  private readonly viewport = new THREE.Vector2();
  private readonly projected = new THREE.Vector3();
  private pointerActive = false;
  private readonly reactions = new Map<WorldSculptureHandle, THREE.Vector3>();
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
    this.camera = new THREE.PerspectiveCamera(HERO_FOV, width / height, 0.1, 180);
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
    const compact = this.isSoftwareGl || navigator.hardwareConcurrency <= 4;
    const coreWorld = buildSimahCore(this.materials, compact);
    const divisionWorlds = buildAllDivisionWorlds(this.materials, compact);
    this.worlds = [coreWorld, ...divisionWorlds];
    this.floor = createSpectralFloor(this.universeGroup, this.worlds, compact);

    for (const w of this.worlds) {
      this.reactions.set(w, new THREE.Vector3());
      this.universeGroup.add(w.group);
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
    dom.addEventListener('pointercancel', this.cancelPointer);
    window.addEventListener('blur', this.cancelPointer);
    dom.addEventListener('pointerdown', this.handlePointerDown);
    dom.addEventListener('pointerup', this.handlePointerUp);
    dom.addEventListener('click', this.handleCanvasClick);
    dom.addEventListener('lostpointercapture', this.cancelMouseOrbit);
    dom.addEventListener('webglcontextlost', this.handleContextLost, false);
    dom.addEventListener(
      'webglcontextrestored',
      this.handleContextRestored,
      false,
    );

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(container);
    this.heroLayout = this.measureHero();

    this.openingBlend = initialRig?.heroBlend ?? 0;
    if (initialRig) this.setScrollRig(initialRig, true);
    else this.renderFrame(0);
    this.lastFrameMs = performance.now();
    this.callbacks.onReady?.();
    this.scheduleNextTick();
  }

  private buildStudioStage(): void {
    const floorY = FLOOR_Y;

    // Deep velvety radial-faded charcoal floor (subtle specular pools, zero washed gray)
    const floorGeo = new THREE.PlaneGeometry(40, 40);
    floorGeo.rotateX(-Math.PI / 2);
    this.disposableGeometries.push(floorGeo);
    const floorMesh = new THREE.Mesh(floorGeo, this.materials.stageFloor);
    floorMesh.position.y = floorY;
    floorMesh.receiveShadow = true;
    floorMesh.renderOrder = -2;
    this.universeGroup.add(floorMesh);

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

  public refreshPageLayout() {
    this.heroLayout = this.measureHero();
    this.galleryFrame = this.container.closest('[data-world=agency]')?.querySelector('[data-gallery-frame]') ?? null;
  }

  private measureHero() {
    const root = this.container.closest('[data-world]');
    const copy = root?.querySelector<HTMLElement>('#hero .hero-message') ?? null;
    if (this.heroCopy !== copy) {
      if (this.heroCopy) {
        this.resizeObserver.unobserve(this.heroCopy);
        if (this.heroCopy.parentElement) this.resizeObserver.unobserve(this.heroCopy.parentElement);
      }
      this.heroCopy = copy;
      if (copy) this.resizeObserver.observe(copy);
      if (copy?.parentElement) this.resizeObserver.observe(copy.parentElement);
    }
    this.headerMark = root?.querySelector<HTMLElement>('.world-header:not(.inner-header) .world-mark') ?? null;
    const orbit = root?.querySelector<HTMLElement>('.worlds-orbit') ?? null;
    if (orbit !== this.chapterOrbit) {
      if (this.chapterOrbit) this.resizeObserver.unobserve(this.chapterOrbit);
      this.chapterOrbit = orbit;
      this.alignedCard = null;
      if (orbit) this.resizeObserver.observe(orbit);
    }
    // Measure relative to the sticky stage, not its current scroll position.
    const area = orbit?.getBoundingClientRect();
    const stage = orbit?.parentElement?.getBoundingClientRect();
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);
    return frameHero(width, height, {
      copyLeft: copy?.offsetLeft ?? width / 2,
      copyTop: copy?.offsetTop ?? height / 2,
      heroHeight: copy?.parentElement?.offsetHeight || height,
      headerHeight: this.headerMark?.parentElement?.offsetHeight || 48,
      orbit: area?.height && stage ? {
        left: area.left, top: area.top - stage.top, width: area.width, height: area.height,
      } : undefined,
      chapterRight: root?.querySelector('.world-chapters')?.getBoundingClientRect().right,
      aboutRight: root?.querySelector('.world-about-card')?.getBoundingClientRect().right,
    });
  }

  public setScrollRig(rig: InterpolatedScrollRig, instant = false): void {
    if (rig.world !== this.latestScrollRig?.world ||
        ((rig.sceneDock ?? 0) >= .4 && (this.latestScrollRig?.sceneDock ?? 0) < .4)) {
      this.cancelPointer();
    }
    if (rig.world !== this.latestScrollRig?.world || rig.focusWorld !== this.latestScrollRig?.focusWorld) {
      this.orbitOffset = {yaw:0, pitch:0};
    }
    this.latestScrollRig = rig;
    if (!this.headerMark?.isConnected || !this.heroCopy?.isConnected) this.heroLayout = this.measureHero();
    // Keep the fixed canvas in step with the title on entry and exit.
    // The stage stays at zero throughout the pinned sequence.
    this.chapterTravel = rig.chapterBlend && rig.chapterBlend < 1
      ? this.chapterOrbit?.parentElement?.getBoundingClientRect().top ?? 0 : 0;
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
      const aspect = Math.max(this.camera.aspect, .42);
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

    const aspect = Math.max(this.camera.aspect, .42);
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
    // Both layouts aim at the actual emblem. The lens offset reserves the
    // measured text column on wide screens or the lower card on narrow ones.
    const aim = rig.stackedTarget ?? rig.target;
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
      const framing = this.galleryFrame?.offsetHeight || this.viewport.height * .6;
      const fov = computeGalleryCameraFov(this.camera.aspect, framing / this.viewport.height, layout, 0);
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
      // Dragging the hero should never take the visitor below the glass floor.
      const horizon = Math.acos(THREE.MathUtils.clamp((FLOOR_Y + 1 - this.desiredTarget.y) / orbit.radius, -1, 1));
      orbit.phi = THREE.MathUtils.clamp(orbit.phi + pitch * (1 - smoothMix), .18, horizon);
      this.desiredCamPos.setFromSpherical(orbit).add(this.desiredTarget);
    }
  }

  public setInteractiveInspectMode(enabled: boolean): void {
    if (enabled !== this.inspectModeEnabled) this.cancelPointer();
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
      this.camera.fov = HERO_FOV;
      this.camera.updateProjectionMatrix();
      this.lockOrbitConstraintsToVantage(this.desiredCamPos, this.desiredTarget);
    } else {
      this.syncCameraTargetsFromScroll();
      this.relaxAzimuthForScriptedTransition();
      this.isTransitioningCamera = true;
    }
  }

  public setWorldPreview(id: DivisionId | null): void {
    this.previewWorld = id;
    this.lastPointerMove = performance.now();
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
    if (enabled === this.motionEnabled) return;
    this.motionEnabled = enabled;
    if (!this.inspectModeEnabled) {
      this.syncCameraTargetsFromScroll();
      this.isTransitioningCamera = true;
    }
  }

  private handleControlsStart = (): void => {
    this.isTransitioningCamera = false;
    this.lockOrbitConstraintsToVantage(this.desiredCamPos, this.desiredTarget);
  };

  private handlePointerDown = (e: PointerEvent): void => {
    this.tapped = false;
    if (!e.isPrimary || e.button !== 0) return;
    if (!this.inspectModeEnabled && e.pointerType === 'mouse' && this.sceneDock < .4 && this.universeGroup.visible) {
      this.mouseOrbit = {id:e.pointerId, ...this.orbitOffset, moved:false};
      this.renderer.domElement.setPointerCapture(e.pointerId);
    }
    this.pointerDownPos.id = e.pointerId;
    this.pointerDownPos.x = e.clientX;
    this.pointerDownPos.y = e.clientY;
    if (e.pointerType === 'touch' && !this.inspectModeEnabled) this.queuePointer(e);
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
    const selected = this.inspectModeEnabled ? null : this.latestScrollRig?.world;
    const visible = this.worlds.filter(w => w.group.visible && (!selected || w.id === selected));
    const worldHits = this.raycaster.intersectObjects(visible.map(w => w.hitProxy), false);
    const serviceHits = this.raycaster.intersectObjects(visible.flatMap(w => w.serviceHitProxies), false);
    // The expensive SVG triangles only matter if two hit areas overlap.
    if (serviceHits.length || worldHits.length > 1) for (const {object} of worldHits) {
      const id = object.userData.worldId;
      if (!id || id === 'core') continue;
      const logo = object.parent?.getObjectByName('sculpture-' + id);
      if (logo && this.raycaster.intersectObject(logo, true).length) {
        return {worldId: id, serviceId: null, serviceDivisionId: null, workId: null};
      }
    }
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
    if (this.mouseOrbit.moved) {
      this.orbitOffset = { yaw: 0, pitch: 0 };
      this.syncCameraTargetsFromScroll();
      this.isTransitioningCamera = true;
    }
    this.mouseOrbit = null;
    this.renderer.domElement.style.cursor = 'default';
  };

  private cancelPointer = (): void => {
    this.tapped = false;
    const dragged = this.mouseOrbit?.moved;
    this.pointerDownPos.id = -1;
    this.mouseOrbit = null;
    this.orbitOffset = { yaw: 0, pitch: 0 };
    if (dragged) {
      this.syncCameraTargetsFromScroll();
      this.isTransitioningCamera = true;
    }
    this.handlePointerLeave();
  };

  private queuePointer(e: PointerEvent): void {
    this.pointerActive = true;
    this.pointerDirty = true;
    this.pointerClient.set(e.clientX, e.clientY);
    this.lastPointerMove = performance.now();
  };

  private handlePointerMove = (e: PointerEvent): void => {
    if (!e.isPrimary || e.pointerType === 'touch') return;
    const drag = this.mouseOrbit;
    if (drag && drag.id === e.pointerId && !this.inspectModeEnabled) {
      const dx = e.clientX - this.pointerDownPos.x;
      const dy = e.clientY - this.pointerDownPos.y;
      if (!drag.moved && Math.hypot(dx,dy) <= 6) return;
      if (!drag.moved) this.handlePointerLeave();
      drag.moved = true;
      this.renderer.domElement.style.cursor = 'grabbing';
      const speed = Math.PI / Math.max(480, this.container.clientHeight);
      const spread = ORBIT_CONSTRAINT_DEFAULTS.maxAzimuthSpread;
      this.orbitOffset.yaw = THREE.MathUtils.clamp(drag.yaw - dx * speed, -spread, spread);
      this.orbitOffset.pitch = THREE.MathUtils.clamp(drag.pitch - dy * speed, -.95, .95);
      this.syncCameraTargetsFromScroll();
      this.isTransitioningCamera = true;
      return;
    }
    this.queuePointer(e);
  };

  private updatePointerHit(): void {
    // Consume the latest sample once per frame. A final event between frames
    // must not leave the previous logo glowing after the cursor moves away.
    this.pointerDirty = false;
    const hit = this.raycastAtClientPos(this.pointerClient.x, this.pointerClient.y);
    this.pointer.copy(this.pointerNdc);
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
  }

  private handlePointerLeave = (): void => {
    this.pointerActive = false;
    this.pointerDirty = false;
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
    if (!e.isPrimary || e.button !== 0 || this.pointerDownPos.id !== e.pointerId) return;
    this.pointerDownPos.id = -1;
    if (e.pointerType === 'touch') this.handlePointerLeave();
    const dragged = this.mouseOrbit?.moved;
    this.cancelMouseOrbit(e);
    if (dragged) return;
    const dx = e.clientX - this.pointerDownPos.x;
    const dy = e.clientY - this.pointerDownPos.y;
    this.tapped = Math.hypot(dx, dy) <= 6;
  };

  private handleCanvasClick = (e: MouseEvent): void => {
    if (!this.tapped) return;
    this.tapped = false;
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

  private resizeBuffer(w: number, h: number): boolean {
    // The ResizeObserver owns these CSS-pixel dimensions. Reading clientHeight
    // in the animation loop would force layout as each section is inserted.
    this.viewport.set(w, h);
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
    this.heroLayout = this.measureHero();
    this.camera.aspect = aspect;
    this.galleryExhibition.setViewportAspect(aspect);
    if (aspectChanged) this.handlePointerLeave();
    this.camera.updateProjectionMatrix();
    const resized = this.resizeBuffer(w, h);
    if (!this.inspectModeEnabled) {
      this.syncCameraTargetsFromScroll();
      this.isTransitioningCamera = true;
    } else if (aspectChanged) this.setFocusTarget(this.focusTarget);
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
    const view = this.galleryView;
    const fov = view > 0 ? computeGalleryCameraFov(
      this.camera.aspect, (this.galleryFrame?.offsetHeight || this.viewport.height) / this.viewport.height,
      this.galleryExhibition.getLayout(), this.lensProgress,
    ) : HERO_FOV;
    const targetFov = THREE.MathUtils.lerp(HERO_FOV, fov, view);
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
      const step = this.latestScrollRig?.world ? 2.6 * dt : Math.min(.075, 1.65 * dt);
      this.sceneDock += THREE.MathUtils.clamp(next - this.sceneDock, -step, step);
    }
    const opacity = 1 - THREE.MathUtils.smoothstep(this.sceneDock, 0, .6);
    this.materials.stageFloor.opacity = opacity;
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
      const visible = String(homeMarkOpacity(t));
      if (mark.style.getPropertyValue('--home-mark-visible') !== visible) {
        mark.style.setProperty('--home-mark-visible', visible);
      }
    }
    if (t <= 0 || t >= 1) {
      if (link.style.getPropertyValue('--dock') !== String(t)) {
        link.style.setProperty('--dock', String(t));
        link.style.translate = '';
        mark.style.transform = '';
      }
      return;
    }
    // Offset coordinates ignore the current translation of the clickable link.
    const endX = link.offsetLeft + link.offsetWidth * .5;
    const endY = link.offsetTop + link.offsetHeight * .5;
    const crossCopy = !this.heroLayout.stacked && this.agencyShift < .5 && world.id !== 'core';
    const { rise, travel, shrink } = dockProgress(t, crossCopy);
    const position = group.position.applyMatrix4(this.camera.matrixWorldInverse);
    const pixelsPerUnit = height * this.camera.projectionMatrix.elements[5] / (-2 * position.z);
    const modelWidth = world.logoWidth;
    const startWidth = group.scale.x * modelWidth * pixelsPerUnit;
    const endWidth = Math.max(1, mark.offsetWidth * world.inkWidthRatio);
    const logoWidth = THREE.MathUtils.lerp(startWidth, endWidth, shrink);
    position.applyMatrix4(this.camera.projectionMatrix);
    // On a portrait screen the departing studio can leave the core outside
    // the left edge. Bring it into view before the white mark fades in.
    const center = world.id === 'core'
      ? THREE.MathUtils.smoothstep(height / width, 1, 1.6) * THREE.MathUtils.smoothstep(t, 0, .28) : 0;
    const dx = ((position.x * (1 - center) + 1) * width * .5 - endX) * (1 - travel);
    const dy = ((1 - position.y) * height * .5 - endY) * (1 - rise);
    position.x = (endX + dx) * 2 / width - 1;
    position.y = 1 - (endY + dy) * 2 / height;
    position.unproject(this.camera);
    group.quaternion.slerp(this.camera.quaternion, THREE.MathUtils.smoothstep(t, .05, .6));
    group.scale.setScalar(logoWidth / (modelWidth * pixelsPerUnit));
    group.scale.z *= 1 - .99 * THREE.MathUtils.smoothstep(t, .35, .65);
    link.style.setProperty('--dock', String(t));
    link.style.translate = `${dx}px ${dy}px`;
    mark.style.transform = `scale(${logoWidth / endWidth})`;
  }

  private frameOpeningScene(dt: number): void {
    const target = this.inspectModeEnabled ? 0 : (this.latestScrollRig?.heroBlend ?? 0) * (1 - this.galleryView);
    this.openingBlend = this.motionEnabled ? THREE.MathUtils.damp(this.openingBlend, target, 8, dt) : target;
    if (Math.abs(this.openingBlend - target) < 0.0001) this.openingBlend = target;
    const blend = this.openingBlend;
    const { width, height } = this.viewport;
    if (!width || !height) return;
    const portrait = this.inspectModeEnabled && this.focusTarget === 'universe' && width < height;
    this.portraitOverview = this.motionEnabled ? THREE.MathUtils.damp(this.portraitOverview, Number(portrait), 8, dt) : Number(portrait);
    const compact = this.portraitOverview;
    const layout = this.heroLayout;
    const aboutTarget = this.inspectModeEnabled ? 0 : this.latestScrollRig?.aboutBlend ?? 0;
    this.aboutBlend = this.motionEnabled ? THREE.MathUtils.damp(this.aboutBlend, aboutTarget, 6, dt) : aboutTarget;
    if (Math.abs(this.aboutBlend - aboutTarget) < .0001) this.aboutBlend = aboutTarget;
    const chapterTarget = this.inspectModeEnabled ? 0 : this.latestScrollRig?.chapterBlend ?? 0;
    this.chapterBlend = this.motionEnabled ? THREE.MathUtils.damp(this.chapterBlend, chapterTarget, 6, dt) : chapterTarget;
    if (Math.abs(this.chapterBlend - chapterTarget) < .0001) this.chapterBlend = chapterTarget;
    const stage = this.chapterBlend + this.aboutBlend;
    const destination = this.inspectModeEnabled ? 0 : this.latestScrollRig?.agencyShift ?? 0;
    this.agencyShift = this.motionEnabled && dt
      ? THREE.MathUtils.damp(this.agencyShift, destination, this.isSoftwareGl ? 9.5 : 5.6, dt)
      : destination;
    if (Math.abs(this.agencyShift - destination) < .0001) this.agencyShift = destination;
    const agencyShift = THREE.MathUtils.smoothstep(this.agencyShift, 0, .8);
    if (agencyShift && this.motionEnabled && !this.inspectModeEnabled) {
      this.camera.rotateZ(-.15 * this.agencyShift * blend);
    }
    const shiftX = THREE.MathUtils.lerp(layout.offsetX, -Math.min(width * .22, height * .48), agencyShift) * blend
      + layout.chapters.offsetX * this.chapterBlend + layout.chapters.coreOffsetX * this.aboutBlend;
    const lift = this.motionEnabled ? .065 * Math.sin(Math.PI * agencyShift) : 0;
    const travel = THREE.MathUtils.clamp(this.chapterTravel, -height * .16, height * .45);
    const openingY = layout.chapters.offsetY * this.chapterBlend - travel * THREE.MathUtils.smoothstep(this.chapterBlend, .42, .8)
      + blend * (height * lift + layout.offsetY * (1 - agencyShift));
    const frame = !this.inspectModeEnabled && this.galleryView > 0 ? this.galleryFrame : null;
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
    // Start the wave as the opening camera pulls back, never behind the opaque intro.
    this.floorReveal = this.intro?.open && !this.intro.dataset.skip
      ? (start ? THREE.MathUtils.smootherstep(elapsed, 900, 1610) : 0) : 1;
    // Keep satellite marks outside the close-up until the frame can contain them.
    const orbitReveal = Math.max(.0001, THREE.MathUtils.smootherstep(elapsed, 1130, 1740));
    const selected = this.inspectModeEnabled ? undefined : this.latestScrollRig?.world;
    const focus = this.flight.advance(selected ?? null, dt, this.motionEnabled);
    const dockFade = 1 - THREE.MathUtils.smoothstep(this.sceneDock, 0, selected ? .66 : .32);
    // Clear distant logos before the first orbit passes beneath the heading.
    const closeUp = THREE.MathUtils.smoothstep(this.chapterBlend, 0, .8);
    let aligned: DivisionId | null = null;
    this.camera.updateMatrixWorld();
    for (const world of this.worlds) {
      const spec = WORLD_SPECS.find(item => item.id === world.id)!;
      if (world.id === 'core') {
        world.group.position.set(spec.position.x, spec.position.y, spec.position.z);
        world.group.rotation.set(0, spec.rotationY, 0);
        const presence = (1 - THREE.MathUtils.smoothstep(focus, 0, .64)) * (1 - closeUp);
        world.group.visible = presence > .001;
        const coreScale = THREE.MathUtils.lerp(1 - compact * .26, layout.chapters.coreScale, this.aboutBlend);
        world.group.scale.setScalar(Math.max(.001, presence) *
          THREE.MathUtils.lerp(coreScale, layout.coreScale, blend));
        if (!this.latestScrollRig?.world) this.frameWorldMark(world, spec.rotationY, width, height);
        continue;
      }
      const {x, y, z} = spec.position;
      const satellite = layout.satellites[world.id];
      const pos = world.group.position.set(
        THREE.MathUtils.lerp(x, Math.sign(x) * 2.72, compact),
        THREE.MathUtils.lerp(y, z > 0 ? -1.35 : 5, compact),
        z * (1 - compact),
      ).lerp(satellite.position, blend);
      const amount = this.flight.weights[world.id];
      const arc = 4 * amount * (1 - amount);
      pos.set(pos.x * (1 - amount), THREE.MathUtils.lerp(pos.y, 1.35, amount) + .28 * arc, pos.z * (1 - amount) + .82 * arc);
      const scale = THREE.MathUtils.lerp(1 - compact * .1, satellite.scale, blend);
      const size = THREE.MathUtils.lerp(layout.divisionScale, Math.min(1.53, width / height * .94), agencyShift);
      // Use the same weights for size and position. On a direct switch the two
      // marks share the stage without shrinking twice or reviving the core.
      // On very wide displays a neighbouring orbit can still peek out behind
      // the card. Ease it out by distance to the actual camera aim, in either direction.
      const distance = pos.distanceTo(this.controls.target);
      const proximity = 1 - THREE.MathUtils.smoothstep(distance, 3.4, 6.1);
      // Wait for the damped camera, including on a fast flick or reversal.
      if (this.chapterOrbit && this.chapterBlend > .9 && this.latestScrollRig?.focusWorld === world.id &&
          distance < .62 * layout.chapters.scale) aligned = world.id;
      const stageScale = THREE.MathUtils.lerp(1, layout.chapters.scale * proximity, closeUp);
      const worldScale = scale * orbitReveal * stageScale * (1 - this.aboutBlend) * (1 - focus) + size * amount;
      world.group.visible = worldScale > .001;
      world.group.scale.setScalar(Math.max(.001, worldScale * (selected === world.id ? 1 : dockFade)));
      const yaw = THREE.MathUtils.lerp(spec.rotationY * (1 - .28 * blend), .16 + agencyShift * .79, amount);
      world.group.rotation.set(0, yaw, 0);
      world.hitProxy.scale.set(blend > .8 && !selected ? 1.45 : 1, 1, 1);
      if (world.id === selected) this.frameWorldMark(world, yaw, width, height);
    }
    if ((this.alignedCard?.dataset.worldChapter ?? null) !== aligned) {
      this.alignedCard?.removeAttribute('data-aligned');
      this.alignedCard = aligned ? this.chapterOrbit?.parentElement?.querySelector<HTMLElement>(
        `[data-world-chapter="${aligned}"]`) ?? null : null;
      this.alignedCard?.setAttribute('data-aligned', '');
    }
    this.conduits.group.visible = blend < 0.05 && compact < 0.05 && focus < .01;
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
      this.galleryBlend = this.motionEnabled ? THREE.MathUtils.damp(
        this.galleryBlend,
        this.targetGalleryBlend,
        blendLambda,
        step,
      ) : this.targetGalleryBlend;
      if (Math.abs(this.galleryBlend - this.targetGalleryBlend) < 0.003) {
        this.galleryBlend = this.targetGalleryBlend;
      }
      if (Math.abs(this.galleryBlend - prevBlend) > 0.0005) {
        this.syncCameraTargetsFromScroll();
        this.isTransitioningCamera = true;
      }
      // Follow the camera's damping so a fast swipe cannot change lenses ahead of the work.
      this.lensProgress = this.motionEnabled ? THREE.MathUtils.damp(this.lensProgress, this.galleryProgress, blendLambda, step) : this.galleryProgress;
      this.applyDimensionTransitionAtmosphere(this.galleryBlend);
    }

    if (this.isTransitioningCamera) {
      const lambda = this.mouseOrbit?.moved ? 22 : this.galleryView > 0 ? 11 :
        this.isSoftwareGl ? 9.5 : 5.6 + 2.8 * this.chapterBlend;
      const approach = this.motionEnabled ? 1 - Math.exp(-lambda * camDelta) : 1;
      this.camera.position.lerp(this.desiredCamPos, approach);
      this.controls.target.lerp(this.desiredTarget, approach);
      if (this.pointerActive) this.pointerDirty = true;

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
    if (this.pointerDirty && !this.flight.moving) this.updatePointerHit();
    const activeWorld = this.latestScrollRig?.world ?? 'core';
    const pointer = this.pointerActive && !this.inspectModeEnabled && !this.flight.moving && this.sceneDock < .4
      ? this.pointer : null;
    const preview = !this.inspectModeEnabled && !this.flight.moving && activeWorld === 'core' && this.openingBlend > .7
      ? this.previewWorld : null;
    const highlight = (pointer && this.hoveredWorldId) || preview;
    this.stars.material.uniforms.time.value = this.elapsedSeconds;
    this.stars.material.uniforms.pixelRatio.value = this.renderer.getPixelRatio();
    if (this.universeGroup.visible) {
      const response = this.motionEnabled ? 1 - Math.exp(-13 * camDelta) : 1;
      for (const w of this.worlds) {
        const reaction = this.reactions.get(w)!;
        if (!w.group.visible) {
          reaction.set(0, 0, 0);
          continue;
        }
        const lit = highlight === w.id;
        const center = this.motionEnabled && lit && pointer && this.hoveredWorldId
          ? this.projected.copy(w.group.position).project(this.camera) : null;
        const yaw = center && pointer ? THREE.MathUtils.clamp((pointer.x - center.x) * this.camera.aspect, -.23, .23) : 0;
        const pitch = center && pointer ? THREE.MathUtils.clamp(pointer.y - center.y, -.17, .17) : 0;
        reaction.x += (yaw - reaction.x) * response;
        reaction.y += (pitch - reaction.y) * response;
        reaction.z += (Number(lit) - reaction.z) * response;
        w.group.rotateY(reaction.x*.6);
        w.group.rotateX(-reaction.y*.55);
        if (this.motionEnabled) w.group.scale.multiplyScalar(1+.046*reaction.z);
        w.lightLogo?.(reaction.z);
        w.update(this.elapsedSeconds, delta, this.motionEnabled, this.camera, w.id === activeWorld ? this.sceneDock : 0);
      }
      const floorTarget = this.inspectModeEnabled ? this.focusTarget : this.latestScrollRig?.focusWorld;
      this.floor.update(this.elapsedSeconds, camDelta,
        floorTarget && floorTarget !== 'universe' ? floorTarget : activeWorld,
        highlight,
        this.materials.stageFloor.opacity * (1 - this.galleryView) * this.floorReveal,
        this.motionEnabled, this.camera, pointer, this.openingBlend);
      if (this.conduits.group.visible) this.conduits.update(this.elapsedSeconds, this.motionEnabled);
      // Project hovered diamond badge bottom vertex into 2D screen space for the frosted-glass pill
      if (this.hoveredServiceId) {
        const vw = this.viewport.width;
        const vh = this.viewport.height;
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
    const resting = !this.inspectModeEnabled && !this.isTransitioningCamera && !this.flight.moving &&
      !this.hoveredServiceId && !this.hoveredWorkId && now - this.lastPointerMove > 350;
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
    dom.removeEventListener('pointercancel', this.cancelPointer);
    window.removeEventListener('blur', this.cancelPointer);
    dom.removeEventListener('pointerdown', this.handlePointerDown);
    dom.removeEventListener('pointerup', this.handlePointerUp);
    dom.removeEventListener('click', this.handleCanvasClick);
    dom.removeEventListener('lostpointercapture', this.cancelMouseOrbit);
    dom.removeEventListener('webglcontextlost', this.handleContextLost);
    dom.removeEventListener('webglcontextrestored', this.handleContextRestored);

    for (const w of this.worlds) w.dispose();
    this.floor.dispose();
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
