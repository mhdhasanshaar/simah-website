import { InnerHeader } from './SiteHeader';
import { ArrowLeft, ArrowRight, ArrowUpLeft, ArrowUpRight } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  CLIENTS_PAGE_COPY,
  getAllClients,
} from '../config/clientsData';
import { DivisionId, Locale } from '../config/universeData';
import { ClientLogoMedallion } from './ClientLogoMedallion';
import { ClientTestimonialsSection } from './ClientTestimonialsSection';

interface ClientsPageViewProps {
  locale: Locale;
  onBackToHome: () => void;
  onNavigateContact: () => void;
  onExploreRelatedWork: (divisionId: DivisionId) => void;
}

const GALLERY_STAGGER = [
  'lg:translate-y-0',
  'lg:translate-y-4',
  'lg:-translate-y-2',
  'lg:translate-y-3',
] as const;

export function ClientsPageView({
  locale,
  onBackToHome,
  onNavigateContact,
  onExploreRelatedWork,
}: ClientsPageViewProps) {
  const isArabic = locale === 'ar';
  const BackArrow = isArabic ? ArrowRight : ArrowLeft;
  const CtaArrow = isArabic ? ArrowUpLeft : ArrowUpRight;
  const [activeClientId, setActiveClientId] = useState<string | null>(null);

  const allClients = useMemo(() => getAllClients(), []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onBackToHome();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onBackToHome]);

  const handleToggleClient = (clientId: string) => {
    setActiveClientId((prev) => (prev === clientId ? null : clientId));
  };

  return (
    <div
      dir={isArabic ? 'rtl' : 'ltr'}
      className="min-h-screen w-full bg-[#060509] text-[#f5f2f4]"
    >
      {/* Top Return Navigation Bar */}
      <InnerHeader onBack={onBackToHome} onContact={onNavigateContact} />

      <main className="relative">
        {/* Section 1: All 23 Client Logos Spatial Showcase */}
        <section
          aria-labelledby="clients-page-heading"
          className="relative overflow-hidden pt-16 pb-24 sm:pt-24 sm:pb-32"
        >
          {/* Ambient radial depth & sweeping orbital arcs */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_12%,rgba(151,37,135,0.18),transparent_48%),radial-gradient(ellipse_at_84%_35%,rgba(216,162,52,0.12),transparent_46%)]" />
            <svg
              viewBox="0 0 1440 860"
              fill="none"
              preserveAspectRatio="xMidYMin slice"
              className="absolute inset-x-0 top-0 h-[53.75rem] w-full opacity-45"
            >
              <ellipse
                cx="720"
                cy="340"
                rx="700"
                ry="230"
                transform="rotate(-4 720 340)"
                stroke="url(#simahAllClientsOrbit)"
                strokeWidth="1"
              />
              <defs>
                <linearGradient
                  id="simahAllClientsOrbit"
                  x1="20"
                  y1="340"
                  x2="1420"
                  y2="340"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#d8a234" stopOpacity="0" />
                  <stop offset="30%" stopColor="#d8a234" stopOpacity="0.26" />
                  <stop offset="70%" stopColor="#d794c1" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#972587" stopOpacity="0" />
                </linearGradient>
              </defs>
            </svg>
          </div>

          <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
            {/* Page Editorial Header */}
            <div className="border-b border-white/12 pb-10">
              <div className="flex items-center gap-3 text-xs font-medium text-[#d8a234]">
                <span aria-hidden="true" className="h-px w-8 bg-[#d8a234]/50" />
                {isArabic ? (
                  <span className="ar-meta">{CLIENTS_PAGE_COPY.eyebrowAr}</span>
                ) : (
                  <span className="latin-meta font-display tracking-[0.18em]">
                    {CLIENTS_PAGE_COPY.eyebrowEn}
                  </span>
                )}
              </div>

              <h1
                id="clients-page-heading"
                className={`mt-4 text-[#f5f2f4] text-balance ${
                  isArabic
                    ? 'ar-heading text-[clamp(2.15rem,4vw,3.4rem)]'
                    : 'font-display text-[clamp(2.1rem,4vw,3.35rem)] leading-[1.12] font-semibold tracking-tight'
                }`}
              >
                {isArabic ? (
                  <>
                    {CLIENTS_PAGE_COPY.headlineArPrefix}{' '}
                    <span className="ar-display-swash text-[#f6cf78]">
                      {CLIENTS_PAGE_COPY.headlineArAccent}
                    </span>
                  </>
                ) : (
                  CLIENTS_PAGE_COPY.headlineEn
                )}
              </h1>

              <div className="mt-4 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
                <p
                  className={`text-[#D4D4D8] ${
                    isArabic
                      ? 'ar-body max-w-2xl text-[0.96875rem] font-normal leading-[1.88] sm:text-base'
                      : 'max-w-2xl text-sm leading-relaxed sm:text-base'
                  }`}
                >
                  {CLIENTS_PAGE_COPY.lead[locale]}
                </p>

                {/* Quiet unboxed metadata line */}
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#9c92a0]">
                  <span className="latin-meta font-display text-sm font-semibold text-[#f6cf78] tabular-nums">
                    {allClients.length}
                  </span>
                  <span className={isArabic ? 'ar-meta text-[#cfc5d1]' : 'text-[#cfc5d1]'}>
                    {CLIENTS_PAGE_COPY.brandsCountLabel[locale]}
                  </span>
                  <span aria-hidden="true" className="text-white/25">
                    ·
                  </span>
                  <span className={isArabic ? 'ar-meta' : ''}>
                    {CLIENTS_PAGE_COPY.revealInstruction[locale]}
                  </span>
                </div>
              </div>
            </div>

            {/* Full 23-Client Architectural Staggered Gallery */}
            <div
              data-testid="all-clients-gallery"
              className="mt-14 grid grid-cols-2 gap-x-4 gap-y-8 pb-6 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-9 lg:grid-cols-4 lg:gap-x-7 lg:gap-y-10"
            >
              {allClients.map((client, idx) => (
                <div
                  key={client.id}
                  data-clients-reveal="logo"
                  className={GALLERY_STAGGER[idx % GALLERY_STAGGER.length]}
                >
                  <ClientLogoMedallion
                    client={client}
                    locale={locale}
                    isActive={activeClientId === client.id}
                    onToggleActive={handleToggleClient}
                    floatVariant={null}
                    size="gallery"
                    indexNumber={String(idx + 1).padStart(2, '0')}
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 2: Complete, Unmodified Existing Client Experiences Section */}
        <ClientTestimonialsSection
          locale={locale}
          onExploreRelatedWork={onExploreRelatedWork}
        />

        {/* Quiet Closing Action Band */}
        <section className="border-t border-white/10 bg-[#060509] py-16">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-5 sm:flex-row sm:items-center sm:px-8">
            <button
              type="button"
              onClick={onBackToHome} aria-label="العودة للموقع" className="header-return pointer-events-auto">
                <BackArrow aria-hidden="true" />
              </button>

            <button
              type="button"
              onClick={onNavigateContact}
              className="inline-flex h-11 cursor-pointer items-center gap-2 border border-[#d8a234] bg-[#d8a234] px-6 text-xs font-semibold text-[#0b0811] transition-colors hover:bg-[#e5b34c] whitespace-nowrap"
            >
              <span className={isArabic ? 'ar-meta' : ''}>
                {CLIENTS_PAGE_COPY.startProjectCta[locale]}
              </span>
              <CtaArrow className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
