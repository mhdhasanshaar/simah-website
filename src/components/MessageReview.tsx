import { useEffect, useRef, useState } from 'react';
import { ArrowUpLeft, Check, Copy, Mail, Pencil } from 'lucide-react';
import { LETS_CREATE_COPY, SIMAH_AGENCY_CONTACT } from '../config/siteContent';
import { BrandGlyph } from './SocialIcons';

interface ReviewProps {
  message: string;
  subject: string;
  whatsapp?: string;
  onEdit: () => void;
  onReset?: () => void;
}

export function MessageReview({message, subject, whatsapp, onEdit, onReset}: ReviewProps) {
  const panel = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState<'done' | 'manual' | null>(null);
  const email = SIMAH_AGENCY_CONTACT.emailGeneral;
  const encoded = encodeURIComponent(message);

  useEffect(() => {
    panel.current?.focus({preventScroll: true});
    panel.current?.scrollIntoView({block: 'nearest'});
  }, []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(message);
      setCopied('done');
    } catch {
      setCopied('manual');
    }
  }

  return <div id={whatsapp ? 'brief-review' : 'career-review'} className="draft-review" ref={panel} tabIndex={-1}>
    <h3 className="ar-subheading">{whatsapp ? LETS_CREATE_COPY.reviewTitle.ar : 'راجع طلب الانضمام'}</h3>
    <p>{whatsapp ? LETS_CREATE_COPY.reviewBody.ar : 'افتح المسوّدة في تطبيق البريد، وأرفق سيرتك الذاتية قبل الإرسال. لم يُرسل طلبك بعد.'}</p>
    <div className="draft-text" dir="auto">{message}</div>
    <div className="draft-tools">
      <button type="button" onClick={onEdit}><Pencil size={15}/>تعديل</button>
      <button type="button" onClick={copy}>{copied === 'done' ? <Check size={16}/> : <Copy size={15}/>}نسخ النص</button>
      {onReset && <button type="button" onClick={onReset}>مسح البيانات</button>}
    </div>
    <div role="status">{copied === 'done' ? 'نُسخ النص.' : copied === 'manual' ? 'حدّد النص وانسخه يدوياً.' : ''}</div>
    <div className="draft-actions">
      {whatsapp && <a className="inquiry-cta" target="_blank" rel="noopener noreferrer" href={whatsapp + '?text=' + encoded}>
        <BrandGlyph id="whatsapp" className="size-5"/>فتح واتساب
      </a>}
      <a className={whatsapp ? 'draft-mail' : 'inquiry-cta'} href={'mailto:' + email + '?subject=' + encodeURIComponent(subject) + '&body=' + encoded}>
        <Mail size={17}/>فتح البريد <ArrowUpLeft size={16}/>
      </a>
    </div>
    <p className="inquiry-note">إذا لم تظهر المسوّدة كاملة، انسخ النص وأرسله إلى <bdi dir="ltr">{email}</bdi></p>
  </div>;
}
