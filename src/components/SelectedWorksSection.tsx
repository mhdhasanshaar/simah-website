import { SectionLabel } from './SectionLabel';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpLeft,
  ArrowUpRight,
  ExternalLink,
  Film,
  ImageOff,
  Sparkles,
  X,
} from 'lucide-react';
import { useLayoutEffect, useEffect, useRef, useState } from 'react';
import {
  SELECTED_WORKS_EXHIBITION_COPY,
  SelectedWorkItem,
  buildYouTubeEmbedUrl,
} from '../config/selectedWorksData';
import { DivisionId, Locale } from '../config/universeData';
import { HoveredWorkProjection } from '../three/gallery/buildExhibitionGallery';
import { RevealText } from './RevealText';

interface SelectedWorksSectionProps {
  locale: Locale;
  flatGallery: boolean;
  visibleWorks: readonly SelectedWorkItem[];
  galleryBlend: number;
  hoveredProjection: HoveredWorkProjection | null;
  activeModalWork: SelectedWorkItem | null;
  onOpenWorksArchive: () => void;
  onOpenWorkModal: (work: SelectedWorkItem) => void;
  onCloseWorkModal: () => void;
  onInspectWorld: (divisionId: DivisionId) => void;
  onStartBriefForDivision: (divisionId: DivisionId) => void;
}

function PresentationMedia({
  item,
  locale,
}: {
  item: SelectedWorkItem;
  locale: Locale;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [item.id]);

  if (item.youtubeId) {
    const isPortrait = item.aspectPreset === 'portrait';
    return (
      <div className="flex w-full items-center justify-center bg-[#040307] px-4 py-3 sm:px-6">
        <div
          className={
            isPortrait
              ? 'aspect-[9/16] h-[min(66vh,33.75rem)] w-auto max-w-full overflow-hidden border border-white/10 bg-black'
              : 'aspect-[16/9] w-full overflow-hidden bg-black'
          }
        >
          <iframe
            key={item.id}
            src={buildYouTubeEmbedUrl(item.youtubeId, {
              autoplay: true,
              muted: false,
            })}
            title={item.title[locale]}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="h-full w-full border-0"
          />
        </div>
      </div>
    );
  }

  if (item.mediaType === 'video' && item.videoSrc) {
    return (
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#050408]">
        <video
          key={item.id}
          src={item.videoSrc}
          poster={item.fullSrc}
          controls
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  if (imgFailed) {
    return (
      <div className="flex aspect-[16/9] w-full flex-col items-center justify-center bg-[#0d0a14] p-8 text-center">
        <ImageOff className="h-7 w-7 text-[#d8a234]/70" aria-hidden="true" />
        <span className="mt-3 text-xs text-[#b8adb9]">{item.title[locale]}</span>
      </div>
    );
  }

  return (
    <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#050408]">
      <img
        src={item.fullSrc}
        alt={item.imageAlt[locale]}
        loading="eager"
        onError={() => setImgFailed(true)}
        className="h-full w-full bg-[#050408] object-contain"
      />
    </div>
  );
}

export function SelectedWorksSection({
  locale,
  visibleWorks, flatGallery,
  galleryBlend,
  hoveredProjection,
  activeModalWork,
  onOpenWorksArchive,
  onOpenWorkModal,
  onCloseWorkModal,
  onInspectWorld,
  onStartBriefForDivision,
}: SelectedWorksSectionProps) {
  const isArabic = locale === 'ar';
  const DirectionArrow = isArabic ? ArrowUpLeft : ArrowUpRight;
  const [showWorkDetails, setShowWorkDetails] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const workOpen = Boolean(activeModalWork);
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!workOpen || !dialog) return;
    const previous = document.body.style.overflowY;
    document.body.style.overflowY = 'hidden';
    dialog.showModal();
    return () => {
      dialog.close();
      document.body.style.overflowY = previous;
    };
  }, [workOpen, showWorkDetails]);

  const prevHadWorkRef = useRef(false);

  useEffect(() => {
    const hasWork = Boolean(activeModalWork);
    if (!hasWork || !prevHadWorkRef.current) {
      setShowWorkDetails(false);
    }
    prevHadWorkRef.current = hasWork;
  }, [activeModalWork]);

  const modalIndex = activeModalWork
    ? visibleWorks.findIndex((w) => w.id === activeModalWork.id)
    : -1;

  const handleCycleModal = (step: -1 | 1) => {
    if (visibleWorks.length === 0 || modalIndex < 0) return;
    const nextIdx =
      (modalIndex + step + visibleWorks.length) % visibleWorks.length;
    onOpenWorkModal(visibleWorks[nextIdx]);
  };

  useEffect(() => {
    if (!activeModalWork) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseWorkModal();
      } else if (showWorkDetails && e.key === 'ArrowRight') {
        handleCycleModal(isArabic ? -1 : 1);
      } else if (showWorkDetails && e.key === 'ArrowLeft') {
        handleCycleModal(isArabic ? 1 : -1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  // Runway scales cleanly with project count so each floating canvas breathes without dead space
  const runwayHeightVh = Math.max(185, visibleWorks.length * 26 + 65);

  return (
    <section
      id="selected-works"
      data-section="selected-works"
      data-gallery-active={galleryBlend >= 0.45 ? 'true' : 'false'}
      style={{ minHeight: flatGallery ? undefined : `${runwayHeightVh}vh` }}
      className="pointer-events-none relative scroll-mt-16"
    >
      {/* Sticky full-viewport exhibition stage allowing pointer hover & clicks straight onto the 3D canvases */}
      <div className={flatGallery ? 'px-5 pt-20 pb-5' : 'sticky top-0 flex h-[100dvh] flex-col justify-between overflow-hidden px-5 pt-20 pb-5 sm:px-8 sm:pt-24 sm:pb-7'}>
        {/* Top Minimal Header & Subtle Archive Link */}
        <div
          className={`pointer-events-auto mx-auto flex w-full max-w-7xl flex-col justify-between gap-4 border-b border-white/10 pb-4 transition-opacity duration-300 lg:flex-row lg:items-end ${
            flatGallery || galleryBlend >= 0.2 ? 'opacity-100' : 'opacity-65'
          }`}
        >
          <div className="max-w-2xl">
            <SectionLabel index={SELECTED_WORKS_EXHIBITION_COPY.index} label={SELECTED_WORKS_EXHIBITION_COPY.kicker[locale]} />

            <div className="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <RevealText
                key={`works-h2-${locale}`}
                as="h2"
                variant="headline"
                delay={0.12}
                className={`text-[#f5f2f4] text-balance ${
                  isArabic
                    ? 'ar-heading text-[clamp(1.7rem,2.9vw,2.45rem)]'
                    : 'font-display text-[clamp(1.6rem,2.7vw,2.35rem)] leading-[1.12] font-semibold tracking-tight'
                }`}
              >
                {SELECTED_WORKS_EXHIBITION_COPY.headline[locale]}
              </RevealText>
              <RevealText
                key={`works-disclaimer-${locale}`}
                as="p"
                variant="caption"
                delay={0.24}
                className={`text-[#a99fae] ${
                  isArabic
                    ? 'ar-body text-[0.84375rem] leading-[1.7]'
                    : 'text-xs sm:text-[0.8125rem]'
                }`}
              >
                {SELECTED_WORKS_EXHIBITION_COPY.disclaimer[locale]}
              </RevealText>
            </div>
          </div>

          <button
            type="button"
            data-reveal="controls"
            data-reveal-delay="0.36"
            onClick={onOpenWorksArchive}
            className="inline-flex items-center gap-2 self-start border border-white/14 bg-[#07060b]/82 px-3.5 py-2 text-xs font-medium text-[#d8ced9] transition-colors hover:border-[#d8a234]/65 hover:text-[#f6cf78] lg:self-auto whitespace-nowrap shrink-0"
          >
            <span>{SELECTED_WORKS_EXHIBITION_COPY.viewAllArchive[locale]}</span>
            <DirectionArrow className="h-3.5 w-3.5 text-[#d8a234]" aria-hidden="true" />
          </button>
        </div>

        {/* Center Unobstructed 3D Exhibition Stage */}
        <div className="pointer-events-none relative flex-1" />

        {/* Desktop Floating Hover Placard anchored cleanly inside safe 3D stage bounds */}
        {hoveredProjection &&
          hoveredProjection.visible &&
          galleryBlend >= 0.55 &&
          !activeModalWork && (
            <div
              data-testid="exhibition-hover-placard"
              style={{
                left: `clamp(176px, ${(hoveredProjection.screenX * 100).toFixed(2)}%, calc(100% - 176px))`,
                top: `clamp(185px, ${(hoveredProjection.screenY * 100).toFixed(2)}%, calc(100% - 140px))`,
                transform: 'translate(-50%, 8px)',
              }}
              className="pointer-events-none absolute z-20 hidden w-[310px] max-w-[calc(100%-2rem)] border border-white/10 bg-[#06050a]/92 px-4 py-3 text-start transition-all duration-150 md:block"
            >
              <p className="text-[0.6875rem] font-medium text-[#d794c1]">
                {hoveredProjection.item.category[locale]}
              </p>
              <h3
                className={`mt-1 text-[#f5f2f4] ${
                  isArabic
                    ? 'ar-subheading text-lg'
                    : 'font-display text-base font-semibold'
                }`}
              >
                {hoveredProjection.item.title[locale]}
              </h3>
              <p
                className={`mt-1.5 text-xs text-[#c3b8c6] ${
                  isArabic ? 'ar-body leading-[1.7]' : 'leading-relaxed'
                }`}
              >
                {hoveredProjection.item.shortDescriptor[locale]}
              </p>
              <span className="mt-2 inline-flex items-center gap-1 text-[0.6875rem] font-medium text-[#d8a234]">
                <span>
                  {SELECTED_WORKS_EXHIBITION_COPY.openPresentation[locale]}
                </span>
                <DirectionArrow className="h-3 w-3" aria-hidden="true" />
              </span>
            </div>
          )}
      </div>

      {flatGallery && (
        <div className="pointer-events-auto mx-auto grid max-w-7xl gap-6 px-5 pb-12 sm:grid-cols-2 lg:grid-cols-3">
          {visibleWorks.map(work => (
            <button key={work.id} onClick={() => onOpenWorkModal(work)} className="group text-start">
              <img src={work.gallerySrc} loading="lazy" alt="" className="aspect-video w-full rounded-lg bg-black object-contain"/>
              <span className="mt-3 block group-hover:text-[#f6cf78]">{work.title[locale]} ↖</span>
            </button>
          ))}
        </div>
      )}

      {/* Direct Video Playback (No Special Card) + Simple Details Button Underneath */}
      {activeModalWork && !showWorkDetails && (
        <dialog ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={activeModalWork.title[locale]}
          data-testid="work-direct-video-player"
          className="pointer-events-auto fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none border-0 text-inherit z-50 flex items-center justify-center bg-black/88 p-4 backdrop-blur-[3px] sm:p-8"
          onClick={onCloseWorkModal}
        >
          <div
            className="relative flex max-w-full flex-col items-center gap-3.5"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Minimal corner close button */}
            <div className="flex w-full items-center justify-end">
              <button
                type="button"
                onClick={onCloseWorkModal}
                aria-label={SELECTED_WORKS_EXHIBITION_COPY.closePresentation[locale]}
                className="inline-flex h-9 w-9 items-center justify-center border border-white/18 bg-[#09070f]/90 text-[#dfdcdd] transition-colors hover:border-[#d8a234]/70 hover:text-[#f6cf78]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Clean borderless video stage */}
            {activeModalWork.youtubeId ? (
              <div
                className={
                  activeModalWork.aspectPreset === 'portrait'
                    ? 'aspect-[9/16] h-[min(70dvh,37.5rem)] w-auto max-w-[92vw] overflow-hidden border border-white/14 bg-black shadow-[0_24px_80px_rgba(0,0,0,0.88)]'
                    : 'aspect-[16/9] w-[min(92vw,57.5rem)] overflow-hidden border border-white/14 bg-black shadow-[0_24px_80px_rgba(0,0,0,0.88)]'
                }
              >
                <iframe
                  key={`direct-${activeModalWork.id}`}
                  src={buildYouTubeEmbedUrl(activeModalWork.youtubeId, {
                    autoplay: true,
                    muted: false,
                  })}
                  title={activeModalWork.title[locale]}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              </div>
            ) : activeModalWork.mediaType === 'video' && activeModalWork.videoSrc ? (
              <div className="aspect-[16/9] w-[min(92vw,57.5rem)] overflow-hidden border border-white/14 bg-black shadow-[0_24px_80px_rgba(0,0,0,0.88)]">
                <video
                  key={`direct-${activeModalWork.id}`}
                  src={activeModalWork.videoSrc}
                  poster={activeModalWork.fullSrc}
                  controls
                  autoPlay
                  playsInline
                  className="h-full w-full object-cover"
                />
              </div>
            ) : (
              <div className="w-[min(92vw,57.5rem)] overflow-hidden border border-white/14 bg-black shadow-[0_24px_80px_rgba(0,0,0,0.88)]">
                <PresentationMedia item={activeModalWork} locale={locale} />
              </div>
            )}

            {/* Simple Details Button Underneath the Video */}
            <button
              type="button"
              data-testid="work-view-details-btn"
              onClick={() => setShowWorkDetails(true)}
              className="inline-flex items-center gap-2 border border-white/16 bg-[#0a0811]/88 px-4 py-2 text-xs font-medium text-[#dfdcdd] transition-colors hover:border-[#d8a234]/70 hover:text-[#f6cf78]"
            >
              <span className={isArabic ? 'ar-meta' : ''}>
                {SELECTED_WORKS_EXHIBITION_COPY.viewDetails[locale]}
              </span>
              <DirectionArrow className="h-3.5 w-3.5 text-[#d8a234]" aria-hidden="true" />
            </button>
          </div>
        </dialog>
      )}

      {/* Full Project Details Card (Opened Only via the Details Button Underneath the Video) */}
      {activeModalWork && showWorkDetails && (
        <dialog ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="work-presentation-title"
          data-testid="work-details-modal"
          className="pointer-events-auto fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none border-0 text-inherit z-50 flex items-center justify-center bg-black/92 p-4 sm:p-8"
          onClick={onCloseWorkModal}
        >
          <div
            className="relative max-h-[92vh] w-full max-w-5xl overflow-y-auto border border-white/15 bg-[#08070d]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Modal Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-6 py-4">
              <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#b8adb9]">
                <span className="font-semibold text-[#d8a234] tabular-nums">
                  {activeModalWork.index}
                </span>
                <span className="text-[#d794c1]">
                  {activeModalWork.category[locale]}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-[#9c92a0]">
                  {activeModalWork.mediaType === 'video' ? (
                    <>
                      <Film className="h-3.5 w-3.5 text-[#d794c1]" aria-hidden="true" />
                      <span>
                        {activeModalWork.aspectPreset === 'portrait'
                          ? SELECTED_WORKS_EXHIBITION_COPY.shortBadge[locale]
                          : SELECTED_WORKS_EXHIBITION_COPY.videoBadge[locale]}
                      </span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5 text-[#d8a234]" aria-hidden="true" />
                      <span>{SELECTED_WORKS_EXHIBITION_COPY.stillBadge[locale]}</span>
                    </>
                  )}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowWorkDetails(false)}
                  className="inline-flex h-9 items-center gap-1.5 border border-white/15 px-3 text-xs font-medium text-[#dfdcdd] transition-colors hover:border-[#d8a234]/65 hover:text-[#f6cf78]"
                >
                  {isArabic ? (
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{SELECTED_WORKS_EXHIBITION_COPY.backToVideo[locale]}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleCycleModal(-1)}
                  aria-label={SELECTED_WORKS_EXHIBITION_COPY.prevProject[locale]}
                  className="inline-flex h-9 w-9 items-center justify-center border border-white/15 text-[#dfdcdd] transition-colors hover:border-[#d8a234]/65 hover:text-[#f6cf78]"
                >
                  {isArabic ? (
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleCycleModal(1)}
                  aria-label={SELECTED_WORKS_EXHIBITION_COPY.nextProject[locale]}
                  className="inline-flex h-9 w-9 items-center justify-center border border-white/15 text-[#dfdcdd] transition-colors hover:border-[#d8a234]/65 hover:text-[#f6cf78]"
                >
                  {isArabic ? (
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={onCloseWorkModal}
                  aria-label={SELECTED_WORKS_EXHIBITION_COPY.closePresentation[locale]}
                  className="inline-flex h-9 w-9 items-center justify-center border border-white/15 text-[#dfdcdd] transition-colors hover:border-[#d8a234]/65 hover:text-[#f6cf78]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Large Photography or Video Stage */}
            <PresentationMedia item={activeModalWork} locale={locale} />

            {/* Presentation Editorial Details */}
            <div className="p-6 sm:p-8">
              <p className="text-xs font-medium text-[#d8a234]">
                {activeModalWork.placeholderNotice[locale]}
              </p>

              <RevealText
                key={`modal-title-${activeModalWork.id}-${locale}`}
                id="work-presentation-title"
                as="h3"
                trigger="mount"
                variant="headline"
                delay={0.06}
                className={`mt-2 text-2xl text-[#f5f2f4] sm:text-3xl ${
                  isArabic
                    ? 'ar-heading'
                    : 'font-display font-semibold tracking-tight'
                }`}
              >
                {activeModalWork.title[locale]}
              </RevealText>

              <RevealText
                key={`modal-desc-${activeModalWork.id}-${locale}`}
                as="p"
                trigger="mount"
                variant="body"
                delay={0.2}
                className={`mt-3 text-[#d4cad6] ${
                  isArabic
                    ? 'ar-body max-w-[58ch] text-[0.9375rem] leading-[1.9]'
                    : 'max-w-3xl text-sm leading-relaxed sm:text-base'
                }`}
              >
                {activeModalWork.description[locale]}
              </RevealText>

              <dl className="mt-6 grid gap-4 border-y border-white/10 py-5 sm:grid-cols-3">
                {activeModalWork.productionDetails.map((detail) => (
                  <div key={detail.label.en}>
                    <dt
                      className={`text-[0.6875rem] font-medium text-[#8d8290] ${
                        isArabic ? 'ar-meta' : 'tracking-wide'
                      }`}
                    >
                      {detail.label[locale]}
                    </dt>
                    <dd className="mt-1 text-xs font-medium text-[#f5f2f4] sm:text-sm">
                      {detail.value[locale]}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="mt-6 flex flex-wrap gap-3">
                {activeModalWork.youtubeUrl && (
                  <a
                    href={activeModalWork.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 items-center gap-2 border border-white/18 px-4 text-xs font-medium text-[#f5f2f4] transition-colors hover:border-[#d8a234]/65 hover:text-[#f6cf78] whitespace-nowrap shrink-0"
                  >
                    <span>
                      {SELECTED_WORKS_EXHIBITION_COPY.watchOnYoutube[locale]}
                    </span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
                <button data-inspect
                  type="button"
                  onClick={() => {
                    const div = activeModalWork.divisionId;
                    onCloseWorkModal();
                    onInspectWorld(div);
                  }}
                  className="inline-flex h-10 items-center gap-2 border border-white/18 px-4 text-xs font-medium text-[#f5f2f4] transition-colors hover:border-[#d8a234]/65 hover:text-[#f6cf78] whitespace-nowrap shrink-0"
                >
                  <span>
                    {SELECTED_WORKS_EXHIBITION_COPY.exploreDivision[locale]}
                  </span>
                  <DirectionArrow className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const div = activeModalWork.divisionId;
                    onCloseWorkModal();
                    onStartBriefForDivision(div);
                  }}
                  className="inline-flex h-10 items-center gap-2 border border-[#d8a234] bg-[#d8a234] px-5 text-xs font-semibold text-[#0b0811] transition-colors hover:bg-[#e5b34c] whitespace-nowrap shrink-0"
                >
                  <span>
                    {SELECTED_WORKS_EXHIBITION_COPY.discussProject[locale]}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </dialog>
      )}
    </section>
  );
}
