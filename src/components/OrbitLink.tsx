import { useEffect, useId, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import '../styles/orbitLink.css';

gsap.registerPlugin(ScrollTrigger);

// The orbit fades across section boundaries without taking up layout space.
export function OrbitLink({ reverse = false }: { reverse?: boolean }) {
  const pulseId = useId();
  const light = useRef<SVGLinearGradientElement>(null);

  useEffect(() => {
    const gradient = light.current;
    if (!gradient) return;
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(gradient, { attr: { x1: -240, x2: 0 } }, {
        attr: { x1: 1000, x2: 1240 },
        ease: 'none',
        scrollTrigger: {
          trigger: gradient.ownerSVGElement,
          scroller: gradient.closest<HTMLElement>('[data-active-view]') ?? undefined,
          start: 'top bottom', end: 'bottom top', scrub: true,
        },
      });
    });
    return () => media.revert();
  }, []);
  const curve = 'M0 109 C235 109 293 18 564 62 S889 77 1000 0';
  return (
    <div aria-hidden="true" className={reverse ? 'orbit-link reverse' : 'orbit-link'}>
      <svg viewBox="0 0 1000 120" preserveAspectRatio="none" fill="none">
        <path d={curve} stroke="var(--simah-pink, #d794c1)" strokeOpacity=".24" vectorEffect="non-scaling-stroke" />
        <defs>
          <linearGradient ref={light} id={pulseId} gradientUnits="userSpaceOnUse"
            x1="380" x2="620" y1="0" y2="0">
            <stop stopColor="var(--link-gold, #f6cf78)" stopOpacity="0" />
            <stop offset=".2" stopColor="var(--link-gold, #f6cf78)" stopOpacity=".14" />
            <stop offset=".5" stopColor="#ffe4a0" stopOpacity=".88" />
            <stop offset=".8" stopColor="var(--link-gold, #f6cf78)" stopOpacity=".14" />
            <stop offset="1" stopColor="var(--link-gold, #f6cf78)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={curve} stroke={`url(#${pulseId})`} vectorEffect="non-scaling-stroke"
          style={{ filter: 'drop-shadow(0 0 3px #ffc45bb3)' }} />
      </svg>
    </div>
  );
}
