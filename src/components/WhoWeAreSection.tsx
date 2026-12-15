import { SectionLabel } from './SectionLabel';
import { AboutCopy } from './AboutCopy';
import { ArrowUpLeft, ArrowUpRight } from 'lucide-react';
import { WHO_WE_ARE_CONTENT } from '../config/siteContent';
import { Locale } from '../config/universeData';
import { RevealText } from './RevealText';

interface WhoWeAreSectionProps {
  locale: Locale;
  onDiscoverBrand: () => void;
}

export function WhoWeAreSection({
  locale,
  onDiscoverBrand,
}: WhoWeAreSectionProps) {
  const isArabic = locale === 'ar';
  const DirectionArrow = isArabic ? ArrowUpLeft : ArrowUpRight;

  return (
    <section
      id="who-we-are"
      data-section="who-we-are"
      className="pointer-events-auto relative scroll-mt-20 py-24 sm:py-36"
    >
      {/* Keep editorial column on the left and live 3D SIMAH Core open on the right */}
      <div dir="ltr" className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid items-start gap-12 lg:grid-cols-12">
          <div
            dir={isArabic ? 'rtl' : 'ltr'}
            data-reveal="surface"
            className="border border-white/10 bg-[#09070e]/92 p-7 sm:p-10 lg:col-span-6"
          >
            <SectionLabel index={WHO_WE_ARE_CONTENT.index} label={WHO_WE_ARE_CONTENT.kicker[locale]} />

            {isArabic ? (
              <div style={{containerType:'inline-size'}}>
                <AboutCopy title text={WHO_WE_ARE_CONTENT.headline.ar} />
                <AboutCopy text={WHO_WE_ARE_CONTENT.manifesto.ar} />
              </div>
            ) : (
              <>
                <RevealText as="h2" variant="headline" className="mt-5 font-display text-4xl">{WHO_WE_ARE_CONTENT.headline.en}</RevealText>
                <RevealText as="p" variant="body" className="mt-5">{WHO_WE_ARE_CONTENT.manifesto.en}</RevealText>
              </>
            )}

            {/* Core strategic & creative disciplines */}
            <div
              data-reveal-group="list"
              data-reveal-delay="0.4"
              className="mt-8 grid grid-cols-1 divide-y divide-white/10 border-t border-b border-white/10 sm:grid-cols-2 sm:divide-y-0"
            >
              {WHO_WE_ARE_CONTENT.focusDisciplines.map((item, idx) => (
                <div
                  key={item.index}
                  data-reveal-item
                  className={`flex items-baseline gap-3 py-4 ${
                    idx < 2 ? 'sm:border-b sm:border-white/10' : ''
                  } ${idx % 2 === 1 ? 'sm:ps-5' : 'sm:pe-5'}`}
                >
                  <span className="latin-meta font-display text-xs font-semibold tracking-[0.18em] text-[#d8a234] tabular-nums">
                    {item.index}
                  </span>
                  <span
                    className={`text-[#f5f2f4] ${
                      isArabic
                        ? 'ar-subheading text-[1.0625rem]'
                        : 'text-sm font-medium'
                    }`}
                  >
                    {item.label[locale]}
                  </span>
                </div>
              ))}
            </div>

            <div
              data-reveal="controls"
              data-reveal-delay="0.54"
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <button
                type="button"
                onClick={onDiscoverBrand}
                className="inline-flex h-11 items-center gap-2.5 border border-[#d8a234] bg-[#d8a234] px-6 text-sm font-semibold text-[#0b0811] transition-colors hover:bg-[#e5b34c] whitespace-nowrap shrink-0"
              >
                <span>{WHO_WE_ARE_CONTENT.discoverCta[locale]}</span>
                <DirectionArrow className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Right half stays open so the 3D SIMAH Core breathes unobstructed */}
          <div className="hidden lg:col-span-6 lg:block" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
