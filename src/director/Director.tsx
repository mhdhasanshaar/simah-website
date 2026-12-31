import {useEffect,useLayoutEffect,useRef,useState,type PointerEvent} from 'react';
import {Camera,Grid3X3,LayoutTemplate,CircleHelp,Triangle,Flashlight,PanelTop,Minus,Disc,PersonStanding,Armchair,RockingChair,Table2,Sofa,Flower2,Library,Package,Mic,MicVocal,BrickWall,DoorOpen,PanelsTopLeft,Wallpaper,Square,Undo2,Redo2,Download,Upload,Plus,Copy,Trash2,EyeOff,Lock,Maximize2,Ruler,Focus,Layers,Boxes,Settings2,X,Menu,FileText,Image as Picture} from 'lucide-react';
import {siteUrl} from '../sitePath';
import logo from '../assets/logos/simah-studio.svg?no-inline';
import {activeCamera,aim,catalog,decode,frame,isLight,kinds,legacy,legacyKey,presets,start,storageKey,template,uid,type Kind,type Node3,type Scene,type Project} from './project';
import {label,layout,paint,planImage,type Pan} from './plan';
import {fit,place,attach,opening,resizeArea} from './placement';

import {Field,NumberBox,Inspector} from './Inspector';
import {clamp} from './setup';
import type {createStage} from './stage';
import './director.css';

const icons=[Camera,Triangle,Flashlight,PanelTop,Minus,Disc,PersonStanding,Armchair,RockingChair,Table2,Sofa,Flower2,Library,Package,Mic,MicVocal,BrickWall,DoorOpen,PanelsTopLeft,Wallpaper,Square];
const categories=[0,2,6,8,14,16,21];
const templateKey='simah.director.templates.v2';
function download(blob:Blob,name:string){
 const url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download=name.replace(/[\\/:*?"<>|\u0000-\u001f]/g,'-');a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function png(canvas:HTMLCanvasElement,name:string){
 canvas.toBlob(b=>{if(b)download(b,name+'.png')});
}
function stored(key:string){try{return localStorage.getItem(key)}catch{return null}}
function customScenes(){
 try{return decode(stored(templateKey)||'').scenes}catch{return []}
}
function valid(p:Project){return decode(JSON.stringify(p))}
type Drag={
 id:string;start:Pan;key:string;height:number;origin:Pan;unit:number;pan:Pan;moved:boolean;
};
const central:Pan=[0,0];

export default function Director(){
 const [en,language]=useState(()=>stored('simah.director.lang')==='en');
 const t=(ar:string,eng:string)=>en?eng:ar;
 const names=en?['Podcast','Interview','Product','Reel','Chroma','Three-point','Blank']:['بودكاست','مقابلة','منتج','ريل','كروما','ثلاث نقاط','فارغ'];
 const [p,set]=useState(()=>start(en)),[saved,saveState]=useState(()=>!!stored(storageKey)&&!location.search.includes('look='));
 const [pan,setPan]=useState<Pan>(central),[thirds,grid]=useState(false),[category,filter]=useState(-1);
 const [busy,exporting]=useState(false);
 const savedScroll=useRef(0);
 const floatingOrigin=useRef([0,0]);
 const [custom,setCustom]=useState(customScenes);
 const [selected,select]=useState(''),[tab,panel]=useState(0),[expanded,expand]=useState(false);
 const [floating,float]=useState(false);
 const [split,setSplit]=useState(35),[vertical,setVertical]=useState(50);
 const [guides,guide]=useState(true),[zoom,scale]=useState(1),[swap,switchView]=useState(false);
 const [notice,tell]=useState(''),[ready,readyState]=useState(false),[lost,fail]=useState(false);
 const help=useRef<HTMLDialogElement>(null);
 const thumbs=useRef(new Map<Kind,string>());
 const library=useRef<HTMLElement>(null);
 useEffect(()=>{
  if(!ready||lost||tab!==0||!library.current)return;
  const queue=new Set<HTMLImageElement>();
  let id=0;
  function next(){
   const img=queue.values().next().value;
   if(!img){id=0;return}
   queue.delete(img);
   const kind=img.dataset.kind as Kind;
   if(!thumbs.current.has(kind))thumbs.current.set(kind,engine.current!.thumbnail(kind));
   img.src=thumbs.current.get(kind)!;
   id=requestAnimationFrame(next);
  }
  const obs=new IntersectionObserver(entries=>{
   for(const e of entries){
    const img=e.target.querySelector('img')!;
    if(e.isIntersecting&&!img.hasAttribute('src'))queue.add(img);else queue.delete(img);
   }
   if(!id)id=requestAnimationFrame(next);
  },{root:library.current,rootMargin:'60px 0px'});
  library.current.querySelectorAll('.dp-tiles button').forEach(button=>obs.observe(button));
  return ()=>{obs.disconnect();cancelAnimationFrame(id)};
 },[tab,ready,lost,category]);
 useLayoutEffect(()=>{if(tab===0&&library.current)library.current.scrollTop=savedScroll.current},[tab]);
 const plan=useRef<HTMLCanvasElement>(null),view=useRef<HTMLCanvasElement>(null),monitor=useRef<HTMLCanvasElement>(null);
 const engine=useRef<ReturnType<typeof createStage>|null>(null),file=useRef<HTMLInputElement>(null),dialog=useRef<HTMLDialogElement>(null);
 const past=useRef<Project[]>([]),future=useRef<Project[]>([]),last=useRef({key:'',time:0});
 const s=p.scenes.find(sc=>sc.id===p.current)!,n=s.nodes.find(o=>o.id===selected),cam=activeCamera(s);
 const drag=useRef<Drag|null>(null);
 const sceneName=(s.name.trim()||'scene').slice(0,42);
 const frameName=(o:Node3)=>sceneName+' - '+label(o,en).slice(0,36)+' - '+(+o.lens.toFixed(1))+'mm';
 const cams=s.nodes.filter(o=>o.kind==='camera'&&!o.hidden);
 const dirty=useRef(false);
 function change(next:Project,key=''){
  const time=Date.now();
  if(!key||key!==last.current.key||!key.startsWith('drag:')&&time-last.current.time>600)past.current=[...past.current.slice(-49),p];
  future.current=[];last.current={key,time};set(next);dirty.current=true;saveState(false);
 }
 function patch(data:Partial<Scene>,key=''){
  change({...p,scenes:p.scenes.map(sc=>sc===s?{...s,...data}:sc)},key);
 }
 function edit(o:Node3,data:Partial<Node3>,key=''){
  if(o.locked && data.locked!==false)return;
  const nodes=s.nodes.map(item=>item===o?{...o,...data}:item);
  const active=o.kind==='camera'&&data.hidden===false?o.id:activeCamera({...s,nodes})?.id||'';
  patch({nodes,active},key||o.id+Object.keys(data).join());
 }
 function history(redo=false){
  const from=redo?future:past,to=redo?past:future;
  const next=from.current.pop();if(!next)return;
  if(next.current!==p.current){select('');resetPlan()}
  to.current.push(p);set(next);last.current.key='';dirty.current=true;saveState(false);
 }
 function resetPlan(){scale(1);setPan(central)}
 function pick(id='',reveal=true){
  const o=s.nodes.find(v=>v.id===id);
  if(o?.kind==='camera'&&!o.hidden&&s.active!==id)patch({active:id});
  select(id);if(reveal)panel(id?1:0);
 }
 function add(kind:Kind,point?:readonly number[],source?:Node3){
  if(s.nodes.length>=100||isLight(kind)&&s.nodes.filter(o=>isLight(o.kind)).length>=5){
   tell(t('الحد ٥ أضواء و١٠٠ عنصر للمشهد','Limit of 5 lights and 100 items per scene'));return;
  }
  const o=place(s,kind,n,point,source);
  const firstSubject=s.nodes.length===1&&cam&&!cam.locked&&!cam.target&&['person','sitting','product'].includes(kind);
  const nodes=firstSubject?[{...cam,target:o.id},o]:[...s.nodes,o];
  patch({nodes,active:kind==='camera'?o.id:s.active});
  select(o.id);panel(1);
  if(!point&&zoom>1)setPan([o.x,o.z]);
 }
 function remove(){
  if(!n||n.locked)return;
  const nodes=s.nodes.filter(i=>i!==n).map(i=>{
   if(i.target!==n.id)return i;
   const a=aim(i,s);return {...i,target:'',yaw:a.yaw*180/Math.PI,tilt:a.pitch*180/Math.PI};
  });
  patch({nodes,active:n.id===s.active?nodes.find(o=>o.kind==='camera'&&!o.hidden)?.id||'':s.active});pick();
 }
 function append(sc:Scene){
  if(p.scenes.length>=100){tell(t('وصلت للحدّ الأقصى للمشاهد','Scene limit reached'));return}
  const next={...sc,id:uid()};
  change({...p,current:next.id,scenes:[...p.scenes,next]});select('');panel(2);resetPlan();
 }
 function saveTemplates(scenes:Scene[]){
  try{
   if(scenes.length)localStorage.setItem(templateKey,JSON.stringify(valid({...p,scenes,current:scenes[0].id})));
   else localStorage.removeItem(templateKey);
   setCustom(scenes);tell(scenes.length>custom.length?t('تم حفظ القالب محلياً','Preset saved locally'):t('تم حذف القالب','Preset deleted'));
  }catch{tell(t('تعذّر حفظ القالب','Cannot save template'))}
 }
 useEffect(()=>{
  if(!dirty.current)return;
  function save(){
   try{
    localStorage.setItem(storageKey,JSON.stringify(p));saveState(true);dirty.current=false;
    const url=new URL(location.href);
    if(url.searchParams.has('look')){
     url.searchParams.delete('look');window.history.replaceState(window.history.state,'',url);
    }
   }
   catch{tell(t('تعذّر الحفظ المحلي، صدّر JSON','Local save failed. Export JSON.'))}
  }
  const onVisibility=()=>{if(document.hidden&&dirty.current)save()};
  const timer=setTimeout(save,300);
  document.addEventListener('visibilitychange',onVisibility);
  window.addEventListener('pagehide',save);
  return ()=>{clearTimeout(timer);window.removeEventListener('pagehide',save);document.removeEventListener('visibilitychange',onVisibility)};
 },[p]);
 useEffect(()=>{
  if(!notice)return;
  const timer=setTimeout(()=>tell(''),3600);return ()=>clearTimeout(timer);
 },[notice]);
 useEffect(()=>{
  document.title=t('كرسي المخرج | استوديو سِمة','Director’s Chair | Simah Studio');
  try{localStorage.setItem('simah.director.lang',en?'en':'ar')}catch{}
 },[en]);
 useEffect(()=>{
  let dead=false;
  import('./stage').then(({createStage})=>{
   if(dead)return;
   engine.current=createStage(view.current!,monitor.current!,()=>fail(true));readyState(true);
  }).catch(()=>fail(true));
  return ()=>{dead=true;engine.current?.dispose();engine.current=null};
 },[]);
 useLayoutEffect(()=>{if(ready)engine.current?.update(s,selected)},[ready,s]);
 useLayoutEffect(()=>{if(ready)engine.current?.highlight(selected)},[ready,selected]);
 const paintPlan=useRef(()=>{});
 useLayoutEffect(()=>{
  paintPlan.current=()=>paint(plan.current!,s,selected,en,guides,zoom,false,pan);
  paintPlan.current();
 },[s,selected,en,guides,zoom,pan]);
 useLayoutEffect(()=>{
  let live=true;
  const draw=()=>{if(live)paintPlan.current()};
  const obs=new ResizeObserver(draw);obs.observe(plan.current!);
  document.fonts.ready.then(draw);
  return ()=>{live=false;obs.disconnect()};
 },[]);
 useEffect(()=>{
  function key(e:KeyboardEvent){
   if(dialog.current?.open||help.current?.open||!(e.target instanceof HTMLElement))return;
   if(e.key==='Escape'&&expanded){expand(false);return}
   if((e.target as HTMLElement).matches('input:not([type=range]),textarea,select'))return;
   if(e.key==='Delete')remove();
   if(e.key==='Escape'){panel(-1);select('')}
   if(n&&!n.locked&&!n.hidden&&e.key.startsWith('Arrow')&&!(e.target as HTMLElement).matches('input')){
    e.preventDefault();const step=e.shiftKey?.25:.05;
    const dx=e.key==='ArrowRight'?step:e.key==='ArrowLeft'?-step:0;
    const dz=e.key==='ArrowDown'?step:e.key==='ArrowUp'?-step:0;
    edit(n,{x:fit(n.x+dx,s.width),z:fit(n.z+dz,s.depth)});
   }
   if(e.ctrlKey||e.metaKey){
    if(['z','y','d'].includes(e.key.toLowerCase())){
     e.preventDefault();
     if(e.key.toLowerCase()==='d'){if(n)add(n.kind,undefined,n)}
     else history(e.shiftKey||e.key==='y');
    }
   }
  }
  window.addEventListener('keydown',key);return ()=>window.removeEventListener('keydown',key);
 });
 function zoomBy(amount:number){
  const next=+clamp(zoom+amount,1,5).toFixed(2);
  if(next===1)setPan(central);
  else if(zoom===1&&n&&!n.hidden)setPan([n.x,n.z]);
  scale(next);
 }
 function position(el:HTMLCanvasElement,x:number,y:number,height=0):Pan|null{
  if(el===view.current){
   const v=engine.current?.ground(x,y,height);return v?[v.x,v.z]:null;
  }
  const b=el.getBoundingClientRect();
  return layout(b.width,b.height,s,zoom,undefined,pan).world(x-b.left,y-b.top);
 }
 function down(e:PointerEvent<HTMLCanvasElement>){
  if(!e.isPrimary||e.button!==0||drag.current)return;
  const el=e.currentTarget,three=el===view.current;
  const hit=three?engine.current?.pick(e.clientX,e.clientY):null;
  const height=hit?.height??0;
  const pt=position(el,e.clientX,e.clientY,height);if(!pt)return;
  const [x,z]=pt;
  const unit=layout(el.clientWidth,el.clientHeight,s,zoom).scale;
  const tolerance=(e.pointerType==='touch'?15:10)/unit;
  const o=three?s.nodes.find(v=>v.id===hit?.id):s.nodes.filter(v=>{
   if(v.hidden)return false;
   const a=aim(v,s).yaw,c=Math.cos(a),r=Math.sin(a),dx=x-v.x,dz=z-v.z;
   return Math.abs(dx*c+dz*r)<=Math.max(tolerance,v.w/2)&&Math.abs(dz*c-dx*r)<=Math.max(tolerance,v.d/2);
  }).sort((a,b)=>Math.hypot(x-a.x,z-a.z)-Math.hypot(x-b.x,z-b.z)||b.y-a.y||s.nodes.indexOf(b)-s.nodes.indexOf(a))[0];
  if(o){
   pick(o.id,tab>=0||o.locked);
   if(o.locked)return;
   if(three)engine.current?.orbit(false);
  }else if(three||zoom===1){
   if(!three)select('');
   return;
  }
  el.setPointerCapture(e.pointerId);
  drag.current={id:o?.id||'',origin:o?[o.x,o.z]:central,start:three?pt:[e.clientX,e.clientY],height,unit,pan,moved:false,key:'drag:'+uid()};
 }
 function move(e:PointerEvent<HTMLCanvasElement>){
  const d=drag.current;if(!d||!e.currentTarget.hasPointerCapture(e.pointerId))return;
  const three=e.currentTarget===view.current;
  const pt=three?position(e.currentTarget,e.clientX,e.clientY,d.height):[e.clientX,e.clientY];
  if(!pt)return;
  const dx=(pt[0]-d.start[0])/(three?1:d.unit),dz=(pt[1]-d.start[1])/(three?1:d.unit);
  if(!d.moved&&Math.hypot(dx,dz)<(three?.025:(e.pointerType==='touch'?5:2)/d.unit))return;
  d.moved=true;
  if(!d.id){
   setPan([fit(d.pan[0]-dx,s.width),fit(d.pan[1]-dz,s.depth)]);return;
  }
  const o=s.nodes.find(v=>v.id===d.id);if(!o)return;
  const x=fit(d.origin[0]+dx,s.width),z=fit(d.origin[1]+dz,s.depth);
  if(o.x===x&&o.z===z)return;
  edit(o,s.closed&&opening(o)?attach(o,s,x,z):{x,z},d.key);
 }
 function end(){
  const d=drag.current;drag.current=null;
  if(d?.id&&tab<0&&!d.moved)panel(1);
  engine.current?.orbit(true);
 }
 const events={onPointerDownCapture:down,onPointerMove:move,onPointerUp:end,onLostPointerCapture:end,onPointerCancel:end,
 onDragOver:(e:React.DragEvent<HTMLCanvasElement>)=>e.preventDefault(),
 onDrop:(e:React.DragEvent<HTMLCanvasElement>)=>{
  e.preventDefault();const kind=e.dataTransfer.getData('text/plain') as Kind;
  const pt=position(e.currentTarget,e.clientX,e.clientY);if(pt&&kinds.includes(kind))add(kind,pt);
 }};
 const tabs=[t('المكتبة','Library'),t('الخصائص','Inspector'),t('المشاهد','Scenes')];
 const ratio=cam?frame(cam).aspect:16/9;
 const groups=en?['Camera','Lighting & modifiers','People','Set dressing','Audio','Architecture & backdrops']:['التصوير','الضوء ومعدّلاته','الأشخاص','الأثاث والمنتجات','الصوت','البناء والخلفيات'];
 async function exportReport(){
  if(busy)return;
  exporting(true);
  try{
   await document.fonts.ready;
   const {report}=await import('./report');
   download(report(p.title,s,en,(c,size)=>engine.current!.capture(c,size)),'Simah - '+sceneName+'.pdf');dialog.current?.close();
  }catch{dialog.current?.close();tell(t('تعذّر تجهيز التقرير','Report unavailable'))}finally{exporting(false)}
 }
 return <main className="dp" dir={en?'ltr':'rtl'} lang={en?'en':'ar'}>
  <header>
   <a href={siteUrl('/photography/')} title={t('العودة للمعرض','Back to gallery')}><img src={logo} alt="Simah Studio"/></a>
   <h1>{t('كرسي المخرج','Director’s Chair')}</h1>
   <input aria-label={t('اسم المشروع','Project title')} value={p.title} onChange={e=>change({...p,title:e.target.value},'title')} maxLength={100}/>
   <small>{saved?t('محفوظ محلياً','Saved locally'):t('مشروع محلي','Local project')}</small>
   <div className="dp-row">
    <button disabled={!past.current.length} title={t('تراجع','Undo')} onClick={()=>history()}><Undo2/></button>
    <button disabled={!future.current.length} title={t('إعادة','Redo')} onClick={()=>history(true)}><Redo2/></button>
    <button lang={en?'ar':'en'} onClick={()=>language(!en)}>{en?'عربي':'EN'}</button>
    <button title={t('استيراد','Import')} onClick={()=>file.current?.click()}><Upload/></button>
    <button className="dp-primary" title={t('تصدير','Export')} onClick={()=>dialog.current?.showModal()}><Download/><span>{t('تصدير','Export')}</span></button>
   </div>
   <input hidden ref={file} type="file" accept=".json,application/json" onChange={async e=>{
    const f=e.target.files?.[0];e.target.value='';if(!f)return;
    try{
     if(f.size>16000000)throw Error();
     const raw=await f.text(),data=JSON.parse(raw);
     const next=data.version===2?decode(raw):valid({...p,current:'old',scenes:[{...legacy(data,'Imported'),id:'old'}]});
     change(next);pick();resetPlan();tell(t('تم الاستيراد، تراجع لاستعادة المشروع السابق','Imported. Undo restores previous project.'));
    }catch{tell(t('ملف المشروع غير صالح','Invalid project file'))}
   }}/>
  </header>
  <nav className="dp-strip">
   <button onClick={()=>panel(tab===-1?0:-1)} title={t('تبديل اللوحة','Toggle panel')}><Menu/></button>
   <button className="dp-float" aria-pressed={floating} title={t('تعويم أو تثبيت اللوحة','Float or dock panel')} onClick={()=>{float(!floating);if(tab<0)panel(0)}}><Layers/></button>
   <select aria-label={tabs[2]} value={s.id} onChange={e=>{change({...p,current:e.target.value});select('');resetPlan()}}>
    {p.scenes.map((o,i)=><option key={o.id} value={o.id}>{i+1} · {o.name}</option>)}
   </select>
   <button title={t('مشهد فارغ','Blank scene')} onClick={()=>append(template('empty',names[6]))}><Plus/></button>
   <button className="dp-templates" title={t('اختر قالباً','Choose template')} onClick={()=>{panel(2);requestAnimationFrame(()=>library.current?.scrollTo(0,0))}}><LayoutTemplate/><span>{t('القوالب','Templates')}</span></button>
   <button className="dp-guides" aria-pressed={guides} onClick={()=>guide(!guides)} title={t('القياسات ومجال الرؤية','Measurements & cones')}><Ruler/><span>{t('القياسات','Guides')}</span></button>
   <button title={t('تبديل مساحة العرض','Swap views')} onClick={()=>{expand(false);switchView(!swap)}}><Maximize2/>{swap?'2D':'3D'}</button>
   <button title={t('إعدادات المساحة','Room setup')} onClick={()=>{select('');panel(1)}}><Settings2/>{t('المساحة','Room')}</button>
  </nav>
  <div style={{'--split':split+'%','--vertical':vertical+'%'} as React.CSSProperties} className="dp-desk" data-swap={swap} data-open={tab>=0} data-panel={tab>=0&&!floating} data-wide={expanded}>
   <aside hidden={tab<0} data-float={floating} ref={el=>{if(el&&!floating){el.style.removeProperty('left');el.style.removeProperty('top');el.style.removeProperty('height')}}}>
    {floating&&<div className="dp-grip" onPointerDown={e=>{
      const rect=e.currentTarget.parentElement!.getBoundingClientRect();
      floatingOrigin.current=[e.clientX-rect.left,e.clientY-rect.top];e.currentTarget.setPointerCapture(e.pointerId);
    }} onPointerMove={e=>{
      if(!e.currentTarget.hasPointerCapture(e.pointerId))return;
      const el=e.currentTarget.parentElement!;
      el.style.left=clamp(e.clientX-floatingOrigin.current[0],0,innerWidth-el.offsetWidth)+'px';
      el.style.top=clamp(e.clientY-floatingOrigin.current[1],0,innerHeight-el.offsetHeight)+'px';
    }}>⠿　{tabs[tab]}</div>}
    <div className="dp-tabs">{tabs.map((name,i)=>{const Icon=[Boxes,Settings2,Layers][i];return <button key={i} aria-pressed={tab===i} onClick={()=>panel(i)}><Icon/>{name}</button>})}</div>
    <section ref={library} key={tab===1?s.id+selected:tab} onScroll={e=>{if(tab===0)savedScroll.current=e.currentTarget.scrollTop}}>
    {tab===0&&<>
     <div className="dp-row dp-hint">
      <select className="dp-categories" aria-label={t('قسم المكتبة','Library group')} value={category} onChange={e=>{
      filter(+e.target.value);savedScroll.current=0;library.current?.scrollTo(0,0);
     }}><option value="-1">{t('كل العناصر','All items')}</option>{groups.map((g,i)=><option key={i} value={i}>{g}</option>)}</select>
      <button title={t('طريقة الاستخدام','How to use')} onClick={()=>help.current?.showModal()}><CircleHelp/></button>
     </div>
     <p className="dp-tip">{t('اسحب أو اضغط للإضافة','Drag or tap to add')}</p>
     {groups.map((group,i)=>(category===-1||category===i)&&<div key={i}>{category===-1&&<h3>{group}</h3>}
      <div className="dp-tiles">{kinds.slice(categories[i],categories[i+1]).map(kind=>{
       const Icon=icons[kinds.indexOf(kind)];
       return <button key={kind} draggable onDragStart={e=>e.dataTransfer.setData('text/plain',kind)}
        onClick={()=>add(kind)}>
        <img data-kind={kind} alt="" draggable={false}/><Icon/>{catalog[kind][en?1:0]}</button>
      })}</div></div>)}
    </>}
    {tab===1&&<>
     <select className="dp-object" aria-label={t('عناصر المشهد','Scene objects')} value={n?.id||''} onChange={e=>{
      if(e.target.value)pick(e.target.value);else select('');
     }}>
      <option value="">{t('المساحة','Room')} · {s.nodes.length} {t('عنصر','items')}</option>
      {s.nodes.map((o,i)=><option key={o.id} value={o.id}>{i+1} · {label(o,en)}{o.hidden?t(' (مخفي)',' (hidden)'):''}{o.locked?t(' (مقفل)',' (locked)'):''}</option>)}
     </select>
     {n?<Inspector key={n.id} {...{n,s,en,remove}} edit={data=>edit(n,data)} clone={()=>add(n.kind,undefined,n)}/>:
      <>
       <h3>{t('مساحة العمل بالمتر','Workspace in metres')}</h3>
       <div className="dp-pills">{[t('مفتوحة','Open'),t('غرفة','Room')].map((v,i)=><button key={v} aria-pressed={s.closed===!!i} onClick={()=>patch({closed:!!i})}>{v}</button>)}</div>
       {(['width','depth','height'] as const).map((k,i)=><NumberBox key={k} title={en?k:['العرض','العمق','الارتفاع'][i]} min={i===2?1:2} max={i===2?15:50} value={s[k]} commit change={v=>patch(resizeArea(s,k,v),k)}/>)}
       <Field title={t('لون المساحة','Room colour')}><input type="color" value={s.background} onChange={e=>patch({background:e.target.value},'bg')}/></Field>
       <button onClick={()=>panel(0)}><Plus/>{tabs[0]}</button>
      </>}
     {!n&&<><h3>{t('عناصر المشهد','Scene objects')} · {s.nodes.length}</h3>
     {s.nodes.map((o,i)=><button className="dp-item" key={o.id} aria-pressed={o===n} onClick={()=>pick(o.id)}>{i+1} · {label(o,en)}{o.hidden&&<EyeOff/>}{o.locked&&<Lock/>}</button>)}</>}
    </>}
    {tab===2&&<>
     <h3>{t('مشهد جديد من قالب','New scene from template')}</h3>
     <div className="dp-presets">{presets.map((k,i)=><button key={k} onClick={()=>append(template(k,names[i]))}><Plus/>{names[i]}</button>)}</div>
     <input className="dp-name" maxLength={100} aria-label={t('عنوان المشروع','Project name')} value={p.title} onChange={e=>change({...p,title:e.target.value},'title')}/>
     <h3>{t('المشهد الحالي','Current scene')}</h3>
     <input className="dp-name" maxLength={100} value={s.name} aria-label={tabs[2]} onChange={e=>patch({name:e.target.value},'name')}/>
     <div className="dp-row">
      <button onClick={()=>append({...s,name:s.name.slice(0,95)+' +'})}><Copy/>{t('نسخ','Copy')}</button>
      <button onClick={()=>saveTemplates([...custom,{...s,id:uid()}])}>{t('حفظ كقالب','Save preset')}</button>
      <button title={t('حذف المشهد','Delete scene')} disabled={p.scenes.length===1} onClick={()=>{
       const scenes=p.scenes.filter(o=>o!==s);change({...p,current:scenes[0].id,scenes});select('')
      }}><Trash2/></button>
     </div>
     <textarea aria-label={t('ملاحظات التصوير','Shoot notes')} maxLength={5000} placeholder={t('ملاحظات التصوير…','Shoot notes…')} value={s.notes} onChange={e=>patch({notes:e.target.value},'notes')}/>
     {!!custom.length&&<h3>{t('قوالبي','My templates')}</h3>}
     {custom.map(o=><div key={o.id} className="dp-row"><button onClick={()=>append(o)}>{o.name}</button><button title={t('حذف القالب','Delete preset')} onClick={()=>saveTemplates(custom.filter(sc=>sc!==o))}><Trash2/></button></div>)}
     {stored(legacyKey)&&<button onClick={()=>{try{const old=legacy(JSON.parse(stored(legacyKey)!),t('خطة سابقة','Old plan'));append(valid({...p,current:old.id,scenes:[old]}).scenes[0])}catch{tell(t('تعذّر الاسترجاع','Restore failed'))}}}>{t('إضافة الخطة القديمة','Add legacy plan')}</button>}
    </>}
    </section>
   </aside>
   <div className="dp-divider" onPointerDown={e=>e.currentTarget.setPointerCapture(e.pointerId)} onPointerMove={e=>{
    if(!e.currentTarget.hasPointerCapture(e.pointerId))return;
    const rect=e.currentTarget.parentElement!.getBoundingClientRect();
    setSplit(clamp((en?rect.right-e.clientX:e.clientX-rect.left)*100/rect.width,26,53))
   }}/>
   <div className="dp-divider dp-horizontal" onPointerDown={e=>e.currentTarget.setPointerCapture(e.pointerId)} onPointerMove={e=>{
    if(!e.currentTarget.hasPointerCapture(e.pointerId))return;
    const rect=e.currentTarget.parentElement!.getBoundingClientRect();
    setVertical(clamp((e.clientY-rect.top)*100/rect.height,26,73))
   }}/>
   <article className="dp-plan">
    <div className="dp-bar"><b>2D</b><span>{t('المخطط العلوي','Floor plan')}</span>
     <button title={t('تصغير','Zoom out')} disabled={zoom<=1} onClick={()=>zoomBy(-.25)}>−</button>
     <button title={t('إظهار كامل المخطط','Fit plan')} onClick={resetPlan}>{Math.round(zoom*100)}%</button>
     <button title={t('تكبير','Zoom in')} disabled={zoom>=5} onClick={()=>zoomBy(.25)}>+</button>
    </div>
    <canvas tabIndex={0} ref={plan} {...events} onWheel={e=>{if(!e.ctrlKey)zoomBy(e.deltaY<0?.25:-.25)}} aria-label={t('مخطط علوي','Floor plan')}/>
   </article>
   <article className="dp-view">
    <div className="dp-bar"><b>3D</b><span>{t('الاستوديو','Studio')}</span><button onClick={()=>engine.current?.reset()} title={t('ضبط المنظور','Fit view')}><Focus/></button></div>
    <canvas tabIndex={0} ref={view} {...events} aria-label="3D"/>
   </article>
   <article className="dp-cam">
    <div className="dp-bar"><Camera/>
     <select aria-label={t('كاميرا التصوير','Active camera')} value={cam?.id||''} disabled={!cam} onChange={e=>pick(e.target.value)}>
      {cams.map(o=><option key={o.id} value={o.id}>{label(o,en)}</option>)}
     </select>
     <button title={t('شبكة الأثلاث','Rule of thirds')} aria-pressed={thirds} disabled={!cam} onClick={()=>grid(!thirds)}><Grid3X3/></button>
     <button title={t('إعدادات الكاميرا','Camera settings')} disabled={!cam} onClick={()=>{pick(cam.id);library.current?.scrollTo(0,0)}}><Settings2/></button>
     <button title={expanded?t('العودة للمشهد','Back to workspace'):t('تكبير المعاينة','Expand preview')} onClick={()=>expand(!expanded)}>{expanded?<X/>:<Maximize2/>}</button>
    </div>
    <div className="dp-frame">
     <div className="dp-image" data-grid={thirds} hidden={!cam||lost} style={{width:'min(100cqw,'+ratio*100+'cqh)',aspectRatio:String(ratio)}}>
      <canvas aria-label={t('معاينة الكادر','Camera frame')} ref={monitor}/>
     </div>
     {lost?<p role="alert">{t('العرض الثلاثي يحتاج WebGL 2. المخطط متاح.','WebGL 2 unavailable. Plan remains usable.')}</p>:!cam&&<button onClick={()=>add('camera')}>+ {catalog.camera[en?1:0]}</button>}
    </div>
    {cam&&<div className="dp-meta" dir="ltr">
     <i/><button className="dp-lens" title={t('العدسة ونسبة الكادر','Lens and framing')} onClick={()=>pick(cam.id)}>
      {+cam.lens.toFixed(1)} mm · {cam.ratio}<span> · {(frame(cam).hfov*180/Math.PI).toFixed(1)}°</span>
     </button>
     <button title={t('التقاط الكادر','Capture PNG')} disabled={!ready||lost} onClick={()=>png(engine.current!.capture(cam),frameName(cam))}><Picture/> PNG</button></div>}
   </article>
  </div>
  {notice&&<output role="status">{notice}</output>}
  <dialog className="dp-help" ref={help}>
   <div className="dp-row"><strong>{t('دليل سريع','Quick guide')}</strong><button title={t('إغلاق','Close')} onClick={()=>help.current?.close()}><X/></button></div>
   <h3>{t('وزّع المعدات','Place your gear')}</h3>
   <p>{t('ابدأ بقالب من المشاهد. اسحب أي عنصر بالمخطط أو بالاستوديو. للتحديد بدقة، اختر اسمه من قائمة الخصائص.','Start with a scene template. Drag items in the plan or studio. Select any item by name in the inspector.')}</p>
   <h3>{t('اضبط الكادر','Frame the shot')}</h3>
   <p>{t('اختر الكاميرا في المخطط لتشاهد كادرها. اضغط على العدسة لتعديلها. من «توجيه نحو» اختر العنصر الذي ستتبعه الكاميرا أو الإضاءة.','Choose a camera in the plan to see its frame. Tap the lens to change it. Use “Aim at” to keep a camera or a light on a subject.')}</p>
   <h3>{t('تنقّل بدقّة','Move precisely')}</h3>
   <p>{t('كبّر المخطط ثم اسحب الفراغ لتحريكه. في العرض الثلاثي اسحب الفراغ لتدور. الأسهم تحرّك العنصر ٥ سم، ومع Shift تحرّكه ٢٥ سم.','Zoom into the plan and drag empty space to pan. Drag empty space in 3D to orbit. Arrow keys move an item by 5 cm, or 25 cm with Shift.')}</p>
   <h3>{t('احفظ وشارك','Save and share')}</h3>
   <p>{t('الحفظ تلقائي في هذا المتصفح. صدّر المشروع بصيغة JSON للمتابعة على جهاز آخر. شبكة الأثلاث للمعاينة فقط.','Changes save in this browser. Export JSON to continue on another device. The thirds grid stays out of exports.')}</p>
  </dialog>
  <dialog ref={dialog}>
    <div className="dp-row"><strong>{t('تصدير','Export')}</strong><button title={t('إغلاق','Close')} onClick={()=>dialog.current?.close()}><X/></button></div>
    <button onClick={()=>download(new Blob([JSON.stringify(p)],{type:'application/json'}),'simah.json')}><Download/>{t('المشروع بالكامل','Entire project')} · JSON</button>
    <button onClick={()=>png(planImage(s,en,guides),sceneName+' - plan')}><Layers/>{t('مخطط المشهد','Scene plan')} · PNG</button>
    {cams.map(c=><button key={c.id} disabled={!ready||lost} onClick={()=>png(engine.current!.capture(c),frameName(c))}><Camera/>{label(c,en)} · PNG</button>)}
    <button className="dp-primary" disabled={busy||!!cams.length&&(!ready||lost)} onClick={exportReport}><FileText/>{busy?t('جارٍ التجهيز…','Preparing…'):t('تقرير المشهد','Scene report')} · PDF</button>
  </dialog>
 </main>
}
