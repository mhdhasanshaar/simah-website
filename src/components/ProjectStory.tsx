import {siteUrl} from '../sitePath';
import {useState,type ReactNode} from 'react';
import {Link2,ArrowRight} from 'lucide-react';
import {stories,type Project} from '../config/projects';

export function ProjectStory({story,cover,back,contact,service}:{story:Project;cover:ReactNode;back:()=>void;contact:()=>void;service?:()=>void}) {
  const [copy,setCopy]=useState('ready');
  const related=story.relatedPath && stories.find(s=>s.path===story.relatedPath);
  const url=new URL(siteUrl(story.path),window.location.origin).href;
  const copyLink=async()=>{
    try {await navigator.clipboard.writeText(url);setCopy('copied')}
    catch {setCopy('manual')}
  };
  return <article className={'project-story '+story.format}>
    <div className="story-bar">
      <button onClick={back}><ArrowRight size={17}/> {story.division==='studio'?'تصويرنا':'معرض الأعمال'}</button>
      <button onClick={copyLink}><Link2 size={17}/><span aria-live="polite">{copy==='copied'?'تم نسخ الرابط':'انسخ رابط المشروع'}</span></button>
    </div>
    {copy==='manual' && <input dir="ltr" aria-label="رابط المشروع للنسخ اليدوي" className="w-full p-3" readOnly value={url} autoFocus onFocus={e=>e.target.select()}/>}
    <div className="story-lead">
      <header>
        <ul>{story.tags.map(tag=><li key={tag}>{tag}</li>)}</ul>
        <h1 className="ar-heading">{story.title}</h1>
        <div>
          {story.division==='agency' && <h2 className="story-label">فكرة المشروع</h2>}
          <p>{story.description}</p>
        </div>
      </header>
      <div className="story-cover">{cover}</div>
    </div>
    <div className="story-note">
      <div>
        {story.division==='agency' && <h2 className="story-label">دور سِمة</h2>}
        <p className="ar-subheading">{story.body}</p>
      </div>
      {related && <a className="related-work" href={siteUrl(related.path)}>
        <img src={siteUrl(related.item.image)} alt="" loading="lazy"/>
        <span><small>شاهد أيضًا</small>{related.title}</span>
        <ArrowRight size={18} className="rotate-180" aria-hidden="true"/>
      </a>}
    </div>
    <div className="story-bar">
      <button onClick={contact}>ناقش مشروعاً مشابهاً</button>
      {service && <button onClick={service}>استكشف الخدمة</button>}
      <a target="_blank" rel="noreferrer" href={story.item.url}>{story.item.video?'افتح على يوتيوب':'المشروع على بيهانس'}</a>
    </div>
  </article>
}
