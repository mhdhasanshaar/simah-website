import { SimahCard } from './SimahCard';
import { SectionLabel } from './SectionLabel';
import { CornerDownLeft, MessageCircleMore } from 'lucide-react';
import { KeyboardEvent, useRef, useState } from 'react';
import { FAQ_SECTION_CONTENT } from '../config/siteContent';
import { Locale } from '../config/universeData';
import { RevealText } from './RevealText';

interface FaqSectionProps {
  charter?: {
    questions: {title: string; detail: string; target: string; section: number}[];
    onJump: (section: string, target: string) => void;
  };
  world?: 'agency'|'studio'|'training'|'podcast'|null;
  locale: Locale;
  onNavigateContact: () => void;
}

const questions={
 home:[
 ['أيّ عالم يناسب فكرتي؟','للهوية والحملات اختر الوكالة، وللتصوير والحجز اختر الاستوديو. للتعلّم توجّه إلى مركز التدريب، وللمشاهدة والاقتراحات افتح البودكاست.'],
 ['هل يمكنني الجمع بين أكثر من قسم؟','نعم. اختر «مجموعة خدمات متكاملة» في نموذج التواصل واذكر ما تحتاجه في رسالة واحدة.'],
 ['كيف أشاهد أعمال سِمة؟','ستجد معرض العلامات والحملات في صفحة الوكالة، وأفلام الاستوديو وتغطياته في «تصويرنا».']
 ],
 studio:[
 ['كيف أحجز موعد تصوير؟','اذكر نوع التصوير والتاريخ المفضّل وعدد المشاركين، وتواصل مع فريق الاستوديو لتأكيد الموعد.'],
 ['هل يمكن تجربة توزيع الإضاءة قبل الحجز؟','افتح كرسي المخرج لتجربة زوايا الكاميرا والخلفيات والإضاءة في مشهد تفاعلي.'],
 ['هل تصوّرون خارج الاستوديو؟','نعم، نغطّي الفعاليات وننفّذ التصوير الميداني. أرسل الموقع والموعد وتفاصيل الفعالية.']
 ],
 training:[
 ['كيف أعرف موعد الدورة المقبلة؟','تابع إعلانات المركز أو اكتب اسم الدورة التي تهمّك في نموذج التواصل لنسجّل اهتمامك.'],
 ['هل كل الدورات المعروضة مفتوحة للتسجيل؟','الصور والرحلات توثّق أنشطة سابقة. تواصل مع المركز لمعرفة البرامج المتاحة حالياً.']
 ],
 podcast:[
 ['أين أشاهد الحلقات؟','اختر صورة الحلقة لتشغيلها، أو افتح رابط يوتيوب الموجود بجانبها.'],
 ['كيف أقترح ضيفاً؟','أرسل اسم الضيف والموضوع الذي تودّ سماعه والسؤال الذي ترغب في طرحه.']
 ]
};
export function FaqSection({ locale, onNavigateContact, world, charter }: FaqSectionProps) {
  const prefix = charter ? 'charter-faq' : 'faq';
  const items = charter ? charter.questions.map(({title, detail, target}, i) => ({
    id: 'faq-' + target, index: String(i+1).padStart(2,'0'),
    question: {ar:title,en:title}, answer: {ar:detail,en:detail},
  })) : world==='agency'?FAQ_SECTION_CONTENT.items:questions[world??'home'].map(([q,a],i)=>({
    id:'faq-'+i,index:String(i+1).padStart(2,'0'),question:{ar:q,en:q},answer:{ar:a,en:a}
  }));
  const isArabic = locale === 'ar';
  const [openId, setOpenId] = useState<string | null>(
    items[0]?.id ?? null,
  );
  const triggerRefs = useRef<Array<HTMLButtonElement | null>>([]);



  const handleToggle = (id: string) => {
    setOpenId((curr) => (curr === id ? null : id));
  };

  const handleTriggerKeyDown = (
    index: number,
    e: KeyboardEvent<HTMLButtonElement>,
  ) => {
    const count = items.length;
    let nextIndex: number | null = null;

    if (e.key === 'ArrowDown') {
      nextIndex = (index + 1) % count;
    } else if (e.key === 'ArrowUp') {
      nextIndex = (index - 1 + count) % count;
    } else if (e.key === 'Home') {
      nextIndex = 0;
    } else if (e.key === 'End') {
      nextIndex = count - 1;
    }

    if (nextIndex !== null) {
      e.preventDefault();
      triggerRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <section
      id={prefix}
      aria-labelledby={prefix + "-heading"}
      className={charter ? "relative mt-16 overflow-x-clip border-t border-white/10 py-14" : "pointer-events-auto relative scroll-mt-20 overflow-x-clip border-t border-white/10 bg-[#060509]/84 py-24 pb-28 sm:py-32 sm:pb-36"}
    >
      {/* Subtle SIMAH atmospheric depth (#3D1B63, #972587, #D8A234) */}
      <div
        data-reveal="ambient"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_18%_22%,rgba(61,27,99,0.28),transparent_56%),radial-gradient(ellipse_at_84%_72%,rgba(151,37,135,0.16),transparent_54%),radial-gradient(ellipse_at_50%_95%,rgba(216,162,52,0.08),transparent_52%)]" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Editorial Sticky Title Column */}
          <div className="lg:sticky lg:top-28 lg:col-span-4">
            {charter ? <>
              <SectionLabel index="FAQ" label="ميثاق سِمة" />
              <h2 id="charter-faq-heading" className="ar-heading mt-4 text-[clamp(2rem,3.3vw,2.95rem)] text-[#f5f2f4]">أسئلة شائعة</h2>
            </> : <>
            <SectionLabel index={FAQ_SECTION_CONTENT.index} label={FAQ_SECTION_CONTENT.kickerLabel} />

            <RevealText
              key={`faq-h2-${locale}`}
              id="faq-heading"
              as="h2"
              variant="headline"
              delay={0.12}
              className={`mt-4 text-[#f5f2f4] text-balance ${
                isArabic
                  ? 'ar-heading text-[clamp(2rem,3.3vw,2.95rem)]'
                  : 'font-display text-[clamp(1.9rem,3.2vw,2.85rem)] leading-[1.14] font-semibold tracking-tight'
              }`}
            >
              {FAQ_SECTION_CONTENT.headline[locale]}
            </RevealText>
            </>}

            <div
              aria-hidden="true"
              className={`mt-8 hidden h-px w-24 lg:block ${
                isArabic
                  ? 'bg-gradient-to-l from-[#d8a234]/60 via-[#972587]/45 to-transparent'
                  : 'bg-gradient-to-r from-[#d8a234]/60 via-[#972587]/45 to-transparent'
              }`}
            />
          </div>

          {/* Interactive Single-Open Accessible Accordion + Closing Prompt */}
          <div className="lg:col-span-8">
            <div className="space-y-3">
              {items.map((item, idx) => {
                const clause = charter?.questions[idx];
                const isOpen = openId === item.id;
                const buttonId = `${item.id}-trigger`;
                const panelId = `${item.id}-panel`;

                return (
                  <article
                    key={item.id}
                    data-reveal="card"
                    data-reveal-delay={String((idx % 4) * 0.06)}
                  >
                    <SimahCard className="group" active={isOpen} tilt={1.5}>
                      <h3 className="rounded-[inherit]">
                        <button
                          ref={(el) => {
                            triggerRefs.current[idx] = el;
                          }}
                          id={buttonId}
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={panelId}
                          onClick={() => handleToggle(item.id)}
                          onKeyDown={(e) => handleTriggerKeyDown(idx, e)}
                          className="flex min-h-[60px] w-full items-center justify-between gap-5 px-5 py-5 text-start transition-colors rounded-[inherit] focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#f6cf78] sm:px-7 sm:py-6"
                        >
                          <span className="flex items-baseline gap-4">
                            <span
                              className={`latin-meta font-display text-xs font-semibold tracking-[0.2em] tabular-nums transition-colors duration-300 ${
                                isOpen
                                  ? 'text-[#d8a234]'
                                  : 'text-[#8d8290] group-hover:text-[#dfdcdd]'
                              }`}
                            >
                              {item.index}
                            </span>
                            <span
                              className={`simah-card-title ${
                                isArabic
                                  ? 'ar-subheading text-[1.125rem] leading-[1.52] sm:text-[1.25rem]'
                                  : 'font-display text-base font-semibold leading-snug sm:text-lg'
                              } ${
                                isOpen
                                  ? 'text-[#f5f2f4]'
                                  : 'text-[#dfdcdd] group-hover:text-white'
                              }`}
                            >
                              {item.question[locale]}
                            </span>
                          </span>

                          {/* Refined geometric cross / expand indicator */}
                          <span
                            aria-hidden="true"
                            className={`relative inline-flex h-8 w-8 shrink-0 items-center justify-center transition-colors duration-300 ${
                              isOpen
                                ? 'text-[#d8a234]'
                                : 'text-[#dfdcdd]/75 group-hover:text-[#f5f2f4]'
                            }`}
                          >
                            <span className="h-[1.5px] w-3 bg-current transition-transform duration-300" />
                            <span
                              className={`absolute h-3 w-[1.5px] bg-current transition-all duration-300 ${
                                isOpen
                                  ? 'scale-y-0 rotate-90 opacity-0'
                                  : 'scale-y-100 rotate-0 opacity-100'
                              }`}
                            />
                          </span>
                        </button>
                      </h3>

                      {/* Smooth GPU-composited grid-row reveal keeping full answer text indexed in DOM */}
                      <div
                        id={panelId}
                        role="region"
                        aria-labelledby={buttonId}
                        aria-hidden={!isOpen}
                        className={`grid transition-[grid-template-rows,opacity] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          isOpen
                            ? 'grid-rows-[1fr] opacity-100'
                            : 'grid-rows-[0fr] opacity-0'
                        }`}
                      >
                        <div className="overflow-hidden">
                          <div className="border-t border-white/8 px-5 pt-4 pb-6 sm:px-7 sm:pb-7">
                            <div
                              className={`ps-8 transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] sm:ps-9 ${
                                isOpen ? 'translate-y-0' : '-translate-y-1.5'
                              }`}
                            >
                              <p
                                className={`max-w-xl text-[#D4D4D8] ${
                                  isArabic
                                    ? 'ar-body text-[0.96875rem] font-normal leading-[1.9] sm:text-base'
                                    : 'text-sm leading-[1.82] sm:text-[0.96875rem]'
                                }`}
                              >
                                {item.answer[locale]}
                              </p>
                              {charter && clause && isOpen && (
                                <button type="button" className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm text-[#f6cf78] hover:underline"
                                  onClick={() => charter.onJump('section-' + clause.section, clause.target)}>
                                  قراءة البند كاملًا <CornerDownLeft size={16} aria-hidden="true" />
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </SimahCard>
                  </article>
                );
              })}
            </div>

            {charter ? (
              <p className="ar-body mt-8 border-t border-white/12 pt-6 text-sm text-[#bfb5c5]">عند التعارض، يُقدَّم النص الخاص في الاتفاق المكتوب بين الطرفين.</p>
            ) : (
            <div
              data-reveal="controls"
              data-reveal-delay="0.08"
              className={`mt-12 flex flex-wrap items-center gap-x-2 gap-y-0 border-t border-white/12 pt-8 text-[#dfdcdd] ${
                  isArabic
                    ? 'ar-subheading text-[clamp(1rem,5vw,1.1875rem)] sm:text-[1.3125rem]'
                    : 'font-display text-lg font-medium sm:text-xl'
                }`}
              >
              <span>{FAQ_SECTION_CONTENT.closingPrompt[locale]}</span>

              <button
                type="button"
                onClick={onNavigateContact}
                className="contact-link inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap transition-colors focus-visible:outline-offset-4"
              >
                <span>{FAQ_SECTION_CONTENT.closingCta[locale]}</span>
                <MessageCircleMore size={20} aria-hidden="true" />
              </button>
            </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
