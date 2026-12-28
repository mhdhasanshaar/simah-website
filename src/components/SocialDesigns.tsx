import {memo, useEffect, useRef, useState} from 'react';
import {ArrowUpLeft, Pause, Play} from 'lucide-react';
import {siteUrl} from '../sitePath';
import {GalleryIntro} from './GalleryIntro';
import {OrbitLink} from './OrbitLink';
import {ImageViewer} from './ImageViewer';
import {whenNearViewport} from '../hooks/whenNearViewport';
import '../styles/socialDesigns.css';

const designs = [
  'أصابع الكاجو الذهبية', 'التبرّع الرقمي', 'خبرة عبرت الحدود', 'كفاءة عالية في ثوانٍ قليلة',
  'خلّي أهدافك صحية', 'كيك روكيتا', 'جهاز التدريب Power Cage', 'طابعة ريكو SP230DNW',
  'دمشق حاضرة العلم وإرث الحديث', 'ختم القرآن في صلاة التراويح', 'الشركة الناشئة الناجحة',
  'عيادة إيلدار', 'التسويق الرقمي مع سِمة', 'أكتوبر الوردي للتوعية بسرطان الثدي',
  'مضغ العلكة، عادة مفيدة أو مضرّة؟', 'جهاز المساج K60',
].map((alt,i)=>{
  const file='/designs/'+String(i).padStart(2,'0');
  const aspectRatio = i===5 ? '1536 / 2752' : i===3 ? '1592 / 2048' : '4 / 5';
  return {alt,aspectRatio,preview:siteUrl(file+'-thumb.webp'),full:siteUrl(file+'.webp')};
});

// Distribute every design across the centre lanes, including on narrow screens.
const order = [12,0,8,13, 4,2,5,10, 3,14,11,6, 9,7,15,1];
function lanes(count:number) {
  const groups=Array.from({length:count},(_,i)=>order.filter((_,j)=>j%count===i));
  // Shift edge copies by half a cycle so opposite edges show different posts.
  const offset=(lane:number[])=>lane.slice(lane.length/2).concat(lane.slice(0,lane.length/2));
  return [offset(groups[count-2]),offset(groups[count-1]),...groups,offset(groups[0]),offset(groups[1])];
}
const desktop=lanes(4), mobile=lanes(2);

// Rebuild the tile's projection around the centre of the full-screen viewer.
function tileOrigin(tile:HTMLButtonElement, frame:DOMRect) {
  const lane=tile.parentElement!;
  const plane=lane.parentElement!;
  const stage=plane.parentElement!;
  const box=stage.getBoundingClientRect();
  const x=box.left+box.width/2-frame.left-frame.width/2;
  const y=box.top+box.height/2-frame.top-frame.height/2;
  const dx=lane.offsetLeft+tile.offsetWidth/2-plane.offsetWidth/2;
  const dy=tile.offsetTop+tile.offsetHeight/2-lane.offsetHeight/2
    + new DOMMatrix(getComputedStyle(lane).transform).m42;
  const scale=Math.max(tile.offsetWidth/frame.width,tile.offsetHeight/frame.height)
    * (parseFloat(getComputedStyle(tile).scale)||1);
  return `translate(${x}px,${y}px) perspective(${getComputedStyle(stage).perspective})
    ${getComputedStyle(plane).transform} translate(${dx}px,${dy}px) scale(${scale})`;
}

export const SocialDesigns = memo(function SocialDesigns({motion}:{motion:boolean}) {
  const stage=useRef<HTMLDivElement>(null);
  const [source,setSource]=useState<HTMLButtonElement|null>(null);
  const [narrow,setNarrow]=useState(()=>matchMedia('(max-width: 700px)').matches);
  const [visible,setVisible]=useState(false);
  const [ready,setReady]=useState(false);
  const [paused,setPaused]=useState(false);
  const [index,setIndex]=useState<number|null>(null);
  const running=visible && !paused && index===null && motion;

  useEffect(()=>{
    const mq=matchMedia('(max-width: 700px)');
    const resize=()=>setNarrow(mq.matches);
    mq.addEventListener('change',resize);
    const observer=new IntersectionObserver(([entry])=>{
      if(entry.intersectionRatio>=.12) setVisible(true);
      else if(!entry.isIntersecting) setVisible(false);
    },{threshold:[0,.12]});
    observer.observe(stage.current!);
    const cancel=whenNearViewport(stage.current!,()=>setReady(true));
    return ()=>{cancel();observer.disconnect();mq.removeEventListener('change',resize)};
  },[]);

  return <section className="social-designs pointer-events-auto" id="social-designs" data-section="social-designs">
    <OrbitLink reverse/>
    <GalleryIntro index="06" label="التصميم" title="تصاميم منصات التواصل">
      <div className="design-tools">
        <button onClick={()=>setIndex(0)}>استعرض التصاميم <ArrowUpLeft size={17}/></button>
        {motion && <button onClick={()=>setPaused(!paused)} aria-label={paused?'تشغيل الحركة':'إيقاف الحركة'}>
          {paused?<Play size={16}/>:<Pause size={16}/>}
        </button>}
      </div>
    </GalleryIntro>
    <div className="design-stage" ref={stage} dir="ltr" data-visible={visible || !motion} data-running={running} data-cursor="view"
      onPointerMove={e=>{
        if(!running || e.pointerType==='touch') return;
        const el=e.currentTarget;
        const box=el.getBoundingClientRect();
        el.style.setProperty('--lean-y',((e.clientX-box.left)/box.width-.5)*5+'deg');
        el.style.setProperty('--lean-x',(.5-(e.clientY-box.top)/box.height)*5+'deg');
      }}
      onPointerLeave={e=>{
        if(source) return;
        e.currentTarget.style.removeProperty('--lean-x');
        e.currentTarget.style.removeProperty('--lean-y');
      }}>
      {/* Keyboard and screen-reader users enter the same complete viewer via the header. */}
      <div className="design-plane" aria-hidden="true">
        {ready && (narrow?mobile:desktop).map((lane,col)=>
          <div className="design-lane" key={col}
            onPointerEnter={e=>e.currentTarget.getAnimations().filter(a=>a instanceof CSSAnimation).forEach(a=>a.updatePlaybackRate(.24))}
            onPointerLeave={e=>e.currentTarget.getAnimations().filter(a=>a instanceof CSSAnimation).forEach(a=>a.updatePlaybackRate(1))}>
            {[...lane,...lane].map((i,j)=>
              <button key={i+'-'+j} tabIndex={-1} style={{aspectRatio:designs[i].aspectRatio}}
                onMouseDown={e=>e.preventDefault()} onClick={e=>{
                  e.currentTarget.style.visibility='hidden';
                  setSource(e.currentTarget);
                  setIndex(i);
                }}>
                <img loading="lazy" decoding="async" draggable="false" src={designs[i].preview} alt={designs[i].alt}/>
              </button>)}
          </div>)}
      </div>
    </div>
    {index!==null && <ImageViewer {...designs[index]} index={index} count={designs.length}
      origin={motion && source ? frame=>source.isConnected ? tileOrigin(source,frame) : 'scale(.95)' : undefined}
      move={step=>setIndex(i=>((i??0)+step+designs.length)%designs.length)} close={()=>{
        if(source) source.style.visibility='';
        setSource(null);
        setIndex(null);
      }}/>}
  </section>;
});
