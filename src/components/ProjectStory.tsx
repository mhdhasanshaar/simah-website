import {siteUrl} from '../sitePath';
import {useState,type ReactNode} from 'react';
import {Link2,ArrowRight} from 'lucide-react';
import type {Project} from '../config/projects';

export function ProjectStory({story,cover,back,contact,service}:{story:Project;cover:ReactNode;back:()=>void;contact:()=>void;service?:()=>void}) {
  const [copy,setCopy]=useState('ready');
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
        <p>{story.description}</p>
      </header>
      <div className="story-cover">{cover}</div>
    </div>
    <div className="story-note">
      {story.format==='spread' && <figure><div><img src={siteUrl(story.item.image)} alt="" /></div><figcaption>تفصيل من الغلاف</figcaption></figure>}
      {story.format==='duo' && <figure className="story-pair">{[0,1].map(side=><div key={side}><img src={siteUrl(story.item.image)} alt=""/></div>)}<figcaption>تفصيلان من الغلاف</figcaption></figure>}
      <p className="ar-subheading">{story.body}</p>
    </div>
    <div className="story-bar">
      <button onClick={contact}>ناقش مشروعاً مشابهاً</button>
      {service && <button onClick={service}>استكشف الخدمة</button>}
      <a target="_blank" rel="noreferrer" href={story.item.url}>{story.item.video?'افتح على يوتيوب':'المشروع على بيهانس'}</a>
    </div>
  </article>
}
