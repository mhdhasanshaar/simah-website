import {siteUrl} from '../sitePath';
import { SectionLabel } from './SectionLabel';
import { SimahCard } from './SimahCard';
import { SectionStars } from './TestimonialParticles';
import { ArrowUpLeft, Box, CalendarDays, ChevronLeft, Clapperboard, Mic, Smartphone } from 'lucide-react';
import { memo, type CSSProperties, useEffect, useState, useLayoutEffect, useRef } from 'react';
import { ServiceMark } from './ServiceMark';
import {lazy, Suspense} from 'react';
const ServiceModel=lazy(()=>import('./ServiceModel'));
import { CatalogServiceItem, getCatalogServiceById, getServicesByDivision, SERVICES_SECTION_COPY } from '../config/siteContent';
import { DivisionId, Locale, WORLD_SPECS } from '../config/universeData';

import '../styles/services.css';

interface Props {
  locale: Locale;
  onOpenServiceRoute: (routePath: string) => void;
}

const Showcase=memo(function Showcase({ service, locale, onOpenServiceRoute }: Props & {service: CatalogServiceItem}) {
  const details = useRef<HTMLAnchorElement>(null);
  useLayoutEffect(() => {
    const link = details.current;
    if (!link || !('IntersectionObserver' in window)) return;
    link.dataset.revealState = 'waiting';
    const observer = new IntersectionObserver(([entry]) => {
      link.dataset.revealState = entry.isIntersecting ? 'visible' : 'waiting';
    });
    observer.observe(link);
    return () => observer.disconnect();
  }, [service.id]);

  return (
    <div className="service-stage" >
      <div className="service-art">
        <Suspense fallback={null}><ServiceModel variant={service.crestVariant} accentHex={service.accentHex}/></Suspense>
      </div>
      <div className="stage-copy">
        <h3 className="ar-subheading">{service.name[locale]}</h3>
        <p key={service.id}>{service.summary[locale]}</p>
        <a key={service.id+"-link"} ref={details} className="simah-card-cta service-details" href={siteUrl(service.routePath)} onClick={event => {
          if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          onOpenServiceRoute(service.routePath);
        }}>
          {SERVICES_SECTION_COPY.viewServiceLabel[locale]} <ArrowUpLeft size={17}/>
        </a>
      </div>
    </div>
  );
});

const studioCards = [
  {ar: 'المنتجات', en: 'Products', icon: Box, service: 'studio-product-photography', position: '100%'},
  {ar: 'المقاطع القصيرة', en: 'Short videos', icon: Smartphone, service: 'studio-podcasts-reels', position: '75%'},
  {ar: 'البودكاست', en: 'Podcasts', icon: Mic, service: 'studio-podcasts-reels', position: '50%'},
  {ar: 'الإعلانات', en: 'Commercials', icon: Clapperboard, service: 'agency-creative-production', position: '25%'},
  {ar: 'الفعاليات', en: 'Events', icon: CalendarDays, service: 'studio-events-livestream', position: '0%'},
];

function StudioServices({locale, onOpenServiceRoute}: Props) {
  const ar = locale === 'ar';
  return (
    <section id="our-services" data-section="our-services" className="services-showroom studio-services" aria-labelledby="studio-services-title">
      <SectionStars layout="stories" />
      <SectionLabel index={SERVICES_SECTION_COPY.index} label={ar ? 'التصوير والإنتاج' : 'Filming & production'} />
      <h2 id="studio-services-title" className="ar-heading">
        {ar ? <>خدمات <em>الاستوديو</em></> : <>Studio <em>services</em></>}
      </h2>
      <ul className="studio-frames">
        {studioCards.map(({icon: Icon, service, position, ...title}, index) => {
          const {routePath} = getCatalogServiceById(service)!;
          return (
            <li key={title.en} data-reveal="studio-frame" data-reveal-delay={index * 0.11}>
              <SimahCard className="studio-frame" tilt={6}>
                <a href={siteUrl(routePath)} onClick={event => {
                  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
                  event.preventDefault();
                  onOpenServiceRoute(routePath);
                }}>
                  <span className="studio-frame-face">
                    <span className="studio-frame-photo" aria-hidden="true"
                      style={{backgroundImage: 'url(' + siteUrl('/studio-services.webp') + ')', backgroundPositionX: position}} />
                    <span className="studio-frame-caption ar-subheading">
                      <Icon aria-hidden="true" strokeWidth={1.5} />
                      <span className="simah-card-title">{title[locale]}</span>
                      <ArrowUpLeft aria-hidden="true" strokeWidth={1.5} />
                    </span>
                  </span>
                </a>
              </SimahCard>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function OurServicesSection(props: Props & { division: DivisionId }) {
  return props.division === 'studio' ? <StudioServices {...props}/> : <ServiceShowroom {...props}/>;
}

function ServiceShowroom(props: Props & { division: DivisionId }) {
  const {locale} = props;
  const {division} = props;
  const services = getServicesByDivision(division);
  const count=services.length;
  const list=useRef<HTMLDivElement>(null);
  const drag=useRef<{start:number;from:number;step:number;horizontal:boolean;moved:boolean}|null>(null);
  const position=useRef(0);
  const [cursor,setCursor]=useState(0);
  const [target,setTarget]=useState(0);
  const [dragging,setDragging]=useState(false);
  const track=useRef<HTMLDivElement>(null);
  const [visible,setVisible]=useState(false);
  const [hover,setHover]=useState(false);
  const [focused,setFocused]=useState(false);
  const [reduce,setReduce]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
  const ar=locale==='ar';
  const wrap=(i:number)=>((i%count)+count)%count;
  const selected=wrap(Math.round(cursor));
  const active=services[selected];
  const playing=!reduce && visible && !dragging && !hover && !focused;

  useLayoutEffect(()=>{
    if(reduce) return;
    const arc=list.current!;
    const preview=track.current!.querySelector<HTMLElement>('.arc-preview')!;
    // Trigger separately: on phones the list arrives after the preview.
    const reveal=new IntersectionObserver(entries=>{
      for(const entry of entries){
        const el=entry.target as HTMLElement;
        if(!entry.isIntersecting){
          el.dataset.arrival='waiting';
        }else if(entry.intersectionRatio>=.08 && el.dataset.arrival!=='in'){
          // The circular list's DOM order differs from its visual order.
          if(el===arc) {
            const buttons=Array.from(arc.querySelectorAll('button'));
            const slot=(button:HTMLButtonElement)=>Number(button.style.getPropertyValue('--slot'));
            buttons.sort((a,b)=>slot(a)-slot(b)).forEach((button,index)=>{
              button.style.setProperty('--entry-delay',index*105+'ms');
            });
          }
          el.dataset.arrival='in';
        }
      }
    },{threshold:[0,.08]});
    for(const el of [preview,arc]){
      el.dataset.arrival='waiting';
      reveal.observe(el);
    }
    return ()=>{
      reveal.disconnect();
      for(const el of [preview,arc]) delete el.dataset.arrival;
    };
  },[reduce]);

  useEffect(()=>{
    const mq=matchMedia('(prefers-reduced-motion: reduce)');
    const sync=()=>setReduce(mq.matches);
    mq.addEventListener('change',sync);
    const node=list.current!;
    const observer=new IntersectionObserver(([e])=>setVisible(e.intersectionRatio>.45),{threshold:[0,.45,.5]});
    observer.observe(node);
    return ()=>{observer.disconnect();mq.removeEventListener('change',sync)};
  },[]);

  useLayoutEffect(()=>{
    const runway=track.current!;
    const panel=runway.firstElementChild as HTMLElement;
    let last=0;
    let top=0, length=0;
    const slot=()=>Math.round(Math.min(1,Math.max(0,(window.scrollY-top)/length))*(count-1));
    const measure=()=>{
      const inset=Math.max(56,(window.innerHeight-panel.offsetHeight)/2+16);
      panel.style.top=inset+'px';
      top=runway.getBoundingClientRect().top+window.scrollY-inset;
      length=Math.max(1,runway.offsetHeight-panel.offsetHeight);
      last=slot();
    };
    measure();
    const observer=new ResizeObserver(measure);
    observer.observe(runway);
    observer.observe(panel);
    // Follow actual page travel, keeping any manual or automatic selection as an offset.
    const follow=()=>{
      const next=slot();
      const delta=next-last;
      last=next;
      if(delta && !drag.current?.moved) setTarget(n=>n+delta);
    };
    window.addEventListener('scroll',follow,{passive:true});
    window.addEventListener('resize',measure);
    return ()=>{
      observer.disconnect();
      window.removeEventListener('scroll',follow);
      window.removeEventListener('resize',measure);
    };
  },[count]);

  useEffect(()=>{
    if(!playing) return;
    const timer=setTimeout(()=>setTarget(n=>n+1),8000);
    return ()=>clearTimeout(timer);
  },[playing,target]);

  useLayoutEffect(()=>{
    if(dragging) return;
    const start=performance.now(), from=position.current;
    let id=0;
    const tick=(time:number)=>{
      const t=reduce?1:Math.min(1,Math.max(0,(time-start)/520));
      position.current=from+(target-from)*(1-(1-t)**3);
      setCursor(position.current);
      if(t<1) id=requestAnimationFrame(tick);
    };
    if(from!==target) tick(start);
    return ()=>cancelAnimationFrame(id);
  },[target,dragging,reduce]);

  function finishDrag(){
    if(drag.current?.moved) setTarget(Math.round(position.current));
    drag.current=null;
    setDragging(false);
  }
  return (
    <section id="our-services" data-section="our-services" className="services-showroom">
      <div className="mx-auto max-w-7xl">
        <div className="showroom-intro">
          <div>
            <SectionLabel index={SERVICES_SECTION_COPY.index} label={SERVICES_SECTION_COPY.kicker[locale]} />
            <h2 className="ar-heading">{SERVICES_SECTION_COPY.headline[locale]}</h2>
          </div>

        </div>
        <div className="service-track" ref={track}>
          <div className="showroom-layout" dir={ar?'rtl':'ltr'}
            onPointerEnter={e=>{if(e.pointerType==='mouse')setHover(true)}} onPointerLeave={()=>setHover(false)}
            onFocus={e=>setFocused(e.target.matches(':focus-visible'))} onBlur={()=>setFocused(false)}>
            <div className="service-arc" data-playing={playing} ref={list} role="group" aria-label={ar?'اختيار الخدمة':'Services'}
              onKeyDown={e=>{
                const delta=({ArrowDown:1,ArrowUp:-1,ArrowLeft:ar?1:-1,ArrowRight:ar?-1:1} as Record<string,number>)[e.key];
                if(!delta) return;
                e.preventDefault();
                const next=target+delta;
                setTarget(next);
                list.current?.querySelectorAll('button')[wrap(next)].focus({preventScroll:true});
              }}
              onPointerDown={e=>{
                if(!e.isPrimary || e.button!==0) return;
                const horizontal=matchMedia('(max-width: 760px)').matches;
                drag.current={horizontal,from:position.current,start:horizontal?e.clientX:e.clientY,
                  step:horizontal?e.currentTarget.clientWidth*.66:e.currentTarget.clientHeight/7,moved:false};
              }}
              onPointerMove={e=>{
                const d=drag.current;
                if(!d||!e.isPrimary) return;
                const px=d.horizontal?(e.clientX-d.start)*(ar?1:-1):d.start-e.clientY;
                if(!d.moved && Math.abs(px)<6) return;
                if(!d.moved){d.moved=true;e.currentTarget.setPointerCapture(e.pointerId);setDragging(true)}
                position.current=d.from+px/d.step;
                setCursor(position.current);
              }}
              onPointerLeave={()=>{if(!drag.current?.moved)drag.current=null}}
              onPointerCancel={finishDrag} onPointerUp={finishDrag}>
              {services.map((service,i)=>{
                const offset=wrap(i-cursor+count/2)-count/2;
                const distance=Math.abs(offset);
                return <button key={service.id} aria-pressed={selected===i} tabIndex={selected===i?0:-1}
                  style={{'--slot':offset,'--bend':distance**2,'--dist':distance,
                    '--fade':Math.min(1-distance*.2,(3.5-distance)*1.3)} as CSSProperties}
                  onClick={()=>{
                    if(i===selected && !dragging) props.onOpenServiceRoute(service.routePath);
                    else setTarget(Math.round(cursor+offset));
                  }}>
                  <ServiceMark variant={service.crestVariant}/>
                  <span>{service.name[locale]}</span>
                  <ChevronLeft size={20}/>
                </button>;
              })}
            </div>
            <div className="arc-preview"><Showcase {...props} service={active}/></div>
          </div>
          <div aria-hidden="true" style={{height:(count-1)*32+'svh'}}/>
        </div>
      </div>
    </section>
  );
}
