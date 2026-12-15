import { SectionLabel } from './SectionLabel';
import {useEffect, useRef, useState} from 'react';
import {ArrowUpLeft, Play, X} from 'lucide-react';
import {InnerHeader} from './SiteHeader';
import {archivePage, divisionPages, stories} from '../config/pages';
import {buildYouTubeEmbedUrl} from '../config/selectedWorksData';
import {getWorldSpec, type DivisionId} from '../config/universeData';
import {accounts,agencyWorks,studioFilms,episodes,trainingCampaign,lesson,type Work} from '../config/portfolio';
import '../styles/portfolio.css';

interface Props {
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

function Cover({item}: {item:Work}) {
  return <><img src={item.image} alt="" loading="lazy"/><span className="media-action">
    {item.video ? <Play size={19} fill="currentColor"/> : <ArrowUpLeft size={20}/>}</span></>;
}

export function StudioSection({open}:{open:()=>void}) {
  return <section id="photography" data-section="photography" className="studio-preview pointer-events-auto">
    <div className="mx-auto max-w-7xl">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div><SectionLabel index="06" label="استوديو سِمة" /><h2 className="ar-heading mt-3 text-5xl">تصويرنا</h2></div>
        <a href="/photography/" className="py-3 text-[#efd59b]" onClick={e=>{if(!e.ctrlKey&&!e.metaKey){e.preventDefault();open();}}}>كل تصويرنا ←</a>
      </div>
      <div className="studio-strip">{studioFilms.slice(0,3).map(item=>
        <a key={item.url} href={item.url} target="_blank" rel="noopener noreferrer">
          <div className="media-frame"><Cover item={item}/></div>
          <p className="mt-4">{item.title}</p>
        </a>)}</div>
    </div>
  </section>;
}

export function WorksArchiveView({division,story,onStory,onService,onBackToExhibition,onNavigateContact}:Props) {
  const [kind,setKind]=useState('الكل');
  const dialog=useRef<HTMLDialogElement>(null);
  const [playing,setPlaying]=useState<Work|null>(null);
  const studio=division==='studio', training=division==='training', podcast=division==='podcast';
  const page=divisionPages[division];
  const items=studio?studioFilms:agencyWorks;
  const back=()=>story?onStory(archivePage.path):onBackToExhibition();
  const contact=(title='')=>onNavigateContact(title,division);
  useEffect(()=>{
    const key=(e:KeyboardEvent)=>{if(e.key==='Escape'&&!dialog.current?.open)back()};
    window.addEventListener('keydown',key);
    return ()=>window.removeEventListener('keydown',key);
  });
  const media=(item:Work)=>item.video?
    <button className="media-frame" aria-label={'شاهد '+item.title} onClick={()=>{setPlaying(item);dialog.current?.showModal()}}><Cover item={item}/></button>:
    <a href={item.url} aria-label={'افتح '+item.title+' على بيهانس'} className="media-frame design-cover" target="_blank" rel="noopener noreferrer"><Cover item={item}/></a>;

  return <div className="portfolio-page" data-space={division}>
    <InnerHeader backLabel={story?'كل الأعمال':'العودة للموقع'} onBack={back}
      onContact={()=>contact(story?.client)} contactLabel={studio?'احجز تصويرك':'تواصل معنا'}/>
    <main className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
      {story ? <article className="mx-auto max-w-3xl">
        <p className="hero-eyebrow">{story.scope}</p>
        <h1 className="ar-heading">{story.title}</h1>
        {media(agencyWorks.find(x=>x.title.startsWith(story.client==='فاستي'?'فاستي':'سكاكر الصباح'))!)}
        <p className="ar-subheading mt-8 text-2xl text-[#f6cf78]">{story.description}</p>
        <p className="ar-body mt-5 text-xl leading-loose">{story.body}</p>
        <div className="mt-8 flex flex-wrap items-center gap-6">
          <button className="rounded-full bg-[#eed499] px-6 py-3 text-black" onClick={()=>contact(story.client)}>ناقش مشروعاً مشابهاً</button>
          <a href={story.service} onClick={e=>{if(!e.ctrlKey&&!e.metaKey){e.preventDefault();onService(story.service)}}}>استكشف الخدمة ←</a>
        </div>
      </article> : <>
        <p className="hero-eyebrow">{page.label}</p>
        <h1 className="ar-heading">{page.heading}</h1>
        <p className="ar-body max-w-2xl text-lg text-[#d3cbd6]">{page.description}</p>
        {training ? <section className="editorial-list">
          <article>{media(trainingCampaign)}<div>
            <p>من برامج المركز</p><h2>من التصميم إلى هندسة الصوت</h2>
            <p>أعلن المركز عن دورات في التصميم الغرافيكي والتعليق الصوتي وهندسة الصوت. جمعت حملة التعريف بالدورات هذه التخصصات في سلسلة تصاميم على فيسبوك وإنستغرام.</p>
            <a href={trainingCampaign.url} target="_blank" rel="noreferrer">شاهد حملة الدورات ↖</a>
          </div></article>
          <div className="border-t border-white/15 py-8">
            <h2>ماذا يتعلّم المشاركون؟</h2>
            {getWorldSpec('training').services.map(course=>
              <details key={course.id} className="border-b border-white/10 py-4">
                <summary className="cursor-pointer text-lg text-[#efce96]">{course.name.ar}</summary>
                <p className="mt-3">{course.summary.ar}</p>
              </details>)}
          </div>
          <article>{media(lesson)}<div><p>{lesson.kind}</p><h2>{lesson.title}</h2><p>درس قصير يوضّح كيف تخصّص لوحة المفاتيح لتنجز الخطوات المتكرّرة أثناء تحرير الفيديو.</p></div></article>
        </section> : podcast ? <section className="editorial-list">
          {episodes.map(item=><article key={item.url}>{media(item)}<div>
            <p>حوار مع {item.title}</p><h2>{item.kind}</h2>
            <a href={item.url} target="_blank" rel="noreferrer">الحلقة على يوتيوب ↖</a>
          </div></article>)}
        </section> : <>
          <div className="kind-filter" role="group" aria-label="حسب نوع العمل">
            {['الكل',...new Set(items.map(item=>item.kind))].map(label=>
              <button key={label} aria-pressed={kind===label} onClick={()=>setKind(label)}>{label}</button>)}
          </div>
          <div className="portfolio-grid">
            {items.filter(item=>kind==='الكل'||item.kind===kind).map(item=>
              <article key={item.url}>{media(item)}
                <p className="mt-4 text-sm text-[#c9ad85]">{item.kind}</p>
                <h2 className="ar-subheading mt-2 text-xl">{item.title}</h2>
                <button className="min-h-11 text-sm text-[#cdc4cf] hover:text-[#f6cf78]" onClick={()=>contact(item.title)}>{studio?'احجز تصويراً مشابهاً':'اطلب مشروعاً مشابهاً'} ←</button>
              </article>)}
          </div>
          {!studio && kind==='الكل' && <section className="case-links">
            {stories.map(s=><a key={s.path} href={s.path} onClick={e=>{if(!e.ctrlKey&&!e.metaKey){e.preventDefault();onStory(s.path)}}}>
              <span>قصة المشروع ←</span><h2 className="ar-heading mt-4 text-2xl">{s.title}</h2>
            </a>)}
          </section>}
        </>}
        <Accounts division={division}/>
      </>}
    </main>
    <dialog ref={dialog} className="screening" aria-label={playing?.title} onClose={()=>setPlaying(null)}
      onClick={e=>{if(e.target===dialog.current)dialog.current.close()}} onKeyDown={e=>e.stopPropagation()}>
      <div className="flex items-center justify-between gap-4"><button className="p-3" aria-label="إغلاق" onClick={()=>dialog.current?.close()}><X/></button>
      {playing && <a href={playing.url} target="_blank" rel="noreferrer">افتح على يوتيوب ↖</a>}</div>
      {playing?.video && <iframe title={playing.title} allow="autoplay; fullscreen" allowFullScreen src={buildYouTubeEmbedUrl(playing.video,{muted:false,loop:false})}/>}
    </dialog>
  </div>;
}
