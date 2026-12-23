import {siteUrl} from '../sitePath';
import { SectionLabel } from './SectionLabel';
import { SimahCard } from './SimahCard';
import { SectionStars } from './TestimonialParticles';
import { ArrowUpLeft, Box, CalendarDays, ChevronLeft, Clapperboard, Mic, Smartphone } from 'lucide-react';
import { useState, useLayoutEffect, useRef } from 'react';
import { ServiceMark } from './ServiceMark';
import { ServiceCoverCrest } from './ServiceCoverCrest';
import { CatalogServiceItem, getCatalogServiceById, getServicesByDivision, SERVICES_SECTION_COPY } from '../config/siteContent';
import { DivisionId, Locale, WORLD_SPECS } from '../config/universeData';
import { serviceExamples } from '../config/serviceExamples';
import '../styles/services.css';

interface Props {
  locale: Locale;
  onOpenServiceRoute: (routePath: string) => void;
}

const featuredVideos: Record<string, string> = {
  monolith: 'cIDRSgS5Heo',
  signal: 'EiY3SbUnVBk',
  cinema: '2UxDMbz5wWY',
};

function Showcase({ service, locale, onOpenServiceRoute }: Props & {service: CatalogServiceItem}) {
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

  const examples = serviceExamples(service);
  const featured = examples.find(item => item.video && item.video === featuredVideos[service.crestVariant]) ?? examples[0];
  const behind = examples.filter(item => item !== featured).slice(0, 2);
  return (
    <div className="service-stage" style={{backgroundImage: 'radial-gradient(ellipse at 45% 28%, '+service.accentHex+'44, transparent 70%)'}}>
      <div className="service-art">
        <ServiceCoverCrest variant={service.crestVariant} accentHex={service.accentHex}/>
        {featured && <div className="service-stack">
          {behind.map(item => <img className="stack-back" key={item.image} src={siteUrl(item.image)} alt="" loading="lazy"/>)}
          <img className="stack-front" src={siteUrl(featured.image)} alt={featured.title} loading="lazy"/>
        </div>}
      </div>
      <div className="stage-copy">
        <h3 className="ar-subheading">{service.name[locale]}</h3>
        <p>{service.summary[locale]}</p>
        <a ref={details} className="simah-card-cta service-details" href={siteUrl(service.routePath)} onClick={event => {
          if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          onOpenServiceRoute(service.routePath);
        }}>
          {SERVICES_SECTION_COPY.viewServiceLabel[locale]} <ArrowUpLeft size={17}/>
        </a>
      </div>
    </div>
  );
}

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
  const [selected, setSelected] = useState(0);
  const services = getServicesByDivision(division);
  useLayoutEffect(() => setSelected(0), [division]);
  const active = services[selected] ?? services[0];
  const ar = locale === 'ar';

  return (
    <section id="our-services" data-section="our-services" className="services-showroom">
      <div className="mx-auto max-w-7xl">
        <div className="showroom-intro">
          <div>
            <SectionLabel index={SERVICES_SECTION_COPY.index} label={SERVICES_SECTION_COPY.kicker[locale]} />
            <h2 className="ar-heading">{SERVICES_SECTION_COPY.headline[locale]}</h2>
          </div>

        </div>
        <div className="showroom-layout">
          <div className="service-picker" role="group" aria-label={ar ? 'اختيار الخدمة' : 'Services'}>
            {services.map((service, index) => (
              <div key={service.id}>
                <button aria-pressed={selected === index} onClick={event => {
                  const button = event.currentTarget;
                  setSelected(index);
                  if (event.detail === 0 && matchMedia('(min-width: 900px)').matches) {
                    requestAnimationFrame(() => document.querySelector<HTMLAnchorElement>('.desktop-stage a')?.focus());
                  }
                  if (matchMedia('(max-width: 899px)').matches) {
                    requestAnimationFrame(() => button.scrollIntoView({block: 'start'}));
                  }
                }}
                  onPointerEnter={event => {
                    if (event.pointerType === 'mouse' && matchMedia('(min-width: 900px)').matches) setSelected(index);
                  }}
                  onFocus={event => {
                    if (event.currentTarget.matches(':focus-visible')) setSelected(index);
                  }}>
                  <ServiceMark variant={service.crestVariant}/>
                  <span>{service.name[locale]}</span>
                  <ChevronLeft size={19}/>
                </button>
                {selected === index && <div className="mobile-stage"><Showcase {...props} service={active}/></div>}
              </div>
            ))}
          </div>
          <div className="desktop-stage"><Showcase key={active.id} {...props} service={active}/></div>
        </div>
      </div>
    </section>
  );
}
