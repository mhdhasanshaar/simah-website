import {siteUrl} from '../sitePath';
import { SectionLabel } from './SectionLabel';
import {
  WORLD_NARRATIVES,
  WORLDS_SECTION_COPY,
} from '../config/siteContent';
import {
  DivisionId,
  FocusTargetId,
  Locale,
  WORLD_SPECS,
} from '../config/universeData';
import { RevealText } from './RevealText';

interface OurWorldsSectionProps {
  locale: Locale;
  activeDivision: DivisionId | null;
  onServices: (id: DivisionId) => void;
  onFocusDivision: (division: DivisionId | null) => void;
}

const DIVISION_IDS: DivisionId[] = ['agency', 'studio', 'training', 'podcast'];

export function OurWorldsSection({
  locale,
  activeDivision,
  onFocusDivision, onServices,
}: OurWorldsSectionProps) {
  const isArabic = locale === 'ar';

  return (
    <section
      id="our-worlds"
      data-section="our-worlds"
      className="pointer-events-auto relative scroll-mt-20 py-24 sm:py-36"
    >
      {/* Keep text strictly on the left half and the active 3D sculpture completely unobstructed on the right */}
      <div dir="ltr" className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div
            dir={isArabic ? 'rtl' : 'ltr'}
            className="flex flex-col gap-8 lg:col-span-5"
          >
            {/* Section Header */}
            <div
              data-reveal="surface"
              className="border border-white/10 bg-[#08060c]/88 p-6 sm:p-7"
            >
              <SectionLabel index={WORLDS_SECTION_COPY.index} label={WORLDS_SECTION_COPY.kicker[locale]} />

              <RevealText
                key={`worlds-h2-${locale}`}
                as="h2"
                variant="headline"
                delay={0.12}
                className={`mt-4 text-[#f5f2f4] text-balance ${
                  isArabic
                    ? 'ar-heading text-[clamp(1.95rem,3.2vw,2.8rem)]'
                    : 'font-display text-[clamp(1.85rem,3vw,2.7rem)] leading-[1.14] font-semibold tracking-tight'
                }`}
              >
                {isArabic ? (
                  <>
                    اختر عالمك
                  </>
                ) : (
                  WORLDS_SECTION_COPY.headline.en
                )}
              </RevealText>

              <RevealText
                key={`worlds-intro-${locale}`}
                as="p"
                variant="body"
                delay={0.26}
                className={`mt-3.5 max-w-xl text-[#D4D4D8] ${
                  isArabic
                    ? 'ar-body text-[0.96875rem] font-normal leading-[1.88]'
                    : 'text-sm leading-relaxed'
                }`}
              >
                {WORLDS_SECTION_COPY.intro[locale]}
              </RevealText>
            </div>

            {/* 4 division chapters stacked cleanly on the left */}
            <div className="flex flex-col gap-6">
              {DIVISION_IDS.map((divId) => {
                const spec = WORLD_SPECS.find((w) => w.id === divId)!;
                const narrative = WORLD_NARRATIVES[divId];
                const isHighlighted = activeDivision === divId;

                return (
                  <article
                    key={divId}
                    id={`world-${divId}`}
                    data-world-chapter={divId}
                    data-reveal="card"
                    onMouseEnter={() => onFocusDivision(divId)}
                    className={`scroll-mt-24 border p-6 transition-colors duration-200 sm:p-7 ${
                      isHighlighted
                        ? 'border-[#d8a234]/55 bg-[#0a0710]/94'
                        : 'border-white/10 bg-[#08060c]/90 hover:border-white/22'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-baseline gap-3">
                        <span
                          className="latin-meta font-display text-xs font-semibold tracking-[0.18em] tabular-nums"
                          style={{ color: spec.secondaryHex }}
                        >
                          {spec.index}
                        </span>
                        <RevealText
                          key={`world-h3-${divId}-${locale}`}
                          as="h3"
                          variant="headline"
                          delay={0.08}
                          className={`text-[#FFFFFF] ${
                            isArabic
                              ? 'ar-subheading text-[1.375rem] leading-[1.5]'
                              : 'font-display text-xl font-semibold'
                          }`}
                        >
                          {spec.name[locale]}
                        </RevealText>
                      </div>


                    </div>

                    <p
                      data-reveal="meta"
                      data-reveal-delay="0.18"
                      className={`mt-2 text-xs text-[#d794c1] ${
                        isArabic ? 'ar-meta' : 'tracking-wide'
                      }`}
                    >
                      {narrative.disciplineTag[locale]}
                    </p>

                    <RevealText
                      key={`world-body-${divId}-${locale}`}
                      as="p"
                      variant="body"
                      delay={0.26}
                      className={`mt-3.5 max-w-xl text-[#D4D4D8] ${
                        isArabic
                          ? 'ar-body text-[0.96875rem] font-normal leading-[1.88]'
                          : 'text-sm leading-relaxed'
                      }`}
                    >
                      {narrative.editorialBody[locale]}
                    </RevealText>

                    <a className="mt-3 inline-flex items-center min-h-11 text-[#f6cf78] hover:underline" href={siteUrl('/'+divId+'/')} onClick={e=>{if(!e.metaKey&&!e.ctrlKey){e.preventDefault();onServices(divId)}}}>
                      {divId === 'training' ? 'اكتشف برامج المركز' : divId === 'podcast' ? 'شاهد الحلقات' : divId === 'studio' ? 'اكتشف الاستوديو' : 'استكشف الوكالة'} ←
                    </a>


                  </article>
                );
              })}
            </div>
          </div>

          {/* Open right stage window — zero cards or text covering the 3D logo */}
          <div className="hidden lg:col-span-7 lg:block" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
