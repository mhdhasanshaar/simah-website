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

// A tiny local surface avoids compiling an SVG gradient pipeline the first
// time the pointer meets a link. Keep the original projected crystal faces.
function drawCrystal(ctx: CanvasRenderingContext2D, angle: number, roll: number, active: boolean) {
  const scale = ctx.canvas.width / 40;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, 40, 40);
  ctx.translate(20, 20);
  ctx.save();
  ctx.rotate(angle);
  ctx.translate(-13, 0);
  ctx.lineWidth = .95;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = active ? '#fff1c8' : '#fff6ff';
  const c = Math.cos(roll), s = Math.sin(roll);
  const points = [[26,-11,0],[18,0,4],[26,11,0],[18,0,-4]].map(([x,v,w]) =>
    ({x, y: v*c - w*s, z: v*s + w*c}));
  const depth = (i: number) => points[i].z + points[(i+1)%4].z;
  for (const i of [0,1,2,3].sort((a,b) => depth(a) - depth(b))) {
    const a = points[i], b = points[(i+1)%4];
    ctx.beginPath();
    ctx.moveTo(0,0);
    ctx.lineTo(a.x,a.y);
    ctx.lineTo(b.x,b.y);
    ctx.closePath();
    const plum = i % 2 === 1;
    const top = Math.min(0, a.y, b.y);
    ctx.save();
    ctx.translate(0, top);
    ctx.scale(Math.max(a.x,b.x), Math.max(.01, Math.max(0,a.y,b.y) - top));
    const fill = ctx.createLinearGradient(0, 0, plum ? .35 : .8, 1);
    fill.addColorStop(0, plum ? '#fff4e1' : '#fff');
    fill.addColorStop(plum ? .46 : .54, plum ? (active ? '#df9836' : '#ac369e') : '#f6dafa');
    fill.addColorStop(1, plum ? '#421550' : (active ? '#ffcb65' : '#be69c8'));
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.restore();
    ctx.stroke();
  }
  ctx.restore();
  ctx.beginPath();
  ctx.arc(0, 0, 1.55, 0, Math.PI*2);
  ctx.fillStyle = '#fff';
  ctx.fill();
  ctx.strokeStyle = '#481345';
  ctx.lineWidth = .85;
  ctx.stroke();
}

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
  const arrowRef = useRef<HTMLCanvasElement>(null);
  const redraw = useRef<(() => void) | null>(null);
  const isOrbitableSpaceRef = useRef(isOrbitableSpace);
  isOrbitableSpaceRef.current = isOrbitableSpace;

  const pointerPos = useRef({ x: -100, y: -100 });
  const facing = useRef(-1);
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
  const highlighted = useRef(active);
  useEffect(() => {
    highlighted.current = active;
    redraw.current?.();
  }, [active]);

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
    };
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
  }, [finePointerSupported]);

  useEffect(() => {
    const root = rootRef.current;
    const arrow = arrowRef.current;
    if (!shouldShowCustom || !root || !arrow) return;
    const animated = motionEnabled && !prefersReducedMotion;
    // Prefer a CPU-backed 80–120 px cursor. Compiling a separate GPU
    // gradient pipeline on first hover can block the main WebGL scene.
    const context = arrow.getContext('2d', {willReadFrequently: true});
    if (!context) {
      setFinePointerSupported(false);
      return;
    }
    const resolution = Math.round(40 * Math.min(3, Math.max(2, window.devicePixelRatio)));
    if (arrow.width !== resolution) arrow.width = arrow.height = resolution;
    let frame = 0, last = performance.now();
    let { x, y } = pointerPos.current;
    let bank = 0, pitch = 0, sweep = 0, spin = 0, direction = 0;
    let cooldown = 0;
    let heading = facing.current;
    let turnOrigin = x;

    function draw(now: number) {
      frame = 0;
      const dt = Math.min(50, Math.max(1, now - last));
      last = now;
      const dx = pointerPos.current.x - x;
      const dy = pointerPos.current.y - y;
      ({ x, y } = pointerPos.current);
      root!.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
      const follow = 1 - Math.exp(-dt / 65);
      bank += (Math.tanh(dx / dt) * 0.72 - bank) * follow;
      pitch += (Math.tanh(dy / dt) * 0.32 - pitch) * follow;
      if (sweep * dx < 0) sweep = 0;
      sweep = sweep * Math.exp(-dt / 120) + dx;
      if (animated && now > cooldown && Math.abs(sweep) > 105 && Math.abs(dx) > dt) {
        spin = now;
        direction = Math.sign(dx);
        cooldown = now + 760;
        sweep = 0;
      }
      const t = direction ? Math.min(1, (now - spin) / 420) : 1;
      const roll = animated ? bank + direction * 2 * Math.PI * t*t*(3-2*t) : 0;
      // Require six pixels of reversal before changing direction.
      if ((x - turnOrigin) * facing.current < -6) facing.current *= -1;
      if ((x - turnOrigin) * facing.current > 0) turnOrigin = x;
      heading += (facing.current - heading) * follow;
      const angle = Math.PI / 2 + (animated ? heading * 1.05 + pitch : -1.05);
      drawCrystal(context!, angle, roll, highlighted.current);
      if (animated && (t < 1 || Math.abs(heading-facing.current)+Math.abs(bank)+Math.abs(pitch) > 0.001)) wake();
    }
    function wake() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    draw(last);
    redraw.current = wake;
    window.addEventListener('pointermove', wake, { passive: true });
    return () => {
      window.removeEventListener('pointermove', wake);
      redraw.current = null;
      cancelAnimationFrame(frame);
    };
  }, [shouldShowCustom, motionEnabled, prefersReducedMotion]);

  if (!finePointerSupported) return null;
  const animated = motionEnabled && !prefersReducedMotion;
  return (
    <div ref={rootRef} data-testid="simah-crystal-cursor" data-cursor-mode={resolvedMode}
      aria-hidden="true" className="pointer-events-none fixed top-0 left-0 z-[120] select-none"
      style={{ visibility: shouldShowCustom ? 'visible' : 'hidden' }}>
      <canvas ref={arrowRef} style={{
        position: 'absolute', top: -20, left: -20, width: 40, height: 40,
        transform: 'scale(' + (animated && isPointerDown ? 0.82 : animated && active ? 1.13 : 1) + ')',
        transition: animated ? 'transform 135ms ease-out' : 'none',
        filter: active ? 'drop-shadow(0 1px 4px #d8a234aa)' : 'drop-shadow(0 2px 2px #200629aa)',
      }}/>
    </div>
  );
}
