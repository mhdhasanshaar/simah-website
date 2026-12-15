import { SectionLabel } from './SectionLabel';
import {
  ArrowUpLeft,
  ArrowUpRight,
  ExternalLink,
  Play,
  X,
} from 'lucide-react';
import { MouseEvent, useState } from 'react';
import { buildYouTubeEmbedUrl } from '../config/selectedWorksData';
import {
  CLIENT_TESTIMONIALS_CONTENT,
  CLIENT_TESTIMONIAL_ITEMS,
} from '../config/siteContent';
import { DivisionId, Locale } from '../config/universeData';
import { RevealText } from './RevealText';
import { TestimonialParticles } from './TestimonialParticles';

interface ClientTestimonialsSectionProps {
  locale: Locale;
  onExploreRelatedWork: (divisionId: DivisionId) => void;
}

const STAGGER_OFFSETS = [
  'md:-translate-y-4',
  'md:translate-y-7',
  'md:-translate-y-1',
] as const;

const FLOAT_CLASSES = [
  'testimonial-levitate-0',
  'testimonial-levitate-1',
  'testimonial-levitate-2',
] as const;

function getYouTubePosterUrl(youtubeId: string, fallback = false): string {
  return fallback
    ? `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`
    : `https://i.ytimg.com/vi/${youtubeId}/hq720.jpg`;
}

export function ClientTestimonialsSection({
  locale,
  onExploreRelatedWork,
}: ClientTestimonialsSectionProps) {
  const isArabic = locale === 'ar';
  const [manualPlayIds, setManualPlayIds] = useState<Record<string, boolean>>({});
  const [hoveredCardId, setHoveredCardId] = useState<string | null>(null);
  const [tiltState, setTiltState] = useState<
    Record<string, { rx: number; ry: number }>
  >({});
  const [fallbackThumbIds, setFallbackThumbIds] = useState<
    Record<string, boolean>
  >({});

  const DirectionArrow = isArabic ? ArrowUpLeft : ArrowUpRight;

  const handleCardPointerMove = (
    id: string,
    e: MouseEvent<HTMLElement>,
  ) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTiltState((prev) => ({
      ...prev,
      [id]: {
        rx: Number((-ny * 5.5).toFixed(2)),
        ry: Number((nx * 6.5).toFixed(2)),
      },
    }));
  };

  const handleCardPointerLeave = (id: string) => {
    setHoveredCardId((curr) => (curr === id ? null : curr));
    setTiltState((prev) => ({ ...prev, [id]: { rx: 0, ry: 0 } }));
  };

  return (
    <section
      id="client-stories"
      aria-labelledby="client-stories-heading"
      className="pointer-events-auto relative scroll-mt-20 overflow-hidden border-t border-white/10 bg-[#060509]/76 py-24 backdrop-blur-[2px] sm:py-32"
    >
      {/* Subtle ambient glow + drifting dust revealed gently on scroll */}
      <div
        data-reveal="ambient"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_20%_55%,rgba(151,37,135,0.16),transparent_52%),radial-gradient(ellipse_at_80%_45%,rgba(216,162,52,0.12),transparent_50%)]" />
        <TestimonialParticles />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        {/* Clean editorial section header */}
        <div className="border-b border-white/10 pb-8">
          <div className="max-w-2xl">
            <SectionLabel index={CLIENT_TESTIMONIALS_CONTENT.index} label={CLIENT_TESTIMONIALS_CONTENT.kicker[locale]} />

            <RevealText
              key={`testimonials-h2-${locale}`}
              id="client-stories-heading"
              as="h2"
              variant="headline"
              delay={0.12}
              className={`mt-4 text-[#f5f2f4] text-balance ${
                isArabic
                  ? 'ar-heading text-[clamp(2rem,3.5vw,3.05rem)]'
                  : 'font-display text-[clamp(1.9rem,3.4vw,3rem)] leading-[1.14] font-semibold tracking-tight'
              }`}
            >
              {CLIENT_TESTIMONIALS_CONTENT.headline[locale]}
            </RevealText>

            <RevealText
              key={`testimonials-lead-${locale}`}
              as="p"
              variant="body"
              delay={0.26}
              className={`mt-3.5 max-w-xl text-[#D4D4D8] ${
                isArabic
                  ? 'ar-body text-[0.96875rem] font-normal leading-[1.88] sm:text-base'
                  : 'text-sm leading-relaxed sm:text-base'
              }`}
            >
              {CLIENT_TESTIMONIALS_CONTENT.lead[locale]}
            </RevealText>
          </div>
        </div>

        {/* Client video */}
        <div
          data-reveal-group="cards"
          data-reveal-delay="0.2"
          className="mx-auto mt-12 grid max-w-sm grid-cols-1 items-start pb-8"
        >
          {CLIENT_TESTIMONIAL_ITEMS.map((item, idx) => {
            const isPlaying = Boolean(manualPlayIds[item.id]);
            const isHovered = hoveredCardId === item.id;
            const posterSrc = getYouTubePosterUrl(
              item.youtubeId,
              Boolean(fallbackThumbIds[item.id]),
            );
            const tilt = tiltState[item.id] ?? { rx: 0, ry: 0 };

            return (
              <div
                key={item.id}
                data-reveal-item
                className={`relative ${STAGGER_OFFSETS[idx % STAGGER_OFFSETS.length]}`}
              >
                {/* Levitating Wrapper */}
                <div
                  className={`relative ${FLOAT_CLASSES[idx % FLOAT_CLASSES.length]} ${
                    isHovered || isPlaying ? 'testimonial-levitate-paused' : ''
                  }`}
                >
                  {/* Soft multi-layer luminous outer glow halo behind the card */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute -inset-4 -z-10 bg-[radial-gradient(circle_at_50%_28%,rgba(216,162,52,0.3)_0%,rgba(151,37,135,0.26)_48%,transparent_78%)] blur-2xl transition-opacity duration-500 ${
                      isHovered || isPlaying ? 'opacity-100' : 'opacity-70'
                    }`}
                  />

                  {/* Interactive 3D tilted sculpted obsidian prism */}
                  <article
                    onMouseEnter={() => setHoveredCardId(item.id)}
                    onMouseMove={(e) => handleCardPointerMove(item.id, e)}
                    onMouseLeave={() => handleCardPointerLeave(item.id)}
                    style={{
                      transform: isPlaying
                        ? 'perspective(1200px) translateY(-6px)'
                        : `perspective(1200px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateY(${
                            isHovered ? '-8px' : '0px'
                          })`,
                    }}
                    className="group testimonial-prism-surface relative flex flex-col border border-[#d8a234]/22 backdrop-blur-md transition-[transform,border-color] duration-300 ease-out hover:border-[#d8a234]/55"
                  >
                    {/* Top hairline specular metallic accent */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#f6cf78]/70 to-transparent"
                    />

                    {/* Floating vertical video viewport suspended inside prism */}
                    <div className="relative flex justify-center px-6 pt-7 pb-3">
                      <div className="testimonial-video-chamfer relative aspect-[9/16] w-full max-w-[16.75rem] overflow-hidden border border-[#d8a234]/28 bg-black shadow-[0_18px_50px_rgba(0,0,0,0.72),0_0_32px_rgba(216,162,52,0.16)] transition-shadow duration-300 group-hover:border-[#d8a234]/60 group-hover:shadow-[0_22px_56px_rgba(0,0,0,0.82),0_0_42px_rgba(216,162,52,0.28)]">
                        {isPlaying ? (
                          <>
                            <iframe
                              key={`${item.id}-player`}
                              src={buildYouTubeEmbedUrl(item.youtubeId, {
                                autoplay: true,
                                muted: false,
                              })}
                              title={item.title[locale]}
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen
                              className="h-full w-full border-0"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                setManualPlayIds((prev) => ({
                                  ...prev,
                                  [item.id]: false,
                                }));
                              }}
                              aria-label={
                                CLIENT_TESTIMONIALS_CONTENT.closeVideoAction[
                                  locale
                                ]
                              }
                              className="absolute top-3 end-3 z-10 inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-white/25 bg-[#060509]/88 text-[#f5f2f4] transition-colors hover:border-[#d8a234] hover:text-[#f6cf78]"
                            >
                              <X className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setManualPlayIds((prev) => ({
                                ...prev,
                                [item.id]: true,
                              }));
                            }}
                            aria-label={`${CLIENT_TESTIMONIALS_CONTENT.playAction[locale]} — ${item.title[locale]}`}
                            className="relative block h-full w-full cursor-pointer text-start focus-visible:outline-none"
                          >
                            <div
                              data-reveal="media"
                              data-reveal-delay={String(0.12 + idx * 0.1)}
                              className="h-full w-full"
                            >
                              <img
                                src={posterSrc}
                                alt={item.title[locale]}
                                loading="lazy"
                                onError={() =>
                                  setFallbackThumbIds((prev) =>
                                    prev[item.id]
                                      ? prev
                                      : { ...prev, [item.id]: true },
                                  )
                                }
                                className="h-full w-full object-cover opacity-90 transition-transform duration-500 group-hover:scale-[1.03] group-hover:opacity-100"
                              />
                            </div>

                            {/* Subtle obsidian vignette overlay */}
                            <div
                              aria-hidden="true"
                              className="absolute inset-0 bg-gradient-to-t from-[#060509]/60 via-transparent to-[#060509]/30"
                            />

                            {/* Centered Play icon */}
                            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                              <span className="inline-flex h-14 w-14 -translate-y-4 items-center justify-center border border-[#d8a234]/85 bg-[#09070e]/78 text-[#f6cf78] shadow-[0_0_28px_rgba(216,162,52,0.35)] backdrop-blur-sm transition-all duration-300 group-hover:scale-108 group-hover:bg-[#d8a234] group-hover:text-[#0b0811]">
                                <Play
                                  className="h-5 w-5 fill-current"
                                  aria-hidden="true"
                                />
                              </span>
                            </div>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Concise minimal caption & action row */}
                    <div className="px-6 pt-3 pb-6">
                      <p
                        className={`text-[#f5f2f4] ${
                          isArabic
                            ? 'ar-subheading text-[1.0625rem]'
                            : 'font-display text-sm font-semibold'
                        }`}
                      >
                        {item.title[locale]}
                      </p>
                      <p
                        className={`mt-1 text-xs text-[#d794c1] ${
                          isArabic ? 'ar-meta' : ''
                        }`}
                      >
                        {item.scope[locale]}
                      </p>

                      <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/10 pt-3.5">
                        <button
                          type="button"
                          onClick={() =>
                            onExploreRelatedWork(item.relatedDivisionId)
                          }
                          className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-[#d8a234] transition-colors hover:text-[#f6cf78]"
                        >
                          <span className={isArabic ? 'ar-meta' : ''}>
                            {item.relatedWorkLabel[locale]}
                          </span>
                          <DirectionArrow
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                        </button>

                        <a
                          href={item.youtubeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${CLIENT_TESTIMONIALS_CONTENT.openYoutubeAction[locale]} — ${item.title[locale]}`}
                          className="inline-flex h-7 w-7 items-center justify-center border border-white/12 text-[#b8adb9] transition-colors hover:border-white/30 hover:text-[#f5f2f4]"
                        >
                          <ExternalLink
                            className="h-3 w-3"
                            aria-hidden="true"
                          />
                        </a>
                      </div>
                    </div>
                  </article>

                  {/* Soft suspended floor shadow / luminous reflection under each levitating card */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none mx-auto mt-4 h-5 w-4/5 rounded-full bg-[radial-gradient(ellipse,rgba(216,162,52,0.26)_0%,rgba(151,37,135,0.24)_55%,transparent_100%)] blur-xl transition-opacity duration-300 ${
                      isHovered || isPlaying ? 'opacity-95' : 'opacity-60'
                    }`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
