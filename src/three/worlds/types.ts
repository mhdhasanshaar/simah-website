import * as THREE from 'three';
import { DivisionId, FocusTargetId, Locale } from '../../config/universeData';

export interface HoveredServiceProjection {
  serviceId: string;
  divisionId: DivisionId;
  name: Record<Locale, string>;
  x: number;
  y: number;
  visible: boolean;
}

export interface WorldSculptureHandle {
  id: Exclude<FocusTargetId, 'universe'>;
  group: THREE.Group;
  hitProxy: THREE.Mesh;
  serviceHitProxies: THREE.Mesh[];
  logoWidth: number;
  inkWidthRatio: number;
  lightLogo?: (intensity: number) => void;
  setFocusState: (isFocused: boolean, isUniverse: boolean) => void;
  setServiceInteraction: (
    hoveredServiceId: string | null,
    selectedServiceId: string | null,
  ) => void;
  setLocale: (locale: Locale) => void;
  getHoveredServiceProjection?: (
    camera: THREE.Camera,
    viewportWidth: number,
    viewportHeight: number,
  ) => HoveredServiceProjection | null;
  update: (
    elapsed: number,
    delta: number,
    motionEnabled: boolean,
    camera?: THREE.Camera,
    dock?: number,
  ) => void;
  dispose: () => void;
}

export interface EnergyConduitHandle {
  group: THREE.Group;
  update: (elapsed: number, motionEnabled: boolean) => void;
  dispose: () => void;
}
