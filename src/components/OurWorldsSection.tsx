import { SimahCard } from './SimahCard';
import {siteUrl} from '../sitePath';
import { SectionLabel } from './SectionLabel';
import {
  WORLD_NARRATIVES,
  WORLDS_SECTION_COPY,
} from '../config/siteContent';
import {
  DivisionId,
  Locale,
  WORLD_SPECS,
} from '../config/universeData';
import { WORLD_ROUTE } from '../config/scrollChoreography';
import { RevealText } from './RevealText';
import '../styles/ourWorlds.css';

interface OurWorldsSectionProps {
  locale: Locale;
  activeDivision: DivisionId | null;
  onServices: (id: DivisionId) => void;
}

export function OurWorldsSection({
  locale,
  activeDivision,
  onServices,
}: OurWorldsSectionProps) {
  const isArabic = locale === 'ar';

  return (
    <section id="our-worlds" data-section="our-worlds" className="relative">
      {/* Native scroll targets sit behind the sticky composition. */}
      <div className="worlds-path" aria-hidden="true">
        {WORLD_ROUTE.map(id => <div key={id} id={'world-' + id} data-world-stop={id} />)}
      </div>
      <div className="worlds-stage" dir="ltr">
        <header className="worlds-intro" dir={isArabic ? 'rtl' : 'ltr'}>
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
            {isArabic ? 'اختر عالمك' : WORLDS_SECTION_COPY.headline.en}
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
        </header>

        <div className="worlds-orbit" aria-hidden="true" />
        <div className="world-chapters" dir={isArabic ? 'rtl' : 'ltr'}>
          {WORLD_ROUTE.map((divId, index) => {
            const spec = WORLD_SPECS.find((w) => w.id === divId)!;
            const narrative = WORLD_NARRATIVES[divId];
            const isHighlighted = activeDivision === divId;

            return (
              <article
                key={divId}
                data-world-chapter={divId}
                data-current={isHighlighted}
                onFocus={event => {
                  // The four links remain in reading order even when their cards share a frame.
                  if (!isHighlighted && event.target.matches(':focus-visible')) {
                    const stop = document.getElementById('world-' + divId);
                    if (stop?.offsetHeight) stop.scrollIntoView({block: 'start', behavior: 'instant'});
                  }
                }}
              >
                <SimahCard className="p-6 sm:p-7" active={isHighlighted}>
                  <div className="simah-card-heading flex items-baseline gap-3">
                    <span
                      className="latin-meta font-display text-xs font-semibold tracking-[0.18em] tabular-nums"
                      style={{ color: spec.secondaryHex }}
                    >
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <h3
                      className={`simah-card-title text-[#FFFFFF] ${
                        isArabic
                          ? 'ar-subheading text-[1.375rem] leading-[1.5]'
                          : 'font-display text-xl font-semibold'
                      }`}
                    >
                      {spec.name[locale]}
                    </h3>
                  </div>
                  <p
                    className={`mt-2 text-xs text-[#d794c1] ${
                      isArabic ? 'ar-meta' : 'tracking-wide'
                    }`}
                  >
                    {narrative.disciplineTag[locale]}
                  </p>

                  <p
                    className={`mt-3.5 max-w-xl text-[#D4D4D8] ${
                      isArabic
                        ? 'ar-body text-[0.96875rem] font-normal leading-[1.88]'
                        : 'text-sm leading-relaxed'
                    }`}
                  >
                    {narrative.editorialBody[locale]}
                  </p>

                  <a className="mt-3 inline-flex items-center min-h-11 text-[#f6cf78] hover:underline" href={siteUrl('/'+divId+'/')} onClick={e=>{if(!e.metaKey&&!e.ctrlKey){e.preventDefault();onServices(divId)}}}>
                    {divId === 'training' ? 'اكتشف برامج المركز' : divId === 'podcast' ? 'شاهد الحلقات' : divId === 'studio' ? 'اكتشف الاستوديو' : 'استكشف الوكالة'} ←
                  </a>
                </SimahCard>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
