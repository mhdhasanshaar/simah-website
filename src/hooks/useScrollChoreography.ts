import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useState } from 'react';
import { exhibitionProgress } from '../config/selectedWorksData';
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
  const [agencyStage, setAgencyStage] = useState<number | null>(null);
  const [activeSection, setActiveSection] = useState<SectionId>('hero');
  const [sceneDepth, setSceneDepth] = useState(0);
  const [galleryBlend, setGalleryBlend] = useState(0);
  const [galleryProgress, setGalleryProgress] = useState(0);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    setGalleryBlend(0);
    setGalleryProgress(0);
    setSceneDepth(0);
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
          setScrollProgress(prefersReducedMotion ? (p >= .72 ? .75 : 0) : p);
        };
        ScrollTrigger.create({
          start: 0,
          end: 'max',
          onRefresh: trigger => {
            const bounds = (el: HTMLElement) => ({ top: top(el), height: el.offsetHeight });
            stops = homeScrollStops(
              bounds(about), bounds(numbers), chapters.map(bounds), bounds(journeyEnd),
              top(contactEl), trigger.end, window.innerHeight, chapters[0].offsetWidth > window.innerWidth * .6,
            );
            update(trigger);
          },
          onUpdate: update,
        });
      } else if (heroEl) {
        const updateHero = (trigger: ScrollTrigger) => setScrollProgress(trigger.progress);
        ScrollTrigger.create({
          trigger: heroEl, start: 'top top', end: 'bottom 40%',
          onUpdate: updateHero, onRefresh: updateHero,
        });
        if (!home && root.dataset.world !== 'agency') {
          const trackDepth = (trigger: ScrollTrigger) => setSceneDepth(Math.round(trigger.progress * 500) / 500);
          ScrollTrigger.create({ start: 0, end: 'max', onUpdate: trackDepth, onRefresh: trackDepth });
        }
      }

      // Cross to the free column while the agency card enters, then fly the mark into the header as services approach.
      if (root.dataset.world === 'agency' && about) {
        const updateStage = (trigger: ScrollTrigger) => {
          if (window.innerWidth < 1024) {
            setAgencyStage(null);
            return;
          }
          const height = window.innerHeight;
          const distance = trigger.scroll() - trigger.start;
          const span = trigger.end - trigger.start;
          const dock = Math.min(height * .82, span * .52);
          const dockStart = span - dock;
          const crossing = Math.min(height * .72, dockStart * .86);
          // Keep the sculpture beside the copy until the bottom of the card is visible.
          const stage = .8 * gsap.utils.clamp(0, 1, distance / crossing)
            + .2 * gsap.utils.clamp(0, 1, (distance - crossing) / (dockStart - crossing))
            + gsap.utils.clamp(0, 1, (distance - dockStart) / dock);
          setAgencyStage(Math.round(stage * 500) / 500);
        };
        ScrollTrigger.create({
          trigger: about,
          start: 'top 90%',
          end: 'bottom 25%',
          onRefresh: updateStage,
          onUpdate: updateStage,
        });
      }

      // Keep entry, the pinned walk and exit independent of the next section.
      const runwayEl = worksEl?.querySelector<HTMLElement>('[data-gallery-count]');
      const stage = runwayEl?.querySelector<HTMLElement>('.gallery-stage');
      const intro = worksEl?.querySelector<HTMLElement>('.gallery-intro');
      if (runwayEl && stage && intro) {
        let start = 0, runway = 0, height = 1, introHeight = 0;
        const count = Number(runwayEl.dataset.galleryCount);
        const update = (trigger: ScrollTrigger) => {
          const y = trigger.scroll() - start;
          const {blend, progress} = exhibitionProgress(y, runway, height, count);
          // Move the title through the same approach as the camera, in both directions.
          const travel = gsap.utils.clamp(-1, 1, (y + introHeight) / height);
          intro.style.setProperty('--travel', String(travel));
          setGalleryBlend(blend);
          setGalleryProgress(progress);
          const before = gsap.utils.clamp(0, 1, (y + start) / Math.max(1, start));
          const after = gsap.utils.clamp(0, 1, (y - runway) / Math.max(1, trigger.end - start - runway));
          setSceneDepth(before + after);
        };
        ScrollTrigger.create({
          start: 0, end: 'max',
          onRefresh: trigger => {
            height = stage.offsetHeight;
            introHeight = intro.offsetHeight;
            runway = runwayEl.offsetHeight - height;
            start = runwayEl.getBoundingClientRect().top + trigger.scroll();
            update(trigger);
          },
          onUpdate: update,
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
            'main section h2, [data-reveal="body"], .world-about p, .world-method li p, #our-clients p, .world-journal article, .studio-strip'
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

        // Keep the entrance on the outer item so pointer tilt remains independent.
        for (const frame of root.querySelectorAll<HTMLElement>('[data-reveal="studio-frame"]')) {
          scheduleReveal(
            frame, frame,
            { transformPerspective: 900, rotationY: isRtl ? -38 : 38, y: 68, z: -100, opacity: 0 },
            { rotationY: 0, y: 0, z: 0, opacity: 1, duration: .95,
              delay: Number(frame.dataset.revealDelay), ease: 'power3.out' },
            false,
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

        // Start each column once its heading is clear of the lower edge.
        const footerLinks = contactEl?.querySelector<HTMLElement>('.footer-links');
        if (footerLinks) {
          const columns = Array.from(footerLinks.children);
          const media = gsap.matchMedia();
          media.add({ desktop: '(min-width: 1024px)', stacked: '(max-width: 1023px)' }, context => {
            const timelines = columns.map((column, index) => {
              const items = column.matches('nav')
                ? column.querySelectorAll('h3, li')
                : column.children;
              // Small screens pair navigation with divisions on the same row.
              const delay = context.conditions?.desktop ? index * 0.23 : index === columns.length - 1 ? 0.2 : 0;
              return gsap.timeline({
                scrollTrigger: {
                  trigger: column,
                  start: 'top 83%',
                  toggleActions: 'play none none reverse',
                },
              }).fromTo(Array.from(items),
                { y: 30, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.62, stagger: 0.11, ease: 'power2.out' },
                delay,
              );
            });
            const onFocus = (event: FocusEvent) => {
              const index = columns.findIndex(column => column.contains(event.target as Node));
              if (index >= 0) timelines[index].progress(1);
            };
            footerLinks.addEventListener('focusin', onFocus);
            return () => footerLinks.removeEventListener('focusin', onFocus);
          });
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

  return { scrollProgress, agencyStage, sceneDepth, activeSection, galleryBlend, galleryProgress };
}
