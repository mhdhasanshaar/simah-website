import { SimahCard } from './SimahCard';
import {siteUrl} from '../sitePath';
import {ArrowRight,ArrowDown,ArrowUpLeft,Orbit,Menu,X} from 'lucide-react';
import {useState,useRef,useEffect, type MouseEvent} from 'react';
import {worlds,worldIds} from '../config/pages';
import type {DivisionId} from '../config/universeData';
import {HERO_CONTENT} from '../config/siteContent';
import {SectionLabel} from './SectionLabel';
import {Accounts,DirectorLink} from './WorksArchiveView';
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
const menu={
 agency:[['عن الوكالة','who-we-are'],['خدماتنا','our-services'],['أعمالنا','selected-works'],['عملاؤنا','our-clients']],
 studio:[['خدماتنا','our-services'],['معرض أعمالنا','photography'],['عن الاستوديو','who-we-are'],['كرسي المخرج','director']],
 training:[['عن المركز','who-we-are'],['برامجنا','programs'],['أنشطتنا','activities']],
 podcast:[['عن البودكاست','who-we-are'],['الحلقات','division-journal'],['الضيوف','guests']]
};
const contact={agency:'تواصل معنا',studio:'الحجز',training:'استفسر عن التسجيل',podcast:'اقترح ضيفاً'};
function worldLink(e:MouseEvent,id:World,go:Go){
 if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 e.preventDefault();go(id);
}
export function WorldHeader({id,go}:{id:DivisionId;go:Go}){
 const [open,setOpen]=useState(false);
 const head=useRef<HTMLElement>(null);
 useEffect(()=>{
  if(!open)return;
  const outside=(e:PointerEvent)=>{if(!head.current?.contains(e.target as Node))setOpen(false)};
  const key=(e:KeyboardEvent)=>{if(e.key==='Escape')setOpen(false)};
  document.addEventListener('pointerdown',outside);document.addEventListener('keydown',key);
  return ()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',key)};
 },[open]);
 const links=[...menu[id],[contact[id],'lets-create']].map(([label,anchor])=>
   <a key={anchor} href={'#'+anchor} onClick={()=>setOpen(false)}>{label}</a>);
 return <header className="world-header" ref={head}>
   <a href={siteUrl('/')} title="سِمة" aria-label="العودة إلى سِمة" onClick={e=>worldLink(e,null,go)}><ArrowRight size={17}/></a>
   <a className="world-name" href="#hero">{worlds[id].label}</a>
   <nav>{links}</nav>
   <button type="button" aria-expanded={open} aria-label="القائمة وعوالم سِمة" onClick={()=>setOpen(!open)}>
     {open?<X size={19}/>:<><Orbit className="world-wide" size={18}/><Menu className="world-small" size={20}/></>}
   </button>
   {open && <div className="world-menu"><div className="world-small">{links}</div>
    <a href={siteUrl('/')} onClick={e=>worldLink(e,null,go)}>سِمة الرئيسية</a>
    {worldIds.filter(w=>w!==id).map(w=><a key={w} href={siteUrl(worlds[w].path)} onClick={e=>worldLink(e,w,go)}>{worlds[w].label}<ArrowUpLeft size={15}/></a>)}
   </div>}
 </header>
}
export function WorldHero({id,go}:{id:World;go:Go}){
 const title=id?{
   agency:<>لكل علامة <em>سِمة</em></>,studio:<>من الفكرة <em>إلى اللقطة</em></>,
   training:<>نتعلّم <em>بالتجربة</em></>,podcast:<>حوارات <em>من سِمة</em></>
 }[id]:<>أربعة عوالم متخصّصة<br/><em>في مدار واحد</em></>;
 return <section id="hero" data-section="hero" className={'simah-hero '+(id?'division-hero':'hub-hero')}>
   <div className="hero-message">
     {id&&<p className="hero-eyebrow">{worlds[id].label}</p>}
     <h1 className="ar-hero">{title}</h1>
     <p className="hero-intro">{!id?'نصنع للعلامات حضورها، ونروي القصص بالصورة والصوت، ونشارك خبرتنا مع جيل جديد من المبدعين.':id==='agency'?HERO_CONTENT.lead.ar:worlds[id].description}</p>
     {id?<div className="hero-actions">{actions[id].map(([label,anchor])=><a key={anchor} href={'#'+anchor}>{label}<ArrowUpLeft size={16}/></a>)}</div>:
       <nav className="world-choices" aria-label="اختر عالمك">{worldIds.map(w=><a key={w} href={siteUrl(worlds[w].path)} onClick={e=>worldLink(e,w,go)}>{short[w]}</a>)}</nav>}
   </div>
   <div className="hero-foot"><a href={id?"#"+menu[id][0][1]:"#who-we-are"}><ArrowDown size={16}/>{id?menu[id][0][0]:'عن سِمة'}</a></div>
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
 const Panel = id ? 'div' : SimahCard;
 return <section id="who-we-are" data-section="who-we-are" className="world-about">
   <Panel>
     <SectionLabel index="01" label={kicker}/>
     <h2 className={id ? 'ar-heading' : 'ar-heading simah-card-title'}>{title}</h2>
     <p>{body}</p>
     {id&&<Accounts division={id}/>}
   </Panel>
 </section>
}
export function DirectorSection(){
 return <section id="director" data-section="director" aria-labelledby="director-title" className="world-about director-feature">
   <div>
     <SectionLabel index="director" label="تجربة تفاعلية"/>
     <h2 className="ar-heading" id="director-title">كرسي المخرج</h2>
     <p>كيف تتغيّر اللقطة لو جاء الضوء من الجانب؟ خذ مكان المخرج في استوديو ثلاثي الأبعاد. حرّك الأضواء، وغيّر زاوية الكاميرا والخلفية، وشاهد النتيجة مباشرة.</p>
     <DirectorLink/>
   </div>
   <img src={siteUrl('/director-chair.webp')} width="1536" height="1024" loading="lazy" alt="كرسي مخرج بجانب كاميرا أمام مساحة تصوير يضيئها كشاف ذهبي"/>
 </section>
}
export function Method(){
 return <section id="method" className="world-method"><SectionLabel index="03" label="منهجية العمل"/>
 <h2 className="ar-heading">كيف نعمل معك؟</h2><ol>{[
 ['نفهم السوق','نحدّد من تخاطبه علامتك، وما الذي يبحث عنه عند الاختيار.'],
 ['نرسم الاتجاه','نحدّد الرسالة والقنوات ونختار ما سنقيسه معك.'],
 ['ننفّذ','نحوّل الاتجاه إلى هوية ومحتوى وحملات تتكلّم بصوت واحد.'],
 ['نراجع الأثر','نقارن النتائج بالأهداف ونبني عليها الخطوة التالية.']
 ].map(([title,text])=><li key={title}><h3>{title}</h3>{text}</li>)}</ol></section>
}
