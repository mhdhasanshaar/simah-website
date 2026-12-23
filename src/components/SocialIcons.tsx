import {
  SIMAH_SOCIAL_LINKS,
  SocialGlyphId,
} from '../config/siteContent';
import { accounts } from '../config/portfolio';
import { DivisionId, Locale } from '../config/universeData';

interface BrandGlyphProps {
  id: SocialGlyphId;
  className?: string;
}

export function BrandGlyph({ id, className = 'h-4 w-4' }: BrandGlyphProps) {
  switch (id) {
    case 'whatsapp':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={className}
          aria-hidden="true"
        >
          <path d="M12.03 2C6.51 2 2.02 6.48 2.02 12c0 1.98.58 3.91 1.67 5.56L2.02 22l4.59-1.61A9.97 9.97 0 0 0 12.03 22c5.52 0 10-4.48 10-10s-4.48-10-10-10Zm5.79 14.12c-.24.68-1.42 1.3-1.95 1.38-.5.08-1.13.11-1.82-.11-.42-.13-.96-.31-1.66-.61-2.92-1.26-4.82-4.21-4.96-4.4-.15-.2-1.18-1.57-1.18-3 0-1.43.75-2.14 1.02-2.43.27-.29.59-.36.79-.36h.57c.18 0 .43-.07.67.51.24.59.83 2.02.9 2.17.07.15.12.33.02.53-.1.2-.15.33-.3.5-.15.17-.31.38-.44.51-.15.15-.3.31-.13.61.17.3.76 1.25 1.63 2.03 1.12 1 2.07 1.31 2.37 1.46.3.15.47.12.64-.08.17-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.72.81 2.02.96.3.15.5.22.57.34.07.12.07.7-.17 1.38Z" />
        </svg>
      );
    case 'facebook':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={className}
          aria-hidden="true"
        >
          <path d="M13.62 21v-8.21h2.76l.41-3.2h-3.17V7.55c0-.93.26-1.56 1.59-1.56h1.7V3.13c-.29-.04-1.3-.13-2.47-.13-2.45 0-4.12 1.49-4.12 4.24v2.35H7.56v3.2h2.76V21h3.3Z" />
        </svg>
      );
    case 'instagram':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.25" cy="6.75" r="0.95" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'youtube':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={className}
          aria-hidden="true"
        >
          <path d="M21.58 7.19a2.76 2.76 0 0 0-1.94-1.95C17.93 4.78 12 4.78 12 4.78s-5.93 0-7.64.46A2.76 2.76 0 0 0 2.42 7.19 28.8 28.8 0 0 0 2 12a28.8 28.8 0 0 0 .42 4.81 2.76 2.76 0 0 0 1.94 1.95c1.71.46 7.64.46 7.64.46s5.93 0 7.64-.46a2.76 2.76 0 0 0 1.94-1.95A28.8 28.8 0 0 0 22 12a28.8 28.8 0 0 0-.42-4.81ZM10 15.05V8.95L15.27 12 10 15.05Z" />
        </svg>
      );
  }
}

interface SocialMediaRowProps {
  world: DivisionId | null;
  locale: Locale;
  size?: 'md' | 'sm';
}

export function SocialMediaRow({
  locale,
  world, size = 'md',
}: SocialMediaRowProps) {
  const isArabic = locale === 'ar';
  const links = world && world !== 'agency' ? [
    {id:'instagram', glyph:'instagram', label:{ar:'إنستغرام', en:'Instagram'}, url:accounts[world]['إنستغرام']},
    {id:'facebook', glyph:'facebook', label:{ar:'فيسبوك', en:'Facebook'}, url:accounts[world]['فيسبوك']},
  ] as const : SIMAH_SOCIAL_LINKS;
  const captions: Record<string, string> = {
    'instagram-agency': isArabic ? 'الوكالة' : 'Agency',
    'instagram-studio': isArabic ? 'الاستوديو' : 'Studio',
    instagram: isArabic ? 'إنستغرام' : 'Instagram',
    facebook: isArabic ? 'فيسبوك' : 'Facebook',
    youtube: isArabic ? 'يوتيوب' : 'YouTube',
  };

  return (
    <div
      className="footer-socials"
      data-size={size}
      role="group"
      aria-label={isArabic ? 'منصات التواصل الاجتماعي' : 'Social media platforms'}
    >
      {links.map((item) => (
        <a
          key={item.id}
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={item.label[locale]}
          title={item.label[locale]}
          className="group"
        >
          <span><BrandGlyph id={item.glyph} className="social-glyph" /></span>
          <small aria-hidden="true">{captions[item.id]}</small>
        </a>
      ))}
    </div>
  );
}
