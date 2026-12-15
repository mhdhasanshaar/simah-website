import gsap from 'gsap';
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import {
  DIAMOND_SWEEP_DURATION_SEC,
  DiamondSweepGeometry,
  computeDiamondSweepGeometry,
  isViewportFullyCoveredByDiamond,
} from '../config/diamondSweep';

export interface SimahDiamondSweepHandle {
  playSweep: (
    onSwapView: () => void,
    options?: { reducedMotion?: boolean },
  ) => Promise<void>;
}

interface SimahDiamondSweepProps {
  onSweepingChange?: (isSweeping: boolean) => void;
}

export const SimahDiamondSweep = forwardRef<
  SimahDiamondSweepHandle,
  SimahDiamondSweepProps
>(function SimahDiamondSweep({ onSweepingChange }, ref) {
  const [geometry, setGeometry] = useState<DiamondSweepGeometry | null>(null);
  const [isSweeping, setIsSweeping] = useState(false);

  const diamondRef = useRef<HTMLDivElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const activeTweenRef = useRef<gsap.core.Tween | null>(null);
  const pendingResolveRef = useRef<(() => void) | null>(null);
  const pendingSwapRef = useRef<(() => void) | null>(null);
  const swappedRef = useRef(false);
  const onSweepingChangeRef = useRef(onSweepingChange);
  onSweepingChangeRef.current = onSweepingChange;

  useEffect(() => {
    return () => {
      activeTweenRef.current?.kill();
      activeTweenRef.current = null;
      if (pendingSwapRef.current && !swappedRef.current) {
        swappedRef.current = true;
        pendingSwapRef.current();
      }
      pendingResolveRef.current?.();
      pendingResolveRef.current = null;
      pendingSwapRef.current = null;
    };
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      playSweep: (onSwapView, options) => {
        if (options?.reducedMotion || typeof window === 'undefined') {
          onSwapView();
          return Promise.resolve();
        }

        // If a previous sweep is still running, finish its swap cleanly before starting a new one
        if (activeTweenRef.current) {
          activeTweenRef.current.kill();
          activeTweenRef.current = null;
          if (pendingSwapRef.current && !swappedRef.current) {
            swappedRef.current = true;
            pendingSwapRef.current();
          }
          pendingResolveRef.current?.();
          pendingResolveRef.current = null;
        }

        const geo = computeDiamondSweepGeometry(
          window.innerWidth,
          window.innerHeight,
        );
        swappedRef.current = false;
        pendingSwapRef.current = onSwapView;
        setGeometry(geo);
        setIsSweeping(true);
        onSweepingChangeRef.current?.(true);

        return new Promise<void>((resolve) => {
          pendingResolveRef.current = resolve;

          // Wait one animation frame for React to mount the sized diamond outside top-right corner
          window.requestAnimationFrame(() => {
            const diamondEl = diamondRef.current;
            const overlayEl = overlayRef.current;
            if (!diamondEl) {
              if (!swappedRef.current) {
                swappedRef.current = true;
                onSwapView();
              }
              setIsSweeping(false);
              setGeometry(null);
              onSweepingChangeRef.current?.(false);
              pendingResolveRef.current = null;
              pendingSwapRef.current = null;
              resolve();
              return;
            }

            const finishSweep = () => {
              if (!swappedRef.current) {
                swappedRef.current = true;
                pendingSwapRef.current = null;
                if (overlayEl) {
                  overlayEl.dataset.sweepSwapped = 'true';
                }
                onSwapView();
              }
              activeTweenRef.current = null;
              pendingResolveRef.current = null;
              setIsSweeping(false);
              setGeometry(null);
              onSweepingChangeRef.current?.(false);
              resolve();
            };

            const state = { p: 0 };
            diamondEl.style.transform = `translate3d(${geo.startX}px, ${geo.startY}px, 0) rotate(45deg)`;
            if (overlayEl) {
              overlayEl.dataset.sweepCovered = 'false';
              overlayEl.dataset.sweepSwapped = 'false';
            }

            const tween = gsap.to(state, {
              p: 1,
              duration: DIAMOND_SWEEP_DURATION_SEC,
              ease: 'sine.inOut',
              onUpdate: () => {
                const progress = state.p;
                const renderX = geo.startX + (geo.endX - geo.startX) * progress;
                const renderY = geo.startY + (geo.endY - geo.startY) * progress;
                const coveredNow = isViewportFullyCoveredByDiamond(
                  geo.viewportWidth,
                  geo.viewportHeight,
                  geo.side,
                  geo.borderRadius,
                  renderX,
                  renderY,
                  2,
                );

                // If a slow frame jumps past the full-coverage window before swapping,
                // lock to dead center (100% covered), swap safely, and finish exiting cleanly.
                if (
                  !swappedRef.current &&
                  !coveredNow &&
                  progress > 0.5 + geo.coverProgressRadius
                ) {
                  diamondEl.style.transform = 'translate3d(0px, 0px, 0) rotate(45deg)';
                  if (overlayEl) {
                    overlayEl.dataset.sweepCovered = 'true';
                    overlayEl.dataset.sweepSwapped = 'true';
                  }
                  swappedRef.current = true;
                  pendingSwapRef.current = null;
                  onSwapView();

                  tween.kill();
                  const exitState = { p: 0.5 };
                  activeTweenRef.current = gsap.to(exitState, {
                    p: 1,
                    duration: DIAMOND_SWEEP_DURATION_SEC * 0.5,
                    ease: 'sine.out',
                    onUpdate: () => {
                      const ex =
                        geo.startX + (geo.endX - geo.startX) * exitState.p;
                      const ey =
                        geo.startY + (geo.endY - geo.startY) * exitState.p;
                      diamondEl.style.transform = `translate3d(${ex.toFixed(2)}px, ${ey.toFixed(2)}px, 0) rotate(45deg)`;
                      if (overlayEl) {
                        const stillCovered = isViewportFullyCoveredByDiamond(
                          geo.viewportWidth,
                          geo.viewportHeight,
                          geo.side,
                          geo.borderRadius,
                          ex,
                          ey,
                          2,
                        );
                        overlayEl.dataset.sweepCovered = stillCovered
                          ? 'true'
                          : 'false';
                      }
                    },
                    onComplete: finishSweep,
                  });
                  return;
                }

                diamondEl.style.transform = `translate3d(${renderX.toFixed(2)}px, ${renderY.toFixed(2)}px, 0) rotate(45deg)`;

                if (overlayEl) {
                  overlayEl.dataset.sweepCovered = coveredNow ? 'true' : 'false';
                }

                // Switch page strictly while the diamond completely covers the viewport
                if (!swappedRef.current && coveredNow) {
                  swappedRef.current = true;
                  pendingSwapRef.current = null;
                  if (overlayEl) {
                    overlayEl.dataset.sweepSwapped = 'true';
                  }
                  onSwapView();
                }
              },
              onComplete: finishSweep,
            });

            activeTweenRef.current = tween;
          });
        });
      },
    }),
    [],
  );

  if (!isSweeping || !geometry) {
    return (
      <div
        data-testid="simah-diamond-sweep"
        data-sweep-state="idle"
        data-sweep-covered="false"
        data-sweep-swapped="false"
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[90] hidden"
      />
    );
  }

  return (
    <div
      ref={overlayRef}
      data-testid="simah-diamond-sweep"
      data-sweep-state="sweeping"
      data-sweep-covered="false"
      data-sweep-swapped="false"
      aria-hidden="true"
      className="pointer-events-auto fixed inset-0 z-[90] flex items-center justify-center overflow-hidden"
    >
      <div
        ref={diamondRef}
        data-testid="simah-diamond-shape"
        style={{
          width: `${geometry.side}px`,
          height: `${geometry.side}px`,
          borderRadius: `${geometry.borderRadius}px`,
          transform: `translate3d(${geometry.startX}px, ${geometry.startY}px, 0) rotate(45deg)`,
          background: 'linear-gradient(135deg, #972587 0%, #3d1b43 100%)',
          willChange: 'transform',
        }}
        className="shrink-0"
      />
    </div>
  );
});
