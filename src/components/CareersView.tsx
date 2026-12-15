import { useEffect, useState, type FormEvent } from 'react';
import { ArrowUpLeft, ChevronDown, Mail } from 'lucide-react';
import { SIMAH_AGENCY_CONTACT } from '../config/siteContent';
import { InnerHeader } from './SiteHeader';
import { MessageReview } from './MessageReview';
import '../styles/inquiry.css';

const fields = [
  'التسويق والاستراتيجية', 'إدارة الحسابات والمشاريع', 'كتابة المحتوى',
  'التصميم والهوية البصرية', 'التصوير والإخراج', 'المونتاج والموشن غرافيك',
  'الصوت والبودكاست', 'التدريب', 'تطوير المواقع', 'مجال آخر',
];

export function CareersView({onBack, onContact}: {onBack: () => void; onContact: () => void}) {
  const [values, setValues] = useState({name: '', field: '', portfolio: '', intro: ''});
  const [errors, setErrors] = useState<Partial<Record<keyof typeof values, string>>>({});
  const [draft, setDraft] = useState('');
  const email = SIMAH_AGENCY_CONTACT.emailGeneral;

  useEffect(() => {
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !(event.target instanceof HTMLSelectElement) && !event.defaultPrevented) onBack();
    };
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, [onBack]);

  function bind(key: keyof typeof values) {
    return {
      id: 'career-' + key, value: values[key], 'aria-invalid': Boolean(errors[key]),
      'aria-describedby': errors[key] ? 'career-error-' + key : undefined,
      onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        setValues({...values, [key]: event.target.value});
        setErrors({...errors, [key]: undefined});
      },
    };
  }
  function error(key: keyof typeof values) {
    return errors[key] && <small id={'career-error-' + key} role="alert">{errors[key]}</small>;
  }
  function submit(event: FormEvent) {
    event.preventDefault();
    const next: typeof errors = {};
    const portfolio = values.portfolio.trim();
    if (values.name.trim().length < 2) next.name = 'اكتب اسمك الكامل.';
    if (!values.field) next.field = 'اختر المجال الأقرب إلى خبرتك.';
    if (portfolio) {
      try {
        const url = new URL(portfolio);
        if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) throw new Error();
      } catch {
        next.portfolio = 'أدخل رابطاً كاملاً يبدأ بـ https:// أو اترك الحقل فارغاً.';
      }
    }
    if (values.intro.trim().length < 12) next.intro = 'اكتب نبذة عن خبرتك من 12 حرفاً على الأقل.';
    setErrors(next);
    const first = Object.keys(next)[0];
    if (first) {
      document.getElementById('career-' + first)?.focus();
      return;
    }
    setDraft([
      'مرحباً فريق سِمة،', 'أنا ' + values.name.trim() + '، أرغب في الانضمام إلى فريقكم.',
      'مجالي — ' + values.field, values.intro.trim(), portfolio && 'نماذج من أعمالي — ' + portfolio,
    ].filter(Boolean).join('\n\n'));
  }

  return <div dir="rtl" className="careers-page">
    <InnerHeader onBack={onBack} onContact={onContact}/>
    <main className="inquiry-wrap inquiry-layout">
      <div className="inquiry-intro">
        <p className="careers-kicker">التوظيف في سِمة</p>
        <h1 className="ar-heading">انضمّ إلى <br/>فريق <em>سِمة</em></h1>
        <p>أيّ عمل بتفتخر فيه؟ شاركنا قصّته، وشو كان دورك فيه، والمجال اللي حابب تشتغل فيه معنا.</p>
        <div className="careers-guide">
          <h2 className="ar-subheading">قبل ما تقدّم</h2>
          <p>هذا طلب عام لفرص العمل المستقبلية. اختَر نماذج تبيّن خبرتك، وتأكّد أن روابطها تفتح من دون طلب إذن.</p>
          <p>جهّز سيرتك الذاتية بصيغة PDF لترفقها في تطبيق البريد بعد مراجعة الطلب.</p>
          <a href={'mailto:' + email + '?subject=' + encodeURIComponent('طلب انضمام إلى فريق سِمة')}><Mail size={18}/><bdi dir="ltr">{email}</bdi></a>
        </div>
      </div>
      <div className="inquiry-panel">
        {draft ? <MessageReview subject={'طلب انضمام إلى سِمة — ' + values.field + ' — ' + values.name.trim()}
          message={draft} onEdit={() => {
            setDraft('');
            requestAnimationFrame(() => document.getElementById('career-name')?.focus());
          }}/> :
          <form className="inquiry-form" onSubmit={submit} noValidate aria-label="طلب انضمام إلى فريق سِمة">
            <label className="inquiry-field"><span>الاسم الكامل</span>
              <input {...bind('name')} autoComplete="name" required maxLength={90} placeholder="اسمك"/>
              {error('name')}
            </label>
            <label className="inquiry-field inquiry-select"><span>مجال العمل</span>
              <span className="select-shell">
                <select {...bind('field')} required>
                  <option value="" disabled>اختر مجالك</option>
                  {fields.map(name => <option key={name}>{name}</option>)}
                </select>
                <ChevronDown size={18} aria-hidden="true"/>
              </span>
              {error('field')}
            </label>
            <label className="inquiry-field"><span>رابط أعمالك أو ملفك المهني (اختياري)</span>
              <input {...bind('portfolio')} maxLength={350} dir="ltr" type="url" placeholder="https://" autoComplete="url"/>
              {error('portfolio')}
            </label>
            <label className="inquiry-field"><span>نبذة عنك</span>
              <textarea {...bind('intro')} required rows={4} maxLength={700} placeholder="احكِ لنا عن تجربتك، وأبرز عمل شاركت فيه."/>
              {error('intro')}
            </label>
            <div className="inquiry-end">
              <button type="submit" className="inquiry-cta">مراجعة الطلب<ArrowUpLeft size={18}/></button>
              <p className="inquiry-note">الخطوة الأخيرة هي الإرسال من بريدك الإلكتروني.</p>
            </div>
          </form>}
      </div>
    </main>
  </div>;
}
