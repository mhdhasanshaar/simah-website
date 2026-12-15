import { SectionLabel } from './SectionLabel';
import { ArrowUpLeft, ArrowUpRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  CLIENTS_SECTION_COPY,
  SIMAH_CLIENTS_CATALOG,
  getFeaturedClients,
} from '../config/clientsData';
import { Locale } from '../config/universeData';
import { ClientLogoMedallion } from './ClientLogoMedallion';

interface ClientsSectionProps {
  locale: Locale;
  onOpenClientsPage: () => void;
}

const UPPER_ORBIT_OFFSETS = [
  'lg:translate-y-4',
  'lg:-translate-y-3',
  'lg:translate-y-2',
  'lg:-translate-y-4',
  'lg:translate-y-3',
] as const;

const LOWER_ORBIT_OFFSETS = [
  'lg:-translate-y-2',
  'lg:translate-y-4',
  'lg:-translate-y-3',
  'lg:translate-y-3',
  'lg:-translate-y-1',
] as const;

export function ClientsSection({
  locale,
  onOpenClientsPage,
}: ClientsSectionProps) {
  const isArabic = locale === 'ar';
  const [activeClientId, setActiveClientId] = useState<string | null>(null);
  const DirectionArrow = isArabic ? ArrowUpLeft : ArrowUpRight;

  const featuredClients = useMemo(() => getFeaturedClients(), []);
  const upperTier = featuredClients.slice(0, 5);
  const lowerTier = featuredClients.slice(5, 10);

  const handleToggleClient = (clientId: string) => {
    setActiveClientId((prev) => (prev === clientId ? null : clientId));
  };

  return (
    <section
      id="our-clients" data-section="our-clients"
      aria-labelledby="our-clients-heading"
      className="pointer-events-auto relative scroll-mt-20 overflow-hidden border-t border-white/10 bg-[#060509]/92 py-24 backdrop-blur-[3px] sm:py-32"
    >
      {/* Subtle orbital universe geometry connecting this showcase to SIMAH's 3D world */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_78%_28%,rgba(151,37,135,0.18),transparent_52%),radial-gradient(ellipse_at_18%_72%,rgba(216,162,52,0.13),transparent_50%)]" />
        <svg
          viewBox="0 0 1440 720"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 h-full w-full opacity-70"
        >
          <ellipse
            cx="720"
            cy="390"
            rx="660"
            ry="195"
            transform="rotate(-5 720 390)"
            stroke="url(#simahClientOrbitGold)"
            strokeWidth="1"
          />
          <ellipse
            cx="720"
            cy="410"
            rx="530"
            ry="145"
            transform="rotate(4 720 410)"
            stroke="url(#simahClientOrbitPlum)"
            strokeWidth="1"
            strokeDasharray="4 10"
          />
          <defs>
            <linearGradient
              id="simahClientOrbitGold"
              x1="60"
              y1="390"
              x2="1380"
              y2="390"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#d8a234" stopOpacity="0" />
              <stop offset="28%" stopColor="#d8a234" stopOpacity="0.34" />
              <stop offset="72%" stopColor="#d794c1" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#972587" stopOpacity="0" />
            </linearGradient>
            <linearGradient
              id="simahClientOrbitPlum"
              x1="190"
              y1="410"
              x2="1250"
              y2="410"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#972587" stopOpacity="0" />
              <stop offset="50%" stopColor="#d8a234" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#972587" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        {/* Editorial Header Row */}
        <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <SectionLabel index="07" label={isArabic ? CLIENTS_SECTION_COPY.eyebrowAr : CLIENTS_SECTION_COPY.eyebrowEn} />

            <h2
              id="our-clients-heading"
              className={`mt-4 text-[#f5f2f4] text-balance ${
                isArabic
                  ? 'ar-heading text-[clamp(2rem,3.5vw,3.05rem)]'
                  : 'font-display text-[clamp(1.9rem,3.4vw,3rem)] leading-[1.14] font-semibold tracking-tight'
              }`}
            >
              {isArabic ? (
                <>
                  {CLIENTS_SECTION_COPY.headlineArPrefix}{' '}
                  <span className="ar-display-swash text-[#f6cf78]">
                    {CLIENTS_SECTION_COPY.headlineArAccent}
                  </span>
                </>
              ) : (
                CLIENTS_SECTION_COPY.headlineEn
              )}
            </h2>

            <p
              className={`mt-3.5 max-w-xl text-[#D4D4D8] ${
                isArabic
                  ? 'ar-body text-[0.96875rem] font-normal leading-[1.88] sm:text-base'
                  : 'text-sm leading-relaxed sm:text-base'
              }`}
            >
              {CLIENTS_SECTION_COPY.lead[locale]}
            </p>
          </div>
        </div>

        {/* Spatial Two-Tier Orbital Constellation Showcase */}
        <div className="mt-14 space-y-7 sm:mt-16 lg:space-y-10">
          {/* Upper Orbital Tier (5 curated brands) */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-5 lg:gap-6 lg:pe-8">
            {upperTier.map((client, idx) => (
              <div
                key={client.id}
                className={UPPER_ORBIT_OFFSETS[idx % UPPER_ORBIT_OFFSETS.length]}
              >
                <ClientLogoMedallion
                  client={client}
                  locale={locale}
                  isActive={activeClientId === client.id}
                  onToggleActive={handleToggleClient}
                  floatVariant={(idx % 3) as 0 | 1 | 2}
                  size="featured"
                />
              </div>
            ))}
          </div>

          {/* Lower Offset Orbital Tier (5 curated brands, shifted horizontally on desktop for non-grid spatial flow) */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-5 lg:gap-6 lg:ps-8">
            {lowerTier.map((client, idx) => (
              <div
                key={client.id}
                className={LOWER_ORBIT_OFFSETS[idx % LOWER_ORBIT_OFFSETS.length]}
              >
                <ClientLogoMedallion
                  client={client}
                  locale={locale}
                  isActive={activeClientId === client.id}
                  onToggleActive={handleToggleClient}
                  floatVariant={((idx + 1) % 3) as 0 | 1 | 2}
                  size="featured"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Quiet Editorial Footnote & Secondary Discovery Anchor */}
        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#a99fae] sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span className="latin-meta font-display text-[#d8a234] tabular-nums">
              {String(featuredClients.length).padStart(2, '0')} /{' '}
              {String(SIMAH_CLIENTS_CATALOG.length).padStart(2, '0')}
            </span>
            <span aria-hidden="true" className="text-white/25">
              ·
            </span>
            <span className={isArabic ? 'ar-meta' : ''}>
              {CLIENTS_SECTION_COPY.touchHint[locale]}
            </span>
          </div>

          <a
            href="/clients"
            onClick={(e) => {
              e.preventDefault();
              onOpenClientsPage();
            }}
            className="group inline-flex items-center gap-1.5 text-xs font-medium text-[#d8a234] transition-colors hover:text-[#f6cf78] whitespace-nowrap"
          >
            <span className={isArabic ? 'ar-meta' : ''}>
              {CLIENTS_SECTION_COPY.exploreAllCta[locale]}
            </span>
            <DirectionArrow
              className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </a>
        </div>
      </div>
    </section>
  );
}
