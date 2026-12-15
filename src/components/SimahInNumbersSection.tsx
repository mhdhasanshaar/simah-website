import { SectionLabel } from './SectionLabel';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { SIMAH_IN_NUMBERS_CONTENT } from '../config/siteContent';
import { Locale } from '../config/universeData';
import { RevealText } from './RevealText';

gsap.registerPlugin(ScrollTrigger);

interface SimahInNumbersSectionProps {
  locale: Locale;
  onOpenClients: () => void;
}

const STATION_GRID_PLACEMENTS = [
  'md:col-start-2 md:col-span-6',
  'md:col-start-6 md:col-span-6',
  'md:col-start-2 md:col-span-6',
  'md:col-start-6 md:col-span-6',
] as const;

export function SimahInNumbersSection({ locale, onOpenClients }: SimahInNumbersSectionProps) {
  const isArabic = locale === 'ar';
  const sectionRef = useRef<HTMLElement | null>(null);
  const stationRefs = useRef<Array<HTMLElement | null>>([]);
  const counterFaceRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const counterEchoRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const focusedIndex = hoveredIndex ?? activeIndex;

  // Deterministic sequential reveal + smooth counting + 3D echo parallax
  useLayoutEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const items = SIMAH_IN_NUMBERS_CONTENT.items;
    const formatToken = (prefix: string, val: number) =>
      `${prefix}${Math.round(val)}`;

    if (prefersReducedMotion) {
      items.forEach((item, idx) => {
        const text = formatToken(item.prefix, item.targetValue);
        if (counterFaceRefs.current[idx]) {
          counterFaceRefs.current[idx]!.textContent = text;
        }
        if (counterEchoRefs.current[idx]) {
          counterEchoRefs.current[idx]!.textContent = text;
        }
        const el = stationRefs.current[idx];
        if (el) {
          el.dataset.revealed = '1';
        }
      });
      return;
    }

    let nextWaveSlotMs = 0;
    const motionTweens: Array<gsap.core.Tween | null> = items.map(() => null);
    const countTweens: Array<gsap.core.Tween | null> = items.map(() => null);
    const visibleFlags: boolean[] = items.map(() => false);
    const counterStates = items.map(() => ({ val: 0 }));

    const setZeroState = (idx: number) => {
      const item = items[idx];
      const stationEl = stationRefs.current[idx];
      const faceEl = counterFaceRefs.current[idx];
      const echoEl = counterEchoRefs.current[idx];
      if (!stationEl || !faceEl) return;

      motionTweens[idx]?.kill();
      countTweens[idx]?.kill();
      motionTweens[idx] = null;
      countTweens[idx] = null;
      counterStates[idx].val = 0;

      const zeroText = formatToken(item.prefix, 0);
      faceEl.textContent = zeroText;
      if (echoEl) echoEl.textContent = zeroText;
      stationEl.dataset.revealed = '';

      gsap.set(stationEl, {
        y: 48,
        opacity: 0,
        rotateX: 8,
        scale: 0.96,
        transformPerspective: 1200,
        transformOrigin: 'center center',
      });
    };

    const playReveal = (idx: number, delaySec: number) => {
      const item = items[idx];
      const stationEl = stationRefs.current[idx];
      const faceEl = counterFaceRefs.current[idx];
      const echoEl = counterEchoRefs.current[idx];
      if (!stationEl || !faceEl) return;

      motionTweens[idx]?.kill();
      countTweens[idx]?.kill();

      counterStates[idx].val = 0;
      const zeroText = formatToken(item.prefix, 0);
      faceEl.textContent = zeroText;
      if (echoEl) echoEl.textContent = zeroText;

      motionTweens[idx] = gsap.fromTo(
        stationEl,
        {
          y: 44,
          opacity: 0,
          rotateX: 7,
          scale: 0.96,
          transformPerspective: 1200,
        },
        {
          y: 0,
          opacity: 1,
          rotateX: 0,
          scale: 1,
          duration: 0.76,
          delay: delaySec,
          ease: 'power3.out',
          overwrite: true,
          onComplete: () => {
            motionTweens[idx] = null;
            stationEl.dataset.revealed = '1';
          },
        },
      );

      countTweens[idx] = gsap.to(counterStates[idx], {
        val: item.targetValue,
        duration: item.targetValue >= 100 ? 1.08 : 0.88,
        delay: delaySec + 0.04,
        ease: 'power3.out',
        onUpdate: () => {
          const txt = formatToken(item.prefix, counterStates[idx].val);
          faceEl.textContent = txt;
          if (echoEl) echoEl.textContent = txt;
        },
        onComplete: () => {
          const finalTxt = formatToken(item.prefix, item.targetValue);
          faceEl.textContent = finalTxt;
          if (echoEl) echoEl.textContent = finalTxt;
          countTweens[idx] = null;
        },
      });
    };

    let revealObserver: IntersectionObserver | null = null;

    const ctx = gsap.context(() => {
      items.forEach((_, idx) => {
        setZeroState(idx);

        const stationEl = stationRefs.current[idx];
        const echoEl = counterEchoRefs.current[idx];
        if (stationEl && echoEl) {
          gsap.fromTo(
            echoEl,
            { y: 14 },
            {
              y: -14,
              ease: 'none',
              scrollTrigger: {
                trigger: stationEl,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.65,
              },
            },
          );
        }
      });

      // Single observer sorts simultaneous intersections strictly 0 -> 1 -> 2 -> 3
      revealObserver = new IntersectionObserver(
        (entries) => {
          const sorted = [...entries].sort(
            (a, b) =>
              Number((a.target as HTMLElement).dataset.numberIndex ?? 0) -
              Number((b.target as HTMLElement).dataset.numberIndex ?? 0),
          );

          const now = performance.now();
          let waveBaseMs = Math.max(now, nextWaveSlotMs);

          for (const entry of sorted) {
            const idx = Number(
              (entry.target as HTMLElement).dataset.numberIndex ?? 0,
            );
            if (entry.isIntersecting) {
              if (!visibleFlags[idx]) {
                visibleFlags[idx] = true;
                const delaySec = Math.max(0, (waveBaseMs - now) / 1000);
                waveBaseMs += 180;
                nextWaveSlotMs = waveBaseMs;
                playReveal(idx, delaySec);
              }
            } else {
              visibleFlags[idx] = false;
              setZeroState(idx);
            }
          }
        },
        {
          rootMargin: '0px 0px -2% 0px',
          threshold: 0.02,
        },
      );

      stationRefs.current.forEach((el) => {
        if (el) revealObserver?.observe(el);
      });
    }, sectionEl);

    return () => {
      revealObserver?.disconnect();
      motionTweens.forEach((t) => t?.kill());
      countTweens.forEach((t) => t?.kill());
      ctx.revert();
    };
  }, [locale]);

  // Track which milestone currently sits in the viewport focus band
  useEffect(() => {
    const stations = stationRefs.current.filter(
      (el): el is HTMLElement => el !== null,
    );
    if (!stations.length) return;

    const ratios = new Map<number, number>();
    const focusObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const idx = Number(
            (entry.target as HTMLElement).dataset.numberIndex ?? 0,
          );
          ratios.set(idx, entry.isIntersecting ? entry.intersectionRatio : 0);
        }

        let bestIdx = -1;
        let bestRatio = 0;
        ratios.forEach((ratio, idx) => {
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestIdx = idx;
          }
        });

        if (bestIdx !== -1 && bestRatio > 0.05) {
          setActiveIndex(bestIdx);
        }
      },
      {
        rootMargin: '-26% 0px -26% 0px',
        threshold: [0, 0.2, 0.45, 0.75, 1],
      },
    );

    stations.forEach((el) => focusObserver.observe(el));
    return () => focusObserver.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="simah-in-numbers"
      data-section="simah-in-numbers"
      aria-labelledby="simah-numbers-heading"
      className="pointer-events-auto relative scroll-mt-20 overflow-hidden border-t border-white/8 py-24 sm:py-36"
    >
      {/* Subtle dimensional atmospheric scrim blending seamlessly over the 3D universe */}
      <div
        data-reveal="ambient"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,rgba(6,5,9,0.68)_0%,rgba(6,5,9,0.4)_56%,rgba(6,5,9,0.72)_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_20%,rgba(151,37,135,0.14),transparent_56%),radial-gradient(ellipse_at_50%_75%,rgba(216,162,52,0.1),transparent_58%)]" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        {/* Editorial Threshold Header */}
        <div className="relative mx-auto max-w-3xl text-center">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-10 -inset-y-6 -z-10 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(6,5,9,0.78)_0%,rgba(6,5,9,0.38)_54%,transparent_80%)]"
          />
          <SectionLabel index={SIMAH_IN_NUMBERS_CONTENT.index} label={SIMAH_IN_NUMBERS_CONTENT.kickerLabel} />

          <RevealText
            key={`numbers-h2-${locale}`}
            id="simah-numbers-heading"
            as="h2"
            variant="headline"
            delay={0.12}
            className={`mt-4 text-[#f5f2f4] text-balance ${
              isArabic
                ? 'ar-heading text-[clamp(2.05rem,3.8vw,3.35rem)]'
                : 'font-display text-[clamp(1.95rem,3.6vw,3.15rem)] leading-[1.12] font-semibold tracking-tight'
            }`}
          >
            {isArabic ? (
              <>
                وراء كل رقم…{' '}
                <span className="ar-display-swash text-[#f6cf78]">أثر</span>{' '}
                يستحق أن يُروى
              </>
            ) : (
              SIMAH_IN_NUMBERS_CONTENT.headline.en
            )}
          </RevealText>
        </div>

        {/* Connected Dimensional Spatial Constellation */}
        <div className="relative mt-16 sm:mt-24">
          {/* Desktop orbital horizon spline connecting all four stations across 3D depth */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1200 920"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 hidden h-full w-full md:block"
          >
            <defs>
              <linearGradient
                id="simah-numbers-arc-base"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#d8a234" stopOpacity="0.18" />
                <stop offset="48%" stopColor="#d794c1" stopOpacity="0.24" />
                <stop offset="100%" stopColor="#972587" stopOpacity="0.18" />
              </linearGradient>
              <linearGradient
                id="simah-numbers-arc-active"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#f6cf78" stopOpacity="0.72" />
                <stop offset="55%" stopColor="#d794c1" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#d8a234" stopOpacity="0.72" />
              </linearGradient>
            </defs>

            <path
              d={
                isArabic
                  ? 'M 940 70 C 860 220, 320 210, 290 340 C 260 470, 880 480, 910 610 C 940 740, 360 760, 290 870'
                  : 'M 260 70 C 340 220, 880 210, 910 340 C 940 470, 320 480, 290 610 C 260 740, 840 760, 910 870'
              }
              fill="none"
              stroke="url(#simah-numbers-arc-base)"
              strokeWidth="1"
            />
            <path
              d={
                isArabic
                  ? 'M 940 70 C 860 220, 320 210, 290 340 C 260 470, 880 480, 910 610 C 940 740, 360 760, 290 870'
                  : 'M 260 70 C 340 220, 880 210, 910 340 C 940 470, 320 480, 290 610 C 260 740, 840 760, 910 870'
              }
              fill="none"
              stroke="url(#simah-numbers-arc-active)"
              strokeWidth="1.5"
              pathLength={1}
              strokeDasharray="1"
              strokeDashoffset={Math.max(
                0,
                1 - (focusedIndex + 1) / SIMAH_IN_NUMBERS_CONTENT.items.length,
              )}
              className="transition-[stroke-dashoffset] duration-700 ease-out"
            />
          </svg>

          {/* Mobile vertical spatial meridian spine */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-4 bottom-4 start-3 w-px bg-gradient-to-b from-[#d8a234]/45 via-[#972587]/40 to-transparent md:hidden"
          />

          <div className="flex flex-col gap-16 md:gap-20">
            {SIMAH_IN_NUMBERS_CONTENT.items.map((item, idx) => {
              const isFocused = focusedIndex === idx;
              const placement = STATION_GRID_PLACEMENTS[idx];
              const fullStatement = `${item.prefix}${item.targetValue} ${item.headline[locale]}`;

              return (
                <div
                  key={`${item.id}-${locale}`}
                  className="grid grid-cols-1 items-center md:grid-cols-12"
                >
                  {/* Outer article dedicated purely to GSAP reveal without CSS transition interference */}
                  <article
                    ref={(el) => {
                      stationRefs.current[idx] = el;
                    }}
                    data-number-index={idx}
                    dir={isArabic ? 'rtl' : 'ltr'}
                    onMouseEnter={() => setHoveredIndex(idx)}
                    onMouseLeave={() =>
                      setHoveredIndex((curr) => (curr === idx ? null : curr))
                    }
                    onFocus={() => setHoveredIndex(idx)}
                    onBlur={() =>
                      setHoveredIndex((curr) => (curr === idx ? null : curr))
                    }
                    className={`group relative ps-9 md:ps-0 ${placement}`}
                  >
                    {/* Inner wrapper owns smooth focus-state opacity & volumetric contrast */}
                    <div
                      className={`relative transition-opacity duration-500 ${
                        isFocused ? 'opacity-100' : 'opacity-78 hover:opacity-95'
                      }`}
                    >
                      {/* Unboxed radial dark contrast scrim + subtle brand aura behind text */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -inset-x-10 -inset-y-6 -z-10 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(6,5,9,0.78)_0%,rgba(6,5,9,0.42)_54%,transparent_80%)]"
                      />
                      <div
                        aria-hidden="true"
                        className={`pointer-events-none absolute -inset-x-8 -inset-y-6 -z-10 rounded-full blur-3xl transition-opacity duration-700 ${
                          isFocused ? 'opacity-100' : 'opacity-30'
                        }`}
                        style={{
                          background: `radial-gradient(ellipse at 45% 45%, ${item.accentHex}29 0%, rgba(151,37,135,0.16) 45%, transparent 74%)`,
                        }}
                      />

                      {/* Mobile orbital node marker */}
                      <span
                        aria-hidden="true"
                        className={`absolute top-7 -start-7 h-2.5 w-2.5 rotate-45 border transition-all duration-500 md:hidden ${
                          isFocused
                            ? 'scale-125 border-[#f6cf78] bg-[#d8a234]'
                            : 'border-[#d8a234]/55 bg-[#09070e]'
                        }`}
                      />

                      <div className="relative flex flex-col gap-3">
                        {/* Top subtle spatial index & orbital node */}
                        <div className="flex items-center gap-3">
                          <span
                            aria-hidden="true"
                            className={`hidden h-2.5 w-2.5 rotate-45 border transition-all duration-500 md:inline-block ${
                              isFocused
                                ? 'scale-125 border-[#f6cf78] bg-[#d8a234] shadow-[0_0_16px_rgba(216,162,52,0.75)]'
                                : 'border-white/30 bg-[#09070e]'
                            }`}
                          />
                          <span
                            className={`latin-meta font-display text-xs font-medium tracking-[0.22em] tabular-nums transition-colors duration-500 ${
                              isFocused ? 'text-[#f6cf78]' : 'text-[#8d8290]'
                            }`}
                          >
                            {item.index}
                          </span>
                          <span
                            aria-hidden="true"
                            className={`h-px max-w-[140px] flex-1 ${
                              isArabic
                                ? 'bg-gradient-to-l from-[#d8a234]/55 via-white/15 to-transparent'
                                : 'bg-gradient-to-r from-[#d8a234]/55 via-white/15 to-transparent'
                            } transition-transform duration-700`}
                            style={{
                              transformOrigin: isArabic
                                ? 'right center'
                                : 'left center',
                              transform: `scaleX(${isFocused ? 1 : 0.45})`,
                            }}
                          />
                        </div>

                        {/* Dimensional Layered Numeral + Headline Lockup */}
                        <div className="relative flex flex-col items-start gap-2 sm:flex-row sm:items-end sm:gap-6">
                          <div className="relative inline-block select-none">
                            {/* Recessed extruded depth echo plane */}
                            <bdi
                              dir="ltr"
                              aria-hidden="true"
                              className="latin-meta pointer-events-none absolute top-1.5 -start-2 font-display text-[clamp(4.25rem,8.4vw,6.85rem)] leading-[0.92] font-semibold tracking-[-0.03em] text-transparent tabular-nums transition-opacity duration-500"
                              style={{
                                WebkitTextStroke: isFocused
                                  ? '1px rgba(216, 162, 52, 0.36)'
                                  : '1px rgba(215, 148, 193, 0.18)',
                              }}
                            >
                              <span
                                ref={(el) => {
                                  counterEchoRefs.current[idx] = el;
                                }}
                                className="inline-block will-change-transform"
                              >
                                {`${item.prefix}0`}
                              </span>
                            </bdi>

                            {/* Primary lit sculptural numeral */}
                            <bdi
                              dir="ltr"
                              aria-hidden="true"
                              className={`latin-meta relative block font-display text-[clamp(4.25rem,8.4vw,6.85rem)] leading-[0.92] font-semibold tracking-[-0.03em] tabular-nums transition-all duration-500 ${
                                isFocused
                                  ? 'bg-gradient-to-b from-[#fff8e6] via-[#f6cf78] to-[#d8a234] bg-clip-text text-transparent drop-shadow-[0_12px_32px_rgba(216,162,52,0.22)]'
                                  : 'text-[#eae4eb]/88'
                              }`}
                            >
                              <span
                                ref={(el) => {
                                  counterFaceRefs.current[idx] = el;
                                }}
                              >
                                {`${item.prefix}0`}
                              </span>
                            </bdi>
                          </div>

                          {/* Semantic accessible headline + visual unit anchor */}
                          <div className="pb-1.5">
                            <h3
                              aria-label={fullStatement}
                              className={`transition-colors duration-500 ${
                                isArabic
                                  ? 'ar-heading text-[clamp(1.45rem,2.3vw,1.95rem)]'
                                  : 'font-display text-xl font-semibold sm:text-2xl'
                              } ${isFocused ? 'text-[#f5f2f4]' : 'text-[#dfdcdd]'}`}
                            >
                              <span className="sr-only">{fullStatement}</span>
                              <span aria-hidden="true">
                                {item.headline[locale]}
                              </span>
                            </h3>

                            <p
                              className={`mt-2 max-w-[38ch] transition-colors duration-500 ${
                                isArabic
                                  ? 'ar-body text-[0.9375rem] leading-[1.82]'
                                  : 'text-sm leading-relaxed sm:text-[0.9375rem]'
                              } ${isFocused ? 'text-[#dfdcdd]' : 'text-[#b8adb9]'}`}
                            >
                              {item.description[locale]}
                            </p>
                            {item.id === 'clients-projects' && (
                              <button className="min-h-11 text-[#f6cf78] hover:underline" onClick={onOpenClients}>
                                تعرّف إلى عملائنا ←
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
