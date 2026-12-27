import { MethodSteps } from './MethodSteps';
import { worldSections } from './SiteMenu';

import { SectionStars } from './TestimonialParticles';
import { SimahCard } from './SimahCard';
import {siteUrl} from '../sitePath';
import {
  ArrowDown, ArrowUpLeft, ScanSearch, Compass, PenTool, ChartNoAxesCombined,
  MessagesSquare, PanelsTopLeft, Clapperboard, SlidersHorizontal, PackageCheck,
} from 'lucide-react';
import {useState, type CSSProperties, type MouseEvent} from 'react';
import {iconMask} from '../three/svg/brandArtwork';
import {worlds,worldIds} from '../config/pages';
import type {DivisionId} from '../config/universeData';
import {HERO_CONTENT} from '../config/siteContent';
import {SectionLabel} from './SectionLabel';
import {Accounts,DirectorLink} from './WorksArchiveView';
import {looks} from '../director/setup';
import '../styles/world.css';

type World=DivisionId|null;
type Go=(id:World,anchor?:string)=>void;
const short={agency:'الوكالة',studio:'الاستوديو',training:'التدريب',podcast:'البودكاست'};
const actions={
 agency:[['أعمالنا','selected-works'],['خدماتنا','our-services']],
 studio:[['خدمات الاستوديو','our-services'],['معرض أعمالنا','photography']],
 training:[['برامجنا','programs'],['من قاعة التدريب','activities']],
 podcast:[['شاهد الحلقات','division-journal'],['اقترح ضيفاً','lets-create']]
};
function worldLink(e:MouseEvent,id:World,go:Go){
 if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 e.preventDefault();go(id);
}

export function WorldHero({id, go, onPreview, highlighted}:{
  id: World; go: Go; onPreview: (world: World) => void; highlighted: World;
}){
 const title=id?{
   agency:<>لكل علامة <em>سِمة</em></>,studio:<>من الفكرة <em>إلى اللقطة</em></>,
   training:<>نتعلّم <em>بالتجربة</em></>,podcast:<>حوارات <em>من سِمة</em></>
 }[id]:<>أربعة عوالم متخصّصة<br/><em>في مدار واحد</em></>;
 return <section id="hero" data-section="hero" className={'simah-hero '+(id?'division-hero':'hub-hero')}
   style={id ? undefined : {'--world-logo': iconMask('agency')} as CSSProperties}>
   <div className="hero-message">
     {id && id !== 'agency' && <p className="hero-eyebrow">{worlds[id].label}</p>}
     <h1 className="ar-hero">{title}</h1>
     <p className="hero-intro">{!id?'نصنع للعلامات حضورها، ونروي القصص بالصورة والصوت، ونشارك خبرتنا مع جيل جديد من المبدعين.':id==='agency'?HERO_CONTENT.lead.ar:worlds[id].description}</p>
     {id?<div className="hero-actions">{actions[id].map(([label,anchor])=><a key={anchor} href={'#'+anchor}>{label}<ArrowUpLeft size={16}/></a>)}</div>:
       <nav className="world-choices" aria-label="اختر عالمك">
         {worldIds.map(w=><a key={w} href={siteUrl(worlds[w].path)} data-lit={highlighted===w}
           onPointerEnter={e=>{if(e.pointerType!=='touch') onPreview(w)}}
           onPointerLeave={()=>onPreview(null)}
           onFocus={e=>{if(e.currentTarget.matches(':focus-visible')) onPreview(w)}}
           onBlur={()=>onPreview(null)}
           onClick={e=>worldLink(e,w,go)}>{short[w]}</a>)}
       </nav>}
   </div>
   <div className="hero-foot"><a href={id?"#"+worldSections[id][0][1]:"#who-we-are"}><ArrowDown size={16}/>{id?worldSections[id][0][0]:'عن سِمة'}</a></div>
 </section>
}
const about={
 home:['عن سِمة','من فكرة واحدة إلى أكثر من شكل','قد تبدأ الحكاية باسمٍ لعلامة جديدة، أو بسؤال يستحق حلقة، أو بصورة نريد التقاطها. في سِمة يجتمع المسوّقون والمصمّمون وصنّاع الصورة والصوت، ونشارك ما نتعلّمه في قاعة التدريب.'],
 studio:['عن الاستوديو','كيف تحبّ أن تظهر؟','للقاء هادئ نختار جلسة البودكاست، ولصورة منتج نضبط الضوء والخلفية حول تفاصيله. نجهّز المشهد معك داخل الاستوديو، ونرافقك بالكاميرا في الفعاليات والتصوير الخارجي.'],
 training:['عن المركز','ما الذي تتعلّمه حين تجرّب؟','نغيّر نبرة الصوت ونسمع الفرق، ونبدّل زاوية الكاميرا ونقارن اللقطات. في ورش سِمة بدمشق ننتقل من شرح الفكرة إلى تطبيقها، في الاستوديو وقاعة التدريب والميدان.'],
 podcast:['عن البودكاست','سؤال يفتح حواراً','نستضيف مختصّين للحديث عن قضايا تمسّ حياة السوريين. من أثر الحرب في الذاكرة إلى مستقبل الاقتصاد، نتابع السؤال مع ضيف يعرف تفاصيله.']
};
export function WorldAbout({id}:{id:Exclude<World,'agency'>}){
 const [kicker,title,body]=about[id??'home'];
 return <section id="who-we-are" data-section="who-we-are" className="world-about">
   <SimahCard className="world-about-card">
     <SectionLabel index="01" label={kicker}/>
     <h2 className="ar-heading simah-card-title">{title}</h2>
     <p>{body}</p>
     {id&&<Accounts division={id}/>}
   </SimahCard>
 </section>
}
const previewLooks = looks.filter(look => look.id !== 'daylight');
export function DirectorSection() {
  const [selected, select] = useState(() =>
    previewLooks.find(look => look.id === history.state?.directorLook) ?? previewLooks[0]);
  function chooseLook(look: typeof selected) {
    select(look);
    history.replaceState({...history.state, directorLook: look.id}, '');
  }
  return (
    <section id="director" data-section="director" aria-labelledby="director-title" className="director-feature">
      <div className="director-intro">
        <SectionLabel index="director" label="تجربة تفاعلية"/>
        <h2 className="ar-heading" id="director-title">كرسي <em>المخرج</em></h2>
        <p>كيف يغيّر الضوء إحساسك باللقطة؟ اختر الإضاءة هنا، ثم حرّك الكاميرا والكشّافات بنفسك داخل الاستوديو.</p>
      </div>
      <div className="director-scene" id="director-preview" role="img"
        aria-label={`من خلف كرسي المخرج، كاميرا تصوّر زجاجة عطر بإضاءة ${selected.name}`}>
        {previewLooks.map(look =>
          <img key={look.id} src={siteUrl('/director-' + look.id + '.webp')} alt="" width="1672" height="941"
            data-active={look === selected} loading="lazy" decoding="async"/>
        )}
      </div>
      <div className="director-controls">
        <div className="director-looks" role="group" aria-label="إضاءة اللقطة">
          {previewLooks.map(look =>
            <button key={look.id} type="button" aria-pressed={look === selected}
              aria-controls="director-preview" onClick={() => chooseLook(look)}>
              <span aria-hidden="true" style={{background: 'linear-gradient(135deg,' + look.lights.map(l => l.color).join(',') + ')'}}/>
              {look.name}
            </button>
          )}
        </div>
        <DirectorLink look={selected.id}/>
      </div>
    </section>
  );
}
const methodSteps = [
 [ScanSearch, 'نفهم السوق', 'نحدّد من تخاطبه علامتك، وما الذي يبحث عنه عند الاختيار.'],
 [Compass, 'نرسم الاتجاه', 'نحدّد الرسالة والقنوات ونختار ما سنقيسه معك.'],
 [PenTool, 'ننفّذ', 'نحوّل الاتجاه إلى هوية ومحتوى وحملات تتكلّم بصوت واحد.'],
 [ChartNoAxesCombined, 'نراجع الأثر', 'نقارن النتائج بالأهداف ونبني عليها الخطوة التالية.']
] as const;

const productionSteps = [
  [MessagesSquare, 'نحدّد الفكرة', 'نحدّد معك الرسالة والجمهور، ونختار أسلوب التصوير الذي يناسب منصّة العرض.'],
  [PanelsTopLeft, 'نخطّط للمشاهد', 'نرتّب اللقطات ونختار الموقع والديكور والإضاءة المناسبة لكل مشهد.'],
  [Clapperboard, 'نصوّر', 'نجرّب زوايا الكاميرا ونضبط الصوت والضوء، ثم نراجع اللقطات في موقع التصوير.'],
  [SlidersHorizontal, 'نمنتج ونلوّن', 'نختار اللقطات ونبني إيقاع المشاهد، ثم نضبط الألوان ونمزج الصوت.'],
  [PackageCheck, 'نراجع ونسلّم', 'نشاركك النسخة الأولى ونطبّق ملاحظاتك، ثم نسلّمك العمل بالمقاسات المناسبة للنشر.'],
] as const;

export function Method({division}: {division: 'agency' | 'studio'}) {
  const studio = division === 'studio';
  return (
    <section id="method" className="world-method" aria-labelledby="method-title">
      <SectionStars layout="numbers" />
      <div className="text-center">
        <SectionLabel index="03" label={studio ? 'من الفكرة إلى التسليم' : 'منهجية العمل'}/>
        <h2 id="method-title" className="ar-heading">
          {studio ? <>رحلة <em>الإنتاج</em></> : <>كيف نعمل <em>معك؟</em></>}
        </h2>
      </div>
      <MethodSteps steps={studio ? productionSteps : methodSteps}/>
    </section>
  );
}
