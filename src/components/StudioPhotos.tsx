import {siteUrl} from '../sitePath';
import {lazy, Suspense, useEffect, useMemo, useRef, useState} from 'react';
import {ArrowRight, ChevronLeft, ChevronRight, Grid2X2, Orbit, Pause, Play, SlidersHorizontal, X} from 'lucide-react';
import {CircularGallery} from './CircularGallery';
import '../styles/stills.css';

const InfiniteMenu = lazy(()=>import('./InfiniteMenu'));

const categories = ['الكل','أطعمة ومشروبات','منتجات','بورتريه','فعاليات'];
const shots: [number,number,string][] = [
  [1,1,'خيط من العسل فوق الشمع'],
  [9,2,'حذاء رياضي بإضاءة فيروزية'],
  [21,4,'ابتسامات وسط المعرض'],
  [11,3,'سترة حمراء بين صفوف البدلات'],
  [7,1,'برغر في يد الطاهي'],
  [18,2,'علبة تمر الزبرجد مع القهوة'],
  [4,1,'عصير الفراولة على الخشب'],
  [13,4,'فرقة الكورال على المسرح'],
  [6,1,'طبقات الكنافة والقشطة والفستق'],
  [3,1,'مكسرات بالعسل'],
  [22,4,'حوار عند جناح المعرض'],
  [10,2,'علبة هدايا العسل'],
  [12,3,'بورتريه بالمعطف الجملي'],
  [8,1,'ساندويش وبطاطا ودجز'],
  [14,1,'شوكولا وقهوة'],
  [23,4,'شرح مجسّم للزوّار'],
  [2,2,'مرطبان عسل على الخشب'],
  [5,1,'كنافة مراد بالفستق'],
  [16,2,'تغليف التمور باللون الأخضر'],
  [19,1,'تشكيلة تمور محشوّة في علبة دائرية'],
  [15,1,'تمور محشوّة بالمكسّرات'],
  [17,2,'علبة الزبرجد البيضاء'],
  [20,1,'تمور بالشوكولا والفستق مع القهوة'],
];

const featured = [19,11,9,13,1,7,12,22].map(id=>shots.find(shot=>shot[0]===id)!);

export function StudioPhotos({preview=false}:{preview?:boolean}) {
  const [tools,setTools] = useState(false);
  const back=siteUrl(new URLSearchParams(location.search).get('from')==='films'?'/photography/':'/studio/#photography');
  const [category,setCategory] = useState(0);
  const [index,setIndex] = useState(0);
  const modal = useRef<HTMLDialogElement>(null);
  const start = useRef(0);
  const [grid,setGrid] = useState(false);
  const [unsupported,setUnsupported] = useState(false);
  const [paused,setPaused] = useState(false);
  const [open,setOpen] = useState(false);
  const [ready,setReady] = useState(false);
  const gallery = useRef<HTMLDivElement>(null);
  useEffect(()=>{
    if(preview) return;
    const observer = new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting){
        setReady(true);
        observer.disconnect();
      }
    },{rootMargin:'400px'});
    observer.observe(gallery.current!);
    return ()=>observer.disconnect();
  },[preview]);
  const list = useMemo(()=>preview?featured:shots.filter(([,kind])=>!category || category===kind),[category,preview]);
  const items = useMemo(()=>list.map(([key,,title])=>({
    image:siteUrl('/stills/'+key+'-800.webp'), title
  })),[list]);
  const enlarge = (i:number)=>{
    setIndex(i);
    setOpen(true);
    modal.current?.showModal();
  };
  const orbit = !grid && !unsupported;
  const [id,,alt] = list[index];
  const move = (step:number)=>setIndex(i=>(i+step+list.length)%list.length);

  return <div ref={gallery} className={preview?'stills':'stills photo-space'} dir="rtl">
    {preview ? <CircularGallery items={items} open={enlarge}/> : <>
    <h1 className="sr-only">معرض صور استوديو سِمة</h1>
    <a className="space-back" href={back} aria-label="رجوع"><ArrowRight/></a>
    <button className="space-toggle" aria-label="خيارات المعرض" aria-expanded={tools} onClick={()=>setTools(!tools)}>
      {tools?<X/>:<SlidersHorizontal/>}
    </button>
    {tools && <div className="space-options">
    <div className="kind-filter" role="group" aria-label="تصنيف الصور">
      {categories.map((name,i)=><button key={name} aria-pressed={category===i}
        onClick={()=>{setCategory(i);setIndex(0);setTools(false)}}>{name}</button>)}
    </div>
    {!unsupported && <div className="orbit-tools">
      {orbit && <span>اسحب لتصفّح الصور واضغط على الصورة الوسطى لتكبيرها</span>}
      {orbit && <button className="orbit-pause" aria-label={paused?'تشغيل الحركة':'إيقاف الحركة'}
        onClick={()=>setPaused(!paused)}>{paused?<Play/>:<Pause/>}</button>}
      <button onClick={()=>{setGrid(!grid);setTools(false)}}>
        {orbit?<><Grid2X2/>عرض شبكي</>:<><Orbit/>عرض مداري</>}
      </button>
    </div>}
    </div>}
    {orbit ?
      <div className="orbit-stage">
        {ready && <Suspense fallback={null}>
          <InfiniteMenu key={category} items={items} tileSize={0.84} stretch={0}
            roundness={0.055} autoplay={paused||open?0:2} dim={0.15} zoom={1.16}
            grayscale={false} intro={false} onUnavailable={()=>setUnsupported(true)}
            onItemClick={(_,i)=>enlarge(i)}/>
        </Suspense>}
      </div>
    : <div className="still-grid">
      {list.map(([key,,description],i)=>
        <button key={key} className={[1,2,11,12].includes(key)?'portrait':''}
          onClick={()=>enlarge(i)}>
          <img loading="lazy" src={siteUrl('/stills/'+key+'-800.webp')} alt={description}/>
        </button>)}
    </div>}
    </>}
    <dialog className="still-view" ref={modal} aria-label="عرض الصور" onClose={()=>setOpen(false)}
      onKeyDown={e=>{
        e.stopPropagation();
        if(e.key==='ArrowLeft') move(1);
        if(e.key==='ArrowRight') move(-1);
      }}
      onTouchStart={e=>{start.current=e.touches[0].clientX}}
      onTouchEnd={e=>{
        const dx=e.changedTouches[0].clientX-start.current;
        if(Math.abs(dx)>55) move(Math.sign(dx));
      }}
      onClick={e=>{if(e.target===e.currentTarget)modal.current?.close()}}>
      <button aria-label="إغلاق" onClick={()=>modal.current?.close()}><X/></button>
      <img key={id} loading="lazy" src={siteUrl('/stills/'+id+'-1920.webp')} alt={alt}/>
      <div>
        <button aria-label="الصورة السابقة" onClick={()=>move(-1)}><ChevronRight/></button>
        <span dir="ltr" aria-live="polite">{index+1} / {list.length}</span>
        <button aria-label="الصورة التالية" onClick={()=>move(1)}><ChevronLeft/></button>
      </div>
    </dialog>
  </div>;
}
