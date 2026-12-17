import {siteUrl} from '../sitePath';
import { ArrowRight } from 'lucide-react';
import { InnerHeader } from './SiteHeader';
import gsap from 'gsap';
import {
  ArrowUpLeft,
  ArrowUpRight,
  Layers,
} from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  CatalogServiceItem,
  SERVICES_SECTION_COPY,
  getServicesByDivision,
} from '../config/siteContent';
import { DivisionId, Locale, WORLD_SPECS } from '../config/universeData';
import { serviceExamples, serviceQuestions } from '../config/serviceExamples';
import { ServiceCoverCrest } from './ServiceCoverCrest';

interface ServiceDetailViewProps {
  service: CatalogServiceItem;
  locale: Locale;
  onBackToSite: () => void;
  onSelectServiceRoute: (routePath: string) => void;
  onRequestService: (serviceId: string, divisionId: DivisionId) => void;
}

const DIVISION_ORDER: readonly DivisionId[] = [
  'agency',
  'studio',
];

export function ServiceDetailView({
  service,
  locale,
  onBackToSite,
  onSelectServiceRoute,
  onRequestService,
}: ServiceDetailViewProps) {
  const examples = serviceExamples(service);
  const example = examples[0];
  const question = serviceQuestions[service.crestVariant];
  const isArabic = locale === 'ar';
  const CtaArrow = isArabic ? ArrowUpLeft : ArrowUpRight;
  const viewRef = useRef<HTMLDivElement | null>(null);
  const [navDivision, setNavDivision] = useState<DivisionId>(service.divisionId);

  useEffect(() => {
    setNavDivision(service.divisionId);
  }, [service.divisionId]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onBackToSite();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onBackToSite]);

  useLayoutEffect(() => {
    const root = viewRef.current;
    if (!root) return;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const coverBg = root.querySelector<HTMLElement>('[data-service-cover-img]');
      if (coverBg) {
        gsap.fromTo(
          coverBg,
          { scale: 1.07, opacity: 0.78 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.9,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          },
        );
      }

      const heroTexts = gsap.utils.toArray<HTMLElement>(
        '[data-service-hero-text]',
        root,
      );
      if (heroTexts.length) {
        gsap.fromTo(
          heroTexts,
          { y: 18, opacity: 0.82 },
          {
            y: 0,
            opacity: 1,
            duration: 0.48,
            stagger: 0.05,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          },
        );
      }

      const blocks = gsap.utils.toArray<HTMLElement>(
        '[data-service-reveal]',
        root,
      );
      if (blocks.length) {
        gsap.fromTo(
          blocks,
          { y: 18, opacity: 0.35 },
          {
            y: 0,
            opacity: 1,
            duration: 0.52,
            stagger: 0.055,
            delay: 0.04,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          },
        );
      }
    }, root);

    return () => ctx.revert();
  }, [service.id, locale]);

  const currentDivisionSpec = WORLD_SPECS.find(
    (w) => w.id === service.divisionId,
  );
  const divisionTitle = currentDivisionSpec?.name[locale] ?? 'SIMAH';
  const siblingServices = getServicesByDivision(navDivision);

  return (
    <div
      ref={viewRef}
      dir={isArabic ? 'rtl' : 'ltr'}
      className="min-h-screen w-full bg-[#060509] text-[#f5f2f4]"
    >
      {/* Top Return Navigation Bar */}
      <InnerHeader onBack={onBackToSite} division={divisionTitle}
        contactLabel="اطلب الخدمة" onContact={() => onRequestService(service.id, service.divisionId)} />

      {/* Bespoke Service Hero Cover Banner (غلاف بداية صفحة الخدمة) */}
      <section
        aria-label={service.name[locale]}
        data-testid="service-detail-cover"
        className="relative isolate flex min-h-[58vh] items-end overflow-hidden border-b border-white/12 sm:min-h-[64vh]"
      >
        {example && (
          <img src={siteUrl(example.image)} alt="" data-service-cover-img
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-85" />
        )}
        {/* Atmospheric brand gradient scrim + legible dark floor */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060509] via-[#060509]/76 to-[#060509]/42"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: isArabic
              ? `linear-gradient(to left, rgba(6,5,9,0.92) 0%, rgba(6,5,9,0.68) 54%, rgba(6,5,9,0.28) 100%)`
              : `linear-gradient(to right, rgba(6,5,9,0.92) 0%, rgba(6,5,9,0.68) 54%, rgba(6,5,9,0.28) 100%)`,
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-65"
          style={{
            background: `radial-gradient(circle at ${isArabic ? '18% 36%' : '82% 36%'}, ${service.accentHex}33 0%, transparent 56%)`,
          }}
        />

        {/* Architectural geometric crest anchored subtly on the open visual flank */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute top-1/2 h-64 w-64 -translate-y-1/2 opacity-20 md:opacity-80 lg:h-80 lg:w-80 ${
            isArabic ? 'left-8 lg:left-16' : 'right-8 lg:right-16'
          }`}
        >
          <ServiceCoverCrest
            variant={service.crestVariant}
            accentHex={service.accentHex}
          />
        </div>

        {/* Cover Editorial Foreground Content */}
        <div className="relative z-10 mx-auto w-full max-w-6xl px-5 pt-24 pb-12 sm:px-8 sm:pb-16">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[#d8a234]">
              <span className="latin-meta font-display tracking-[0.18em] tabular-nums">
                {service.orderIndex}
              </span>
              <span
                aria-hidden="true"
                className="h-px w-8 bg-[#d8a234]/55"
              />
              <span className={isArabic ? 'ar-meta' : 'tracking-[0.16em]'}>
                {divisionTitle}
              </span>
            </div>

            <p
              className={`mt-3 text-xs text-[#d794c1] ${
                isArabic ? 'ar-meta' : 'tracking-[0.12em] uppercase'
              }`}
            >
              {service.coverTagline[locale]}
            </p>

            <h1
              data-service-hero-text
              className={`mt-4 text-[#f5f2f4] text-balance ${
                isArabic
                  ? 'ar-hero text-[clamp(2.1rem,4.1vw,3.55rem)]'
                  : 'font-display text-[clamp(2rem,4vw,3.35rem)] leading-[1.08] font-semibold tracking-tight'
              }`}
            >
              {service.name[locale]}
            </h1>

            <p
              data-service-hero-text
              className={`mt-5 text-[#e4dce6] ${
                isArabic
                  ? 'ar-body max-w-[54ch] text-[1rem] leading-[1.9]'
                  : 'max-w-2xl text-base leading-relaxed'
              }`}
            >
              {service.summary[locale]}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onRequestService(service.id, service.divisionId)}
                className="inline-flex h-11 items-center gap-2 border border-[#d8a234] bg-[#d8a234] px-6 text-sm font-semibold text-[#0b0811] transition-colors hover:bg-[#e5b34c] whitespace-nowrap shrink-0"
              >
                <span>{SERVICES_SECTION_COPY.requestServiceLabel[locale]}</span>
                <CtaArrow className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onBackToSite} aria-label="العودة للرئيسية" className="header-return pointer-events-auto">
                <ArrowRight aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Architectural Body */}
      <main className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
        {/* Verified Studio Corners / Course Highlights Strip when available */}
        {service.specsBadgeTitle && service.specsBadges && (
          <section
            data-service-reveal
            className="mb-14 border border-white/10 bg-[#0b0812]/90 p-5 sm:p-7"
          >
            <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold text-[#d8a234]">
              <Layers className="h-4 w-4" aria-hidden="true" />
              <span className={isArabic ? 'ar-meta' : 'tracking-[0.14em] uppercase'}>
                {service.specsBadgeTitle[locale]}
              </span>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {service.specsBadges[locale].map((specLabel, i) => (
                <div
                  key={specLabel}
                  className="flex items-center gap-3 border border-white/10 bg-[#120d1c]/90 px-4 py-3 text-sm text-[#f5f2f4]"
                >
                  <span className="latin-meta font-display text-xs font-semibold text-[#d8a234] tabular-nums">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className={isArabic ? 'ar-meta' : undefined}>
                    {specLabel}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Full Service Explanation Overview */}
        <section
          data-service-reveal
          className="grid gap-10 border-b border-white/10 pb-14 lg:grid-cols-12"
        >
          <div className="lg:col-span-4">
            <p
              className={`text-xs font-semibold text-[#d8a234] ${
                isArabic ? 'ar-meta' : 'tracking-[0.18em] uppercase'
              }`}
            >
              {isArabic ? 'تفاصيل الخدمة' : 'Service Overview'}
            </p>
            <h2
              className={`mt-3 text-[#f5f2f4] text-balance ${
                isArabic
                  ? 'ar-heading text-2xl sm:text-[1.75rem]'
                  : 'font-display text-2xl font-semibold'
              }`}
            >
              {service.name[locale]}
            </h2>
          </div>

          <div className="flex flex-col gap-5 lg:col-span-8">
            {service.overview[locale].map((paragraph, idx) => (
              <p
                key={`${service.id}-ov-${idx}`}
                className={`text-[#d5cbd7] ${
                  isArabic
                    ? 'ar-body text-[1rem] leading-[1.95]'
                    : 'text-base leading-relaxed'
                }`}
              >
                {paragraph}
              </p>
            ))}
          </div>
        </section>

        {/* Structured Deliverables / Modules */}
        <section data-service-reveal className="border-b border-white/10 py-14">
          <div className="mb-8 flex items-baseline justify-between gap-4">
            <h2
              className={`text-[#f5f2f4] ${
                isArabic
                  ? 'ar-heading text-2xl'
                  : 'font-display text-2xl font-semibold'
              }`}
            >
              {service.deliverablesHeading[locale]}
            </h2>
            <span className="latin-meta text-xs font-semibold tracking-[0.18em] text-[#d8a234] tabular-nums">
              {String(service.deliverables.length).padStart(2, '0')}
            </span>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {service.deliverables.map((item) => (
              <article
                key={item.index}
                className="border border-white/10 bg-[#0b0812]/90 p-6 transition-colors hover:border-[#d8a234]/45"
              >
                <span className="latin-meta font-display text-xs font-semibold tracking-[0.16em] text-[#d8a234] tabular-nums">
                  {item.index}
                </span>
                <h3
                  className={`mt-2.5 text-[#f5f2f4] ${
                    isArabic
                      ? 'ar-subheading text-[1.1875rem]'
                      : 'font-display text-lg font-medium'
                  }`}
                >
                  {item.title[locale]}
                </h3>
                <p
                  className={`mt-2.5 text-[#cfc5d1] ${
                    isArabic
                      ? 'ar-body text-[0.90625rem] leading-[1.85]'
                      : 'text-sm leading-relaxed'
                  }`}
                >
                  {item.detail[locale]}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Three-Stage Workflow */}
        <section data-service-reveal className="border-b border-white/10 py-14">
          <h2
            className={`text-[#f5f2f4] ${
              isArabic
                ? 'ar-heading text-2xl'
                : 'font-display text-2xl font-semibold'
            }`}
          >
            {service.workflowHeading[locale]}
          </h2>

          <div className="mt-7 grid gap-5 md:grid-cols-3">
            {service.workflow.map((stage) => (
              <div
                key={stage.step}
                className="border border-white/10 bg-[#100b19]/85 p-6"
              >
                <div className="flex items-center gap-3">
                  <span className="latin-meta font-display text-xs font-semibold tracking-[0.16em] text-[#d8a234] tabular-nums">
                    {stage.step}
                  </span>
                  <span aria-hidden="true" className="h-px flex-1 bg-white/10" />
                </div>
                <h3
                  className={`mt-4 text-[#f5f2f4] ${
                    isArabic
                      ? 'ar-subheading text-[1.125rem]'
                      : 'font-display text-base font-semibold'
                  }`}
                >
                  {stage.title[locale]}
                </h3>
                <p
                  className={`mt-2.5 text-[#cfc5d1] ${
                    isArabic
                      ? 'ar-body text-[0.875rem] leading-[1.85]'
                      : 'text-sm leading-relaxed'
                  }`}
                >
                  {stage.description[locale]}
                </p>
              </div>
            ))}
          </div>

          {examples.length > 0 && <section className="mt-10">
            <h3 className="ar-subheading text-2xl">من أعمالنا في هذه الخدمة</h3>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {examples.map(item => <a key={item.url} href={item.url} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-4 rounded-xl border border-white/15 p-3 hover:border-[#f6d794]">
                <img loading="lazy" src={siteUrl(item.image)} alt="" className="h-20 w-24 rounded-lg object-contain"/>
                <span><small className="text-[#f6d794]">{item.video ? 'شاهد على يوتيوب' : 'استكشف على بيهانس'}</small><br/>{item.title}</span>
                <CtaArrow className="ms-auto shrink-0" />
              </a>)}
            </div>
          </section>}
          {isArabic && question && (
            <details className="mt-8 border-y border-white/15 py-5">
              <summary className="ar-subheading cursor-pointer text-xl">{question[0]}</summary>
              <p className="ar-body mt-4 max-w-2xl text-[#d5cdd9]">{question[1]}</p>
            </details>
          )}

          <div className="mt-10 flex flex-wrap items-center justify-between gap-5 border border-[#d8a234]/28 bg-[#130d1e]/92 p-6 sm:p-7">
            <div>
              <p
                className={`text-base font-semibold text-[#f5f2f4] ${
                  isArabic ? 'ar-subheading text-lg' : 'font-display'
                }`}
              >
                {isArabic
                  ? 'هل تناسب هذه الخدمة مشروعك؟'
                  : 'Ready to explore this capability for your brand?'}
              </p>
              <p
                className={`mt-1 text-xs text-[#cfc5d1] ${
                  isArabic ? 'ar-body text-[0.875rem]' : ''
                }`}
              >
                {isArabic
                  ? 'شاركنا تفاصيل مشروعك وسيتواصل معك فريق سِمة لمناقشة النطاق المناسب.'
                  : 'Share your goals and our team will follow up directly to discuss scope.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onRequestService(service.id, service.divisionId)}
              className="inline-flex h-11 items-center gap-2 border border-[#d8a234] bg-[#d8a234] px-6 text-sm font-semibold text-[#0b0811] transition-colors hover:bg-[#e5b34c] whitespace-nowrap shrink-0"
            >
              <span>{SERVICES_SECTION_COPY.requestServiceLabel[locale]}</span>
              <CtaArrow className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </section>

        {/* Cross-Division Service Navigator */}
        <section
          data-service-reveal
          className="pt-14"
          aria-label={isArabic ? 'تصفح جميع الخدمات' : 'Browse All Services'}
        >
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <h2
              className={`text-xs font-semibold text-[#d8a234] ${
                isArabic ? 'ar-meta' : 'tracking-[0.18em] uppercase'
              }`}
            >
              {isArabic ? 'استكشاف جميع خدمات سِمة' : 'Explore All SIMAH Services'}
            </h2>

            <div className="flex flex-wrap gap-1.5">
              {DIVISION_ORDER.map((divId) => {
                const divSpec = WORLD_SPECS.find((w) => w.id === divId);
                const selected = navDivision === divId;
                return (
                  <button
                    key={divId}
                    type="button"
                    onClick={() => setNavDivision(divId)}
                    className={`border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      selected
                        ? 'border-[#d8a234]/80 bg-[#2a122b] text-[#f6cf78]'
                        : 'border-white/12 bg-[#0b0812] text-[#b8adb9] hover:border-white/30 hover:text-white'
                    }`}
                  >
                    {divSpec?.name[locale]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-5 divide-y divide-white/10 border border-white/10 bg-[#09070e]">
            {siblingServices.map((item, idx) => {
              const isCurrent = item.id === service.id;
              return (
                <a
                  key={item.id}
                  href={siteUrl(item.routePath)}
                  onClick={(e) => {
                    e.preventDefault();
                    if (!isCurrent) onSelectServiceRoute(item.routePath);
                  }}
                  className={`flex items-center justify-between gap-4 px-5 py-4 transition-colors ${
                    isCurrent
                      ? 'bg-[#2a122b]/70 text-[#f6cf78]'
                      : 'text-[#cfc5d1] hover:bg-[#130d1d] hover:text-white'
                  }`}
                >
                  <div className="flex items-baseline gap-4">
                    <span className="latin-meta text-xs font-semibold text-[#d8a234] tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span
                      className={
                        isArabic ? 'ar-subheading text-[1.0625rem]' : 'text-sm font-medium'
                      }
                    >
                      {item.name[locale]}
                    </span>
                  </div>
                  <CtaArrow
                    className="h-4 w-4 shrink-0 opacity-75"
                    aria-hidden="true"
                  />
                </a>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
