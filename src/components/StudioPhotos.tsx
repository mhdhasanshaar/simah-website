import {StudioToolHeader} from './SiteHeader';
import {siteUrl} from '../sitePath';
import {lazy, Suspense, useEffect, useMemo, useRef, useState} from 'react';
import {Grid2X2, Orbit, Pause, Play, SlidersHorizontal, X, Infinity as Loop, Layers, Images, GalleryHorizontalEnd} from 'lucide-react';
import {ImageViewer} from './ImageViewer';
import {InfiniteSpiral} from './InfiniteSpiral';
import '../styles/stills.css';

const InfiniteMenu = lazy(()=>import('./InfiniteMenu'));
const PhotoLayouts = lazy(()=>import('./PhotoLayouts'));
const views = [
  ['orbit','مداري',Orbit],['bento','Bento',Grid2X2],['wall','Drift Wall',GalleryHorizontalEnd],
  ['sheet','Contact Sheet',Images],['infinite','Infinite Gallery',Layers],['ribbon','Depth Ribbon',Loop]
] as const;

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

const featured = [19,11,9,13,1,7,16,12,22,4,2,14].map(id=>shots.find(shot=>shot[0]===id)!);

export function StudioPhotos({preview=false}:{preview?:boolean}) {
  const [tools,setTools] = useState(false);
  const back=siteUrl(new URLSearchParams(location.search).get('from')==='films'?'/photography/':'/studio/#photography');
  const [category,setCategory] = useState(0);
  const [index,setIndex] = useState(0);
  const [view,setView] = useState<typeof views[number][0]>('orbit');
  const [unsupported,setUnsupported] = useState(false);
  const [paused,setPaused] = useState(false);
  const [source,setSource] = useState<HTMLButtonElement|(()=>DOMRect)|null>(null);
  const open=source!==null;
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
    image:siteUrl('/stills/'+key+'-800.webp'), title,
    ratio:[1,2,11,12].includes(key)?534/800:[3,5,6].includes(key)?1:800/534
  })),[list]);
  const enlarge = (i:number,tile:HTMLButtonElement|(()=>DOMRect))=>{
    if(typeof tile!=='function')tile.dataset.viewing='true';
    setIndex(i);
    setSource(()=>tile);
  };
  const motion=open && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const destination=(frame:DOMRect)=>{
    const matches=Array.from(gallery.current!.querySelectorAll<HTMLButtonElement>('button:has(img)'))
      .filter(button=>button.querySelector('img')?.getAttribute('src')===items[index].image);
    const tile=matches.find(button=>{
      const box=button.getBoundingClientRect();
      return box.bottom>0 && box.top<innerHeight && box.right>0 && box.left<innerWidth && Number(getComputedStyle(button).opacity)>.2;
    });
    return tile?photoPose(tile,frame,items[index].ratio):null;
  };
  const [id,,alt] = list[index];
  const move = (step:number)=>setIndex(i=>(i+step+list.length)%list.length);

  return <div ref={gallery} className={preview?'stills':'stills photo-space'} dir="rtl">
    {preview ? <InfiniteSpiral items={items} open={enlarge} paused={open}/> : <>
    <h1 className="sr-only">معرض صور استوديو سِمة</h1>
    <StudioToolHeader back={back}/>
    <button className="space-toggle" aria-label="خيارات المعرض" aria-expanded={tools} onClick={()=>setTools(!tools)}>
      {tools?<X/>:<SlidersHorizontal/>}
    </button>
    {tools && <div className="space-options">
    <h2>طريقة العرض</h2>
    <div className="photo-modes" role="group" aria-label="طريقة العرض">
      {views.map(([key,label,Icon])=>
        <button key={key} aria-pressed={view===key} disabled={key==='orbit'&&unsupported}
          onClick={()=>{setView(key);setTools(false)}}><Icon size={17}/><span dir="auto">{label}</span></button>)}
    </div>
    <h2>تصنيف الصور</h2>
    <div className="kind-filter" role="group" aria-label="تصنيف الصور">
      {categories.map((name,i)=><button key={name} aria-pressed={category===i}
        onClick={()=>{setCategory(i);setIndex(0);setTools(false)}}>{name}</button>)}
    </div>
    {view!=='bento' && <div className="orbit-tools">
      <span>{view==='orbit'?'اسحب للتصفّح واضغط على الصورة الوسطى لتكبيرها':'اسحب للتصفّح واضغط على أي صورة لتكبيرها'}</span>
      <button className="orbit-pause" onClick={()=>setPaused(!paused)}>
        {paused?<Play/>:<Pause/>}{paused?'تشغيل الحركة':'إيقاف الحركة'}
      </button>
    </div>}
    </div>}
    {view==='orbit' ?
      <div className="orbit-stage">
        {ready && <Suspense fallback={null}>
          <InfiniteMenu key={category} items={items} tileSize={0.84} stretch={0} frozen={open}
            roundness={0.055} autoplay={paused||open||tools?0:1.25} dim={0.15} zoom={1.16}
            grayscale={false} intro={false} onUnavailable={()=>{setUnsupported(true);setView('bento')}}
            onItemClick={(_,i,bounds)=>enlarge(i,bounds)}/>
        </Suspense>}
      </div>
    : <Suspense fallback={null}><PhotoLayouts key={view+category} mode={view} items={items}
        paused={paused||tools} frozen={open} open={enlarge}/></Suspense>}
    </>}
    {open && <ImageViewer preview={items[index].image} full={siteUrl('/stills/'+id+'-1920.webp')}
      origin={motion?frame=>photoPose(source,frame,items[index].ratio):undefined}
      destination={destination}
      alt={alt} index={index} count={list.length} move={move} close={()=>{
        if(typeof source!=='function')delete source.dataset.viewing;
        setSource(null);
      }}/>}
  </div>;
}

// The viewer uses contain, while some tiles crop their photos. Animate the
// visible window separately from the uniform scale to preserve the aspect ratio.
function photoPose(source:HTMLButtonElement|(()=>DOMRect),frame:DOMRect,ratio:number):Keyframe {
  const tile=typeof source==='function'?null:source;
  const box=typeof source==='function'?source():source.querySelector('img')!.getBoundingClientRect();
  const rotation=tile?.style.transform.match(/rotateZ\(([-.\d]+)deg\)/);
  const angle=rotation?Number(rotation[1]):0;
  const c=Math.cos(angle*Math.PI/180),s=Math.abs(Math.sin(angle*Math.PI/180));
  const width=(box.width*c-box.height*s)/(c*c-s*s);
  const height=(box.height*c-box.width*s)/(c*c-s*s);
  const fitWidth=Math.min(frame.width,frame.height*ratio);
  const scale=Math.max(width/fitWidth,height*ratio/fitWidth);
  const dx=box.left+box.width/2-frame.left-frame.width/2;
  const dy=box.top+box.height/2-frame.top-frame.height/2;
  const insetX=Math.max(0,(frame.width-width/scale)/2);
  const insetY=Math.max(0,(frame.height-height/scale)/2);
  return {
    transform:`translate(${dx}px,${dy}px) rotate(${angle}deg) scale(${scale})`,
    clipPath:`inset(${insetY}px ${insetX}px round ${10/scale}px)`
  };
}
