import { SectionLabel } from './SectionLabel';
import gsap from 'gsap';
import { SectionStars } from './TestimonialParticles';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { SIMAH_IN_NUMBERS_CONTENT } from '../config/siteContent';
import { Locale } from '../config/universeData';
import { RevealText } from './RevealText';

interface SimahInNumbersSectionProps {
  locale: Locale;
  onOpenClients: () => void;
}

const STATION_GRID_PLACEMENTS = [
  'md:col-start-2 md:col-span-6',
  'md:col-start-6 md:col-span-6',
] as const;

export function SimahInNumbersSection({ locale, onOpenClients }: SimahInNumbersSectionProps) {
  const isArabic = locale === 'ar';
  const stationPath = isArabic
    ? 'M 940 70 C 860 180, 320 170, 290 270 S 880 370, 910 470 S 320 570, 290 670 S 880 770, 910 870'
    : 'M 260 70 C 340 180, 880 170, 910 270 S 320 370, 290 470 S 880 570, 910 670 S 320 770, 290 870';
  const sectionRef = useRef<HTMLElement | null>(null);
  const stationRefs = useRef<Array<HTMLElement | null>>([]);
  const counterFaceRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const focusedIndex = hoveredIndex ?? activeIndex;

  // Deterministic sequential reveal + smooth counting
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
    const counterStates = items.map(() => ({ val: 0 }));

    const setZeroState = (idx: number) => {
      const item = items[idx];
      const stationEl = stationRefs.current[idx];
      const faceEl = counterFaceRefs.current[idx];
      if (!stationEl || !faceEl) return;

      motionTweens[idx]?.kill();
      countTweens[idx]?.kill();
      motionTweens[idx] = null;
      countTweens[idx] = null;
      counterStates[idx].val = 0;

      const zeroText = formatToken(item.prefix, 0);
      faceEl.textContent = zeroText;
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
      if (!stationEl || !faceEl) return;

      motionTweens[idx]?.kill();
      countTweens[idx]?.kill();

      counterStates[idx].val = 0;
      const zeroText = formatToken(item.prefix, 0);
      faceEl.textContent = zeroText;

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
        },
        onComplete: () => {
          const finalTxt = formatToken(item.prefix, item.targetValue);
          faceEl.textContent = finalTxt;
          countTweens[idx] = null;
        },
      });
    };

    let revealObserver: IntersectionObserver | null = null;

    const ctx = gsap.context(() => {
      items.forEach((_, idx) => setZeroState(idx));

      // Single observer sorts simultaneous intersections in display order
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
            if (!entry.isIntersecting) continue;
            // Keep each counter stable after its first reveal.
            revealObserver?.unobserve(entry.target);
            playReveal(idx, (waveBaseMs - now) / 1000);
            waveBaseMs += 180;
            nextWaveSlotMs = waveBaseMs;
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
  }, [locale]);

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
        className="pointer-events-none absolute inset-0 backdrop-blur-[10px]"
      >
        <div className="absolute inset-0 bg-gradient-to-b from-[#160e21]/55 via-[#2b1533]/40 to-[#160e21]/55" />
        <SectionStars layout="numbers" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        {/* Editorial Threshold Header */}
        <div className="relative mx-auto max-w-3xl text-center">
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
          {/* Desktop path */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1200 920"
            preserveAspectRatio="none"
            style={{ maskImage: 'linear-gradient(transparent 8%, black 17%, black 85%, transparent 94%)' }}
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
              d={stationPath}
              fill="none"
              stroke="url(#simah-numbers-arc-base)"
              strokeWidth="1"
            />
            <path
              d={stationPath}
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

          <div className="flex flex-col gap-16 md:gap-20">
            {SIMAH_IN_NUMBERS_CONTENT.items.map((item, idx) => {
              const isFocused = focusedIndex === idx;
              const atEnd = idx % 2 === 1;
              const isLast = idx === SIMAH_IN_NUMBERS_CONTENT.items.length - 1;
              const nodeOffset = idx === 0 ? 1 : isLast ? 0 : 0.5;
              const mobilePath = [
                idx === 0 ? 'M0 50' : 'M50 0 C3 0 0 12 0 50',
                isLast ? '' : 'C0 88 3 100 50 100',
              ].join(' ');
              const placement = STATION_GRID_PLACEMENTS[idx % STATION_GRID_PLACEMENTS.length];
              const fullStatement = `${item.prefix}${item.targetValue} ${item.headline[locale]}`;

              return (
                <div
                  key={`${item.id}-${locale}`}
                  className="relative grid grid-cols-1 items-center md:grid-cols-12"
                  dir={isArabic ? 'rtl' : 'ltr'}
                >
                  {/* Adjacent curves meet halfway across the gap with a horizontal tangent. */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    style={{
                      maskImage: idx === 0
                        ? 'linear-gradient(transparent 50%, black 82%)'
                        : isLast ? 'linear-gradient(black 18%, transparent 50%)' : undefined,
                    }}
                    className={`pointer-events-none absolute inset-x-[5px] -top-8 h-[calc(100%+4rem)] w-[calc(100%-10px)] overflow-visible md:hidden ${atEnd === isArabic ? '' : '-scale-x-100'}`}
                    fill="none"
                  >
                    <path
                      d={mobilePath}
                      stroke="#d794c1"
                      strokeOpacity=".32"
                      strokeWidth="0.32"
                    />
                    <path
                      d={mobilePath}
                      stroke="#f6cf78"
                      strokeOpacity=".74"
                      strokeWidth="0.32"
                      pathLength={1}
                      strokeDasharray="1"
                      strokeDashoffset={isFocused ? nodeOffset : idx < focusedIndex ? 0 : 1}
                      className={`transition-[stroke-dashoffset] duration-300 motion-reduce:transition-none ${
                        isFocused ? 'delay-300 ease-out' : 'ease-in'
                      }`}
                    />
                  </svg>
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
                    className={`group relative max-md:w-[84%] ${atEnd ? 'max-md:justify-self-end max-md:pe-6 max-md:text-end' : 'max-md:ps-6'} ${placement}`}
                  >
                    {/* Numeral and headline */}
                    <div className={`relative flex flex-col gap-2 md:flex-row md:items-end md:gap-6 ${atEnd ? 'items-end' : 'items-start'}`}>
                      <div className="relative inline-block select-none">
                        <bdi
                          dir="ltr"
                          aria-hidden="true"
                          className={`latin-meta relative block font-display text-[clamp(4.25rem,8.4vw,6.85rem)] leading-[0.92] font-semibold tracking-[-0.03em] tabular-nums bg-gradient-to-b from-[#fff8e6] via-[#f6cf78] to-[#d8a234] bg-clip-text transition-[color,text-shadow] motion-reduce:transition-none duration-500 ${
                            isFocused
                              ? 'text-transparent [text-shadow:0_0_0.14em_#f6cf7866,0_0_0.42em_#d8a23480]'
                              : 'text-[#eae4eb] [text-shadow:none]'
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
                      <div className="pb-1.5 max-md:w-full">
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
                          className={`mt-2 md:max-w-[38ch] transition-colors duration-500 ${atEnd ? 'max-md:text-end!' : ''} ${
                            isArabic
                              ? 'ar-body text-[0.9375rem] leading-[1.82]'
                              : 'text-sm leading-relaxed sm:text-[0.9375rem]'
                          } ${isFocused ? 'text-[#dfdcdd]' : 'text-[#b8adb9]'}`}
                        >
                          {item.description[locale]}
                        </p>
                        {item.id === 'clients' && (
                          <button className="min-h-11 text-[#f6cf78] hover:underline" onClick={onOpenClients}>
                            تعرّف إلى عملائنا ←
                          </button>
                        )}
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
