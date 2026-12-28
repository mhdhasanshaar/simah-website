import {useLayoutEffect, useRef, useState, type ReactNode} from 'react';
import {ArrowUpLeft, Search} from 'lucide-react';
import {AGENCY_FILMS} from '../config/selectedWorksData';
import {stories,projectForVideo} from '../config/projects';
import {agencyVideos} from '../config/agencyVideos';
import type {Work} from '../config/portfolio';
import {siteUrl} from '../sitePath';
import '../styles/agencyArchive.css';

const pageSize = 12;
const projects = stories.filter(s=>s.division==='agency');
const category = (tag:string)=>tag==='تقارير'||tag==='تغطيات' ? 'تقارير وتغطيات' : tag;
const normalize = (s:string)=>s.toLowerCase().replace(/[ً-ٰٟـ]/g,'').replace(/[أإآ]/g,'ا')
  .replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));

// Interleave films with identity and campaign work.
const videoIds = new Set(agencyVideos.map(v=>v.id));
const originals = projects.filter(s=>!videoIds.has(s.item.video ?? ''));
const films = projects.filter(s=>videoIds.has(s.item.video ?? ''));
const interleaved = films.flatMap((film,i)=>originals[i] ? [film,originals[i]] : [film]).concat(originals.slice(films.length));
const featured = AGENCY_FILMS.map(film=>{
  const story=projectForVideo(film.youtubeId)!;
  return {...story,title:film.title.ar};
});
const featuredPaths = new Set(featured.map(project=>project.path));
const ordered = [...featured,...interleaved.filter(project=>!featuredPaths.has(project.path))];
const categories = ['الكل',...new Set(ordered.flatMap(s=>s.tags.map(category)))];

export function AgencyArchive({media,onStory}:{media:(item:Work)=>ReactNode;onStory:(path:string)=>void}) {
  const saved = history.state?.agencyArchive;
  const [kind,setKind] = useState<string>(saved?.kind ?? 'الكل');
  const [query,setQuery] = useState<string>(saved?.query ?? '');
  const [limit,setLimit] = useState<number>(saved?.limit ?? pageSize);
  const root = useRef<HTMLElement>(null);
  useLayoutEffect(()=>{
    const view=root.current?.closest('[data-active-view]');
    if(view && history.state?.agencyArchive) view.scrollTop=history.state.agencyArchive.scroll;
  },[]);
  const terms=normalize(query.trim()).split(/\s+/);
  const results=ordered.filter(s=>{
    if(kind!=='الكل' && !s.tags.some(t=>category(t)===kind)) return false;
    const text=normalize([s.title,s.description,...s.tags].join(' '));
    return terms.every(term=>text.includes(term));
  });
  const open=(path:string)=>{
    const scroll=root.current?.closest('[data-active-view]')?.scrollTop ?? 0;
    history.replaceState({...history.state,agencyArchive:{kind,query,limit,scroll}},'');
    onStory(path);
  };
  return <section className="agency-archive" ref={root} aria-label="مشاريع الوكالة">
    <div className="archive-tools">
      <label><Search size={18} aria-hidden="true"/>
        <input type="search" aria-label="البحث في الأعمال" placeholder="ابحث باسم العمل أو العلامة أو الفنان"
          value={query} onChange={e=>{setQuery(e.target.value);setLimit(pageSize)}}/>
      </label>
      <span role="status">{results.length ? 'عرض '+Math.min(limit,results.length)+' من '+results.length : 'لا توجد نتائج'}</span>
    </div>
    <div className="kind-filter" role="group" aria-label="حسب نوع العمل">
      {categories.map(tag=><button key={tag} aria-pressed={kind===tag}
        onClick={()=>{setKind(tag);setLimit(pageSize)}}>{tag}</button>)}
    </div>
    <div className="agency-cards">
      {results.slice(0,limit).map(s=><article key={s.path}>
        {media(s.item)}
        <p>{s.tags.join(' · ')}</p>
        <h2 className="ar-subheading">
          <a href={siteUrl(s.path)} aria-label={'تفاصيل المشروع — '+s.title} onClick={e=>{
            if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey) return;
            e.preventDefault();open(s.path);
          }}>{s.title}<ArrowUpLeft size={18} aria-hidden="true"/></a>
        </h2>
      </article>)}
    </div>
    {results.length===0 && <div className="archive-end">
      <p>جرّب اسمًا آخر أو غيّر التصنيف.</p>
      <button onClick={()=>{setQuery('');setKind('الكل');setLimit(pageSize)}}>عرض كل الأعمال</button>
    </div>}
    {limit<results.length && <div className="archive-end">
      <button className="simah-card-cta" onClick={()=>setLimit(limit+pageSize)}>عرض المزيد</button>
    </div>}
  </section>;
}
