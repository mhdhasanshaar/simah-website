import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { ReactNode, useLayoutEffect, useRef } from 'react';
import { whenNearViewport } from '../hooks/whenNearViewport';

gsap.registerPlugin(SplitText);

export type RevealTextTag =
  | 'h1'
  | 'h2'
  | 'h3'
  | 'p'
  | 'blockquote'
  | 'span'
  | 'div';

export type RevealTextVariant = 'headline' | 'body' | 'caption';

interface RevealTextProps {
  as?: RevealTextTag;
  variant?: RevealTextVariant;
  /** 'scroll' reveals via IntersectionObserver and replays when re-entering from either direction; 'mount' animates immediately (modal/overlay views). */
  trigger?: 'scroll' | 'mount';
  delay?: number;
  className?: string;
  id?: string;
  dir?: 'rtl' | 'ltr';
  lang?: string;
  children: ReactNode;
}

const VARIANT_CONFIG: Record<
  RevealTextVariant,
  { duration: number; stagger: number; ease: string; startY: number }
> = {
  headline: {
    duration: 0.92,
    stagger: 0.11,
    ease: 'power3.out',
    startY: 54,
  },
  body: {
    duration: 0.82,
    stagger: 0.085,
    ease: 'power3.out',
    startY: 40,
  },
  caption: {
    duration: 0.72,
    stagger: 0.065,
    ease: 'power2.out',
    startY: 30,
  },
};

/**
 * Splits Arabic RTL & English LTR text by actual visual rendered lines
 * (preserving Arabic joining, ligatures, diacritics, and OpenType swashes)
 * and gently fades each line upward without clipping masks. Replays naturally
 * whenever scrolling back into view from either direction.
 */
export function RevealText({
  as = 'p',
  variant = 'body',
  trigger = 'scroll',
  delay = 0,
  className = '',
  id,
  dir,
  lang,
  children,
}: RevealTextProps) {
  const elRef = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    const el = elRef.current;
    if (!el) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      el.dataset.lineRevealed = '1';
      return;
    }

    el.dataset.lineRevealed = '';
    const cfg = VARIANT_CONFIG[variant];
    let splitInstance: SplitText | null = null;
    let observer: IntersectionObserver | null = null;
    let activeTween: gsap.core.Tween | null = null;
    let splitPassCount = 0;
    let isCurrentlyVisible = false;
    let disposed = false;

    const prepare = () => gsap.context(() => {
      delete el.dataset.revealPending;
      splitInstance = SplitText.create(el, {
        type: 'lines',
        autoSplit: true,
        reduceWhiteSpace: true,
        deepSlice: true,
        linesClass: 'simah-reveal-line',
        aria: 'auto',
        onSplit(self) {
          if (disposed || !self.lines.length) return;
          splitPassCount += 1;

          observer?.disconnect();
          observer = null;
          activeTween?.kill();
          activeTween = null;

          const playReveal = () => {
            activeTween?.kill();
            gsap.killTweensOf(self.lines);
            activeTween = gsap.fromTo(
              self.lines,
              { y: cfg.startY, opacity: 0, filter: variant === "headline" ? "blur(5px)" : "blur(2px)" },
              {
                y: 0,
                opacity: 1,
                filter: 'blur(0px)',
                clearProps: 'filter',
                duration: cfg.duration,
                stagger: cfg.stagger,
                delay,
                ease: cfg.ease,
                overwrite: true,
                onComplete: () => {
                  activeTween = null;
                  el.dataset.lineRevealed = '1';
                },
              },
            );
          };

          const resetLines = () => {
            activeTween?.kill();
            activeTween = null;
            gsap.killTweensOf(self.lines);
            el.dataset.lineRevealed = '';
            gsap.set(self.lines, { y: cfg.startY, opacity: 0 });
          };

          if (trigger === 'mount') {
            playReveal();
            return;
          }

          const rect = el.getBoundingClientRect();
          const inViewportNow =
            rect.top <= window.innerHeight * 0.96 && rect.bottom >= 0;

          if (splitPassCount > 1 && inViewportNow) {
            // Viewport resize or late webfont swap while visible: reflow silently without flashing
            isCurrentlyVisible = true;
            gsap.set(self.lines, { y: 0, opacity: 1 });
            el.dataset.lineRevealed = '1';
          } else {
            isCurrentlyVisible = false;
            resetLines();
          }

          observer = new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              if (!entry || disposed) return;

              if (entry.isIntersecting) {
                if (!isCurrentlyVisible) {
                  isCurrentlyVisible = true;
                  playReveal();
                  if (el.closest('[data-world="home"]')) observer?.unobserve(el);
                }
              } else if (isCurrentlyVisible) {
                isCurrentlyVisible = false;
                resetLines();
              }
            },
            {
              rootMargin: '-1% 0px -4% 0px',
              threshold: 0,
            },
          );

          observer.observe(el);
        },
      });
    }, el);

    let ctx: gsap.Context | undefined;
    let cancel: (() => void) | undefined;
    if (trigger === 'mount') ctx = prepare();
    else {
      el.dataset.revealPending = '';
      cancel = whenNearViewport(el, () => { ctx = prepare(); });
    }
    return () => {
      disposed = true;
      cancel?.();
      delete el.dataset.revealPending;
      observer?.disconnect();
      activeTween?.kill();
      activeTween = null;
      ctx?.revert();
      splitInstance?.revert();
    };
  }, [variant, trigger, delay]);

  const Component = as;

  return (
    <Component
      ref={elRef as never}
      id={id}
      dir={dir}
      lang={lang}
      data-reveal-lines={variant}
      className={className}
    >
      {children}
    </Component>
  );
}
