import {useEffect, useRef} from 'react';
import {ChevronLeft, ChevronRight} from 'lucide-react';

// React Bits Circular Gallery arc, adapted to native variable-width photos.
// https://reactbits.dev/components/circular-gallery
export function CircularGallery({items,open}:{
  items:{image:string,title:string}[],open:(index:number)=>void
}) {
  const rail = useRef<HTMLDivElement>(null);
  const step = useRef((_:number)=>{});
  useEffect(()=>{
    const root=rail.current!;
    const cards=Array.from(root.querySelectorAll('button'));
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    let frame=0, position=0, target=0, cycle=0, half=0, depth=0;
    let centers:number[]=[];
    let pointer=-1, startX=0, origin=0, dragged=false;
    const wrap=(x:number)=>x-cycle*Math.round(x/cycle);
    const draw=()=>{
      if(!cycle || !half) return;
      const radius=(half*half+depth*depth)/(2*depth);
      cards.forEach((card,i)=>{
        const x=wrap(position-centers[i]);
        const reach=Math.min(Math.abs(x),half);
        const y=radius-Math.sqrt(radius*radius-reach*reach);
        const angle=Math.sign(x)*Math.asin(reach/radius);
        card.style.transform='translate(-50%,-50%) translate('+x+'px,'+(y-depth*.36)+'px) rotate('+angle+'rad)';
      });
    };
    const animate=()=>{
      frame=0;
      position+= (target-position)*.16;
      if(reduced.matches || Math.abs(target-position)<.2) position=target;
      else frame=requestAnimationFrame(animate);
      draw();
    };
    const nearest=(x:number)=>centers.reduce((a,b)=>Math.abs(wrap(x-a))<Math.abs(wrap(x-b))?a:b,0);
    const go=(x:number)=>{
      target=x;
      if(!frame) frame=requestAnimationFrame(animate);
    };
    step.current=(direction)=>{
      const current=nearest(target);
      const next=(centers.indexOf(current)+direction+cards.length)%cards.length;
      go(target+wrap(centers[next]-target));
    };
    const measure=()=>{
      const index=centers.length?centers.indexOf(nearest(target)):0;
      half=root.clientWidth/2;
      depth=Math.max(1,half*.125);
      const gap=Math.max(24,half*.055);
      cycle=0;
      centers=cards.map(card=>{
        const w=card.offsetWidth;
        const center=cycle+w/2;
        cycle+=w+gap;
        return center;
      });
      position=target=centers[index];
      draw();
    };
    const down=(e:PointerEvent)=>{
      if(!e.isPrimary || e.button!==0) return;
      pointer=e.pointerId;
      startX=e.clientX;
      dragged=false;
      origin=position;
    };
    const move=(e:PointerEvent)=>{
      if(pointer!==e.pointerId) return;
      const dx=e.clientX-startX;
      if(!dragged && Math.abs(dx)<5) return;
      dragged=true;
      root.setPointerCapture(pointer);
      position=target=origin+dx;
      draw();
    };
    const end=(e:PointerEvent)=>{
      if(pointer!==e.pointerId) return;
      pointer=-1;
      if(!dragged) return;
      const delta=position-origin;
      if(e.type==='pointerup' && Math.abs(delta)>32 && nearest(position)===nearest(origin)){
        step.current(Math.sign(delta));
      }else go(position+wrap(nearest(position)-position));
    };
    const click=(e:MouseEvent)=>{
      if(dragged && e.detail) e.stopPropagation();
    };
    const focus=(e:FocusEvent)=>{
      const i=cards.indexOf(e.target as HTMLButtonElement);
      if(i>=0 && cards[i].matches(':focus-visible')) go(position+wrap(centers[i]-position));
    };
    const observer=new ResizeObserver(measure);
    observer.observe(root);
    cards.forEach(card=>observer.observe(card));
    measure();
    root.addEventListener('pointerdown',down);
    root.addEventListener('pointermove',move);
    root.addEventListener('pointerup',end);
    root.addEventListener('pointercancel',end);
    root.addEventListener('click',click,true);
    root.addEventListener('focusin',focus);
    return ()=>{
      observer.disconnect();
      cancelAnimationFrame(frame);
      root.removeEventListener('pointerdown',down);
      root.removeEventListener('pointermove',move);
      root.removeEventListener('pointerup',end);
      root.removeEventListener('pointercancel',end);
      root.removeEventListener('click',click,true);
      root.removeEventListener('focusin',focus);
    };
  },[items]);
  return <div className="featured-photos" role="group" aria-label="صور مختارة">
    <div className="photo-arc" ref={rail}>
      {items.map(({image,title},i)=><button key={image} onClick={()=>open(i)}>
        <img src={image} loading="lazy" alt={title} draggable={false}/>
      </button>)}
    </div>
    <div className="arc-nav">
      <button aria-label="السابق" onClick={()=>step.current(-1)}><ChevronRight/></button>
      <button aria-label="التالي" onClick={()=>step.current(1)}><ChevronLeft/></button>
    </div>
  </div>;
}
