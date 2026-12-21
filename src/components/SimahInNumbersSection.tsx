import { type LucideIcon, Award, Handshake, Layers, BriefcaseBusiness, UsersRound } from 'lucide-react';
import { MethodArc } from './MethodArc';
import { MethodCard } from './MethodSteps';
import { SectionLabel } from './SectionLabel';
import gsap from 'gsap';
import { SectionStars } from './TestimonialParticles';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { SIMAH_IN_NUMBERS_CONTENT } from '../config/siteContent';
import { Locale } from '../config/universeData';
import { RevealText } from './RevealText';

const milestoneIcons: Record<string, LucideIcon> = {
  'years-experience': Award,
  clients: Handshake,
  projects: Layers,
  'industries-sectors': BriefcaseBusiness,
  specialists: UsersRound,
};

interface SimahInNumbersSectionProps {
  locale: Locale;
  onOpenClients: () => void;
}

export function SimahInNumbersSection({ locale, onOpenClients }: SimahInNumbersSectionProps) {
  const isArabic = locale === 'ar';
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

    if (prefersReducedMotion) {
      items.forEach((item, idx) => {
        const text = String(item.targetValue);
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

    const visible = new Set<number>();
    const motionTweens: Array<gsap.core.Tween | null> = items.map(() => null);
    const countTweens: Array<gsap.core.Tween | null> = items.map(() => null);
    const counterStates = items.map(() => ({ val: 0 }));

    const setZeroState = (idx: number) => {
      const stationEl = stationRefs.current[idx];
      const faceEl = counterFaceRefs.current[idx];
      if (!stationEl || !faceEl) return;

      motionTweens[idx]?.kill();
      countTweens[idx]?.kill();
      motionTweens[idx] = null;
      countTweens[idx] = null;
      counterStates[idx].val = 0;

      faceEl.textContent = '0';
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

    const revealCard = (idx: number, stationEl: HTMLElement, delaySec: number) => {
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
    };

    const playReveal = (idx: number, delaySec: number) => {
      const item = items[idx];
      const stationEl = stationRefs.current[idx];
      const faceEl = counterFaceRefs.current[idx];
      if (!stationEl || !faceEl) return;

      countTweens[idx]?.kill();

      counterStates[idx].val = 0;
      faceEl.textContent = '0';

      // Replay the number on every visit, but reveal the card only once.
      if (!motionTweens[idx] && !stationEl.dataset.revealed) {
        revealCard(idx, stationEl, delaySec);
      }

      countTweens[idx] = gsap.to(counterStates[idx], {
        val: item.targetValue,
        duration: item.targetValue >= 100 ? 1.08 : 0.88,
        delay: delaySec + 0.04,
        ease: 'power3.out',
        onUpdate: () => {
          const txt = String(Math.round(counterStates[idx].val));
          faceEl.textContent = txt;
        },
        onComplete: () => {
          const finalTxt = String(item.targetValue);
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

          let delay = 0;
          for (const entry of sorted) {
            const idx = Number((entry.target as HTMLElement).dataset.numberIndex);
            if (!entry.isIntersecting) {
              visible.delete(idx);
              continue;
            }
            if (entry.intersectionRatio < 0.25 || visible.has(idx)) continue;
            visible.add(idx);
            playReveal(idx, delay);
            delay += 0.12;
          }
        },
        { threshold: [0, 0.25] },
      );

      stationRefs.current.forEach((el) => {
        // Observe the stationary row so the entrance transform cannot retrigger counting.
        if (el?.parentElement) revealObserver?.observe(el.parentElement);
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

        <ol className="method-list numbers-list" dir={isArabic ? 'rtl' : 'ltr'} role="list">
          {SIMAH_IN_NUMBERS_CONTENT.items.map((item, idx, items) => {
            const Icon = milestoneIcons[item.id] ?? Award;
            return (
              <li key={item.id}>
                {idx < items.length - 1 && <MethodArc complete={idx < activeIndex} />}
                <div className="method-step" data-number-index={idx}
                  onPointerEnter={event => { if (event.pointerType === 'mouse') setHoveredIndex(idx); }}
                  onPointerLeave={() => setHoveredIndex(null)}>
                  <div data-number-index={idx} ref={el => { stationRefs.current[idx] = el; }}>
                    <MethodCard active={idx === focusedIndex} icon={Icon} title={item.headline[locale]}
                      description={item.description[locale]} number={
                      <bdi dir="ltr" className="font-display tabular-nums" data-digits={String(item.targetValue).length}>
                        <span className="sr-only">{item.prefix}{item.targetValue}</span>
                        <span aria-hidden="true" className="number-prefix">{item.prefix}</span>
                        <span aria-hidden="true" ref={el => { counterFaceRefs.current[idx] = el; }}>0</span>
                      </bdi>
                      }>
                        {item.id === 'clients' && (
                          <button type="button" className="min-h-11 text-[#f6cf78] hover:underline" onClick={onOpenClients}>
                            {isArabic ? 'تعرّف إلى عملائنا ←' : 'Meet our clients →'}
                          </button>
                        )}
                    </MethodCard>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
