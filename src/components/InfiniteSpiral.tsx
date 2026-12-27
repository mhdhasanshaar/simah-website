import {useEffect, useRef} from 'react';

// Inspired by https://reactbits.dev/components/infinite-spiral
export function InfiniteSpiral({items,open,paused}:{
  items:{image:string,title:string}[],open:(index:number,tile:HTMLButtonElement)=>void,paused:boolean
}) {
  const stage=useRef<HTMLDivElement>(null);
  const position=useRef(0);
  useEffect(()=>{
    const root=stage.current!;
    const cards=Array.from(root.querySelectorAll('button'));
    const count=cards.length;
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    const wrap=(v:number)=>v-count*Math.round(v/count);
    let target=position.current, radius=0, pitch=0, turn=6, frame=0, last=0, speed=0;
    let visible=false, hover=false, pointer=-1, startX=0, startY=0, origin=0, dragged=false;
    function paint(){
      cards.forEach((card,i)=>{
        const offset=wrap(i-position.current);
        const angle=offset*2*Math.PI/turn;
        const depth=(1+Math.cos(angle))/2;
        const edge=Math.max(0,(Math.abs(offset)-count/2+2)/2);
        const focus=(1+Math.cos(Math.PI*Math.min(1,Math.abs(offset)/2)))/2;
        const scale=.68+.48*depth+.23*focus;
        const opacity=(.55+.45*depth)*(1-edge*edge*(3-2*edge));
        card.style.transform=`translate(-50%,-50%) translate3d(${radius*Math.sin(angle)}px,${pitch*offset}px,0) scale(${scale})`;
        card.style.opacity=String(opacity);
        const blur=Math.max(0, .8-depth)*2;
        card.style.setProperty('--depth-blur',blur.toFixed(2)+'px');
        card.style.zIndex=String(Math.round(depth*100000));
        card.style.pointerEvents=opacity<.24?'none':'auto';
      });
    }
    function animate(time:number){
      frame=0;
      const dt=Math.min(50,time-last);
      last=time;
      if(!visible || paused) return;
      const auto=!motion.matches && !hover && pointer<0 && !root.querySelector(':focus-visible');
      speed+=((auto?1:0)-speed)*(1-Math.exp(-dt/(auto?260:130)));
      if(pointer>=0 || speed<.001) speed=0;
      target+=speed*dt/3400;
      position.current+=(target-position.current)*(motion.matches || pointer>=0?1:1-Math.exp(-dt/145));
      if(Math.abs(target-position.current)<.001) position.current=target;
      paint();
      if(auto || speed || target!==position.current) wake();
    }
    function wake(){
      if(!frame && visible && !paused) frame=requestAnimationFrame(animate);
    }
    const resize=new ResizeObserver(()=>{
      const width=root.clientWidth;
      turn=width<660?5:6;
      radius=width*.34;
      pitch=root.clientHeight/count;
      // At the front crossing, leave a gap even for two landscape shots at peak scale.
      const separation=2*radius*Math.sin(Math.PI/turn);
      const gap=Math.max(12,width*.025);
      root.style.setProperty('--shot-width',Math.min(width*.28,(separation-gap)/1.39)+'px');
      root.style.setProperty('--shot-height',pitch*3.1+'px');
      paint();
    });
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;wake()});
    resize.observe(root);
    observer.observe(root);
    const down=(e:PointerEvent)=>{
      if(!e.isPrimary || e.button!==0) return;
      pointer=e.pointerId;
      startX=e.clientX;
      startY=e.clientY;
      origin=target=position.current;
      dragged=false;
      (e.target as HTMLElement).setPointerCapture(pointer);
    };
    const move=(e:PointerEvent)=>{
      if(pointer!==e.pointerId) return;
      const dx=startX-e.clientX, dy=startY-e.clientY;
      const delta=Math.abs(dx)>Math.abs(dy)?dx:dy;
      if(!dragged && Math.abs(delta)<6) return;
      dragged=true;
      target=origin+delta/Math.max(65,pitch*1.6);
      wake();
    };
    const end=(e:PointerEvent)=>{
      if(pointer!==e.pointerId) return;
      pointer=-1;
      if(dragged) target=Math.round(target);
      wake();
    };
    const click=(e:MouseEvent)=>{if(dragged && e.detail) e.stopPropagation()};
    const over=(e:PointerEvent)=>{
      hover=e.pointerType==='mouse' && !!(e.target as Element).closest('button');
      wake();
    };
    const leave=()=>{hover=false;wake()};
    const focus=(e:FocusEvent)=>{
      const card=e.target as HTMLButtonElement;
      if(card.matches(':focus-visible')){
        target=position.current+wrap(cards.indexOf(card)-position.current);
        wake();
      }
    };
    motion.addEventListener('change',wake);
    root.addEventListener('pointerover',over);
    root.addEventListener('pointerleave',leave);
    root.addEventListener('pointerdown',down);
    root.addEventListener('pointermove',move);
    root.addEventListener('lostpointercapture',end);
    root.addEventListener('click',click,true);
    root.addEventListener('focusin',focus);
    root.addEventListener('focusout',wake);
    return ()=>{
      resize.disconnect();
      observer.disconnect();
      cancelAnimationFrame(frame);
      motion.removeEventListener('change',wake);
      root.removeEventListener('pointerover',over);
      root.removeEventListener('pointerleave',leave);
      root.removeEventListener('pointerdown',down);
      root.removeEventListener('pointermove',move);
      root.removeEventListener('lostpointercapture',end);
      root.removeEventListener('click',click,true);
      root.removeEventListener('focusin',focus);
      root.removeEventListener('focusout',wake);
    };
  },[items,paused]);
  return <div className="photo-spiral" ref={stage} role="group" aria-label="صور مختارة">
      {items.map(({image,title},i)=><button key={image} onClick={e=>open(i,e.currentTarget)}>
        <img src={image} loading="lazy" alt={title} draggable={false}/>
      </button>)}
  </div>;
}
