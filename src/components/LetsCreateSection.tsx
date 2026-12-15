import { SectionLabel } from './SectionLabel';
import {
  AlertCircle,
  ArrowUpLeft,
  ArrowUpRight,
  Mail,
  MapPin,
  Phone,
  X,
} from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import {
  ContactInquiryInput,
  LETS_CREATE_COPY,
  SIMAH_AGENCY_CONTACT,
  SectionId,
  getCatalogServiceById,
  validateContactInquiry,
} from '../config/siteContent';
import { DivisionId, Locale, getServiceById } from '../config/universeData';
import { RevealText } from './RevealText';
import { SiteFooter } from './SiteFooter';
import { BrandGlyph } from './SocialIcons';

interface LetsCreateSectionProps {
  locale: Locale;
  referenceWork: string;
  onClearReference: () => void;
  preselectedDivision: string;
  onChangeDivision: (id: string) => void;
  preselectedServiceId: string | null;
  onClearService: () => void;
  onNavigateSection: (sectionId: SectionId) => void;
  onNavigateDivision: (divisionId: DivisionId) => void;
  onOpenCharter: () => void;
  onOpenServiceRoute: (routePath: string) => void;
}

export function LetsCreateSection({
  locale,
  referenceWork,
  onClearReference,
  preselectedDivision, onChangeDivision,
  preselectedServiceId,
  onClearService,
  onNavigateSection,
  onNavigateDivision,
  onOpenCharter,
  onOpenServiceRoute,
}: LetsCreateSectionProps) {
  const isArabic = locale === 'ar';
  const DirectionArrow = isArabic ? ArrowUpLeft : ArrowUpRight;

  const selectedService = preselectedServiceId
    ? (getCatalogServiceById(preselectedServiceId) ??
      getServiceById(preselectedServiceId))
    : null;

  const [formState, setFormState] = useState<ContactInquiryInput>({
    name: '',
    phone: '',
    email: '',
    organization: '',
    division: preselectedDivision,
    brief: '',
  });
  const [errors, setErrors] = useState<
    ReturnType<typeof validateContactInquiry>['errors']
  >({});
  const [submittedRecord, setSubmittedRecord] =
    useState<ContactInquiryInput | null>(null);

  useEffect(() => {
    setSubmittedRecord(null);
    setFormState(prev => ({ ...prev, division: preselectedDivision }));
  }, [preselectedDivision, preselectedServiceId, referenceWork]);

  const record = submittedRecord;
  const divisionLabel = LETS_CREATE_COPY.divisionOptions.find(option => option.id === record?.division)?.label[locale];
  const whatsapp = record?.division === 'studio'
    ? SIMAH_AGENCY_CONTACT.studioWhatsappUrl : SIMAH_AGENCY_CONTACT.whatsappUrl;
  const message = record ? [
    'مرحباً سِمة، أنا ' + record.name.trim(),
    record.organization.trim() && 'الجهة — ' + record.organization.trim(),
    divisionLabel,
    selectedService?.name[locale],
    referenceWork && 'أرغب بعمل مشابه لـ ' + referenceWork,
    record.brief.trim(),
    record.phone.trim(),
    record.email.trim(),
  ].filter(Boolean).join('\n') : '';
  const encoded = encodeURIComponent(message);

  const clearFieldError = (field: keyof typeof errors) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validation = validateContactInquiry(formState);
    if (!validation.valid) {
      setErrors(validation.errors);
      document.getElementById('simah-' + Object.keys(validation.errors)[0])?.focus();
      return;
    }
    setErrors({});
    setSubmittedRecord({ ...formState });
    requestAnimationFrame(() => {
      const review = document.getElementById('brief-review');
      review?.focus({preventScroll: true});
      review?.scrollIntoView({block:'start'});
    });
  };

  const handleReset = () => {
    setSubmittedRecord(null);
    setErrors({});
    onClearService();
    onClearReference();
    onChangeDivision("agency");
    setFormState({
      name: '',
      phone: '',
      email: '',
      organization: '',
      division: 'agency',
      brief: '',
    });
  };

  return (
    <section
      id="lets-create"
      data-section="lets-create"
      className="pointer-events-auto relative scroll-mt-20 overflow-x-clip border-t border-white/10 bg-[#060509]/96 pt-24 pb-16 sm:pt-32 sm:pb-20"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_82%_16%,rgba(151,37,135,0.12),transparent_52%),radial-gradient(ellipse_at_16%_78%,rgba(61,27,99,0.2),transparent_56%),radial-gradient(ellipse_at_50%_96%,rgba(216,162,52,0.06),transparent_52%)]"
      />
      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid items-stretch gap-12 lg:grid-cols-12">
          {/* Left column: verified SIMAH Agency contact information & social icons */}
          <div className="flex flex-col gap-9 lg:col-span-5">
            <div>
              <SectionLabel index={LETS_CREATE_COPY.index} label={LETS_CREATE_COPY.kicker[locale]} />

              <RevealText
                key={`contact-h2-${locale}`}
                as="h2"
                variant="headline"
                delay={0.12}
                className={`mt-4 text-[#f5f2f4] text-balance ${
                  isArabic
                    ? 'ar-heading text-[clamp(2.05rem,3.6vw,3.1rem)]'
                    : 'font-display text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.12] font-semibold tracking-tight'
                }`}
              >
                {LETS_CREATE_COPY.headline[locale]}
              </RevealText>

              <RevealText
                key={`contact-lead-${locale}`}
                as="p"
                variant="body"
                delay={0.26}
                className={`mt-5 max-w-xl text-[#D4D4D8] ${
                  isArabic
                    ? 'ar-body text-[0.96875rem] font-normal leading-[1.88] sm:text-base'
                    : 'text-sm leading-relaxed sm:text-base'
                }`}
              >
                {LETS_CREATE_COPY.lead[locale]}
              </RevealText>
            </div>

            <div
              data-reveal-group="list"
              data-reveal-delay="0.1"
              className="divide-y divide-white/10 border-t border-b border-white/10 text-sm"
            >
              {/* 1. SIMAH Agency WhatsApp */}
              <div data-reveal-item className="py-4">
                <p
                  className={`text-xs font-medium text-[#d8a234] ${
                    isArabic ? 'ar-meta' : 'tracking-wider'
                  }`}
                >
                  {LETS_CREATE_COPY.labels.agencyWhatsapp[locale]}
                </p>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                  <a
                    href={SIMAH_AGENCY_CONTACT.phoneHref}
                    className="inline-flex items-center gap-2 text-[#f5f2f4] transition-colors hover:text-[#f6cf78]"
                  >
                    <Phone className="h-4 w-4 text-[#d8a234]" aria-hidden="true" />
                    <bdi dir="ltr" className="latin-meta tabular-nums">
                      {SIMAH_AGENCY_CONTACT.phoneDisplay}
                    </bdi>
                  </a>

                  <a
                    href={SIMAH_AGENCY_CONTACT.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 border border-white/16 bg-[#0b1710]/90 px-3 py-1.5 text-xs font-medium text-[#dfdcdd] transition-colors hover:border-[#25D366] hover:text-white"
                  >
                    <BrandGlyph
                      id="whatsapp"
                      className="h-3.5 w-3.5 text-[#46e380]"
                    />
                    <span>{LETS_CREATE_COPY.labels.whatsappAction[locale]}</span>
                  </a>
                </div>
              </div>

              {/* 2. SIMAH Studio & Podcast WhatsApp */}
              <div data-reveal-item className="py-4">
                <p
                  className={`text-xs font-medium text-[#d8a234] ${
                    isArabic ? 'ar-meta' : 'tracking-wider'
                  }`}
                >
                  {LETS_CREATE_COPY.labels.studioWhatsapp[locale]}
                </p>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                  <a
                    href={SIMAH_AGENCY_CONTACT.studioPhoneHref}
                    className="inline-flex items-center gap-2 text-[#f5f2f4] transition-colors hover:text-[#f6cf78]"
                  >
                    <Phone className="h-4 w-4 text-[#d8a234]" aria-hidden="true" />
                    <bdi dir="ltr" className="latin-meta tabular-nums">
                      {SIMAH_AGENCY_CONTACT.studioPhoneDisplay}
                    </bdi>
                  </a>

                  <a
                    href={SIMAH_AGENCY_CONTACT.studioWhatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 border border-white/16 bg-[#0b1710]/90 px-3 py-1.5 text-xs font-medium text-[#dfdcdd] transition-colors hover:border-[#25D366] hover:text-white"
                  >
                    <BrandGlyph
                      id="whatsapp"
                      className="h-3.5 w-3.5 text-[#46e380]"
                    />
                    <span>{LETS_CREATE_COPY.labels.whatsappAction[locale]}</span>
                  </a>
                </div>
              </div>

              {/* 3. General Email */}
              <div data-reveal-item className="py-4">
                <p
                  className={`text-xs font-medium text-[#d8a234] ${
                    isArabic ? 'ar-meta' : 'tracking-wider'
                  }`}
                >
                  {LETS_CREATE_COPY.labels.generalEmail[locale]}
                </p>
                <a
                  href={`mailto:${SIMAH_AGENCY_CONTACT.emailGeneral}`}
                  className="mt-1.5 inline-flex items-center gap-2 text-[#f5f2f4] transition-colors hover:text-[#f6cf78]"
                >
                  <Mail className="h-3.5 w-3.5 text-[#d8a234]" aria-hidden="true" />
                  <bdi dir="ltr" className="latin-meta">
                    {SIMAH_AGENCY_CONTACT.emailGeneral}
                  </bdi>
                </a>
              </div>

              {/* 4. Location */}
              <div data-reveal-item className="py-4">
                <p
                  className={`text-xs font-medium text-[#d8a234] ${
                    isArabic ? 'ar-meta' : 'tracking-wider'
                  }`}
                >
                  {LETS_CREATE_COPY.labels.location[locale]}
                </p>
                <p className="mt-1.5 inline-flex items-center gap-2 text-[#cfc5d1]">
                  <MapPin className="h-3.5 w-3.5 text-[#d8a234]" aria-hidden="true" />
                  <span className={isArabic ? 'ar-meta' : undefined}>
                    {SIMAH_AGENCY_CONTACT.location[locale]}
                  </span>
                </p>
              </div>
            </div>
          </div>

          {/* Right column: validated agency inquiry form */}
          <div
            data-reveal="surface"
            data-reveal-delay="0.04"
            className="border border-white/12 bg-[#09070e]/95 p-6 sm:p-10 lg:col-span-7"
          >
            {submittedRecord ? (
              <div id="brief-review" tabIndex={-1} className="space-y-5 scroll-mt-24">
                <h3 className="ar-subheading text-xl text-[#f6cf78]">{LETS_CREATE_COPY.reviewTitle[locale]}</h3>
                <p className="leading-8">{LETS_CREATE_COPY.reviewBody[locale]}</p>
                <p className="whitespace-pre-line break-words border-s border-[#d8a234] ps-4 leading-8 text-[#dfdcdd]">{message}</p>
                <div className="flex flex-wrap gap-3">
                  <a className="bg-[#f6cf78] px-5 py-3 text-black" target="_blank" rel="noopener noreferrer"
                    href={whatsapp + '?text=' + encoded}>فتح واتساب</a>
                  <a className="border border-white/30 px-5 py-3"
                    href={'mailto:' + SIMAH_AGENCY_CONTACT.emailGeneral + '?subject=' + encodeURIComponent('طلب تعاون مع سِمة') + '&body=' + encoded}>فتح البريد</a>
                </div>
                <p className="text-sm leading-7 text-[#b8adb9]">عند فتح الرابط تنتقل بيانات الرسالة إلى التطبيق المختار. إذا لم تظهر الرسالة كاملة، انسخ النص أعلاه.</p>
                <div className="flex flex-wrap gap-6">
                  <button type="button" className="min-h-11 text-[#f6cf78]" onClick={() => {
                    setSubmittedRecord(null);
                    requestAnimationFrame(() => document.getElementById('simah-name')?.focus());
                  }}>تعديل الرسالة</button>
                  <button type="button" className="min-h-11" onClick={handleReset}>{LETS_CREATE_COPY.formLabels.reset[locale]}</button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <p className="text-sm text-[#dfdcdd]">يكفي رقم الهاتف أو البريد الإلكتروني للتواصل معك. ستراجع الرسالة قبل إرسالها.</p>
                {referenceWork && <button type="button" className="flex items-center gap-3 text-[#f6cf78]" onClick={onClearReference}>
                  {isArabic ? 'عمل مشابه' : 'Reference'} — {referenceWork}<X size={18}/>
                </button>}
                {selectedService && (
                  <div className="flex items-center justify-between gap-3 border border-[#d8a234]/45 bg-[#d8a234]/10 px-4 py-2.5 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium text-[#d8a234]">
                        {LETS_CREATE_COPY.formLabels.selectedService[locale]}:
                      </span>
                      <span className="font-semibold text-[#f5f2f4]">
                        {selectedService.name[locale]}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={onClearService}
                      aria-label={
                        LETS_CREATE_COPY.formLabels.clearService[locale]
                      }
                      className="inline-flex h-6 w-6 items-center justify-center text-[#b8adb9] transition-colors hover:text-[#f5f2f4]"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                )}

                <div className="grid gap-5 sm:grid-cols-2">
                  {/* Required Name */}
                  <div>
                    <label
                      htmlFor="simah-name"
                      className="block text-xs font-medium text-[#cfc5d1]"
                    >
                      {LETS_CREATE_COPY.formLabels.name[locale]}{' '}
                      <span className="text-[#d8a234]" aria-hidden="true">
                        *
                      </span>
                    </label>
                    <input
                      id="simah-name" autoComplete="name"
                      type="text"
                      required
                      value={formState.name}
                      onChange={(e) => {
                        setFormState((s) => ({ ...s, name: e.target.value }));
                        clearFieldError('name');
                      }}
                      placeholder={
                        LETS_CREATE_COPY.formLabels.namePlaceholder[locale]
                      }
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={
                        errors.name ? 'simah-name-error' : undefined
                      }
                      className={`mt-2 h-11 w-full border bg-[#060509] px-3.5 text-sm text-[#f5f2f4] placeholder:text-[#6f6674] focus:border-[#d8a234] ${
                        errors.name ? 'border-[#e38ec9]/80' : 'border-white/14'
                      }`}
                    />
                    {errors.name && (
                      <p
                        id="simah-name-error"
                        role="alert"
                        className="mt-1.5 flex items-center gap-1.5 text-xs text-[#e38ec9]"
                      >
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.name[locale]}</span>
                      </p>
                    )}
                  </div>

                  {/* Required Phone or WhatsApp Number */}
                  <div>
                    <label
                      htmlFor="simah-phone"
                      className="block text-xs font-medium text-[#cfc5d1]"
                    >
                      {LETS_CREATE_COPY.formLabels.phone[locale]}
                    </label>
                    <input
                      id="simah-phone" autoComplete="tel"
                      type="tel"
                      dir="ltr"
                      inputMode="tel"
                      value={formState.phone}
                      onChange={(e) => {
                        setFormState((s) => ({ ...s, phone: e.target.value }));
                        clearFieldError('phone');
                      }}
                      placeholder={
                        LETS_CREATE_COPY.formLabels.phonePlaceholder[locale]
                      }
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={
                        errors.phone ? 'simah-phone-error' : undefined
                      }
                      className={`mt-2 h-11 w-full border bg-[#060509] px-3.5 text-sm text-[#f5f2f4] placeholder:text-[#6f6674] focus:border-[#d8a234] ${
                        isArabic ? 'text-right' : 'text-left'
                      } ${
                        errors.phone ? 'border-[#e38ec9]/80' : 'border-white/14'
                      }`}
                    />
                    {errors.phone && (
                      <p
                        id="simah-phone-error"
                        role="alert"
                        className="mt-1.5 flex items-center gap-1.5 text-xs text-[#e38ec9]"
                      >
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.phone[locale]}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  {/* Optional Email */}
                  <div>
                    <label
                      htmlFor="simah-email"
                      className="block text-xs font-medium text-[#cfc5d1]"
                    >
                      {LETS_CREATE_COPY.formLabels.email[locale]}
                    </label>
                    <input
                      id="simah-email" autoComplete="email"
                      type="email"
                      dir="ltr"
                      value={formState.email}
                      onChange={(e) => {
                        setFormState((s) => ({ ...s, email: e.target.value }));
                        clearFieldError('email');
                        if (!formState.phone.trim()) clearFieldError('phone');
                      }}
                      placeholder={
                        LETS_CREATE_COPY.formLabels.emailPlaceholder[locale]
                      }
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={
                        errors.email ? 'simah-email-error' : undefined
                      }
                      className={`mt-2 h-11 w-full border bg-[#060509] px-3.5 text-sm text-[#f5f2f4] placeholder:text-[#6f6674] focus:border-[#d8a234] ${
                        isArabic ? 'text-right' : 'text-left'
                      } ${
                        errors.email ? 'border-[#e38ec9]/80' : 'border-white/14'
                      }`}
                    />
                    {errors.email && (
                      <p
                        id="simah-email-error"
                        role="alert"
                        className="mt-1.5 flex items-center gap-1.5 text-xs text-[#e38ec9]"
                      >
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.email[locale]}</span>
                      </p>
                    )}
                  </div>

                  {/* Optional Organization */}
                  <div>
                    <label
                      htmlFor="simah-org"
                      className="block text-xs font-medium text-[#cfc5d1]"
                    >
                      {LETS_CREATE_COPY.formLabels.organization[locale]}
                    </label>
                    <input
                      id="simah-org" autoComplete="organization"
                      type="text"
                      value={formState.organization}
                      onChange={(e) =>
                        setFormState((s) => ({
                          ...s,
                          organization: e.target.value,
                        }))
                      }
                      placeholder={
                        LETS_CREATE_COPY.formLabels.organizationPlaceholder[
                          locale
                        ]
                      }
                      className="mt-2 h-11 w-full border border-white/14 bg-[#060509] px-3.5 text-sm text-[#f5f2f4] placeholder:text-[#6f6674] focus:border-[#d8a234]"
                    />
                  </div>
                </div>

                {/* Section / Division Selector */}
                <div>
                  <label
                    htmlFor="simah-division"
                    className="block text-xs font-medium text-[#cfc5d1]"
                  >
                    {LETS_CREATE_COPY.formLabels.division[locale]}
                  </label>
                  <select
                    id="simah-division"
                    value={formState.division}
                    onChange={event => {
                      onClearService();
                      onClearReference();
                      onChangeDivision(event.target.value);
                    }}
                    className="mt-2 h-11 w-full border border-white/14 bg-[#060509] ps-3.5 pe-8 text-sm text-[#f5f2f4] focus:border-[#d8a234]"
                  >
                    {LETS_CREATE_COPY.divisionOptions.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label[locale]}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Required Brief */}
                <div>
                  <label
                    htmlFor="simah-brief"
                    className="block text-xs font-medium text-[#cfc5d1]"
                  >
                    {LETS_CREATE_COPY.formLabels.brief[locale]}{' '}
                    <span className="text-[#d8a234]" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <textarea
                    id="simah-brief"
                    rows={4}
                    required
                    value={formState.brief}
                    onChange={(e) => {
                      setFormState((s) => ({ ...s, brief: e.target.value }));
                      clearFieldError('brief');
                    }}
                    placeholder={
                      LETS_CREATE_COPY.formLabels.briefPlaceholder[locale]
                    }
                    aria-invalid={Boolean(errors.brief)}
                    aria-describedby={
                      errors.brief ? 'simah-brief-error' : undefined
                    }
                    className={`mt-2 w-full border bg-[#060509] px-3.5 py-3 text-sm text-[#f5f2f4] placeholder:text-[#6f6674] focus:border-[#d8a234] ${
                      errors.brief ? 'border-[#e38ec9]/80' : 'border-white/14'
                    }`}
                  />
                  {errors.brief && (
                    <p
                      id="simah-brief-error"
                      role="alert"
                      className="mt-1.5 flex items-center gap-1.5 text-xs text-[#e38ec9]"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.brief[locale]}</span>
                    </p>
                  )}
                </div>

                <div
                  data-reveal="controls"
                  data-reveal-delay="0.12"
                  className="space-y-3 pt-2"
                >
                  <button
                    type="submit"
                    className="inline-flex h-11 items-center gap-2 border border-[#d8a234] bg-[#d8a234] px-6 text-sm font-semibold text-[#0b0811] transition-colors hover:bg-[#e5b34c] whitespace-nowrap shrink-0"
                  >
                    <span>{LETS_CREATE_COPY.formLabels.submit[locale]}</span>
                    <DirectionArrow className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <p
                    className={`text-xs leading-relaxed text-[#a89cab] ${
                      isArabic ? 'ar-meta' : ''
                    }`}
                  >
                    {LETS_CREATE_COPY.formLabels.privacyNotePrefix[locale]}
                    <a
                      href="/charter"
                      onClick={(e) => {
                        e.preventDefault();
                        onOpenCharter();
                      }}
                      className="text-[#f6cf78] underline decoration-[#d8a234]/50 underline-offset-4 transition-colors hover:text-white"
                    >
                      {LETS_CREATE_COPY.formLabels.privacyNoteLink[locale]}
                    </a>
                    {LETS_CREATE_COPY.formLabels.privacyNoteSuffix[locale]}
                  </p>
                  <details className="text-sm leading-7 text-[#cec4d1]">
                    <summary className="cursor-pointer text-[#f6cf78]">كيف تُستخدم بياناتي؟</summary>
                    تبقى البيانات في النموذج أثناء المراجعة. عند فتح واتساب أو البريد نمرّر نص الرسالة، بما فيه بيانات التواصل، إلى التطبيق المختار عبر رابط قد يظهر في سجلّ المتصفح. يمكنك تعديل النص قبل الإرسال أو مراسلتنا مباشرة عبر البريد العام.
                  </details>
                </div>
              </form>
            )}
          </div>
        </div>

        <SiteFooter
          locale={locale}
          onNavigateSection={onNavigateSection}
          onNavigateDivision={onNavigateDivision}
          onOpenCharter={onOpenCharter}
          onOpenServiceRoute={onOpenServiceRoute}
        />
      </div>
    </section>
  );
}
