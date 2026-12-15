import gsap from 'gsap';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpLeft,
  ArrowUpRight,
  Mail,
} from 'lucide-react';
import { useEffect, useLayoutEffect, useRef } from 'react';
import {
  PRIVACY_POLICY_CONTENT,
  SIMAH_AGENCY_CONTACT,
} from '../config/siteContent';
import { Locale } from '../config/universeData';
import { RevealText } from './RevealText';

interface PrivacyPolicyViewProps {
  locale: Locale;
  onBackToSite: () => void;
  onNavigateContact: () => void;
  onToggleLocale: () => void;
}

export function PrivacyPolicyView({
  locale,
  onBackToSite,
  onNavigateContact,
  onToggleLocale,
}: PrivacyPolicyViewProps) {
  const isArabic = locale === 'ar';
  const BackArrow = isArabic ? ArrowRight : ArrowLeft;
  const CtaArrow = isArabic ? ArrowUpLeft : ArrowUpRight;
  const viewRef = useRef<HTMLDivElement | null>(null);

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
      const items = gsap.utils.toArray<HTMLElement>(
        '[data-privacy-reveal="section"]',
        root,
      );
      if (items.length) {
        gsap.fromTo(
          items,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.62,
            stagger: 0.08,
            delay: 0.2,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          },
        );
      }
    }, root);

    return () => ctx.revert();
  }, [locale]);

  return (
    <div
      ref={viewRef}
      dir={isArabic ? 'rtl' : 'ltr'}
      className="min-h-screen w-full bg-[#060509] text-[#f5f2f4]"
    >
      {/* Top Return Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#060509]/92 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          <button
            type="button"
            onClick={onBackToSite} aria-label="العودة للموقع" className="header-return pointer-events-auto">
                <ArrowRight aria-hidden="true" />
              </button>

          <bdi
            dir="ltr"
            className="brand-wordmark hidden text-sm font-semibold tracking-[0.22em] text-[#f5f2f4] uppercase sm:block"
          >
            SIMAH AGENCY
          </bdi>

          
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-5 pt-14 pb-32 sm:px-8 sm:pt-20">
        <div className="border-b border-white/10 pb-10">
          <div className="flex items-center gap-3 text-xs font-medium text-[#d8a234]">
            <span className={isArabic ? 'ar-meta' : 'tracking-[0.18em]'}>
              {PRIVACY_POLICY_CONTENT.kicker[locale]}
            </span>
          </div>

          <RevealText
            key={`privacy-title-${locale}`}
            as="h1"
            trigger="mount"
            variant="headline"
            delay={0.08}
            className={`mt-4 text-[#f5f2f4] text-balance ${
              isArabic
                ? 'ar-heading text-[clamp(2.15rem,4vw,3.35rem)]'
                : 'font-display text-[clamp(2.1rem,4vw,3.3rem)] leading-[1.08] font-semibold tracking-tight'
            }`}
          >
            {PRIVACY_POLICY_CONTENT.title[locale]}
          </RevealText>

          <RevealText
            key={`privacy-intro-${locale}`}
            as="p"
            trigger="mount"
            variant="body"
            delay={0.2}
            className={`mt-5 text-[#cfc5d1] ${
              isArabic
                ? 'ar-body max-w-[60ch] text-[1rem] leading-[1.92]'
                : 'max-w-2xl text-sm leading-relaxed sm:text-base'
            }`}
          >
            {PRIVACY_POLICY_CONTENT.intro[locale]}
          </RevealText>
        </div>

        <div className="mt-10 divide-y divide-white/10 border-b border-white/10">
          {PRIVACY_POLICY_CONTENT.sections.map((section) => (
            <section
              key={section.id}
              data-privacy-reveal="section"
              aria-labelledby={`privacy-${section.id}`}
              className="py-8 sm:py-10"
            >
              <div className="flex items-baseline gap-4">
                <span className="latin-meta font-display text-xs font-semibold tracking-[0.18em] text-[#d8a234] tabular-nums">
                  {section.index}
                </span>
                <h2
                  id={`privacy-${section.id}`}
                  className={`text-[#f5f2f4] ${
                    isArabic
                      ? 'ar-subheading text-[1.3125rem]'
                      : 'font-display text-xl font-medium'
                  }`}
                >
                  {section.title[locale]}
                </h2>
              </div>

              <div className="mt-4 space-y-3.5 ps-0 sm:ps-9">
                {section.paragraphs[locale].map((para, pIdx) => (
                  <p
                    key={pIdx}
                    className={`text-[#cfc5d1] ${
                      isArabic
                        ? 'ar-body text-[0.9375rem] leading-[1.9]'
                        : 'text-sm leading-relaxed sm:text-[0.9375rem]'
                    }`}
                  >
                    {para}
                  </p>
                ))}

                {section.bullets && (
                  <ul
                    className={`mt-3 space-y-2 border-white/12 ps-4 text-[#d8ced9] ${
                      isArabic
                        ? 'ar-body text-[0.90625rem] leading-[1.85]'
                        : 'text-sm leading-relaxed'
                    }`}
                  >
                    {section.bullets[locale].map((bullet, bIdx) => (
                      <li key={bIdx} className="flex items-start gap-2.5">
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#d8a234]"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {section.id === 'deletion-requests' && (
                  <div className="pt-2">
                    <a
                      href={`mailto:${SIMAH_AGENCY_CONTACT.emailGeneral}`}
                      className="inline-flex items-center gap-2 border border-[#d8a234]/45 bg-[#d8a234]/10 px-4 py-2.5 text-sm font-medium text-[#f6cf78] transition-colors hover:border-[#d8a234] hover:bg-[#d8a234]/18"
                    >
                      <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <bdi dir="ltr" className="latin-meta">
                        {SIMAH_AGENCY_CONTACT.emailGeneral}
                      </bdi>
                    </a>
                  </div>
                )}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border border-white/10 bg-[#0b0811] p-6 sm:p-8">
          <div className="space-y-1">
            <p className="text-sm font-medium text-[#f5f2f4]">
              {isArabic ? 'وكالة سِمة — دمشق، سوريا' : 'SIMAH AGENCY — Damascus, Syria'}
            </p>
            <p className="text-xs text-[#9c92a0]">
              <bdi dir="ltr" className="latin-meta">
                {SIMAH_AGENCY_CONTACT.emailGeneral} · {SIMAH_AGENCY_CONTACT.phoneDisplay}
              </bdi>
            </p>
          </div>

          <button
            type="button"
            onClick={onNavigateContact}
            className="inline-flex h-11 items-center gap-2 border border-[#d8a234] bg-[#d8a234] px-6 text-sm font-semibold text-[#0b0811] transition-colors hover:bg-[#e5b34c] whitespace-nowrap shrink-0"
          >
            <span>{PRIVACY_POLICY_CONTENT.contactCta[locale]}</span>
            <CtaArrow className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </main>
    </div>
  );
}
