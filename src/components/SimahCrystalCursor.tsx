import { useEffect, useRef, useState } from 'react';

export type CursorMode =
  | 'default'
  | 'interactive'
  | 'sculpture'
  | 'view'
  | 'dragging'
  | 'text';

interface SimahCrystalCursorProps {
  studio?: boolean;
  /** True when hovering a 3D world monolith or orbiting service medallion */
  isHoveringSculpture?: boolean;
  /** True when hovering a 3D portfolio canvas in Selected Works */
  isHoveringProject?: boolean;
  /** True when WebGL viewport supports direct 3D orbiting drag (Hero / Inspect Mode) */
  isOrbitableSpace?: boolean;
  /** Explicit override to disable animations from app motion toggle */
  motionEnabled?: boolean;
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
  studio = false,
  isHoveringSculpture = false,
  isHoveringProject = false,
  isOrbitableSpace = false,
  motionEnabled = true,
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
  const shapeRef = useRef<HTMLDivElement>(null);
  const focusRef = useRef<Element | null>(null);
  const redraw = useRef<(() => void) | null>(null);
  const isOrbitableSpaceRef = useRef(isOrbitableSpace);
  isOrbitableSpaceRef.current = isOrbitableSpace;

  const pointerPos = useRef({ x: -100, y: -100 });

  const downOrigin = useRef<{ x: number; y: number; onCanvas: boolean } | null>(
    null,
  );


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
    finePointerSupported && visible && domState !== 'iframe' && resolvedMode !== 'text';
  const active = resolvedMode === 'interactive' || resolvedMode === 'sculpture' || resolvedMode === 'view';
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
      focusRef.current = studio && target instanceof Element
        ? target.closest(INTERACTIVE_SELECTOR + ', select, [role="link"], [data-cursor="sculpture"], [data-cursor="view"]')
        : null;
      if (!(target instanceof Element)) {
        setIsOverCanvas(false);
        setDomState('none');
        return;
      }

      setIsOverCanvas(target instanceof HTMLCanvasElement);

      if (target.tagName === 'IFRAME' || target.closest('dialog')) {
        setDomState('iframe');
        return;
      }
      if (target.closest(TEXT_INPUT_SELECTOR)) {
        setDomState('text');
        return;
      }
      if (target.closest('[data-cursor="view"], .studio-strip, .portfolio-page, .gallery-stage')) {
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

      setVisible(true);
      redraw.current?.();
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

    const onScroll = () => {
      const { x, y } = pointerPos.current;
      if (x >= 0 && y >= 0) classifyTarget(document.elementFromPoint(x, y));
      redraw.current?.();
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true, capture: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointercancel', onPointerUp, { passive: true });
    document.addEventListener('mouseout', onWindowMouseOut, { passive: true });
    window.addEventListener('blur', onBlur);

    return () => {
      window.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      document.removeEventListener('mouseout', onWindowMouseOut);
      window.removeEventListener('blur', onBlur);
    };
  }, [finePointerSupported, studio]);

  const animated = motionEnabled && !prefersReducedMotion;
  useEffect(() => {
    const root = rootRef.current;
    const shape = shapeRef.current;
    if (!shouldShowCustom || !root || !shape) return;
    let frame = 0, last = performance.now();
    let {x, y} = pointerPos.current;
    let angle = -Math.PI / 4, heading = angle, velocity = 0, speed = 0;
    let cx = x, cy = y, halfWidth = 14, halfHeight = 14;
    let spin = 0;
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    const draw = (now: number) => {
      frame = 0;
      const dt = Math.max(.001, Math.min(.05, (now - last) / 1000));
      last = now;
      const point = pointerPos.current;
      const dx = point.x - x, dy = point.y - y;
      x = point.x;
      y = point.y;
      root.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
      if (studio) {
        const target = focusRef.current;
        const rect = target?.isConnected ? target.getBoundingClientRect() : null;
        const locked = rect && rect.width && rect.height && rect.width < innerWidth * .95 &&
          rect.height < innerHeight * .85 && x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
        const tx = locked ? rect.left + rect.width / 2 : x;
        const ty = locked ? rect.top + rect.height / 2 : y;
        const w = locked ? rect.width / 2 + 5 : 14;
        const h = locked ? rect.height / 2 + 5 : 14;
        const ease = animated ? 1 - Math.exp(-26 * dt) : 1;
        cx += (tx - cx) * ease;
        cy += (ty - cy) * ease;
        halfWidth += (w - halfWidth) * ease;
        halfHeight += (h - halfHeight) * ease;
        if (!animated) spin = 0;
        else if (locked) spin *= 1 - ease;
        else spin = (spin + dt * 45 + 135) % 90 - 45;
        shape.style.transform = 'translate3d(' + (cx-x) + 'px,' + (cy-y) + 'px,0) rotate(' + spin + 'deg)';
        shape.style.setProperty('--rx', halfWidth + 'px');
        shape.style.setProperty('--ry', halfHeight + 'px');
        shape.toggleAttribute('data-locked', Boolean(locked));
        if (animated) wake();
        return;
      }
      if (!animated) return;
      const distance = Math.hypot(dx, dy);
      if (distance >= 1) heading = Math.atan2(dx, -dy);
      // Use the shortest arc across the -π/π boundary and a damped angular spring.
      const diff = Math.atan2(Math.sin(heading-angle), Math.cos(heading-angle));
      const decay = Math.exp(-32 * dt);
      const impulse = velocity - 32 * diff;
      angle += diff + (-diff + impulse * dt) * decay;
      velocity = (velocity - 32 * impulse * dt) * decay;
      speed += (Math.min(1, distance / (dt * 1300)) - speed) * (1 - Math.exp(-19 * dt));
      shape.style.transform = 'rotate(' + angle + 'rad) translateY(' + (speed * 2) + 'px) scale(' + (1-speed*.09) + ',' + (1+speed*.15) + ')';
      if (Math.abs(diff) + Math.abs(velocity) + speed > .002) wake();
    };
    redraw.current = wake;
    draw(last);
    return () => {
      redraw.current = null;
      cancelAnimationFrame(frame);
    };
  }, [shouldShowCustom, animated, studio]);

  if (!finePointerSupported) return null;
  return (
    <div ref={rootRef} data-testid="simah-crystal-cursor" data-cursor-mode={resolvedMode}
      data-style={studio ? 'target' : 'directional'} aria-hidden="true"
      className="simah-pointer pointer-events-none fixed top-0 left-0 select-none"
      style={{ visibility: shouldShowCustom ? 'visible' : 'hidden', color: active ? '#f6cf78' : '#fff9f0' }}>
      <div ref={shapeRef} className="pointer-shape">
        {studio ? [0,1,2,3].map(i => <i key={i}/>) : (
          <svg viewBox="0 0 28 32" width="26" height="30" style={{
            transform: animated ? 'scale(' + (isPointerDown ? .83 : active ? 1.12 : 1) + ')' : undefined,
            transition: animated ? 'transform .15s ease-out' : undefined,
          }}>
            <path d="M13 2Q14 0 15 2L26 28Q26.6 30 24.5 29L14 23 3.5 29Q1.4 30 2 28Z" fill="currentColor" stroke="#29152f" strokeWidth="1.1"/>
            <path d="M14 4L24 27 14 21.5Z" fill="#622453" opacity=".24"/>
          </svg>
        )}
      </div>
      {studio && <b style={{ transform: isPointerDown ? 'scale(.65)' : undefined }}/>}
    </div>
  );
}
