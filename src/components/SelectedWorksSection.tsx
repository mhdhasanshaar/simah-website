import {siteUrl} from '../sitePath';
import {projectForVideo} from '../config/projects';
import { SectionLabel } from './SectionLabel';
import {
  ArrowUpLeft,
  ArrowUpRight,
  ImageOff,
  X,
} from 'lucide-react';
import { useLayoutEffect, useEffect, useRef, useState } from 'react';
import {
  SELECTED_WORKS_EXHIBITION_COPY,
  SelectedWorkItem,
  buildYouTubeEmbedUrl,
} from '../config/selectedWorksData';
import { DivisionId, Locale } from '../config/universeData';
import { RevealText } from './RevealText';

interface SelectedWorksSectionProps {
  locale: Locale;
  flatGallery: boolean;
  visibleWorks: readonly SelectedWorkItem[];
  galleryBlend: number;
  activeModalWork: SelectedWorkItem | null;
  onProject: (path:string)=>void;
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
          src={siteUrl(item.videoSrc)}
          poster={siteUrl(item.fullSrc)}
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
        src={siteUrl(item.fullSrc)}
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
  activeModalWork,
  onProject,
  onOpenWorksArchive,
  onOpenWorkModal,
  onCloseWorkModal,
  onInspectWorld,
  onStartBriefForDivision,
}: SelectedWorksSectionProps) {
  const isArabic = locale === 'ar';
  const DirectionArrow = isArabic ? ArrowUpLeft : ArrowUpRight;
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
  }, [workOpen]);

  useEffect(()=>{
    if(!activeModalWork)return;
    const close=(e:KeyboardEvent)=>{if(e.key==='Escape')onCloseWorkModal()};
    window.addEventListener('keydown',close);
    return ()=>window.removeEventListener('keydown',close);
  },[activeModalWork,onCloseWorkModal]);

  const details=(work:SelectedWorkItem)=>{
    const story=projectForVideo(work.youtubeId);
    if(!story)return null;
    return <a className="story-link" href={siteUrl(story.path)}
      aria-label={'تفاصيل المشروع، '+story.title}
      onPointerDown={e=>e.stopPropagation()} onPointerUp={e=>e.stopPropagation()}
      onClick={e=>{e.stopPropagation();if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey){e.preventDefault();onProject(story.path)}}}>
      تفاصيل المشروع
    </a>
  };

  // Runway scales cleanly with project count so each floating canvas breathes without dead space
  const runwayHeightVh = Math.max(185, visibleWorks.length * 26 + 65);

  return (
    <section
      id="selected-works"
      data-section="selected-works"
      data-gallery-active={galleryBlend >= 0.45 ? 'true' : 'false'}
      style={{ minHeight: flatGallery ? undefined : `${runwayHeightVh}vh` }}
      className={flatGallery ? 'pointer-events-none relative scroll-mt-16' : 'pointer-events-none relative'}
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

      </div>

      {flatGallery && (
        <div className="pointer-events-auto mx-auto grid max-w-7xl gap-6 px-5 pb-12 sm:grid-cols-2 lg:grid-cols-3">
          {visibleWorks.map(work => (
            <article key={work.id}><button onClick={() => onOpenWorkModal(work)} className="group text-start">
              <img src={siteUrl(work.gallerySrc)} loading="lazy" alt="" className="aspect-video w-full rounded-lg bg-black object-contain"/>
              <span className="mt-3 block group-hover:text-[#f6cf78]">{work.title[locale]} ↖</span>
            </button>
            </article>
          ))}
        </div>
      )}

      {/* Direct Video Playback (No Special Card) + Simple Details Button Underneath */}
      {activeModalWork && (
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
                  src={siteUrl(activeModalWork.videoSrc)}
                  poster={siteUrl(activeModalWork.fullSrc)}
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

            <div className="flex flex-wrap items-baseline justify-center gap-4">
              {details(activeModalWork)}
              {activeModalWork.youtubeId && <a className="inline-flex min-h-11 items-center text-sm text-[#edce95]" href={'https://www.youtube.com/watch?v='+activeModalWork.youtubeId} target="_blank" rel="noreferrer">افتح على يوتيوب</a>}
            </div>
          </div>
        </dialog>
      )}

    </section>
  );
}
