import { OrbitLink } from './components/OrbitLink';
import {sitePath, siteUrl} from './sitePath';
import gsap from 'gsap';
import { directorPage, divisionPages, homePage, pageFor, stories } from './config/pages';
import { Suspense, lazy, useCallback, useLayoutEffect, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { BottomProgressiveBlur } from './components/BottomProgressiveBlur';
import { ClientsPageView } from './components/ClientsPageView';
import { ClientsSection } from './components/ClientsSection';
import { ClientTestimonialsSection } from './components/ClientTestimonialsSection';
import { FaqSection } from './components/FaqSection';
import './styles/hero.css';
import { WorldHero, WorldAbout, DirectorSection, Method } from './components/WorldPage';
import { WorldSections } from './components/WorldSections';
import { worlds, worldAt } from './config/pages';
import { SectionOrder } from './components/SectionLabel';
import { InspectionHud } from './components/InspectionHud';
import { LetsCreateSection } from './components/LetsCreateSection';
import { OurServicesSection } from './components/OurServicesSection';
import { OurWorldsSection } from './components/OurWorldsSection';
import { CareersView } from './components/CareersView';
import { CharterView } from './components/CharterView';
import { SelectedWorksSection } from './components/SelectedWorksSection';
import { SocialDesigns } from './components/SocialDesigns';
import { ServiceDetailView } from './components/ServiceDetailView';
import { SimahCrystalCursor } from './components/SimahCrystalCursor';
import {
  SimahDiamondSweep,
  SimahDiamondSweepHandle,
} from './components/SimahDiamondSweep';
import { SimahInNumbersSection } from './components/SimahInNumbersSection';
import { SiteHeader } from './components/SiteHeader';
import { MenuNavigation } from './components/SiteMenu';
const UniverseViewport = lazy(() => import('./components/UniverseViewport').then(module => ({ default: module.UniverseViewport })));
import { WhoWeAreSection } from './components/WhoWeAreSection';
import { StudioSection, WorksArchiveView } from './components/WorksArchiveView';
import { isClientsLocation } from './config/clientsData';
import { evaluateScrollCameraRig } from './config/scrollChoreography';
import {
  AGENCY_FILMS,
  SelectedWorkItem,
} from './config/selectedWorksData';
import {
  SectionId,
  getCatalogServiceByRoutePath,
} from './config/siteContent';
import {
  DivisionId,
  FocusTargetId,
  LightingPresetId,
  Locale,
} from './config/universeData';
import { useScrollChoreography } from './hooks/useScrollChoreography';

const VALID_TARGETS: FocusTargetId[] = [
  'universe',
  'core',
  'agency',
  'studio',
  'training',
  'podcast',
];

const VALID_LIGHTING: LightingPresetId[] = ['obsidian', 'chromatic', 'gallery'];

function archiveLocation() {
  const page = pageFor(sitePath());
  return window.location.hash === '#works-archive' || page.path.startsWith('/works/') || page.path === divisionPages.studio.path;
}

function readInitialTarget(): { target: FocusTargetId; startInInspect: boolean } {
  const param = new URLSearchParams(window.location.search).get('target');
  if (param && VALID_TARGETS.includes(param as FocusTargetId)) {
    return {
      target: param as FocusTargetId,
      startInInspect: param !== 'universe',
    };
  }
  return { target: 'universe', startInInspect: false };
}

function readInitialLighting(): LightingPresetId {
  const param = new URLSearchParams(window.location.search).get('lighting');
  if (param && VALID_LIGHTING.includes(param as LightingPresetId)) {
    return param as LightingPresetId;
  }
  return 'obsidian';
}

function focusSection(target: HTMLElement | null, block: ScrollLogicalPosition, behavior: ScrollBehavior = 'auto') {
  if (!target) return;
  target.tabIndex = -1;
  target.focus({preventScroll: true});
  target.scrollIntoView({behavior, block});
}

function prefersReducedMotionNow(motionEnabled: boolean): boolean {
  if (!motionEnabled) return true;
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function infoLocation(pathname: string, hash: string) {
  const path = pathname.replace(/\/+$/, '');
  if (path === '/careers') return 'careers';
  if (path === '/charter' || path === '/privacy-policy' || hash === '#charter' || hash === '#privacy-policy') return 'charter';
  return null;
}

const Director = lazy(() => import('./director/Director'));

export default function App() {
  if (pageFor(sitePath()) === directorPage) {
    return <Suspense fallback={<p role="status" className="p-8 text-center">جارٍ تجهيز الاستوديو…</p>}><Director /><SimahCrystalCursor /></Suspense>;
  }
  return <Site />;
}

function Site() {
  const [world,setWorld] = useState<DivisionId|null>(() => {
    const path = pageFor(sitePath()).path;
    if (history.state && 'parentWorld' in history.state) return history.state.parentWorld;
    return worldAt(path) ?? getCatalogServiceByRoutePath(path)?.divisionId ??
      stories.find(story => story.path === path)?.division ??
      (path === divisionPages.studio.path ? 'studio' : path === divisionPages.agency.path ? 'agency' : null);
  });
  const base = world ? worlds[world].path : '/';
  const [preparing, setPreparing] = useState(false);
  const finishSections = useCallback(() => setPreparing(false), []);
  useEffect(() => {
    if (!preparing) return;
    // Native hash links and keyboard jumps need their targets synchronously.
    const controller = new AbortController();
    const options = {signal: controller.signal, capture: true};
    const finish = () => flushSync(finishSections);
    window.addEventListener('click', event => {
      if (event.target instanceof Element && event.target.closest('a[href^="#"]')) finish();
    }, options);
    window.addEventListener('keydown', event => {
      if (['End', 'PageDown', 'Tab', ' '].includes(event.key)) finish();
    }, options);
    window.addEventListener('hashchange', finish, options);
    return () => controller.abort();
  }, [preparing, finishSections]);
  const [landing,setLanding] = useState(() => ({hash:location.hash,y:undefined as number|undefined}));
  useLayoutEffect(()=>{
    const section = document.getElementById(landing.hash.slice(1));
    if (landing.y !== undefined) {
      const restore = () => window.scrollTo({top:landing.y,behavior:'instant'});
      restore();
      // On Back the browser can still start a smooth trip to #our-worlds
      // after popstate. Keep the saved position within the pinned sequence.
      if (section?.closest('#our-worlds')) {
        const frame = requestAnimationFrame(restore);
        return () => cancelAnimationFrame(frame);
      }
    }
    else if (section) {
      section.scrollIntoView({behavior:'instant'});
      // Arabic font metrics can shift deep links after the initial layout.
      const controller = new AbortController();
      const cancel = () => controller.abort();
      for (const event of ['wheel','touchstart','pointerdown','keydown','hashchange']) {
        window.addEventListener(event, cancel, {signal:controller.signal, passive:true});
      }
      document.fonts.ready.then(() => {
        if (!controller.signal.aborted && section.isConnected && location.hash === landing.hash)
          section.scrollIntoView({behavior:'instant'});
        cancel();
      });
      return cancel;
    }
    else if(!landing.hash) window.scrollTo({top:0,behavior:'instant'});
  },[landing]);
  const initialState = useMemo(() => readInitialTarget(), []);
  const siteRootRef = useRef<HTMLDivElement | null>(null);
  const sweepRef = useRef<SimahDiamondSweepHandle | null>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const savedHomeScrollYRef = useRef<number | null>(null);
  const queuedNavigation = useRef<(() => void) | null>(null);
  const isSweepingRef = useRef(false);

  const [inspectMode, setInspectMode] = useState(initialState.startInInspect);
  const [isSweeping, setIsSweeping] = useState(false);
  const [activeTarget, setActiveTarget] = useState<FocusTargetId>(
    initialState.target,
  );
  const [hoveredWorld, setHoveredWorld] = useState<Exclude<
    FocusTargetId,
    'universe'
  > | null>(null);
  const [hoveredServiceId, setHoveredServiceId] = useState<string | null>(null);
  const [previewWorld, setPreviewWorld] = useState<DivisionId | null>(null);
  useEffect(() => { setPreviewWorld(null); }, [world, inspectMode]);
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(
    null,
  );
  const [lightingPreset, setLightingPreset] =
    useState<LightingPresetId>(readInitialLighting);
  const [motionEnabled, setMotionEnabled] = useState(() => !prefersReducedMotionNow(true));
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setMotionEnabled(!media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  const [hudCollapsed, setHudCollapsed] = useState(false);
  const locale: Locale = 'ar';
  const [resetCounter, setResetCounter] = useState(0);
  const [briefDivision, setBriefDivision] = useState<string>(world ?? 'all');
  const [briefServiceId, setBriefServiceId] = useState<string | null>(null);

  const [flatGallery, setFlatGallery] = useState(false);
  const [referenceWork, setReferenceWork] = useState('');
  const [archivePath, setArchivePath] = useState(() => pageFor(sitePath()).path);
  const [worksArchiveOpen, setWorksArchiveOpen] = useState(
    () => archiveLocation(),
  );
  const [infoPage, setInfoPage] = useState<'charter' | 'careers' | null>(
    () =>
      typeof window !== 'undefined' ? infoLocation(sitePath(), window.location.hash) : null,
  );
  const [clientsPageOpen, setClientsPageOpen] = useState(
    () =>
      typeof window !== 'undefined' &&
      isClientsLocation(sitePath(), window.location.hash),
  );
  const [activeServiceRoute, setActiveServiceRoute] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    return getCatalogServiceByRoutePath(sitePath())?.routePath ?? null;
  });
  const [isHoveringWork, setIsHoveringWork] = useState(false);
  const [activeModalWork, setActiveModalWork] =
    useState<SelectedWorkItem | null>(null);

  const activeRouteService = useMemo(
    () =>
      activeServiceRoute
        ? getCatalogServiceByRoutePath(activeServiceRoute)
        : null,
    [activeServiceRoute],
  );

  const isOverlayOpen = Boolean(
    worksArchiveOpen || infoPage || clientsPageOpen || activeRouteService,
  );

  useLayoutEffect(() => {
    if (isOverlayOpen || inspectMode) {
      document.querySelector<HTMLElement>('[data-active-view] button')?.focus({ preventScroll: true });
    } else {
      returnFocus.current?.focus({ preventScroll: true });
      returnFocus.current = null;
    }
  }, [isOverlayOpen, inspectMode, activeServiceRoute, worksArchiveOpen, archivePath, clientsPageOpen, infoPage]);

  useEffect(() => {
    if (flatGallery) setInspectMode(false);
  }, [flatGallery]);
  const story = worksArchiveOpen ? stories.find(item => item.path === archivePath) : undefined;
  const archiveDivision = story?.division ?? (Object.keys(divisionPages) as DivisionId[]).find(id=>divisionPages[id].path===archivePath) ?? 'agency';
  const page = worksArchiveOpen
    ? story ? pageFor(story.path) : divisionPages[archiveDivision]
    : activeRouteService ? pageFor(activeRouteService.routePath)
    : infoPage ? pageFor('/' + infoPage) : clientsPageOpen ? pageFor('/clients') : world ? worlds[world] : homePage;

  useEffect(() => {
    document.title = page.title;
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', page.title);
    document.querySelectorAll('meta[property="og:description"], meta[name="description"]').forEach(meta => {
      meta.setAttribute('content', page.description);
    });
    const canonical = document.querySelector<HTMLLinkElement>('link[rel=canonical]');
    if (canonical) canonical.href = new URL(page.path, canonical.href).href;
  }, [page]);

  const visibleWorks = AGENCY_FILMS;

  const { scrollProgress, agencyStage, sceneDepth, activeSection, galleryBlend, galleryProgress } =
    useScrollChoreography({
      rootRef: siteRootRef,
      preparing,
      locale,
      inspectMode,
      galleryRefreshKey: base + (flatGallery || !motionEnabled ? 'flat' : '3d'),
    });

  const scrollRig = useMemo(
    () => {
      if (!world) {
        const rig = evaluateScrollCameraRig(scrollProgress, locale);
        // Keep the core in the scene until the final world has passed.
        return {...rig, sceneDock: Math.max(0, Math.min(1, (scrollProgress - .68) / .045))};
      }
      const rig = {...evaluateScrollCameraRig(0, locale, null), world, focusWorld:world};
      if (world === 'agency') {
        if (agencyStage === null) return {...rig, sceneDepth, sceneDock: scrollProgress, veilOpacity: .38 * scrollProgress};
        const shift = Math.min(1, agencyStage);
        const sceneDock = Math.max(0, agencyStage - 1);
        return {...rig, sceneDepth, sceneDock, agencyShift: motionEnabled ? shift : Number(shift >= .4),
          veilOpacity: .25 * sceneDock};
      }
      return {...rig, sceneDock: scrollProgress, sceneDepth: sceneDepth * .38, veilOpacity: .38 * scrollProgress};
    },
    [scrollProgress, agencyStage, sceneDepth, locale, world, motionEnabled],
  );

  const navigateWithSweep = useCallback(
    async (
      onSwapView: () => void,
      scrollTarget?: 'top' | 'restore' | SectionId,
    ) => {
      if (isSweepingRef.current) {
        queuedNavigation.current = () => {
          flushSync(onSwapView);
          applyScrollTarget();
        };
        return;
      }

      const wasOnHome =
        !worksArchiveOpen &&
        !infoPage &&
        !clientsPageOpen &&
        !activeServiceRoute;
      if (wasOnHome) {
        returnFocus.current = document.activeElement as HTMLElement;
        savedHomeScrollYRef.current = window.scrollY;
      }

      function applyScrollTarget() {
        if (!scrollTarget) return;
        document.body.style.overflowY = '';
        if (scrollTarget === 'restore') {
          if (savedHomeScrollYRef.current === null) {
            const target = document.getElementById(window.location.hash.slice(1) || 'hero');
            focusSection(target, 'start', 'instant');
            return;
          }
          window.scrollTo({
            top: savedHomeScrollYRef.current,
            behavior: 'instant',
          });
        } else if (scrollTarget === 'top') {
          window.scrollTo({ top: 0, behavior: 'instant' });
        } else {
          focusSection(document.getElementById(scrollTarget), 'start', 'instant');
        }
      };

      const commitSwapBehindDiamond = () => {
        flushSync(() => {
          onSwapView();
        });
        applyScrollTarget();
      };

      const reducedMotion = prefersReducedMotionNow(motionEnabled);
      if (reducedMotion || !sweepRef.current) {
        commitSwapBehindDiamond();
        return;
      }

      isSweepingRef.current = true;
      try {
        await sweepRef.current.playSweep(commitSwapBehindDiamond, {
          reducedMotion: false,
        });
      } finally {
        isSweepingRef.current = false;
        const queued = queuedNavigation.current;
        queuedNavigation.current = null;
        queued?.();
      }
    },
    [
      motionEnabled,
      worksArchiveOpen,
      infoPage,
      clientsPageOpen,
      activeServiceRoute,
    ],
  );

  const handleEnterInspectMode = useCallback(
    (target: FocusTargetId = 'universe', serviceId: string | null = null) => {
      returnFocus.current = document.activeElement as HTMLElement;
      setActiveTarget(target);
      setSelectedServiceId(serviceId);
      setHudCollapsed(false);
      setInspectMode(true);
    },
    [],
  );

  const handleExitInspectMode = useCallback(() => {
    setInspectMode(false);
    setSelectedServiceId(null);
  }, []);

  const handleSelectTarget = useCallback((target: FocusTargetId) => {
    setActiveTarget(target);
    setSelectedServiceId(null);
  }, []);

  const handleResetView = useCallback(() => {
    setActiveTarget('universe');
    setSelectedServiceId(null);
    setResetCounter((c) => c + 1);
  }, []);

  const goWorld = useCallback((next:DivisionId|null, anchor='hero') => {
    const path = next ? worlds[next].path : '/';
    const hash = anchor==='hero' ? '' : '#'+anchor;
    if(path!==base || isOverlayOpen) {
      history.replaceState({...history.state,worldScroll:window.scrollY},'');
      history.pushState({fromWorld:world},'',siteUrl(path+hash));
    } else history.replaceState({...history.state,worldScroll:undefined},'',siteUrl(path+hash));
    setInspectMode(false);
    setWorksArchiveOpen(false);
    setActiveServiceRoute(null);
    setInfoPage(null);
    setClientsPageOpen(false);
    setBriefDivision(next??'all');
    setBriefServiceId(null);
    setReferenceWork('');
    setPreparing(next !== world && !hash);
    setWorld(next);
    setLanding({hash,y:undefined});
  },[base,world,isOverlayOpen]);

  const handleSelectWorldFromCanvas = useCallback(
    (worldId: Exclude<FocusTargetId, 'universe'>) => {
      if (worldId !== 'core') {
        goWorld(worldId);
        return;
      }
      setActiveTarget(worldId);
      setSelectedServiceId(null);
      setInspectMode(true);
    },
    [goWorld],
  );

  const handleNavigateSection = useCallback((sectionId: SectionId) => {
    if(sectionId==='selected-works'||sectionId==='our-services') return goWorld('agency',sectionId);
    if(world && ['hero','who-we-are','our-worlds'].includes(sectionId)) return goWorld(null,sectionId);
    setInspectMode(false);
    window.requestAnimationFrame(() => {
      const targetEl = document.getElementById(sectionId);
      if (targetEl) {
        window.history.replaceState(null, '', '#' + targetEl.id);
        focusSection(targetEl, 'start');
      }
    });
  }, [world,goWorld]);

  const menuScroll = useRef<gsap.core.Tween | null>(null);
  useEffect(() => () => { menuScroll.current?.kill(); }, [world, isOverlayOpen]);
  const navigateFromMenu = useCallback((destination: DivisionId | null, anchor = 'hero') => {
    menuScroll.current?.kill();
    if (destination !== world || isOverlayOpen) {
      goWorld(destination, anchor);
      return;
    }
    if (preparing && anchor !== 'hero') flushSync(finishSections);
    const target = document.getElementById(anchor);
    if (!target) return;
    history.replaceState({...history.state, worldScroll: undefined}, '', siteUrl(base + '#' + anchor));
    if (prefersReducedMotionNow(motionEnabled)) {
      focusSection(target, 'start', 'instant');
      return;
    }

    // Section reveals and ScrollTrigger refreshes can interrupt a native smooth scroll.
    // Follow the live anchor, yielding immediately to any new navigation or user input.
    target.tabIndex = -1;
    target.focus({preventScroll:true});
    const start = window.scrollY;
    const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
    const travel = {progress:0};
    const listeners = new AbortController();
    const cleanup = () => listeners.abort();
    const tween = gsap.to(travel, {
      progress:1, duration:.85, ease:'power2.inOut',
      onUpdate: () => {
        const end = window.scrollY + target.getBoundingClientRect().top - margin;
        window.scrollTo({top:start + (end - start) * travel.progress, behavior:'instant'});
      },
      onComplete:cleanup, onInterrupt:cleanup,
    });
    menuScroll.current = tween;
    for (const event of ['wheel','touchstart','pointerdown','keydown','popstate','hashchange']) {
      window.addEventListener(event, () => tween.kill(), {signal:listeners.signal, passive:true});
    }
  }, [world, isOverlayOpen, goWorld, base, motionEnabled, preparing, finishSections]);

  const handleSelectServiceFromAnywhere = useCallback(
    (serviceId: string, divisionId: DivisionId) => {
      if (!inspectMode) {
        const anchor = divisionId === 'training' ? 'programs'
          : divisionId === 'podcast' ? 'division-journal' : 'our-services';
        navigateFromMenu(divisionId, world === divisionId ? anchor : 'hero');
        return;
      }
      setActiveTarget(divisionId);
      setSelectedServiceId(serviceId);
      setHudCollapsed(false);
    },
    [navigateFromMenu, world, inspectMode],
  );

  const handleStartBriefForDivision = useCallback(
    (divisionId: DivisionId) => {
      setReferenceWork(activeModalWork?.title[locale] ?? '');
      setBriefDivision(divisionId);
      setBriefServiceId(null);
      handleNavigateSection('lets-create');
    },
    [handleNavigateSection, activeModalWork, locale],
  );

  const handleSelectWorkById = useCallback((workId: string) => {
    const found = AGENCY_FILMS.find((w) => w.id === workId);
    if (found) {
      setActiveModalWork(found);
    }
  }, []);

  const handleOpenWorksArchive = useCallback((division: DivisionId | 'all' = 'all') => {
    const path = divisionPages[division === 'all' ? 'agency' : division].path;
    if (worksArchiveOpen) return;
    void navigateWithSweep(() => {
      setInspectMode(false);
      setInfoPage(null);
      setClientsPageOpen(false);
      setActiveServiceRoute(null);
      setWorksArchiveOpen(true);
      setArchivePath(path);
      window.history.pushState({parentWorld:world}, '', siteUrl(path));
    });
  }, [base, navigateWithSweep, worksArchiveOpen]);

  const handleCloseWorksArchive = useCallback(() => {
    if (!worksArchiveOpen) return;
    void navigateWithSweep(() => {
      setWorksArchiveOpen(false);
      if (archiveLocation()) {
        window.history.replaceState(null, '', siteUrl(base));
      }
    }, 'restore');
  }, [base, navigateWithSweep, worksArchiveOpen, archiveDivision]);

  const handleNavigateContactFromArchive = useCallback((title = '', division: DivisionId = 'agency') => {
    setReferenceWork(title);
    setBriefServiceId(null);
    setBriefDivision(division);
    void navigateWithSweep(() => {
      setWorksArchiveOpen(false);
      if (archiveLocation()) {
        window.history.replaceState(null, '', siteUrl(base+'#lets-create'));
      }
    }, 'lets-create');
  }, [base, navigateWithSweep]);

  const handleOpenInfoPage = useCallback((name: 'charter' | 'careers') => {
    if (infoPage) return;
    void navigateWithSweep(() => {
      setInspectMode(false);
      setWorksArchiveOpen(false);
      setClientsPageOpen(false);
      setActiveServiceRoute(null);
      setInfoPage(name);
      window.history.pushState({parentWorld:world}, '', siteUrl('/' + name + '/'));
    });
  }, [base, navigateWithSweep, infoPage]);

  const handleCloseInfoPage = useCallback(() => {
    if (!infoPage) return;
    void navigateWithSweep(() => {
      setInfoPage(null);
      if (infoLocation(sitePath(), window.location.hash)) {
        window.history.replaceState(null, '', siteUrl(base));
      }
    }, 'restore');
  }, [base, navigateWithSweep, infoPage]);

  const handleContactFromInfo = useCallback(() => {
    void navigateWithSweep(() => {
      setInfoPage(null);
      window.history.replaceState(null, '', siteUrl(base+'#lets-create'));
    }, 'lets-create');
  }, [base, navigateWithSweep]);

  const handleOpenClientsPage = useCallback(() => {
    if (clientsPageOpen) return;
    void navigateWithSweep(() => {
      setInspectMode(false);
      setWorksArchiveOpen(false);
      setInfoPage(null);
      setActiveServiceRoute(null);
      setClientsPageOpen(true);
      if (sitePath() !== '/clients') {
        window.history.pushState({parentWorld:world}, '', siteUrl('/clients'));
      }
    }, 'top');
  }, [base, navigateWithSweep, clientsPageOpen]);

  const handleCloseClientsPage = useCallback(() => {
    if (!clientsPageOpen) return;
    void navigateWithSweep(() => {
      setClientsPageOpen(false);
      if (isClientsLocation(sitePath(), window.location.hash)) {
        window.history.replaceState(null, '', siteUrl(base));
      }
    }, 'restore');
  }, [base, navigateWithSweep, clientsPageOpen]);

  const handleNavigateContactFromClients = useCallback(() => {
    void navigateWithSweep(() => {
      setClientsPageOpen(false);
      window.history.replaceState(null, '', siteUrl(base+'#lets-create'));
    }, 'lets-create');
  }, [base, navigateWithSweep]);

  const handleOpenServiceRoute = useCallback(
    (routePath: string) => {
      const normalized =
        getCatalogServiceByRoutePath(routePath)?.routePath ?? routePath;
      if (activeServiceRoute === normalized) return;
      void navigateWithSweep(() => {
        setInspectMode(false);
        setWorksArchiveOpen(false);
        setInfoPage(null);
        setClientsPageOpen(false);
        setActiveServiceRoute(normalized);
        if (sitePath() !== normalized) {
          window.history.pushState({parentWorld:world}, '', siteUrl(normalized));
        }
      });
    },
    [world,activeServiceRoute, navigateWithSweep],
  );

  const handleCloseServiceRoute = useCallback(() => {
    if (!activeServiceRoute) return;
    void navigateWithSweep(() => {
      setActiveServiceRoute(null);
      window.history.replaceState(null, '', siteUrl(base));
    }, 'restore');
  }, [activeServiceRoute, navigateWithSweep]);

  const handleRequestServiceFromDetail = useCallback(
    (serviceId: string, divisionId: DivisionId) => {
      void navigateWithSweep(() => {
        setActiveServiceRoute(null);
        window.history.replaceState(null, '', siteUrl(base+'#lets-create'));
        setReferenceWork('');
        setBriefDivision(divisionId);
        setBriefServiceId(serviceId);
      }, 'lets-create');
    },
    [base, navigateWithSweep],
  );

  useEffect(() => {
    const syncRouteFromLocation = () => {
      const nextWorld = worldAt(sitePath());
      if ((nextWorld || sitePath()==='/') && !isOverlayOpen && nextWorld!==world) {
        setPreparing(!location.hash && !history.state?.worldScroll);
        setWorld(nextWorld);
        setInspectMode(false);
        setBriefDivision(nextWorld??'all');
        setBriefServiceId(null);setReferenceWork('');
        setLanding({hash:location.hash,y:history.state?.worldScroll});
        return;
      }
      const nextArchive = archiveLocation();
      if (nextArchive) setArchivePath(pageFor(sitePath()).path);
      const nextInfo = infoLocation(
        sitePath(),
        window.location.hash,
      );
      const nextClients = isClientsLocation(
        sitePath(),
        window.location.hash,
      );
      const nextService =
        getCatalogServiceByRoutePath(sitePath())?.routePath ?? null;

      const viewChanged =
        nextArchive !== worksArchiveOpen ||
        nextInfo !== infoPage ||
        nextClients !== clientsPageOpen ||
        nextService !== activeServiceRoute;

      const applyRouteState = () => {
        setWorksArchiveOpen(nextArchive);
        setInfoPage(nextInfo);
        setClientsPageOpen(nextClients);
        setActiveServiceRoute(nextService);
      };

      if (!viewChanged) {
        applyRouteState();
        return;
      }

      const returningHome =
        !nextArchive && !nextInfo && !nextClients && !nextService;
      void navigateWithSweep(
        applyRouteState,
        returningHome ? 'restore' : undefined,
      );
    };

    window.addEventListener('hashchange', syncRouteFromLocation);
    window.addEventListener('popstate', syncRouteFromLocation);
    return () => {
      window.removeEventListener('hashchange', syncRouteFromLocation);
      window.removeEventListener('popstate', syncRouteFromLocation);
    };
  }, [
    world,isOverlayOpen,worksArchiveOpen,
    infoPage,
    clientsPageOpen,
    activeServiceRoute,
    navigateWithSweep,
  ]);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
  }, [locale]);

  useEffect(() => {
    if (
      !inspectMode &&
      !worksArchiveOpen &&
      !infoPage &&
      !clientsPageOpen &&
      !activeRouteService
    ) {
      document.body.style.overflowY = '';
      return;
    }
    const prev = document.body.style.overflowY;
    document.body.style.overflowY = 'hidden';
    return () => {
      document.body.style.overflowY = prev;
    };
  }, [
    inspectMode,
    worksArchiveOpen,
    infoPage,
    clientsPageOpen,
    activeRouteService,
  ]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (!inspectMode) return;

      if (e.key === 'h' || e.key === 'H') {
        setHudCollapsed((prev) => !prev);
      } else if (e.key === 'Escape') {
        handleExitInspectMode();
      } else if (e.key === '0') {
        handleResetView();
      } else if (e.key === '1') {
        handleSelectTarget('core');
      } else if (e.key === '2') {
        handleSelectTarget('agency');
      } else if (e.key === '3') {
        handleSelectTarget('studio');
      } else if (e.key === '4') {
        handleSelectTarget('training');
      } else if (e.key === '5') {
        handleSelectTarget('podcast');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    inspectMode,
    handleExitInspectMode,
    handleResetView,
    handleSelectTarget,
  ]);

  return (
    <div
      ref={siteRootRef} data-world={world??"home"} data-static-scene={flatGallery}
      dir={locale === 'ar' ? 'rtl' : 'ltr'}
      className="relative min-h-screen w-full bg-[#060509] text-[#f5f2f4]"
    >
      {/* Persistent 3D Universe & Creative Exhibition Stage */}
      <Suspense fallback={null}>
      <UniverseViewport
        preparing={preparing}
        paused={isOverlayOpen || Boolean(activeModalWork)}
        onUnavailable={setFlatGallery}
        activeTarget={activeTarget}
        previewWorld={previewWorld}
        selectedServiceId={selectedServiceId}
        lightingPreset={lightingPreset}
        motionEnabled={motionEnabled}
        locale={locale}
        resetCounter={resetCounter}
        inspectMode={inspectMode}
        scrollRig={scrollRig}
        veilOpacity={scrollRig.veilOpacity}
        galleryBlend={galleryBlend}
        galleryProgress={galleryProgress}
        galleryItems={visibleWorks}
        hoveredWorkIdFromUi={null}
        onSelectWorld={handleSelectWorldFromCanvas}
        onHoverWorld={setHoveredWorld}
        onSelectService={handleSelectServiceFromAnywhere}
        onHoverService={setHoveredServiceId}
        onSelectWork={handleSelectWorkById}
        onHoverWorkProjection={projection => setIsHoveringWork(Boolean(projection?.visible))}
      />
      </Suspense>

      {/* Full Interactive 3D Inspection HUD overlay when inspectMode is active */}
      {inspectMode && (
        <InspectionHud
          activeTarget={activeTarget}
          hoveredWorld={hoveredWorld}
          hoveredServiceId={hoveredServiceId}
          selectedServiceId={selectedServiceId}
          lightingPreset={lightingPreset}
          motionEnabled={motionEnabled}
          hudCollapsed={hudCollapsed}
          locale={locale}
          onSelectTarget={handleSelectTarget}
          onSelectService={setSelectedServiceId}
          onSelectLighting={setLightingPreset}
          onToggleMotion={() => setMotionEnabled((m) => !m)}
          onToggleHud={() => setHudCollapsed((c) => !c)}
          onResetView={handleResetView}
          onExitInspectMode={handleExitInspectMode}
        />
      )}

      <MenuNavigation.Provider value={{world, navigate:navigateFromMenu}}>
      {/* Connected Multi-Section Editorial Website Flow (pointer-events pass through open 3D zones) */}
      <div
        className={`pointer-events-none relative z-10 transition-opacity duration-300 ${
          inspectMode ? 'opacity-0' : 'opacity-100'
        }`}
        data-site-content=""
        inert={inspectMode || isOverlayOpen}
      >
        <SiteHeader key={world ?? 'home'} world={world} docked={(scrollRig.sceneDock ?? 0) >= .6}/>
        <SectionOrder.Provider value={world==='agency'?'01,04,03,05,06,07,08,09,10':world==='studio'?'04,03,06,01,director,09,10':world?'01,02,09,10':'01,02,03,07,08,09,10'}>
        <main key={world??'home'} className="pointer-events-none" aria-busy={preparing}>
          <WorldHero id={world} go={goWorld} onPreview={setPreviewWorld}
            highlighted={hoveredWorld === 'core' ? null : hoveredWorld}/>
          <WorldSections preparing={preparing} finish={finishSections}>
          {!world && <OrbitLink />}
          {world==='agency' ? <WhoWeAreSection locale={locale} onDiscoverBrand={()=>handleNavigateSection('lets-create')}/> : world!=='studio' && <WorldAbout id={world}/>}
          {!world && <><OrbitLink reverse />
            <SimahInNumbersSection onOpenClients={handleOpenClientsPage} locale={locale} /></>}
          {!world && <>
            <OrbitLink />
            <OurWorldsSection locale={locale} activeDivision={scrollRig.focusWorld === 'core' ? null : scrollRig.focusWorld}
              onServices={goWorld}/>
          </>}
          {world === 'agency' && <OrbitLink reverse />}
          {(world==='agency'||world==='studio') &&
            <OurServicesSection division={world} locale={locale} onOpenServiceRoute={handleOpenServiceRoute}/>}
          {(world==='agency'||world==='studio') && <Method division={world}/>}
          {world==='agency' && <>
          <OrbitLink />
          <SelectedWorksSection
            flatGallery={flatGallery || !motionEnabled}
            galleryProgress={galleryProgress}
            locale={locale}
            visibleWorks={visibleWorks}
            galleryBlend={galleryBlend}
            activeModalWork={activeModalWork}
            onOpenWorksArchive={() => handleOpenWorksArchive()}
            onProject={path=>{
              // The player opens the story directly, bypassing the archive's
              // sweep. Keep this frame of the scroll-driven exhibition on Back.
              savedHomeScrollYRef.current = window.scrollY;
              returnFocus.current = document.querySelector<HTMLButtonElement>('.gallery-caption button');
              setActiveModalWork(null);
              history.pushState({fromGallery:true,parentWorld:world},'',siteUrl(path));
              setArchivePath(path);
              setWorksArchiveOpen(true);
            }}
            onOpenWorkModal={setActiveModalWork}
            onCloseWorkModal={() => setActiveModalWork(null)}
            onInspectWorld={(div) => handleEnterInspectMode(div)}
            onStartBriefForDivision={handleStartBriefForDivision}
          />
          </>}
          {world==='agency' && <SocialDesigns motion={motionEnabled}/>}
          {world==='studio' && <StudioSection open={() => handleOpenWorksArchive("studio")} />}
          {world==='studio' && <><WorldAbout id={world}/><DirectorSection/></>}
          {(world==='training'||world==='podcast') &&
            <section id="division-journal" className="world-journal pointer-events-auto">
              <WorksArchiveView embedded division={world} onStory={handleOpenServiceRoute} onService={handleOpenServiceRoute}
                onBackToExhibition={()=>goWorld(null)} onNavigateContact={handleNavigateContactFromArchive}/>
            </section>}

          {(!world||world==='agency') && <>

          {!world && <OrbitLink reverse />}
          <ClientsSection
            locale={locale}
            onOpenClientsPage={handleOpenClientsPage}
          />
          </>}
          {(!world || world==='agency') && <ClientTestimonialsSection
            locale={locale}
            onExploreRelatedWork={handleOpenWorksArchive}
          />}
          <FaqSection world={world}
            locale={locale}
            onNavigateContact={() => handleNavigateSection('lets-create')}
          />

          {(!world || world === 'agency') && <OrbitLink reverse />}
          <LetsCreateSection world={world}
            referenceWork={referenceWork}
            onClearReference={() => setReferenceWork('')}
            locale={locale}
            preselectedDivision={briefDivision}
            onChangeDivision={setBriefDivision}
            preselectedServiceId={briefServiceId}
            onClearService={() => setBriefServiceId(null)}
            onNavigateSection={handleNavigateSection}
            onNavigateDivision={goWorld}
            onOpenInfoPage={handleOpenInfoPage}
            onOpenServiceRoute={handleOpenServiceRoute}
          />
          </WorldSections>
        </main>
        </SectionOrder.Provider>
      </div>

      </MenuNavigation.Provider>
      <MenuNavigation.Provider value={{
        world: activeRouteService?.divisionId ?? (worksArchiveOpen ? archiveDivision : world),
        navigate:navigateFromMenu,
      }}>
      {worksArchiveOpen && (
        <div key={archivePath} data-active-view className="pointer-events-auto fixed inset-0 z-[48] overflow-y-auto bg-[#060509]">
          <WorksArchiveView
            key={archivePath}
            story={story}
            onStory={path => {
              window.history.pushState({parentWorld:world,fromGallery:!story}, '', siteUrl(path));
              setArchivePath(path);
            }}
            onService={handleOpenServiceRoute}
            division={archiveDivision}
            onBackToExhibition={handleCloseWorksArchive}
            onNavigateContact={handleNavigateContactFromArchive}
          />
        </div>
      )}

      {infoPage === 'careers' && (
        <div data-active-view className="pointer-events-auto fixed inset-0 z-[48] overflow-y-auto bg-[#060509]">
          <CareersView onBack={handleCloseInfoPage} onContact={handleContactFromInfo} />
        </div>
      )}

      {infoPage === 'charter' && (
        <div data-active-view className="pointer-events-auto fixed inset-0 z-[48] overflow-y-auto bg-[#060509]">
          <CharterView
            locale={locale}
            onBackToSite={handleCloseInfoPage}
            onNavigateContact={handleContactFromInfo}
          />
        </div>
      )}

      {clientsPageOpen && (
        <div data-active-view className="pointer-events-auto fixed inset-0 z-[48] overflow-y-auto bg-[#060509]">
          <ClientsPageView
            locale={locale}
            onBackToHome={handleCloseClientsPage}
            onNavigateContact={handleNavigateContactFromClients}
            onExploreRelatedWork={handleOpenWorksArchive}
          />
        </div>
      )}

      {activeRouteService && (
        <div
          key={activeRouteService.id}
          data-active-view className="pointer-events-auto fixed inset-0 z-[48] overflow-y-auto bg-[#060509]"
        >
          <ServiceDetailView
            service={activeRouteService}
            locale={locale}
            onBackToSite={handleCloseServiceRoute}
            onSelectServiceRoute={handleOpenServiceRoute}
            onRequestService={handleRequestServiceFromDetail}
          />
        </div>
      )}

      </MenuNavigation.Provider>

      {/* SIMAH Diamond Sweep Page Transition */}
      <SimahDiamondSweep ref={sweepRef} onSweepingChange={setIsSweeping} />

      <BottomProgressiveBlur
        compact={!isOverlayOpen && activeSection === 'hero'}
        isHidden={(!isOverlayOpen && (activeSection === 'lets-create' || galleryBlend > .5)) || inspectMode || Boolean(activeModalWork) || isSweeping}
      />

      <SimahCrystalCursor
          studio={world === 'studio' && !isOverlayOpen}
          isHoveringSculpture={
            !isOverlayOpen &&
            !isSweeping &&
            !activeModalWork &&
            (hoveredWorld !== null || hoveredServiceId !== null)
          }
          isHoveringProject={
            !isOverlayOpen &&
            !isSweeping &&
            !activeModalWork &&
            !inspectMode &&
            galleryBlend >= 0.52 &&
            isHoveringWork
          }
          isOrbitableSpace={
            !isOverlayOpen && !isSweeping && !activeModalWork && inspectMode
          }
          motionEnabled={motionEnabled}
      />
    </div>
  );
}
