import * as THREE from 'three';
import {
  Locale,
  ServiceIconKey,
  ServiceSpec,
  WorldSpec,
} from '../../config/universeData';
import { HoveredServiceProjection } from './types';

export interface ServiceOrbitSystem {
  group: THREE.Group;
  hitProxies: THREE.Mesh[];
  setFocusState: (isFocused: boolean, isUniverse: boolean) => void;
  setInteraction: (
    hoveredServiceId: string | null,
    selectedServiceId: string | null,
  ) => void;
  setLocale: (locale: Locale) => void;
  getHoveredServiceProjection: (
    camera: THREE.Camera,
    viewportWidth: number,
    viewportHeight: number,
  ) => HoveredServiceProjection | null;
  update: (
    elapsed: number,
    delta: number,
    motionEnabled: boolean,
    camera?: THREE.Camera,
    visibility?: number,
  ) => void;
  dispose: () => void;
}

const _worldPos = new THREE.Vector3();
const _camUp = new THREE.Vector3();
const _projected = new THREE.Vector3();

// Hand-drawn 24-unit marks with generous negative space at small screen sizes.
const paths: Record<ServiceIconKey, string> = {
  identity: 'M3 9 8 4H16L21 9 12 20Z M3 9H21 M8 4 12 9 16 4 M12 9V20',
  strategy: 'M20 12A8 8 0 1 1 4 12A8 8 0 1 1 20 12 M16 8 13 13 8 16 11 11Z',
  campaigns: 'M3 10V15H8L19 19V5L8 10Z M8 10V15L10 20',
  content: 'M4 20 7 9 15 4 20 9 15 17Z M4 20 11 13 M12 7 17 12',
  film: 'M3 17Q-1 12 3 7 M7 15Q4 12 7 9 M17 9Q20 12 17 15 M21 7Q25 12 21 17 M14 12A2 2 0 1 1 10 12A2 2 0 1 1 14 12',
  photography: 'M3 8H7L9 5H15L17 8H21V19H3Z M16 13A4 4 0 1 1 8 13A4 4 0 1 1 16 13',
  motion: 'M10 5 21 12 10 19Z M3 9H6 M1 13H6 M4 17H6',
  direction: 'M6 4H18L21 10 12 15 3 10Z M12 15V20 M8 21 12 16 16 21',
  labs: 'M9 3H15 M10 3V10L4 20H20L14 10V3 M8 14H16',
  bootcamps: 'M2 9 12 4 22 9 12 14Z M6 12V17Q12 21 18 17V12',
  workshops: 'M4 5H20V19H4Z M9 5V19 M15 5V19',
  shows: 'M12 20 4 12C-1 5 8 2 12 8C16 2 25 5 20 12Z',
  audio: 'M9 6A3 3 0 0 1 15 6V11A3 3 0 0 1 9 11Z M5 10A7 7 0 0 0 19 10 M12 17V21',
  video: 'M3 6H14V18H3Z M14 11 21 7V17L14 13',
};

const overrides: Record<string, string> = {
  'training-storyboard': paths.workshops,
  'training-graphic-design': paths.content,
  'podcast-video-episodes': 'M4 19V14 M10 19V11 M16 19V14 M3 10 10 5 15 9 21 3 M16 3H21V8',
  'podcast-editing-on-demand': 'M12 5C10 2 6 3 6 7C2 8 2 15 6 16C6 21 10 22 12 19C14 22 18 21 18 16C22 15 22 8 18 7C18 3 14 2 12 5V19 M6 7 8 9 M18 16 16 14',
};

// Bake the satin edge and ink once. No moving specular highlights or stacked glass.
function badgeTexture(service: ServiceSpec) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const face = ctx.createLinearGradient(0, 0, 90, 128);
  face.addColorStop(0, '#482540');
  face.addColorStop(0.65, '#180f21');
  face.addColorStop(1, '#28172d');
  const edge = ctx.createLinearGradient(0, 0, 110, 110);
  edge.addColorStop(0, '#fff0c4');
  edge.addColorStop(0.65, '#ad8059');
  edge.addColorStop(1, '#d8ad83');
  ctx.beginPath();
  ctx.arc(64, 64, 59, 0, Math.PI * 2);
  ctx.fillStyle = face;
  ctx.fill();
  ctx.strokeStyle = edge;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.translate(19, 19);
  ctx.scale(3.75, 3.75);
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.lineWidth = 2.15;
  ctx.strokeStyle = '#fff0d4';
  ctx.stroke(new Path2D(overrides[service.id] ?? paths[service.icon]));
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function buildServiceOrbitSystem(
  worldSpec: WorldSpec,
  makeTexture: (spec: ServiceSpec) => THREE.Texture = badgeTexture,
): ServiceOrbitSystem {
  const group = new THREE.Group();
  group.name = `service-orbit-${worldSpec.id}`;

  const orbitRadius = worldSpec.orbitRadius ?? 2.15;
  const tiltX = worldSpec.orbitTiltX ?? 0.4;
  const tiltZ = worldSpec.orbitTiltZ ?? 0.15;

  const disposableGeometries: THREE.BufferGeometry[] = [];
  const disposableMaterials: THREE.Material[] = [];
  const disposableTextures: THREE.Texture[] = [];

  // Tilted orbital plane containing ONE ultra-thin anti-aliased glowing hairline ring
  const planeGroup = new THREE.Group();
  planeGroup.rotation.set(tiltX, 0, tiltZ);
  group.add(planeGroup);

  const ringHalfWidth = 0.17;
  const trackGeo = new THREE.RingGeometry(
    orbitRadius - ringHalfWidth,
    orbitRadius + ringHalfWidth,
    128,
  );
  trackGeo.rotateX(-Math.PI / 2);
  const trackMat = new THREE.ShaderMaterial({
    uniforms: {
      uRadius: { value: orbitRadius },
      uOpacity: { value: 0.42 },
    },
    vertexShader: `
      varying vec2 vPlane;
      void main() {
        vPlane = position.xz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uRadius;
      uniform float uOpacity;
      varying vec2 vPlane;
      void main() {
        float d = length(vPlane) - uRadius;
        float pixel = max(fwidth(d), 0.001);
        float coverage = 1.0 - smoothstep(0.0, pixel, abs(d));
        gl_FragColor = vec4(0.72, 0.52, 0.36, uOpacity * coverage);
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    forceSinglePass: true,
    toneMapped: false,
  });
  disposableGeometries.push(trackGeo);
  disposableMaterials.push(trackMat);
  const trackRing = new THREE.Mesh(trackGeo, trackMat);
  trackRing.renderOrder = 5;
  planeGroup.add(trackRing);

  // The track and every anchor share one transform including the orbital tilt.
  const hitGeo = new THREE.SphereGeometry(0.36, 8, 6);
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  disposableGeometries.push(hitGeo);
  disposableMaterials.push(hitMat);
  let isDivisionFocused = false;
  let isUniverseView = true;
  let hoveredServiceId: string | null = null;
  let selectedServiceId: string | null = null;
  let orbitAngle = worldSpec.id === 'agency' ? 0.35 : worldSpec.id === 'studio' ? 1.1 : 0.7;
  const entries = worldSpec.services.map((spec, index) => {
    const pivot = new THREE.Group();
    pivot.name = 'service-node-' + spec.id;
    planeGroup.add(pivot);
    const map = makeTexture(spec);
    const material = new THREE.SpriteMaterial({map, transparent:true, depthWrite:false, toneMapped:false, fog:false});
    disposableMaterials.push(material);
    disposableTextures.push(map);
    const badge = new THREE.Sprite(material);
    badge.renderOrder = 14;
    const hit = new THREE.Mesh(hitGeo, hitMat);
    hit.userData = {serviceId:spec.id, divisionId:worldSpec.id};
    pivot.add(badge, hit);
    return {spec, pivot, badge, hit, baseAngle:index * Math.PI * 2 / worldSpec.services.length, hover:0};
  });
  const hitProxies = entries.map(e => e.hit);
  let diameter = 0.65;
  const active = (id: string) => id === hoveredServiceId || id === selectedServiceId;
  let trackOpacity = trackMat.uniforms.uOpacity.value;
  const positionNodes = (delta: number, motionEnabled: boolean, visibility = 1) => {
    const dt = Math.min(delta, 0.05);
    if (motionEnabled && !entries.some(e => active(e.spec.id))) {
      orbitAngle = (orbitAngle + dt * (isDivisionFocused ? 0.044 : 0.032)) % (Math.PI * 2);
    }
    const factor = 1 - Math.exp(-9 * dt);
    trackOpacity = THREE.MathUtils.lerp(trackOpacity, isDivisionFocused ? 0.6 : isUniverseView ? 0.42 : 0.22, factor);
    trackMat.uniforms.uOpacity.value = trackOpacity * visibility;
    diameter = THREE.MathUtils.lerp(diameter, isDivisionFocused ? 0.55 : isUniverseView ? 0.65 : 0.5, factor);
    for (const e of entries) {
      const theta = e.baseAngle + orbitAngle;
      e.pivot.position.set(orbitRadius * Math.cos(theta), 0, orbitRadius * Math.sin(theta));
      e.hover = THREE.MathUtils.lerp(e.hover, active(e.spec.id) ? 1 : 0, factor);
      e.badge.scale.setScalar(diameter * (1 + e.hover * 0.18));
      e.badge.material.opacity = visibility;
      e.badge.material.color.setScalar(0.82 + e.hover * 0.18);
    }
  };
  positionNodes(0, false);

  return {
    group,
    hitProxies,
    setFocusState: (focused, universe) => {
      isDivisionFocused = focused;
      isUniverseView = universe;
    },
    setInteraction: (hoveredId, selectedId) => {
      hoveredServiceId = hoveredId;
      selectedServiceId = selectedId;
    },
    setLocale: (_locale: Locale) => {
      // Labels are rendered cleanly via the HTML frosted-glass hover pill overlay
    },
    getHoveredServiceProjection: (
      camera: THREE.Camera,
      viewportWidth: number,
      viewportHeight: number,
    ): HoveredServiceProjection | null => {
      if (!hoveredServiceId || viewportWidth <= 0 || viewportHeight <= 0) {
        return null;
      }
      const entry = entries.find((item) => item.spec.id === hoveredServiceId);
      if (!entry) return null;

      entry.pivot.getWorldPosition(_worldPos);
      _camUp.set(0, 1, 0).applyQuaternion(camera.quaternion);
      const bottomOffset = entry.badge.getWorldScale(_projected).y * 0.5;
      _projected.copy(_worldPos).addScaledVector(_camUp, -bottomOffset);
      _projected.project(camera);

      const inFront = _projected.z >= -1 && _projected.z <= 1;
      const x = ((_projected.x + 1) / 2) * viewportWidth;
      const y = ((-_projected.y + 1) / 2) * viewportHeight;

      return {
        serviceId: entry.spec.id,
        divisionId: worldSpec.id as HoveredServiceProjection['divisionId'],
        name: entry.spec.name,
        x,
        y,
        visible:
          inFront &&
          x >= -40 &&
          x <= viewportWidth + 40 &&
          y >= -40 &&
          y <= viewportHeight + 40,
      };
    },
    update: (_elapsed, delta, motionEnabled, _camera, visibility) => {
      positionNodes(delta, motionEnabled, visibility);
    },
    dispose: () => {
      for (const g of disposableGeometries) g.dispose();
      for (const m of disposableMaterials) m.dispose();
      for (const t of disposableTextures) t.dispose();
    },
  };
}
