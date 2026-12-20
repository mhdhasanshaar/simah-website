import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useState } from 'react';
import { SectionId } from '../config/siteContent';
import { homeScrollStops, progressAtScroll, WORLD_ROUTE, type ScrollStop } from '../config/scrollChoreography';
import { Locale } from '../config/universeData';

gsap.registerPlugin(ScrollTrigger);

interface UseScrollChoreographyOptions {
  rootRef: React.RefObject<HTMLElement | null>;
  locale: Locale;
  inspectMode: boolean;
  galleryRefreshKey?: string;
}

export function useScrollChoreography({
  rootRef,
  locale,
  inspectMode,
  galleryRefreshKey = 'all',
}: UseScrollChoreographyOptions) {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState<SectionId>('hero');
  const [galleryBlend, setGalleryBlend] = useState(0);
  const [galleryProgress, setGalleryProgress] = useState(0);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    setGalleryBlend(0);
    setGalleryProgress(0);
    if (window.scrollY < 2) {
      setActiveSection('hero');
      setScrollProgress(0);
    }
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const revealObservers: IntersectionObserver[] = [];
    const revealCleanups: Array<() => void> = [];

    const ctx = gsap.context(() => {
      const heroEl = root.querySelector<HTMLElement>('[data-section="hero"]');
      const servicesEl = root.querySelector<HTMLElement>(
        '[data-section="our-services"]',
      );
      const journeyEnd = servicesEl ?? root.querySelector<HTMLElement>('#our-worlds, #division-journal');
      const worksEl = root.querySelector<HTMLElement>(
        '[data-section="selected-works"]',
      );
      const contactEl = root.querySelector<HTMLElement>(
        '[data-section="lets-create"]',
      );

      const home = root.dataset.world === 'home';
      const about = root.querySelector<HTMLElement>('#who-we-are');
      const numbers = root.querySelector<HTMLElement>('#simah-in-numbers');
      const chapters = Array.from(root.querySelectorAll<HTMLElement>('[data-world-chapter]'));

      if (home && about && numbers && journeyEnd && contactEl && chapters.length === WORLD_ROUTE.length) {
        // Read layout only on refresh. Card reveal transforms must not move the stops.
        const top = (el: HTMLElement) => {
          let y = 0;
          for (let node: HTMLElement | null = el; node; node = node.offsetParent as HTMLElement | null) {
            y += node.offsetTop;
          }
          return y;
        };
        let stops: ScrollStop[] = [];
        const update = (trigger: ScrollTrigger) => {
          if (!stops.length) return;
          const p = progressAtScroll(stops, trigger.scroll());
          setScrollProgress(prefersReducedMotion ? 0 : p);
        };
        ScrollTrigger.create({
          start: 0,
          end: 'max',
          onRefresh: trigger => {
            const bounds = (el: HTMLElement) => ({ top: top(el), height: el.offsetHeight });
            stops = homeScrollStops(
              bounds(about), bounds(numbers), chapters.map(bounds), bounds(journeyEnd),
              top(contactEl), trigger.end, window.innerHeight, window.innerWidth < 1024,
            );
            update(trigger);
          },
          onUpdate: update,
        });
      } else if (heroEl && journeyEnd) {
        ScrollTrigger.create({
          trigger: heroEl,
          endTrigger: journeyEnd,
          start: 'top top',
          end: 'bottom 45%',
          onUpdate: (self) => {
            const next = Math.round(self.progress * 0.78 * 500) / 500;
            setScrollProgress((prev) =>
              Math.abs(prev - next) >= 0.002 ? next : prev,
            );
          },
        });
      }

      // 2. Trailing universe return behind Typography Specimen & Let's Create
      if (contactEl && !home) {
        ScrollTrigger.create({
          trigger: contactEl,
          start: 'top 90%',
          end: 'bottom bottom',
          onUpdate: (self) => {
            const next =
              Math.round((0.84 + self.progress * 0.16) * 500) / 500;
            setScrollProgress((prev) =>
              Math.abs(prev - next) >= 0.002 ? next : prev,
            );
          },
        });
      }

      // 3. Dedicated Selected Works dimension portal blend + corridor scroll walk
      if (worksEl) {
        ScrollTrigger.create({
          trigger: worksEl,
          start: 'top 72%',
          end: 'bottom 8%',
          onUpdate: (self) => {
            // Reserve the first screen approach for the heading. The camera
            // only starts walking once the sticky stage reaches the top.
            const distance = self.end - self.start;
            const enter = window.innerHeight * .72;
            const exit = window.innerHeight * .52;
            const travelled = self.progress * distance;
            const blend = Math.min(1, travelled / enter, (distance - travelled) / exit);
            setGalleryBlend(Math.round(blend * 500) / 500);

            const walkSpan = Math.max(1, distance - enter - exit * .65);
            const walkClamped = Math.max(0, Math.min(1, (travelled - enter) / walkSpan));
            const roundedWalk = Math.round(walkClamped * 500) / 500;
            setGalleryProgress((prev) =>
              Math.abs(prev - roundedWalk) >= 0.002 ? roundedWalk : prev,
            );
          },
          onLeave: () => setGalleryBlend(0),
          onLeaveBack: () => {
            setGalleryBlend(0);
            setGalleryProgress(0);
          },
        });
      }

      // Active section tracker for top navigation underline
      const sections = gsap.utils.toArray<HTMLElement>('[data-section]', root);
      for (const sec of sections) {
        const secId = sec.dataset.section as SectionId | undefined;
        if (!secId) continue;
        ScrollTrigger.create({
          trigger: sec,
          start: 'top 45%',
          end: 'bottom 45%',
          onEnter: () => setActiveSection(secId),
          onEnterBack: () => setActiveSection(secId),
          onRefresh: self => {
            if (self.isActive) setActiveSection(secId);
          },
        });
      }

      if (!prefersReducedMotion) {
        const isRtl = locale === 'ar';
        for (const light of root.querySelectorAll<SVGPathElement>('[data-orbit-light]')) {
          gsap.fromTo(light, { strokeDashoffset: 0.24 }, {
            strokeDashoffset: -1,
            ease: 'none',
            scrollTrigger: { trigger: light.ownerSVGElement, start: 'top bottom', end: 'bottom top', scrub: true },
          });
        }

        // Existing SplitText blocks own their line animation. Reveal other
        // editorial blocks intact so Arabic shaping and reading order survive.
        if ('IntersectionObserver' in window) {
          const focusObserver = new IntersectionObserver(entries => {
            for (const entry of entries) {
              if (!entry.isIntersecting) continue;
              entry.target.classList.replace('simah-focus-pending', 'simah-focus-in');
              focusObserver.unobserve(entry.target);
            }
          }, {rootMargin: '0px 0px -3% 0px'});
          const blocks = root.querySelectorAll(
            'main section h2, [data-reveal="body"], .world-about p, .world-method li p, #our-clients p'
          );
          for (const el of blocks) {
            if (el.closest('[data-reveal-lines], .simah-focus-in, [data-reveal-item]')) continue;
            el.classList.add('simah-focus-pending');
            focusObserver.observe(el);
          }
          revealCleanups.push(() => blocks.forEach(el => el.classList.remove('simah-focus-pending')));
          revealObservers.push(focusObserver);
        }

        const scheduleReveal = (
          targetsOrResolver:
            | HTMLElement
            | HTMLElement[]
            | (() => HTMLElement[]),
          triggerEl: HTMLElement,
          fromVars: gsap.TweenVars,
          toVars: gsap.TweenVars,
          isMountOnly: boolean,
        ) => {
          const resolveTargets = () =>
            typeof targetsOrResolver === 'function'
              ? targetsOrResolver()
              : targetsOrResolver;

          let activeTween: gsap.core.Tween | null = null;

          const play = () => {
            const targets = resolveTargets();
            if (Array.isArray(targets) && targets.length === 0) return;
            activeTween?.kill();
            gsap.killTweensOf(targets);
            activeTween = gsap.fromTo(targets, fromVars, {
              ...toVars,
              overwrite: true,
            });
          };

          revealCleanups.push(() => {
            activeTween?.kill();
            activeTween = null;
          });

          if (isMountOnly) {
            play();
            return;
          }

          const reset = () => {
            const targets = resolveTargets();
            if (Array.isArray(targets) && targets.length === 0) return;
            activeTween?.kill();
            activeTween = null;
            gsap.killTweensOf(targets);
            gsap.set(targets, fromVars);
          };

          gsap.set(resolveTargets(), fromVars);

          let isVisible = false;
          const observer = new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              if (!entry) return;
              if (entry.isIntersecting) {
                if (!isVisible) {
                  isVisible = true;
                  play();
                  if (home) observer.unobserve(triggerEl);
                }
              } else {
                isVisible = false;
                reset();
              }
            },
            {
              rootMargin: triggerEl.hasAttribute('data-world-chapter') ? '15% 0px' : '-1% 0px -4% 0px',
              threshold: 0,
            },
          );

          observer.observe(triggerEl);
          revealObservers.push(observer);
        };

        // Kicker headers: gentle upward fade + subtle hairline draw
        const kickers = gsap.utils.toArray<HTMLElement>(
          '[data-reveal="kicker"]',
          root,
        );
        for (const el of kickers) {
          const isMount = el.dataset.revealTrigger === 'mount';
          const delay = Number(el.dataset.revealDelay || 0);
          const hairline = el.querySelector<HTMLElement>('[data-reveal-line]');

          if (hairline) {
            scheduleReveal(
              hairline,
              el,
              {
                scaleX: 0,
                opacity: 0,
                transformOrigin: isRtl ? 'right center' : 'left center',
              },
              {
                scaleX: 1,
                opacity: 1,
                duration: 0.56,
                delay,
                ease: 'power2.out',
              },
              isMount,
            );
          }

          scheduleReveal(
            el,
            el,
            { y: 22, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.66,
              delay,
              ease: 'power3.out',
              onComplete: () => {
                el.dataset.revealed = '1';
              },
            },
            isMount,
          );
        }

        // Architectural backdrop panels (settle quickly so inner text progression shines)
        const surfaces = gsap.utils.toArray<HTMLElement>(
          '[data-reveal="surface"]',
          root,
        );
        for (const el of surfaces) {
          const delay = Number(el.dataset.revealDelay || 0);
          scheduleReveal(
            el,
            el,
            { y: 22, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.58,
              delay,
              ease: 'power2.out',
              onComplete: () => {
                el.dataset.revealed = '1';
              },
            },
            el.dataset.revealTrigger === 'mount',
          );
        }

        // Cards & Division Chapters
        const cards = gsap.utils.toArray<HTMLElement>(
          '[data-reveal="card"]',
          root,
        );
        for (const el of cards) {
          const delay = Number(el.dataset.revealDelay || 0);
          scheduleReveal(
            el,
            el,
            { y: 36, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.82,
              delay,
              ease: 'power3.out',
              onComplete: () => {
                el.dataset.revealed = '1';
              },
            },
            el.dataset.revealTrigger === 'mount',
          );
        }

        // Media / Images: gentle upward fade
        const mediaEls = gsap.utils.toArray<HTMLElement>(
          '[data-reveal="media"]',
          root,
        );
        for (const el of mediaEls) {
          const delay = Number(el.dataset.revealDelay || 0);
          scheduleReveal(
            el,
            el,
            { y: 30, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.82,
              delay,
              ease: 'power3.out',
              onComplete: () => {
                el.dataset.revealed = '1';
              },
            },
            el.dataset.revealTrigger === 'mount',
          );
        }

        // Interactive Controls & CTA clusters
        const controls = gsap.utils.toArray<HTMLElement>(
          '[data-reveal="controls"]',
          root,
        );
        for (const el of controls) {
          const delay = Number(el.dataset.revealDelay || 0);
          scheduleReveal(
            el,
            el,
            { y: 26, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.68,
              delay,
              ease: 'power3.out',
              onComplete: () => {
                el.dataset.revealed = '1';
              },
            },
            el.dataset.revealTrigger === 'mount',
          );
        }

        // Secondary metadata & quiet footers
        const metas = gsap.utils.toArray<HTMLElement>(
          '[data-reveal="meta"]',
          root,
        );
        for (const el of metas) {
          const delay = Number(el.dataset.revealDelay || 0);
          scheduleReveal(
            el,
            el,
            { y: 20, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.66,
              delay,
              ease: 'power2.out',
              onComplete: () => {
                el.dataset.revealed = '1';
              },
            },
            el.dataset.revealTrigger === 'mount',
          );
        }

        // Subtle ambient decorative particles & glows
        const ambients = gsap.utils.toArray<HTMLElement>(
          '[data-reveal="ambient"]',
          root,
        );
        for (const el of ambients) {
          scheduleReveal(
            el,
            el,
            { opacity: 0 },
            {
              opacity: 1,
              duration: 0.9,
              ease: 'power1.out',
              onComplete: () => {
                el.dataset.revealed = '1';
              },
            },
            el.dataset.revealTrigger === 'mount',
          );
        }

        // Staggered item groups (discipline grids, deliverable lists, card groups)
        const groups = gsap.utils.toArray<HTMLElement>(
          '[data-reveal-group]',
          root,
        );
        for (const group of groups) {
          const getItems = () =>
            Array.from(
              group.querySelectorAll<HTMLElement>('[data-reveal-item]'),
            );
          if (!getItems().length) continue;

          const variant = group.dataset.revealGroup ?? 'list';
          const stagger = variant === 'cards' ? 0.14 : 0.075;
          const duration = variant === 'cards' ? 0.82 : 0.66;
          const startY = variant === 'cards' ? 38 : 26;
          const delay = Number(group.dataset.revealDelay || 0);

          scheduleReveal(
            getItems,
            group,
            { y: startY, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration,
              stagger,
              delay,
              ease: 'power3.out',
              onComplete: () => {
                group.dataset.revealed = '1';
              },
            },
            group.dataset.revealTrigger === 'mount',
          );
        }

        const parallaxItems = gsap.utils.toArray<HTMLElement>(
          '[data-parallax="soft"]',
          root,
        );
        for (const item of parallaxItems) {
          gsap.fromTo(
            item,
            { y: 24 },
            {
              y: -24,
              ease: 'none',
              scrollTrigger: {
                trigger: item,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.6,
              },
            },
          );
        }
      }
    }, root);

    // The mobile service preview, FAQ and inquiry review can resize the page after load.
    let height = root.offsetHeight;
    let resizeTimer = 0;
    const observer = new ResizeObserver(() => {
      if (root.offsetHeight === height) return;
      height = root.offsetHeight;
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => ScrollTrigger.refresh(), 160);
    });
    observer.observe(root);

    const refreshId = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 120);

    return () => {
      observer.disconnect();
      window.clearTimeout(resizeTimer);
      window.clearTimeout(refreshId);
      for (const observer of revealObservers) {
        observer.disconnect();
      }
      for (const cleanup of revealCleanups) {
        cleanup();
      }
      ctx.revert();
    };
  }, [rootRef, locale, inspectMode, galleryRefreshKey]);

  return { scrollProgress, activeSection, galleryBlend, galleryProgress };
}
