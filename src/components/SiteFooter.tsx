import {siteUrl} from '../sitePath';
import { ArrowUpLeft, ArrowUpRight } from 'lucide-react';
import {
  AGENCY_CATALOG_SERVICES, STUDIO_CATALOG_SERVICES,
  FOOTER_CONTENT,
  SectionId,
} from '../config/siteContent';
import { DivisionId, Locale } from '../config/universeData';
import { SocialMediaRow } from './SocialIcons';

interface SiteFooterProps {
  world: DivisionId | null;
  locale: Locale;
  onNavigateSection: (sectionId: SectionId) => void;
  onNavigateDivision: (divisionId: DivisionId) => void;
  onOpenInfoPage: (page: 'charter' | 'careers') => void;
  onOpenServiceRoute: (routePath: string) => void;
}

export function SiteFooter({
  world,
  locale,
  onNavigateSection,
  onNavigateDivision,
  onOpenInfoPage,
  onOpenServiceRoute,
}: SiteFooterProps) {
  const isArabic = locale === 'ar';
  const catalog = world === 'agency' ? AGENCY_CATALOG_SERVICES : world === 'studio' ? STUDIO_CATALOG_SERVICES : null;
  const catalogTitle = world === 'studio' ? 'خدمات الاستوديو' : FOOTER_CONTENT.headings.services[locale];
  const DirectionArrow = isArabic ? ArrowUpLeft : ArrowUpRight;

  return (
    <footer
      className="simah-footer mt-16 border-t border-white/12 pt-12 pb-8 sm:mt-20"
    >
      <div className="footer-links grid gap-10 lg:grid-cols-12">
        {/* Column 1: Agency identity, description & social platforms */}
        <div className="flex flex-col gap-6 lg:col-span-4">
          <div className="flex items-center gap-3">
            <span className="ar-heading text-3xl text-[#f4dbab]">سِمة</span>
          </div>

          <p
            className={`text-[var(--footer-ink)] ${
              isArabic
                ? 'ar-body max-w-[36ch] text-[0.90625rem] leading-[1.85]'
                : 'max-w-sm text-sm leading-relaxed'
            }`}
          >
            {FOOTER_CONTENT.description[locale]}
          </p>

          <div className="pt-1">
            <SocialMediaRow world={world} locale={locale} size="sm" />
          </div>
        </div>

        {/* Column 2: Main Navigation */}
        <nav
          aria-label={FOOTER_CONTENT.headings.navigation[locale]}
          className={catalog ? 'lg:col-span-2' : 'lg:col-span-5'}
        >
          <h3
            className={`text-xs font-semibold text-[var(--simah-gold)] ${
              isArabic ? 'ar-meta' : 'tracking-[0.16em] uppercase'
            }`}
          >
            {FOOTER_CONTENT.headings.navigation[locale]}
          </h3>
          <ul className="mt-5 flex flex-col gap-3 text-sm">
            {FOOTER_CONTENT.navLinks.filter(item => item.id !== 'works' || world === 'agency').map((item) => {
              const { target } = item;
              return (
                <li key={item.id}>
                  <a
                    href={siteUrl(target.href.startsWith('#') && target.href !== '#lets-create' ? '/' + target.href : target.href)}
                    onClick={(e) => {
                      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
                      e.preventDefault();
                      if (target.type === 'careers') {
                        onOpenInfoPage('careers');
                      } else {
                        onNavigateSection(target.sectionId);
                      }
                    }}
                    className={`inline-flex items-center text-[var(--footer-ink)] transition-colors hover:text-[var(--link-gold)] ${
                      isArabic ? 'ar-meta' : ''
                    }`}
                  >
                    <span className={target.type === 'careers' ? 'text-[#f1d398]' : undefined}>{item.label[locale]}</span>
                    {target.type === 'careers' && <DirectionArrow className="ms-2 text-[#e9c78b]" size={15} aria-hidden="true"/>}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        {catalog &&
        <nav
          data-footer-catalog
          aria-label={catalogTitle}
          className="lg:col-span-3"
        >
          <h3
            className={`text-xs font-semibold text-[var(--simah-gold)] ${
              isArabic ? 'ar-meta' : 'tracking-[0.16em] uppercase'
            }`}
          >
            {catalogTitle}
          </h3>
          <ul className="mt-5 flex flex-col gap-3 text-sm">
            {catalog.map((srv) => {
              const href = srv.routePath ?? '#our-services';
              return (
                <li key={srv.id}>
                  <a
                    href={siteUrl(href)}
                    onClick={(e) => {
                      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
                      e.preventDefault();
                      if (srv.routePath) {
                        onOpenServiceRoute(srv.routePath);
                      } else {
                        onNavigateSection('our-services');
                      }
                    }}
                    className={`group inline-flex items-center gap-1.5 text-[var(--footer-ink)] transition-colors hover:text-[var(--link-gold)] ${
                      isArabic ? 'ar-meta' : ''
                    }`}
                  >
                    <span>{srv.name[locale]}</span>
                    <DirectionArrow
                      className="h-3.5 w-3.5 shrink-0 opacity-45 transition-opacity group-hover:opacity-100"
                      aria-hidden="true"
                    />
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>}

        {/* Column 4: Our Divisions */}
        <nav
          aria-label={FOOTER_CONTENT.headings.divisions[locale]}
          className="lg:col-span-3"
        >
          <h3
            className={`text-xs font-semibold text-[var(--simah-gold)] ${
              isArabic ? 'ar-meta' : 'tracking-[0.16em] uppercase'
            }`}
          >
            {FOOTER_CONTENT.headings.divisions[locale]}
          </h3>
          <ul className="mt-5 flex flex-col gap-3 text-sm">
            {FOOTER_CONTENT.divisionLinks.map((division) => (
              <li key={division.id}>
                <a
                  href={siteUrl(division.href)}
                  onClick={(e) => {
                    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
                    e.preventDefault();
                    onNavigateDivision(division.id);
                  }}
                  className={`group inline-flex items-center gap-1.5 text-[var(--footer-ink)] transition-colors hover:text-[var(--link-gold)] ${
                    isArabic ? 'ar-meta' : ''
                  }`}
                >
                  <span>{division.label[locale]}</span>
                  <DirectionArrow
                    className="h-3.5 w-3.5 shrink-0 opacity-45 transition-opacity group-hover:opacity-100"
                    aria-hidden="true"
                  />
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      {/* Bottom Copyright & Professional Charter Row */}
      <div
        data-reveal="meta"
        data-reveal-delay="0.24"
        className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-7 text-xs text-[#9c92a0] sm:flex-row sm:items-center"
      >
        <p className={isArabic ? 'ar-meta' : undefined}>
          {FOOTER_CONTENT.copyright[locale]}
        </p>

        <a
          href={siteUrl('/charter/')}
          onClick={(e) => {
            if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
            e.preventDefault();
            onOpenInfoPage('charter');
          }}
          className={`transition-colors hover:text-[var(--link-gold)] ${
            isArabic ? 'ar-meta' : ''
          }`}
        >
          {isArabic
            ? 'ميثاق سِمة للمعايير والقيم المهنية'
            : 'SIMAH Professional Standards & Values'}
        </a>
      </div>
    </footer>
  );
}
