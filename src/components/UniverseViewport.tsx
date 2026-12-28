import { useEffect, useRef, useState } from 'react';
import { InterpolatedScrollRig } from '../config/scrollChoreography';
import { SelectedWorkItem } from '../config/selectedWorksData';
import {
  DivisionId,
  FocusTargetId,
  LightingPresetId,
  Locale,
} from '../config/universeData';
import { HoveredWorkProjection } from '../three/gallery/buildExhibitionGallery';
import { SimahUniverseEngine } from '../three/scene/SimahUniverseEngine';
import { HoveredServiceProjection } from '../three/worlds/types';

interface UniverseViewportProps {
  preparing: boolean;
  paused: boolean;
  onUnavailable: (value: boolean) => void;
  activeTarget: FocusTargetId;
  previewWorld: DivisionId | null;
  selectedServiceId: string | null;
  lightingPreset: LightingPresetId;
  motionEnabled: boolean;
  locale: Locale;
  resetCounter: number;
  inspectMode: boolean;
  scrollRig: InterpolatedScrollRig | null;
  veilOpacity: number;
  galleryBlend: number;
  galleryProgress: number;
  galleryItems: readonly SelectedWorkItem[];
  hoveredWorkIdFromUi: string | null;
  onSelectWorld: (target: Exclude<FocusTargetId, 'universe'>) => void;
  onHoverWorld: (target: Exclude<FocusTargetId, 'universe'> | null) => void;
  onSelectService: (serviceId: string, divisionId: DivisionId) => void;
  onHoverService: (serviceId: string | null) => void;
  onSelectWork: (workId: string) => void;
  onHoverWorkProjection: (projection: HoveredWorkProjection | null) => void;
}

export function UniverseViewport({
  paused, onUnavailable, preparing,
  activeTarget,
  previewWorld,
  selectedServiceId,
  lightingPreset,
  motionEnabled,
  locale,
  resetCounter,
  inspectMode,
  scrollRig,
  veilOpacity,
  galleryBlend,
  galleryProgress,
  galleryItems,
  hoveredWorkIdFromUi,
  onSelectWorld,
  onHoverWorld,
  onSelectService,
  onHoverService,
  onSelectWork,
  onHoverWorkProjection,
}: UniverseViewportProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const pillAnchorRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<SimahUniverseEngine | null>(null);
  const prevGalleryItemsRef = useRef<readonly SelectedWorkItem[]>(galleryItems);
  const activeHoverServiceIdRef = useRef<string | null>(null);
  const callbacksRef = useRef({
    onSelectWorld,
    onHoverWorld,
    onSelectService,
    onHoverService,
    onSelectWork,
    onHoverWorkProjection,
  });
  const [sceneReady, setSceneReady] = useState(false);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [hoveredServicePill, setHoveredServicePill] = useState<{
    serviceId: string;
    name: Record<Locale, string>;
    visible: boolean;
  } | null>(null);

  callbacksRef.current = {
    onSelectWorld,
    onHoverWorld,
    onSelectService,
    onHoverService,
    onSelectWork,
    onHoverWorkProjection,
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let engine: SimahUniverseEngine | null = null;
    try {
      engine = new SimahUniverseEngine(container, {
        onSelectWorld: (worldId) => callbacksRef.current.onSelectWorld(worldId),
        onHoverWorld: (worldId) => callbacksRef.current.onHoverWorld(worldId),
        onSelectService: (serviceId, divisionId) =>
          callbacksRef.current.onSelectService(serviceId, divisionId),
        onHoverService: (serviceId) =>
          callbacksRef.current.onHoverService(serviceId),
        onHoverServiceProjection: (proj: HoveredServiceProjection | null) => {
          const anchor = pillAnchorRef.current;
          if (proj && proj.visible) {
            if (anchor) {
              const clampedX = Math.max(
                84,
                Math.min(window.innerWidth - 84, proj.x),
              );
              const clampedY = Math.max(
                44,
                Math.min(window.innerHeight - 48, proj.y),
              );
              anchor.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px, 0)`;
            }
            if (activeHoverServiceIdRef.current !== proj.serviceId) {
              activeHoverServiceIdRef.current = proj.serviceId;
              setHoveredServicePill({
                serviceId: proj.serviceId,
                name: proj.name,
                visible: true,
              });
            }
          } else if (activeHoverServiceIdRef.current !== null) {
            activeHoverServiceIdRef.current = null;
            setHoveredServicePill((prev) =>
              prev ? { ...prev, visible: false } : null,
            );
          }
        },
        onSelectWork: (workId) => callbacksRef.current.onSelectWork(workId),
        onHoverWork: (proj) => callbacksRef.current.onHoverWorkProjection(proj),
        onReady: () => { setSceneReady(true); setWebglError(null); },
        onWebglError: (msg) => setWebglError(msg),
      }, scrollRig);
      engineRef.current = engine;
      setSceneReady(true);
      setWebglError(null);
    } catch (err) {
      const intro = document.querySelector<HTMLDialogElement>('#simah-intro[open]');
      if (intro) intro.dataset.fallback = 'true';
      const msg =
        err instanceof Error
          ? err.message
          : 'Unable to initialize WebGL 3D studio.';
      setWebglError(msg);
    }

    return () => {
      engine?.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.setInteractiveInspectMode(inspectMode);
  }, [inspectMode]);

  useEffect(() => {
    if (!preparing) engineRef.current?.refreshPageLayout();
  }, [preparing]);

  useEffect(() => {
    if (!inspectMode) return;
    engineRef.current?.setFocusTarget(activeTarget, false);
  }, [activeTarget, resetCounter, inspectMode]);

  useEffect(() => {
    if (inspectMode || !scrollRig) return;
    engineRef.current?.setScrollRig(scrollRig, false);
  }, [inspectMode, scrollRig]);

  useEffect(() => {
    if (inspectMode) return;
    const itemsChanged = prevGalleryItemsRef.current !== galleryItems;
    prevGalleryItemsRef.current = galleryItems;
    engineRef.current?.setExhibitionState({
      galleryBlend,
      galleryProgress,
      items: galleryItems,
      itemsChanged,
    });
  }, [inspectMode, galleryBlend, galleryProgress, galleryItems]);

  useEffect(() => {
    engineRef.current?.setHoveredWork(hoveredWorkIdFromUi);
  }, [hoveredWorkIdFromUi]);

  useEffect(() => {
    engineRef.current?.setWorldPreview(previewWorld);
  }, [previewWorld]);

  useEffect(() => {
    engineRef.current?.setSelectedService(selectedServiceId);
  }, [selectedServiceId]);

  useEffect(() => {
    engineRef.current?.setLocale(locale);
  }, [locale]);

  useEffect(() => {
    engineRef.current?.setLightingPreset(lightingPreset);
  }, [lightingPreset]);

  useEffect(() => {
    engineRef.current?.setMotionEnabled(motionEnabled);
  }, [motionEnabled]);

  useEffect(() => { onUnavailable(Boolean(webglError)); }, [webglError, onUnavailable]);
  useEffect(() => { engineRef.current?.setPaused(paused); }, [paused]);

  const effectiveVeilOpacity = Math.max(0, veilOpacity * (1 - galleryBlend));

  return (
    <>
      <div
        // Cover the largest viewport without reallocating WebGL as browser bars slide.
        className={`fixed inset-x-0 top-0 h-lvh w-full overflow-hidden bg-[#060509] ${
          inspectMode ? 'z-30' : 'z-0'
        }`}
        style={{ transform: 'translateZ(0)', isolation: 'isolate' }}
        data-testid="simah-universe-viewport"
        data-scene-ready={sceneReady ? 'true' : 'false'}
        data-inspect-mode={inspectMode ? 'true' : 'false'}
        data-focus-target={activeTarget}
        data-selected-service={selectedServiceId ?? ''}
        data-lighting-preset={lightingPreset}
        data-gallery-blend={galleryBlend.toFixed(2)}
        data-gallery-progress={galleryProgress.toFixed(2)}
      >
        {/* Isolated empty mount container owned exclusively by Three.js */}
        <div
          ref={mountRef} role="img" aria-hidden={Boolean(webglError)}
          className={`h-full w-full ${
            inspectMode ? 'cursor-grab active:cursor-grabbing' : ''
          }`}
          aria-label={
            locale === 'ar'
              ? 'مشهد سِمة ثلاثي الأبعاد التفاعلي'
              : 'Interactive SIMAH 3D Creative Universe'
          }
        />

        {/* Scroll-driven atmospheric scrim that yields completely to the 3D gallery inside Selected Works */}
        {!inspectMode && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[#060509]"
            style={{ opacity: effectiveVeilOpacity }}
          />
        )}


      </div>

      {/* Hover-reveal dark frosted-glass service label pill anchored beneath the hovered 3D diamond badge */}
      <div
        ref={pillAnchorRef}
        aria-hidden={!hoveredServicePill?.visible}
        data-testid="service-hover-pill"
        data-visible={
          hoveredServicePill?.visible && (inspectMode || galleryBlend < 0.52)
            ? 'true'
            : 'false'
        }
        data-service-id={hoveredServicePill?.serviceId ?? ''}
        className="pointer-events-none fixed left-0 top-0 z-[35] will-change-transform"
        style={{ transform: 'translate3d(-9999px, -9999px, 0)' }}
      >
        <div
          dir={locale === 'ar' ? 'rtl' : 'ltr'}
          className={`-translate-x-1/2 mt-2.5 whitespace-nowrap rounded-full border border-[#972587]/90 bg-[#0a0612]/80 px-3.5 py-1.5 text-[0.8125rem] font-medium tracking-wide text-[#ffffff] shadow-[0_8px_24px_rgba(0,0,0,0.55),0_0_18px_rgba(151,37,135,0.34)] transition-[opacity,transform] duration-200 ease-out ${
            locale === 'ar' ? 'ar-meta' : 'font-display'
          } ${
            hoveredServicePill?.visible && (inspectMode || galleryBlend < 0.52)
              ? 'translate-y-0 opacity-100'
              : 'translate-y-2 opacity-0'
          }`}
          style={{
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
          }}
        >
          {hoveredServicePill?.name[locale] ?? ''}
        </div>
      </div>
    </>
  );
}

