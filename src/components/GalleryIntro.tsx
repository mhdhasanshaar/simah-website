import type { ReactNode } from 'react';
import { SectionLabel } from './SectionLabel';
import { RevealText } from './RevealText';

interface GalleryIntroProps {
  index: string;
  label: string;
  title: string;
  description?: string;
  flat?: boolean;
  arabic?: boolean;
  children?: ReactNode;
}

export function GalleryIntro({index, label, title, description, flat, arabic = true, children}: GalleryIntroProps) {
  return (
    <header className={flat ? 'px-5 pt-20 pb-10' : 'gallery-intro'}>
      <div className="gallery-intro-copy">
        <SectionLabel index={index} label={label}/>
        <RevealText key={title} as="h2" variant="headline"
          className={`simah-card-title text-balance text-[#f5f2f4] ${arabic ? 'ar-heading' : 'font-display font-semibold'}`}>
          {title}
        </RevealText>
        {description && <RevealText key={description} as="p" variant="caption" delay={0.12}
          className="ar-body max-w-md text-balance text-[#c5bacb]">{description}</RevealText>}
        {children}
      </div>
    </header>
  );
}
