import { SimahCard } from './SimahCard';
import {siteUrl} from '../sitePath';
import { SectionLabel } from './SectionLabel';
import {
  ChevronDown,
  ArrowUpLeft,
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
import { MessageReview } from './MessageReview';
import '../styles/inquiry.css';
import { SiteFooter } from './SiteFooter';
import { BrandGlyph } from './SocialIcons';

interface LetsCreateSectionProps {
  world: DivisionId | null;
  locale: Locale;
  referenceWork: string;
  onClearReference: () => void;
  preselectedDivision: string;
  onChangeDivision: (id: string) => void;
  preselectedServiceId: string | null;
  onClearService: () => void;
  onNavigateSection: (sectionId: SectionId) => void;
  onNavigateDivision: (divisionId: DivisionId) => void;
  onOpenInfoPage: (page: 'charter' | 'careers') => void;
  onOpenServiceRoute: (routePath: string) => void;
}

export function LetsCreateSection({
  world,
  locale,
  referenceWork,
  onClearReference,
  preselectedDivision, onChangeDivision,
  preselectedServiceId,
  onClearService,
  onNavigateSection,
  onNavigateDivision,
  onOpenInfoPage,
  onOpenServiceRoute,
}: LetsCreateSectionProps) {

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
  };

  const handleEdit = () => {
    setSubmittedRecord(null);
    requestAnimationFrame(() => document.getElementById('simah-name')?.focus());
  };

  const handleReset = () => {
    handleEdit();
    setErrors({});
    onClearService();
    onClearReference();
    onChangeDivision(world ?? 'all');
    setFormState({
      name: '',
      phone: '',
      email: '',
      organization: '',
      division: world ?? 'all',
      brief: '',
    });
  };

  const copy = LETS_CREATE_COPY;
  const contact = SIMAH_AGENCY_CONTACT;
  const labels = copy.formLabels;
  const offices = [
    {label: copy.labels.agencyWhatsapp.ar, url: contact.whatsappUrl, number: contact.phoneDisplay, phone: contact.phoneHref},
    {label: copy.labels.studioWhatsapp.ar, url: contact.studioWhatsappUrl, number: contact.studioPhoneDisplay, phone: contact.studioPhoneHref},
  ];

  const briefHint: Record<string, string> = {
    studio: 'شو حابب تصوّر؟ وإذا عندك موعد مناسب، اذكره هون.',
    podcast: 'اقترح موضوعاً أو ضيفاً للحلقة، أو اكتب استفسارك.',
    training: 'أي دورة مهتم فيها؟ وشو حابب تتعلّم؟',
  };
  function field(key: 'name' | 'phone' | 'email' | 'organization', label: string, placeholder: string) {
    const error = key === 'organization' ? undefined : errors[key];
    const type = key === 'phone' ? 'tel' : key === 'email' ? 'email' : 'text';
    const id = key === 'organization' ? 'simah-org' : 'simah-' + key;
    return <label className="inquiry-field" htmlFor={id}>
      <span>{label}</span>
      <input id={id} type={type} autoComplete={key === 'phone' ? 'tel' : key}
        dir={type === 'text' ? 'rtl' : 'ltr'} placeholder={placeholder} value={formState[key]}
        maxLength={key === 'phone' ? 26 : 100} required={key === 'name'}
        aria-invalid={Boolean(error)} aria-describedby={error ? id + '-error' : type !== 'text' ? 'reach-note' : undefined}
        onChange={event => {
          setFormState({...formState, [key]: event.target.value});
          if (key !== 'organization') clearFieldError(key);
          if (key === 'email' && !formState.phone.trim()) clearFieldError('phone');
        }}/>
      {error && <small id={id + '-error'} role="alert">{error[locale]}</small>}
    </label>;
  }
  return <section id="lets-create" data-section="lets-create" className="inquiry-section pointer-events-auto">
    <div className="inquiry-wrap">
      <div className="inquiry-layout">
        <div className="inquiry-intro">
          <SectionLabel index={copy.index} label={copy.kicker[locale]}/>
          <h2 className="ar-heading">{world ? {agency:'لنناقش مشروعك',studio:'احجز جلسة تصوير',training:'استفسر عن التدريب',podcast:'شاركنا اقتراحك'}[world] : 'تواصل مع سِمة'}</h2>
          <p>{world ? {agency:'حدّثنا عن علامتك وما ترغب بتحقيقه.', studio:'أخبرنا بما تريد تصويره والموعد المناسب لك.',training:'اذكر البرنامج الذي يهمّك لنسهّل عليك الاستفسار عن التسجيل.',podcast:'اقترح ضيفاً أو موضوعاً تحبّ أن نناقشه في حلقة قادمة.'}[world] : 'اختر القسم الأقرب إلى فكرتك، واكتب لنا ما تحتاجه.'}</p>
          <address className="direct-list">
            {offices.filter((_, i) => !world || i === (world === 'studio' ? 1 : 0)).map(office => <div key={office.url} className="direct-line">
              <a href={office.url} target="_blank" rel="noopener noreferrer">
                <BrandGlyph id="whatsapp" className="size-6"/>
                <span>{office.label}<bdi dir="ltr">{office.number}</bdi></span>
                <ArrowUpLeft size={17} aria-hidden="true"/>
              </a>
              <a href={office.phone} aria-label={'اتصال هاتفي على ' + office.number}><Phone size={17}/></a>
            </div>)}
            <div className="direct-line">
              <a href={'mailto:' + contact.emailGeneral}>
                <Mail size={22} strokeWidth={1.5}/><bdi dir="ltr">{contact.emailGeneral}</bdi><ArrowUpLeft size={17}/>
              </a>
            </div>
            <div className="office-location"><MapPin size={17}/>{contact.location[locale]}</div>
          </address>
        </div>

        <SimahCard className="inquiry-panel">
          {record ? <MessageReview message={message} whatsapp={whatsapp} subject={'تواصل مع سِمة — ' + divisionLabel}
            onReset={handleReset} onEdit={handleEdit}/> :
            <form onSubmit={handleSubmit} noValidate className="inquiry-form" aria-label="رسالة إلى سِمة">
              <label className="inquiry-field inquiry-select">
                <span>مع مين حابب تتواصل؟</span>
                <select id="simah-division" value={formState.division} onChange={event => {
                  onClearService();
                  onClearReference();
                  onChangeDivision(event.target.value);
                  setFormState({...formState, division: event.target.value});
                }}>
                  {copy.divisionOptions.map(opt => <option key={opt.id} value={opt.id}>{opt.label[locale]}</option>)}
                </select>
                <ChevronDown size={18} aria-hidden="true"/>
              </label>
              {referenceWork && <button className="brief-tag" type="button" onClick={onClearReference} aria-label={'إزالة العمل المرجعي ' + referenceWork}>عمل مشابه لـ {referenceWork}<X size={17}/></button>}
              {selectedService && <button className="brief-tag" type="button" onClick={onClearService} aria-label={labels.clearService[locale]}>{selectedService.name[locale]}<X size={17}/></button>}
              <div className="inquiry-pair">
                {field('name', labels.name.ar, 'اسمك')}
                {field('organization', 'الجهة أو العلامة (اختياري)', 'اسم الجهة')}
              </div>
              <div>
                <p id="reach-note" className="inquiry-note">يكفي رقم الهاتف أو البريد الإلكتروني للتواصل معك.</p>
                <div className="inquiry-pair">
                  {field('phone', 'الهاتف أو الواتساب', labels.phonePlaceholder.ar)}
                  {field('email', labels.email.ar, labels.emailPlaceholder.ar)}
                </div>
              </div>
              <label className="inquiry-field">
                <span>رسالتك</span>
                <textarea id="simah-brief" rows={3} maxLength={700} required value={formState.brief}
                  aria-invalid={Boolean(errors.brief)} aria-describedby={errors.brief ? 'simah-brief-error' : undefined}
                  placeholder={briefHint[formState.division] || 'شو الفكرة اللي حابب نشتغل عليها معك؟'}
                  onChange={event => {setFormState({...formState, brief: event.target.value}); clearFieldError('brief');}}/>
                {errors.brief && <small role="alert" id="simah-brief-error">{errors.brief[locale]}</small>}
              </label>
              <div className="inquiry-end">
                <button className="simah-card-cta" type="submit">{labels.submit[locale]}<ArrowUpLeft size={18}/></button>
                <p className="inquiry-note">اختر واتساب أو البريد بعد المراجعة.<br/>
                  <a href={siteUrl('/charter/')} onClick={event => {
                    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
                    event.preventDefault(); onOpenInfoPage('charter');
                  }}>ميثاق سِمة للمعايير والقيم المهنية</a>
                </p>
              </div>
            </form>}
        </SimahCard>
      </div>
      <SiteFooter {...{world, locale, onNavigateSection, onNavigateDivision, onOpenInfoPage, onOpenServiceRoute}}/>
    </div>
  </section>;
}
