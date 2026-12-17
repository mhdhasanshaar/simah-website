import {siteUrl} from '../sitePath';
import { ArrowRight, ArrowUpLeft, X } from 'lucide-react';
import { createContext, useContext, useEffect, useRef, useState, type MouseEvent } from 'react';
import { SITE_NAV_ITEMS, type SectionId } from '../config/siteContent';
import '../styles/header.css';

interface SiteHeaderProps {
  activeSection: SectionId;
  onNavigateSection: (sectionId: SectionId) => void;
}

export const InnerNavigation = createContext<SiteHeaderProps['onNavigateSection'] | null>(null);

const links = SITE_NAV_ITEMS.filter(item => item.id !== 'lets-create');
const contact = SITE_NAV_ITEMS.find(item => item.id === 'lets-create')!;

function AgencyMark() {
  return <span className="agency-mark" aria-hidden="true" />;
}

function HeaderLinks({mobile, selected, navigate}: {
  mobile: boolean;
  selected?: SectionId;
  navigate: (event: MouseEvent<HTMLAnchorElement>, id: SectionId) => void;
}) {
    return (
      <nav aria-label={mobile ? 'قائمة الجوال' : 'التنقل الرئيسي'} className={mobile ? 'menu-links' : 'header-links'}>
        {(mobile ? links : SITE_NAV_ITEMS).map(({id, label}) => (
          <a key={id} href={siteUrl('/#' + id)} onClick={event => navigate(event, id)}
            aria-current={selected === id ? 'location' : undefined}>
            {label.ar}
            {mobile && <ArrowUpLeft size={19} aria-hidden="true" />}
          </a>
        ))}
      </nav>
    );
}

function MobileMenu({selected, onNavigateSection, contactLabel = contact.label.ar}: {
  selected?: SectionId;
  onNavigateSection: SiteHeaderProps['onNavigateSection'];
  contactLabel?: string;
}) {
  const id = selected ? 'site-menu' : 'inner-menu';
  const panel = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    if (!menuOpen) return;
    const dialog = panel.current!;
    const desktop = matchMedia('(min-width: 960px)');
    const closeOnResize = () => { if (desktop.matches) dialog.close(); };
    desktop.addEventListener('change', closeOnResize);
    return () => desktop.removeEventListener('change', closeOnResize);
  }, [menuOpen]);

  function navigate(event: MouseEvent<HTMLAnchorElement>, id: SectionId) {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    panel.current?.close();
    onNavigateSection(id);
  }

  return (
    <>
        <button type="button" className="menu-trigger" aria-expanded={menuOpen}
          aria-controls={id} aria-haspopup="dialog" aria-label="فتح القائمة"
          onClick={() => {
            panel.current?.showModal();
            closeButton.current?.focus({preventScroll: true});
            setMenuOpen(true);
          }}>
          <svg width="24" height="24" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.6" aria-hidden="true">
            <path d="M2 8h20M2 16h13" />
            <path d="M20 14l2 2-2 2-2-2z" stroke="none" fill="currentColor"/>
          </svg>
        </button>

      <dialog id={id} className="site-menu" onKeyDown={event => event.stopPropagation()} ref={panel} aria-label="قائمة الموقع" onClose={() => setMenuOpen(false)}
        onClick={event => { if (event.target === event.currentTarget) panel.current?.close(); }}>
        <div className="menu-surface">
          <div className="menu-row">
            <AgencyMark />
            <button ref={closeButton} type="button" className="menu-trigger" aria-label="إغلاق القائمة" onClick={() => panel.current?.close()}>
              <X size={21} aria-hidden="true"/>
            </button>
          </div>
          <HeaderLinks mobile selected={selected} navigate={navigate} />
          <a className="menu-contact" href={siteUrl('/#lets-create')} onClick={event => navigate(event, contact.id)}>
            {contactLabel}<ArrowUpLeft size={17} aria-hidden="true"/>
          </a>
        </div>
      </dialog>
    </>
  );
}

export function SiteHeader({ activeSection, onNavigateSection }: SiteHeaderProps) {
  const [compact, setCompact] = useState(() => window.scrollY > 18);
  const selected = activeSection === 'simah-in-numbers' ? 'who-we-are' : activeSection === 'photography' ? 'selected-works' : activeSection;

  useEffect(() => {
    const update = () => setCompact(window.scrollY > 18);
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  function navigate(event: MouseEvent<HTMLAnchorElement>, id: SectionId) {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    onNavigateSection(id);
  }

  return (
    <header className="site-header" data-compact={compact}>
      <div className="header-row">
        <a className="header-home" href="#hero" aria-label="سِمة — الصفحة الرئيسية" onClick={event => navigate(event, 'hero')}>
          <AgencyMark />
        </a>
        <HeaderLinks mobile={false} selected={selected} navigate={navigate} />
        <MobileMenu selected={selected} onNavigateSection={onNavigateSection} />
      </div>
    </header>
  );
}

interface InnerHeaderProps {
  onBack: () => void;
  onContact: () => void;
  backLabel?: string;
  contactLabel?: string;
  division?: string;
}

export function InnerHeader({onBack, onContact, backLabel = 'العودة للموقع', contactLabel = contact.label.ar, division}: InnerHeaderProps) {
  const navigate = useContext(InnerNavigation);
  return (
    <header className="site-header inner-header" data-compact="true">
      <div className="header-row">
        <button type="button" className="header-return" aria-label={backLabel} onClick={onBack}>
          <ArrowRight size={18} aria-hidden="true"/>
        </button>
        <div className="header-brand" role="img" aria-label={division || 'وكالة سِمة'}>
          <AgencyMark />
          {division && <span className="header-division">{division}</span>}
        </div>
        <button type="button" className="header-contact" onClick={onContact}>
          {contactLabel}<ArrowUpLeft size={18} aria-hidden="true"/>
        </button>
        {navigate && <MobileMenu contactLabel={contactLabel}
          onNavigateSection={id => id === contact.id ? onContact() : navigate(id)} />}
      </div>
    </header>
  );
}
