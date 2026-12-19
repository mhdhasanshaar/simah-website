import {siteUrl} from '../sitePath';
import {StudioPhotos} from './StudioPhotos';
import {photoGalleryPage} from '../config/pages';
import {ProjectStory} from './ProjectStory';
import { SectionLabel } from './SectionLabel';
import {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {ArrowUpLeft, Play, X} from 'lucide-react';
import {InnerHeader} from './SiteHeader';
import {directorPage, divisionPages, stories} from '../config/pages';
import studioLogo from '../assets/logos/simah-studio.svg?no-inline';
import {buildYouTubeEmbedUrl} from '../config/selectedWorksData';
import {getWorldSpec, type DivisionId} from '../config/universeData';
import {accounts,agencyWorks,studioFilms,episodes,trainingCampaign,lesson,type Work} from '../config/portfolio';
import '../styles/portfolio.css';
import '../styles/project.css';

interface Props {
  embedded?: boolean;
  division: DivisionId;
  onBackToExhibition: () => void;
  onNavigateContact: (title?: string, division?: DivisionId) => void;
  story?: typeof stories[number];
  onStory: (path: string) => void;
  onService: (path: string) => void;
}

export function Accounts({division}: {division:DivisionId}) {
  return <div className="network-links">{Object.entries(accounts[division]).map(([label,url]) =>
    <a key={url} href={url} target="_blank" rel="noopener noreferrer">{label} <ArrowUpLeft size={15}/></a>)}</div>;
}

export function Cover({item}: {item:Work}) {
  return <><img src={siteUrl(item.image)} alt="" loading="lazy"/><span className="media-action">
    {item.video ? <Play size={19} fill="currentColor"/> : <ArrowUpLeft size={20}/>}</span></>;
}

export function DirectorLink() {
  return <a href={siteUrl(directorPage.path)} className="inline-flex min-h-12 items-center gap-3 rounded-full border border-[#d794c1]/40 bg-[#972587]/15 px-5 py-2 text-[#f9ddf1] hover:bg-[#972587]/30">
    <img src={studioLogo} loading="lazy" alt="" width="34" height="35" className="brightness-200"/>
    جرّب كرسي المخرج <ArrowUpLeft size={17} aria-hidden="true"/>
  </a>;
}

export function StudioSection({open}:{open:()=>void}) {
  return <section id="photography" data-section="photography" className="studio-preview pointer-events-auto">
    <div className="mx-auto max-w-7xl">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div><SectionLabel index="06" label="استوديو سِمة" /><h2 className="ar-heading mt-3 text-5xl">معرض أعمالنا</h2></div>
        <div className="flex flex-wrap items-center gap-5">

          <a href={siteUrl(photoGalleryPage.path)} className="py-3 text-[#efd59b]">كل الصور ←</a>
        </div>
      </div>
      <StudioPhotos preview/>
      <div className="mt-16 flex items-center justify-between gap-4">
        <h3 className="ar-heading text-3xl">أفلام وتغطيات</h3>
        <a href={siteUrl('/photography/')} className="py-3 text-[#efd59b]" onClick={e=>{if(!e.ctrlKey&&!e.metaKey){e.preventDefault();open();}}}>كل الأفلام ←</a>
      </div>
      <div className="studio-strip">{studioFilms.slice(0,3).map(item=>
        <a key={item.url} href={item.url} target="_blank" rel="noopener noreferrer">
          <div className="media-frame"><Cover item={item}/></div>
          <p className="mt-4">{item.title}</p>
        </a>)}</div>
    </div>
  </section>;
}

const trainingSessions = [
  'تطبيق على تغيير طبقة الصوت أثناء قراءة النص',
  'المتدرّبون يتابعون التمرين في القاعة',
  'أحد المشاركين يستمع إلى أداء زميله',
  'لقطة من الجلسة الثانية للتعليق الصوتي',
];
const trainingTopics: Record<string, [string, string, string]> = {
  'training-voice-over': ['التعليق الصوتي', 'كيف تختار النبرة المناسبة للنص؟ تدرّب على وضوح المخارج، وجرّب أداء الجملة نفسها بطبقات صوتية مختلفة.', 'https://www.facebook.com/SimahTraining/videos/1150218590799475/'],
  'training-photography': ['التصوير الفوتوغرافي', 'غيّر موقع الكاميرا وارتفاعها، ثم قارن بين اللقطات لترى كيف تؤثّر زاوية التصوير وتوزيع العناصر في الصورة.', 'https://www.facebook.com/reel/867989849741535/'],
  'training-storyboard': ['رسم القصة المصوّرة', 'حوّل فقرة من السيناريو إلى مشاهد متتابعة. حدّد حجم كل لقطة، وما يدخل في إطارها، وكيف تنتقل إلى اللقطة التالية.', 'https://www.facebook.com/reel/1120130697453305/'],
  'training-motion-graphics': ['الرسوم المتحرّكة والموشن غرافيك', 'ابنِ حركة الشخصية خطوة بخطوة، وراقب كيف يتغيّر إحساسك بالحركة عندما يتبدّل توقيتها وإيقاعها.', 'https://www.facebook.com/reel/2648327165679099/'],
  'training-graphic-design': ['التصميم الغرافيكي', 'ابدأ بفكرة إعلان، ثم اختر الخط والصورة واللون ورتّبها لتوجّه عين القارئ إلى الرسالة الأساسية.', trainingCampaign.url],
};

export function TrainingJournal() {
  const [photo, setPhoto] = useState(0);
  return <div className="training-journal">    <section id="programs" className="border-t border-white/15 py-8">
      <h2>ماذا نجرّب في كل دورة؟</h2>
      {getWorldSpec('training').services.map(course=>{
        const [title,description,url]=trainingTopics[course.id] ?? [course.name.ar,course.summary.ar,accounts.training['فيسبوك']];
        return <details key={course.id}>
          <summary>{title}</summary><p>{description}</p>
          <a href={url} target="_blank" rel="noreferrer">{url===trainingCampaign.url?'شاهد تصاميم حملة الدورات':'شاهد المقطع على فيسبوك'}</a>
        </details>;
      })}

    </section>
  <section id="activities" className="editorial-list training-journal" aria-label="جلسات المركز وورشاته">
    <article>
      <div className="grid grid-cols-2 gap-3">
        <a className="flex-col gap-3" href="https://www.instagram.com/reel/DYC7iP3O4PU/" target="_blank" rel="noreferrer">
          <img width="640" height="1136" src={siteUrl('/training/trip.jpg')} alt="أحد مصوّري الرحلة"/>آراء المشاركين
        </a>
        <a className="flex-col gap-3" href="https://www.instagram.com/reel/DYfMPzks3KH/" target="_blank" rel="noreferrer">
          <img width="640" height="1136" src={siteUrl('/training/lake.jpg')} alt="تصوير البحيرة عند الغروب"/>بعدسة فريق سِمة
        </a>
      </div>
      <div>
        <p>تصوير ميداني · بالتعاون مع أدفانس ميديا</p>
        <h2>من قلعة الحصن إلى بحيرة المزينة</h2>
        <p>بين حجارة القلعة وانعكاس ضوء الغروب على الماء، اجتمع المصوّرون في رحلة نظّمها مركز سِمة للتدريب بالتعاون مع أدفانس ميديا. استمع إلى المشاركين وهم يروون تجربتهم، وشاهد البحيرة بعدسة فريقنا.</p>
      </div>
    </article>
    <article>
      <div className="training-photos">
        <img src={siteUrl(`/training/voice-${photo+1}.jpg`)} width="472" height="590" alt={trainingSessions[photo]}/>
        <div role="group" aria-label="صور الجلسة">
          {trainingSessions.map((alt,i)=><button type="button" key={alt} aria-label={alt} aria-pressed={i===photo}
            onClick={()=>setPhoto(i)}><img alt="" src={siteUrl(`/training/voice-${i+1}.jpg`)} width="68" height="85"/></button>)}
        </div>
      </div>
      <div>
        <p>التعليق الصوتي · الجلسة الثانية</p>
        <h2>نصّ واحد، بأكثر من نبرة</h2>
        <p>في الجلسة الثانية، تعرّف المشاركون إلى طبقات الصوت وكيفية اختيار الطبقة المناسبة لطبيعة النص. ثم تدرّبوا على نطق الكلمات بوضوح والانتقال بسلاسة من جملة إلى أخرى.</p>
        <a href="https://www.facebook.com/SimahTraining/posts/pfbid026eyL3wZCo7uG876RSZqDhtUTDcUusybkrUXi4zWX5mYoWiRagD1Cc8sNcba6iiKSl" target="_blank" rel="noreferrer">ألبوم الجلسة على فيسبوك</a>
        <p className="text-sm">نُشر في <time dateTime="2026-11-30">30 تشرين الثاني 2026</time></p>
      </div>
    </article>
    <article>
      <div className="training-poster"><img src={siteUrl('/training/pluto.jpg')} width="512" height="640" loading="lazy" alt="ملصق ورشة كواليس المحتوى مع هيثم مغربي"/></div>
      <div>
        <p>من أرشيف الورش · كانون الثاني 2026</p>
        <h2>كواليس المحتوى</h2>
        <p>كيف نختار اللقطات ونرتّبها لنحكي قصّة؟ بالتعاون مع مركز بلوتو للتصوير، أعلنّا عن ورشة مجانية مع المصوّر هيثم مغربي حول أساسيات التصوير والمونتاج في صناعة المحتوى، بتاريخ 14 كانون الثاني 2026.</p>
        <a href="https://www.facebook.com/SimahTraining/posts/882169944408889/" target="_blank" rel="noreferrer">إعلان الورشة على فيسبوك</a>
        <p>{lesson.kind}</p>
        <a href={lesson.url} target="_blank" rel="noreferrer">{lesson.title}</a>
      </div>
    </article>
    <article>
      <div className="training-poster"><img src={siteUrl('/training/studiona.avif')} width="720" height="720" loading="lazy" alt="غلاف دورة الهندسة الصوتية"/></div>
      <div>
        <p>دمشق · بالتعاون مع استوديو استوديونا</p>
        <h2>الهندسة الصوتية مع الأستاذ عمرو عقاد</h2>
        <p>قدّمنا مع استوديونا برنامجاً بمستويين. يبدأ المبتدئون بالتعرّف إلى أجهزة الصوت وبرنامجي Cubase وNuendo، ويتناول المستوى المتقدّم بناء الأغنية ومزج مساراتها الصوتية.</p>
        <a href="https://www.facebook.com/Studiona.Records/videos/635754928659330/" target="_blank" rel="noreferrer">شاهد إعلان الدورة المنشور في 27 آب 2023</a>
      </div>
    </article>

    <p>للسؤال عن مواعيد الدورات المقبلة، تواصل مع فريق التدريب في دمشق.</p>
  </section></div>;
}

export function WorksArchiveView({embedded,division,story,onStory,onService,onBackToExhibition,onNavigateContact}:Props) {
  const [kind,setKind]=useState<string>(()=>history.state?.galleryKind ?? 'الكل');
  const grid=useRef<HTMLDivElement>(null);
  useLayoutEffect(()=>{
    const view=grid.current?.closest('[data-active-view]');
    if(view && history.state?.galleryScroll) view.scrollTop=history.state.galleryScroll;
  },[]);
  const dialog=useRef<HTMLDialogElement>(null);
  const [playing,setPlaying]=useState<Work|null>(null);
  const studio=division==='studio', training=division==='training', podcast=division==='podcast';
  const page=divisionPages[division];
  const projects=stories.filter(s=>s.division===division);
  const openProject=(path:string)=>{
    history.replaceState({...history.state,galleryKind:kind,galleryScroll:grid.current?.closest('[data-active-view]')?.scrollTop},'');
    onStory(path);
  };
  const back=()=>story?(history.state?.fromGallery ? history.back() : onStory(page.path)):onBackToExhibition();
  const contact=(title='')=>onNavigateContact(title,division);
  useEffect(()=>{
    const key=(e:KeyboardEvent)=>{if(!embedded && e.key==='Escape'&&!dialog.current?.open)back()};
    window.addEventListener('keydown',key);
    return ()=>window.removeEventListener('keydown',key);
  });
  const media=(item:Work)=>item.video?
    <button className="media-frame" aria-label={'شاهد '+item.title} onClick={()=>{setPlaying(item);dialog.current?.showModal()}}><Cover item={item}/></button>:
    <a href={item.url} aria-label={'افتح '+item.title+' على بيهانس'} className="media-frame design-cover" target="_blank" rel="noopener noreferrer"><Cover item={item}/></a>;

  return <div className="portfolio-page" data-space={division}>
    {!embedded && <InnerHeader backLabel={story?'كل الأعمال':'العودة للموقع'} onBack={back}
      onContact={()=>contact(story?.title)} contactLabel={studio?'احجز تصويرك':'تواصل معنا'}/>}
    <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
      {story ? <ProjectStory story={story} cover={media(story.item)} back={back} contact={()=>contact(story.title)}
        service={story.path==='/works/fasty/'?()=>onService('/services/social-media-management/'):story.path==='/works/al-sabah/'?()=>onService('/services/brand-activation/'):undefined}/> : <>
        {embedded ? <><SectionLabel index="02" label={training?'برامج المركز':'حلقات البودكاست'}/><h2 className="ar-heading my-6 text-4xl">{page.heading}</h2></> : <>
        <p className="hero-eyebrow">{page.label}</p>
        <h1 className="ar-heading">{page.heading}</h1>
        <p className="ar-body max-w-2xl text-lg text-[#d3cbd6]">{page.description}</p>
        {studio && <div className="mt-6"><DirectorLink/></div>}
        </>}
        {studio && <><a className="mt-6 inline-block text-[#efd59b]" href={siteUrl(photoGalleryPage.path+'?from=films')}>معرض الصور ←</a><h2 className="ar-heading mt-16 text-3xl">أفلام وتغطيات</h2></>}
        {training ? <TrainingJournal/> : podcast ? <section className="editorial-list">
          <nav id="guests" className="network-links" aria-label="الضيوف">{episodes.map(item=><a key={item.url} href={'#guest-'+item.video}>{item.title}</a>)}</nav>
          {episodes.map(item=><article id={'guest-'+item.video} key={item.url}>{media(item)}<div>
            <p>حوار مع {item.title}</p><h2>{item.kind}</h2>
            <a href={item.url} target="_blank" rel="noreferrer">الحلقة على يوتيوب ↖</a>
          </div></article>)}
        </section> : <>
          <div className="kind-filter" role="group" aria-label="حسب نوع العمل">
            {['الكل',...new Set(projects.flatMap(s=>s.tags))].map(label=>
              <button key={label} aria-pressed={kind===label} onClick={()=>setKind(label)}>{label}</button>)}
          </div>
          <div ref={grid} className="portfolio-grid">
            {projects.filter(s=>kind==='الكل'||s.tags.includes(kind)).map(({item,path})=>
              <article key={item.url}>{media(item)}
                <p className="mt-4 text-sm text-[#c9ad85]">{item.kind}</p>
                <h2 className="ar-subheading mt-2 text-xl">{item.title}</h2>
                <a className="story-link" href={siteUrl(path)} onClick={e=>{e.stopPropagation();if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey){e.preventDefault();openProject(path)}}}>تفاصيل المشروع</a>
                <button className="min-h-11 text-sm text-[#cdc4cf] hover:text-[#f6cf78]" onClick={()=>contact(item.title)}>{studio?'احجز تصويراً مشابهاً':'اطلب مشروعاً مشابهاً'} ←</button>
              </article>)}
          </div>
        </>}
        {!embedded && <Accounts division={division}/>}
      </>}
    </div>
    <dialog ref={dialog} className="screening" aria-label={playing?.title} onClose={()=>setPlaying(null)}
      onClick={e=>{if(e.target===dialog.current)dialog.current.close()}} onKeyDown={e=>e.stopPropagation()}>
      <div className="flex items-center justify-between gap-4"><button className="p-3" aria-label="إغلاق" onClick={()=>dialog.current?.close()}><X/></button>
      {playing && <a href={playing.url} target="_blank" rel="noreferrer">افتح على يوتيوب ↖</a>}</div>
      {playing?.video && <iframe title={playing.title} allow="autoplay; fullscreen" allowFullScreen src={buildYouTubeEmbedUrl(playing.video,{muted:false,loop:false})}/>}
    </dialog>
  </div>;
}
