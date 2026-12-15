import { ArrowDown, ArrowUpLeft, Orbit, Play } from 'lucide-react';
import { HERO_CONTENT, SectionId } from '../config/siteContent';
import { FocusTargetId, Locale } from '../config/universeData';
import '../styles/hero.css';

interface HeroSectionProps {
  locale: Locale;
  onExploreWorlds: (sectionId: SectionId) => void;
  onEnterInspectMode: (target?: FocusTargetId) => void;
}

export function HeroSection({
  locale, onExploreWorlds, onEnterInspectMode,
}: HeroSectionProps) {
  const ar = locale === 'ar';
  return (
    <section id="hero" data-section="hero" className="simah-hero">
      <div className="hero-message">
        <p className="hero-eyebrow">{ar ? 'وكالة تسويق استراتيجية وإبداعية في سوريا' : HERO_CONTENT.eyebrow.en}</p>
        <h1 className={ar ? 'ar-hero' : 'font-display'}>
          {ar ? <><span className="ar-display-swash">لكل</span> علامة <em>سِمة</em></> : HERO_CONTENT.headline.en}
        </h1>
        <p className="hero-intro">{HERO_CONTENT.lead[locale]}</p>
        <div className="hero-actions">
          <button onClick={() => onExploreWorlds('selected-works')}>
            <Play size={16} fill="currentColor"/>{HERO_CONTENT.secondaryCta[locale]}
          </button>
          <button onClick={() => onExploreWorlds(ar ? 'our-services' : 'who-we-are')}>
            {HERO_CONTENT.primaryCta[locale]}<ArrowUpLeft size={18}/>
          </button>
        </div>
      </div>
      <div className="hero-foot">
        <button onClick={() => onExploreWorlds('who-we-are')}>
          <ArrowDown size={16}/>{ar ? 'عن سِمة' : 'About SIMAH'}
        </button>
        <button aria-label="استكشف عوالم سِمة" data-inspect onClick={() => onEnterInspectMode('universe')}>
          <Orbit size={18} aria-hidden="true"/>
        </button>
      </div>
    </section>
  );
}
