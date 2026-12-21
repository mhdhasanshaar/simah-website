import {siteUrl} from '../sitePath';
import { SectionLabel } from './SectionLabel';
import { ArrowUpLeft, ArrowUpRight } from 'lucide-react';
import { type CSSProperties, useMemo, useState } from 'react';
import {
  type ClientBrandItem,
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

export function ClientsSection({
  locale,
  onOpenClientsPage,
}: ClientsSectionProps) {
  const isArabic = locale === 'ar';
  const DirectionArrow = isArabic ? ArrowUpLeft : ArrowUpRight;

  const featuredClients = useMemo(() => [
    ...getFeaturedClients(),
    ...SIMAH_CLIENTS_CATALOG.filter(client => !client.featured),
  ].slice(0, 20), []);

  const midpoint = Math.ceil(featuredClients.length / 2);

  return (
    <section
      id="our-clients" data-section="our-clients"
      aria-labelledby="our-clients-heading"
      className={`pointer-events-auto relative overflow-hidden border-t border-white/10 bg-[#060509]/92 py-24 backdrop-blur-[3px] sm:py-32 clients-double`}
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
        <div className={`flex flex-col justify-between gap-6 border-b border-white/10 md:flex-row md:items-end pb-4`}>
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

          <div className="client-rows">
            <ClientRow clients={featuredClients.slice(0, midpoint)} locale={locale} />
            <ClientRow clients={featuredClients.slice(midpoint)} locale={locale} reverse />
          </div>

        {/* Quiet Editorial Footnote & Secondary Discovery Anchor */}
        <div className={`mt-2 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#a99fae] sm:flex-row sm:items-center`}>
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
            href={siteUrl('/clients')}
            onClick={(e) => {
              if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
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

function ClientRow({clients, locale, reverse = false}: {
  clients: readonly ClientBrandItem[];
  locale: Locale;
  reverse?: boolean;
}) {
  const [activeClientId, setActiveClientId] = useState<string | null>(null);
  const handleToggleClient = (clientId: string) => {
    setActiveClientId((prev) => (prev === clientId ? null : clientId));
  };

  return (
    <div
      className="client-loop"
      data-reverse={reverse || undefined}
      data-paused={activeClientId !== null}
      style={{ '--count': clients.length } as CSSProperties}
    >
      {clients.map((client, index) => (
        <div key={client.id} className="min-w-0" style={{ '--slot': index } as CSSProperties}>
          <ClientLogoMedallion
            client={client}
            locale={locale}
            isActive={activeClientId === client.id}
            onToggleActive={handleToggleClient}
            floatVariant={null}
            size="featured"
          />
        </div>
      ))}
    </div>
  );
}
