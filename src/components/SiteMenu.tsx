import gsap from 'gsap';
import { ArrowUpLeft, Menu, X } from 'lucide-react';
import { createContext, useContext, useEffect, useId, useRef, useState, type MouseEvent } from 'react';
import { worlds, worldIds } from '../config/pages';
import { SITE_NAV_ITEMS } from '../config/siteContent';
import type { DivisionId } from '../config/universeData';
import { siteUrl } from '../sitePath';
import '../styles/siteMenu.css';

type World = DivisionId | null;
export const MenuNavigation = createContext<{
  world: World;
  navigate: (world: World, anchor?: string) => void;
} | null>(null);

export const worldSections={
 agency:[['عن الوكالة','who-we-are'],['خدماتنا','our-services'],['أعمالنا','selected-works'],['التصميم','social-designs'],['عملاؤنا','our-clients']],
 studio:[['خدماتنا','our-services'],['رحلة الإنتاج','method'],['معرض أعمالنا','photography'],['عن الاستوديو','who-we-are'],['كرسي المخرج','director']],
 training:[['عن المركز','who-we-are'],['برامجنا','programs'],['أنشطتنا','activities']],
 podcast:[['عن البودكاست','who-we-are'],['الحلقات','division-journal'],['الضيوف','guests']]
};
const contact={agency:'تواصل معنا',studio:'الحجز',training:'استفسر عن التسجيل',podcast:'اقترح ضيفاً'};

const headings = {
  agency: 'أقسام الوكالة', studio: 'أقسام الاستوديو',
  training: 'أقسام المركز', podcast: 'أقسام البودكاست',
};
const homeSections = SITE_NAV_ITEMS.map(({label,id}) => [label.ar,id]);

// React Bits Staggered Menu adapted for RTL links, focus management and the site's router.
export function SiteMenu({onContact, contactLabel, onBack, backLabel}: {onBack?: () => void; backLabel?: string; onContact?: () => void; contactLabel?: string}) {
  const navigation = useContext(MenuNavigation);
  const world = navigation?.world ?? null;
  const path = world ? worlds[world].path : '/';
  const sections = world ? [...worldSections[world], [contact[world],'lets-create']] : homeSections;
  const destinations = [null,...worldIds].filter(destination => destination !== world);
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const pending = useRef<(() => void) | null>(null);
  const [expanded, setExpanded] = useState(false);
  useEffect(() => () => { timeline.current?.kill(); }, []);

  function show() {
    const panel = dialog.current!;
    panel.showModal();
    setExpanded(true);
    sheet.current!.scrollTop = 0;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const select = gsap.utils.selector(panel);
    timeline.current = gsap.timeline({
      defaults: {ease: 'power3.out'},
      onReverseComplete: () => panel.close(),
    })
      .fromTo(select('.simah-menu-shade'), {opacity:0}, {opacity:1, duration:.55}, 0)
      .fromTo(select('.simah-menu-layer, .simah-menu-sheet'), {xPercent:-101},
        {xPercent:0, duration:.66, stagger:.11}, 0)
      .to(select('.simah-menu-layer'), {opacity:0, duration:.32}, .44)
      .fromTo(select('.menu-symbol'), {rotation:0, opacity:1},
        {rotation:100, opacity:0, duration:.32}, 0)
      .fromTo(select('.close-symbol'), {rotation:-135, opacity:0, scale:.65},
        {rotation:0, opacity:1, scale:1, duration:.52}, .09)
      .fromTo(select('[data-menu-row]'), {opacity:0, y:18},
        {opacity:1, y:0, duration:.39, stagger:.042}, .19);
  }

  function close() {
    const animation = timeline.current;
    if (!animation?.time() || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      dialog.current?.close();
    } else {
      animation.timeScale(2.8).reverse();
    }
  }

  function follow(event: MouseEvent<HTMLAnchorElement>, destination: World, anchor?: string) {
    if (!navigation || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    // A modal locks scrolling and restores focus on close. Navigate only once both are done.
    pending.current = anchor === 'lets-create' && onContact ? onContact
      : () => navigation.navigate(destination, anchor);
    close();
  }

  function afterClose() {
    timeline.current?.revert();
    timeline.current = null;
    setExpanded(false);
    const navigate = pending.current;
    pending.current = null;
    navigate?.();
  }

  return <>
    <button className="simah-menu-trigger" type="button" aria-expanded={expanded} aria-controls={id}
      aria-haspopup="dialog" aria-label="فتح القائمة" onClick={show}>
      <Menu size={24} strokeWidth={1.8} aria-hidden="true"/>
    </button>
    <dialog ref={dialog} className="simah-menu" dir="rtl" id={id} aria-label="قائمة سِمة"
      onKeyDown={event => event.stopPropagation()}
      onCancel={event => {event.preventDefault(); close();}} onClose={afterClose}>
      <div className="simah-menu-shade" aria-hidden="true" onClick={close}/>
      <div className="simah-menu-layer" aria-hidden="true"/>
      <button type="button" className="simah-menu-close" aria-label="إغلاق القائمة" onClick={close}>
        <Menu className="menu-symbol" size={24} strokeWidth={1.8}/>
        <X className="close-symbol" size={23} strokeWidth={1.6}/>
      </button>
      <div className="simah-menu-sheet" ref={sheet}>
        <h2 className="ar-meta" data-menu-row id={id+'-sections'}>{world ? headings[world] : 'أقسام الموقع'}</h2>
        <nav aria-labelledby={id+'-sections'}>
          {onBack && <button type="button" className="menu-back" data-menu-row onClick={() => {
            pending.current = onBack;
            close();
          }}>{backLabel ?? 'العودة للموقع'}</button>}
          {sections.map(([label,anchor], index) =>
            <a key={anchor} data-menu-row className="ar-subheading" href={siteUrl(path+'#'+anchor)}
              onClick={event => follow(event,world,anchor)}>
              <bdi dir="ltr" aria-hidden="true" className="font-display">{String(index+1).padStart(2,'0')}</bdi>
              {anchor === 'lets-create' && contactLabel ? contactLabel : label}
            </a>)}
        </nav>
        <div className="simah-menu-rule" aria-hidden="true" data-menu-row/>
        <h2 className="ar-meta" data-menu-row id={id+'-worlds'}>عوالم سِمة</h2>
        <nav aria-labelledby={id+'-worlds'}>
          {destinations.map(destination =>
            <a key={destination ?? 'home'} href={siteUrl(destination ? worlds[destination].path : '/')}
              data-menu-row onClick={event => follow(event,destination)}>
              {destination ? worlds[destination].label : 'سِمة الرئيسية'}
              <ArrowUpLeft size={16} aria-hidden="true"/>
            </a>)}
        </nav>
      </div>
    </dialog>
  </>;
}
