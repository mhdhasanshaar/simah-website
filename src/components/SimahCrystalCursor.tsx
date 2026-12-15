import { useEffect, useRef, useState } from 'react';

export type CursorMode =
  | 'default'
  | 'interactive'
  | 'sculpture'
  | 'view'
  | 'dragging'
  | 'text';

interface SimahCrystalCursorProps {
  /** True when hovering a 3D world monolith or orbiting service medallion */
  isHoveringSculpture: boolean;
  /** True when hovering a 3D portfolio canvas in Selected Works */
  isHoveringProject: boolean;
  /** True when WebGL viewport supports direct 3D orbiting drag (Hero / Inspect Mode) */
  isOrbitableSpace: boolean;
  /** Explicit override to disable animations from app motion toggle */
  motionEnabled: boolean;
}

const INTERACTIVE_SELECTOR = [
  'a[href]',
  'button:not(:disabled)',
  '[role="button"]',
  '[role="tab"]',
  'summary',
  '[data-cursor="interactive"]',
].join(', ');

const TEXT_INPUT_SELECTOR = [
  'input:not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="checkbox"]):not([type="radio"])',
  'textarea',
  '[contenteditable="true"]',
].join(', ');

export function SimahCrystalCursor({
  isHoveringSculpture,
  isHoveringProject,
  isOrbitableSpace,
  motionEnabled,
}: SimahCrystalCursorProps) {
  const [finePointerSupported, setFinePointerSupported] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [visible, setVisible] = useState(false);
  const [domState, setDomState] = useState<
    'none' | 'interactive' | 'text' | 'iframe' | 'view' | 'sculpture'
  >('none');
  const [isOverCanvas, setIsOverCanvas] = useState(false);
  const [isPointerDown, setIsPointerDown] = useState(false);
  const [isDraggingCanvas, setIsDraggingCanvas] = useState(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const tiltRef = useRef<HTMLDivElement | null>(null);
  const isOrbitableSpaceRef = useRef(isOrbitableSpace);
  isOrbitableSpaceRef.current = isOrbitableSpace;

  const pointerPos = useRef({ x: -100, y: -100 });
  const smoothPos = useRef({ x: -100, y: -100 });
  const smoothTilt = useRef({ x: 0, y: 0, z: 0 });
  const downOrigin = useRef<{ x: number; y: number; onCanvas: boolean } | null>(
    null,
  );
  const hasMovedRef = useRef(false);

  // Detect real mouse / fine pointer & reduced-motion media queries
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const fineQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const syncCapabilities = () => {
      setFinePointerSupported(fineQuery.matches);
      setPrefersReducedMotion(motionQuery.matches);
    };
    syncCapabilities();

    fineQuery.addEventListener('change', syncCapabilities);
    motionQuery.addEventListener('change', syncCapabilities);
    return () => {
      fineQuery.removeEventListener('change', syncCapabilities);
      motionQuery.removeEventListener('change', syncCapabilities);
    };
  }, []);

  // Resolve active discrete cursor mode cleanly by priority
  const resolvedMode: CursorMode = (() => {
    if (isDraggingCanvas) return 'dragging';
    if (domState === 'text') return 'text';
    if (domState === 'view') return 'view';
    if (domState === 'sculpture') return 'sculpture';
    if (domState === 'interactive') return 'interactive';
    if (isOverCanvas && isHoveringProject) return 'view';
    if (isOverCanvas && isHoveringSculpture) return 'sculpture';
    if (isPointerDown && isOverCanvas && isOrbitableSpace) return 'dragging';
    return 'default';
  })();

  const shouldShowCustom =
    finePointerSupported && visible && domState !== 'iframe';

  // Suppress native cursor only while custom cursor is actively engaged
  useEffect(() => {
    const rootEl = document.documentElement;
    if (shouldShowCustom) {
      rootEl.classList.add('simah-custom-cursor-active');
    } else {
      rootEl.classList.remove('simah-custom-cursor-active');
    }
    return () => {
      rootEl.classList.remove('simah-custom-cursor-active');
    };
  }, [shouldShowCustom]);

  // Passive global pointer tracking — never blocks or intercepts clicks/raycasts
  useEffect(() => {
    if (!finePointerSupported) return;

    const classifyTarget = (target: EventTarget | null) => {
      if (!(target instanceof Element)) {
        setIsOverCanvas(false);
        setDomState('none');
        return;
      }

      setIsOverCanvas(target instanceof HTMLCanvasElement);

      if (target.tagName === 'IFRAME') {
        setDomState('iframe');
        return;
      }
      if (target.closest(TEXT_INPUT_SELECTOR)) {
        setDomState('text');
        return;
      }
      if (target.closest('[data-cursor="view"]')) {
        setDomState('view');
        return;
      }
      if (target.closest('[data-cursor="sculpture"]')) {
        setDomState('sculpture');
        return;
      }
      if (target.closest(INTERACTIVE_SELECTOR) || target.closest('select')) {
        setDomState('interactive');
        return;
      }
      setDomState('none');
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') {
        setVisible(false);
        return;
      }

      pointerPos.current.x = e.clientX;
      pointerPos.current.y = e.clientY;

      if (!hasMovedRef.current) {
        hasMovedRef.current = true;
        smoothPos.current.x = e.clientX;
        smoothPos.current.y = e.clientY;
      }

      setVisible(true);
      classifyTarget(e.target);

      if (downOrigin.current) {
        const dist = Math.hypot(
          e.clientX - downOrigin.current.x,
          e.clientY - downOrigin.current.y,
        );
        if (dist > 4 && downOrigin.current.onCanvas) {
          setIsDraggingCanvas(true);
        }
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') {
        return;
      }
      const onCanvas =
        e.target instanceof HTMLCanvasElement && isOrbitableSpaceRef.current;
      downOrigin.current = {
        x: e.clientX,
        y: e.clientY,
        onCanvas,
      };
      setIsOverCanvas(e.target instanceof HTMLCanvasElement);
      setIsPointerDown(true);
    };

    const onPointerUp = () => {
      downOrigin.current = null;
      setIsPointerDown(false);
      setIsDraggingCanvas(false);
    };

    const onWindowMouseOut = (e: MouseEvent) => {
      if (!e.relatedTarget) {
        setVisible(false);
        setIsOverCanvas(false);
        downOrigin.current = null;
        setIsPointerDown(false);
        setIsDraggingCanvas(false);
      }
    };

    const onBlur = () => {
      setVisible(false);
      setIsOverCanvas(false);
      downOrigin.current = null;
      setIsPointerDown(false);
      setIsDraggingCanvas(false);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointercancel', onPointerUp, { passive: true });
    document.addEventListener('mouseout', onWindowMouseOut, { passive: true });
    window.addEventListener('blur', onBlur);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      document.removeEventListener('mouseout', onWindowMouseOut);
      window.removeEventListener('blur', onBlur);
    };
  }, [finePointerSupported]);

  // Lightweight GPU-accelerated inertia & directional 3D crystal tilt loop
  useEffect(() => {
    if (!shouldShowCustom) return;

    let rafId = 0;
    let lastMs = performance.now();
    const animated = motionEnabled && !prefersReducedMotion;

    const tick = (now: number) => {
      const dt = Math.min(Math.max((now - lastMs) / 1000, 0.001), 0.05);
      lastMs = now;

      const targetX = pointerPos.current.x;
      const targetY = pointerPos.current.y;

      if (animated) {
        // High-responsiveness exponential inertia — smooth yet snappy
        const alpha = 1 - Math.exp(-34 * dt);
        smoothPos.current.x += (targetX - smoothPos.current.x) * alpha;
        smoothPos.current.y += (targetY - smoothPos.current.y) * alpha;

        const vx = targetX - smoothPos.current.x;
        const vy = targetY - smoothPos.current.y;
        const clampedRx = Math.max(-15, Math.min(15, -vy * 0.55));
        const clampedRy = Math.max(-15, Math.min(15, vx * 0.55));
        const clampedRz = Math.max(-9, Math.min(9, vx * 0.28));

        const tiltAlpha = 1 - Math.exp(-18 * dt);
        smoothTilt.current.x += (clampedRx - smoothTilt.current.x) * tiltAlpha;
        smoothTilt.current.y += (clampedRy - smoothTilt.current.y) * tiltAlpha;
        smoothTilt.current.z += (clampedRz - smoothTilt.current.z) * tiltAlpha;
      } else {
        smoothPos.current.x = targetX;
        smoothPos.current.y = targetY;
        smoothTilt.current.x = 0;
        smoothTilt.current.y = 0;
        smoothTilt.current.z = 0;
      }

      if (rootRef.current) {
        rootRef.current.style.transform = `translate3d(${smoothPos.current.x.toFixed(2)}px, ${smoothPos.current.y.toFixed(2)}px, 0)`;
      }
      if (tiltRef.current) {
        tiltRef.current.style.transform = animated
          ? `perspective(240px) rotateX(${smoothTilt.current.x.toFixed(2)}deg) rotateY(${smoothTilt.current.y.toFixed(2)}deg) rotateZ(${smoothTilt.current.z.toFixed(2)}deg)`
          : 'none';
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [shouldShowCustom, motionEnabled, prefersReducedMotion]);

  if (!finePointerSupported) return null;

  const isViewMode = resolvedMode === 'view';
  const isTextMode = resolvedMode === 'text';
  const isDragging = resolvedMode === 'dragging';
  const showOrbitRing =
    resolvedMode === 'sculpture' || resolvedMode === 'dragging';
  const isInteractive = resolvedMode === 'interactive';
  const isPressed = isPointerDown && !isViewMode && !isTextMode;

  return (
    <div
      ref={rootRef}
      data-testid="simah-crystal-cursor"
      data-cursor-mode={resolvedMode}
      aria-hidden="true"
      className={`pointer-events-none fixed top-0 left-0 z-[120] select-none will-change-transform transition-opacity duration-150 ${
        shouldShowCustom ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div ref={tiltRef} className="relative will-change-transform">
        {/* Soft restrained royal-plum + champagne aura centered near crystal body */}
        <div
          className={`pointer-events-none absolute -top-3.5 -left-3.5 h-12 w-12 rounded-full transition-all duration-300 ${
            isInteractive
              ? 'scale-125 opacity-80'
              : showOrbitRing
                ? 'scale-150 opacity-85'
                : isViewMode || isTextMode
                  ? 'scale-50 opacity-0'
                  : 'scale-100 opacity-50'
          }`}
          style={{
            background:
              'radial-gradient(circle, rgba(151,37,135,0.42) 0%, rgba(216,162,52,0.12) 48%, rgba(6,5,9,0) 72%)',
          }}
        />

        {/* Thin Orbital Ring centered around crystal centroid for 3D sculptures & spatial dragging */}
        <div
          className={`pointer-events-none absolute -top-[11px] -left-[12px] flex h-10 w-10 items-center justify-center transition-all duration-300 ${
            isDragging
              ? 'scale-[0.9] opacity-100'
              : showOrbitRing
                ? 'scale-100 opacity-100'
                : 'scale-50 opacity-0'
          }`}
        >
          <div
            className={`relative h-full w-full rounded-full border ${
              isDragging ? 'border-[#d8a234]/75' : 'border-[#d794c1]/55'
            } ${motionEnabled && !prefersReducedMotion ? 'simah-cursor-orbit-spin' : ''}`}
          >
            {/* Restrained orbital node accents */}
            <span className="absolute -top-[2.5px] left-1/2 h-[4px] w-[4px] -translate-x-1/2 rotate-45 bg-[#d8a234]" />
            <span className="absolute -bottom-[2px] left-1/2 h-[3px] w-[3px] -translate-x-1/2 rounded-full bg-[#972587]" />
          </div>
        </div>

        {/* Subtle interactive focus halo centered at crystal apex for buttons & links */}
        <div
          className={`pointer-events-none absolute -top-[12px] -left-[12px] h-7 w-7 rounded-full border border-[#d8a234]/48 transition-all duration-200 ${
            isInteractive && !isPressed
              ? 'scale-100 opacity-100'
              : 'scale-50 opacity-0'
          }`}
        />

        {/* Circular "VIEW" optical indicator for portfolio projects */}
        <div
          className={`pointer-events-none absolute -top-[27px] -left-[27px] flex h-[54px] w-[54px] items-center justify-center rounded-full border border-[#d8a234]/68 transition-all duration-250 ${
            isViewMode ? 'scale-100 opacity-100' : 'scale-75 opacity-0'
          }`}
          style={{
            background:
              'radial-gradient(circle at 32% 28%, rgba(151,37,135,0.46) 0%, rgba(15,10,22,0.9) 62%, rgba(8,6,13,0.95) 100%)',
            boxShadow:
              '0 0 20px rgba(151, 37, 135, 0.34), inset 0 1px 0 rgba(246, 207, 120, 0.32)',
          }}
        >
          <span className="font-display text-[0.59375rem] font-semibold tracking-[0.22em] text-[#f5f2f4]">
            VIEW
          </span>
        </div>

        {/* Crystalline hairline I-beam indicator for text inputs */}
        <div
          className={`pointer-events-none absolute -top-2.5 -left-[1px] h-5 w-[2px] transition-all duration-150 ${
            isTextMode ? 'scale-y-100 opacity-100' : 'scale-y-50 opacity-0'
          }`}
          style={{
            background:
              'linear-gradient(180deg, #d8a234 0%, #f5f2f4 50%, #972587 100%)',
          }}
        />

        {/* Faceted 3D Glass Crystal Pointer (apex hotspot pinned exactly at 0,0) */}
        <svg
          width="24"
          height="28"
          viewBox="0 0 24 28"
          fill="none"
          className={`pointer-events-none origin-top-left transition-all duration-200 ${
            isViewMode || isTextMode
              ? 'scale-50 opacity-0'
              : isDragging
                ? 'scale-[0.88] opacity-95'
                : isPressed
                  ? 'scale-[0.84] opacity-95'
                  : isInteractive
                    ? 'scale-[1.16] opacity-100'
                    : resolvedMode === 'sculpture'
                      ? 'scale-[1.06] opacity-100'
                      : 'scale-100 opacity-100'
          }`}
        >
          <defs>
            <linearGradient
              id="simah-crystal-left"
              x1="1.5"
              y1="1.5"
              x2="13"
              y2="24"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#f5f2f4" stopOpacity="0.92" />
              <stop offset="28%" stopColor="#d794c1" stopOpacity="0.52" />
              <stop offset="72%" stopColor="#972587" stopOpacity="0.62" />
              <stop offset="100%" stopColor="#26102b" stopOpacity="0.88" />
            </linearGradient>
            <linearGradient
              id="simah-crystal-right"
              x1="2"
              y1="2"
              x2="20"
              y2="19"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#f6cf78" stopOpacity="0.65" />
              <stop offset="38%" stopColor="#972587" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#160c1d" stopOpacity="0.82" />
            </linearGradient>
            <linearGradient
              id="simah-crystal-rim"
              x1="1"
              y1="1"
              x2="21"
              y2="22"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#f6cf78" stopOpacity="0.95" />
              <stop offset="45%" stopColor="#e5b8d9" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#972587" stopOpacity="0.8" />
            </linearGradient>
          </defs>

          {/* Left primary faceted glass plane */}
          <polygon
            points="1.5,1.5 9.2,24.2 11.4,15.6"
            fill="url(#simah-crystal-left)"
          />
          {/* Right counter-refractive glass plane */}
          <polygon
            points="1.5,1.5 11.4,15.6 20.6,12.8"
            fill="url(#simah-crystal-right)"
          />
          {/* Inner spine refraction bevel */}
          <line
            x1="1.5"
            y1="1.5"
            x2="11.4"
            y2="15.6"
            stroke="rgba(246, 207, 120, 0.55)"
            strokeWidth="0.75"
          />
          {/* Crisp perimeter crystal edge */}
          <polygon
            points="1.5,1.5 9.2,24.2 11.4,15.6 20.6,12.8"
            stroke="url(#simah-crystal-rim)"
            strokeWidth="1.05"
            strokeLinejoin="round"
          />
          {/* Subtle gold apex sparkle */}
          <circle cx="1.8" cy="1.8" r="1.15" fill="#f6cf78" />
        </svg>
      </div>
    </div>
  );
}
