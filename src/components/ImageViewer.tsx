import {useLayoutEffect, useRef} from 'react';
import {ChevronLeft, ChevronRight, X} from 'lucide-react';
import '../styles/stills.css';

type Props = {
  preview:string;
  full:string;
  alt:string;
  index:number;
  count:number;
  move:(step:number)=>void;
  close:()=>void;
  origin?:(frame:DOMRect)=>string|Keyframe;
  destination?:(frame:DOMRect)=>Keyframe|null;
};

function pose(value:string|Keyframe):Keyframe {
  return typeof value==='string'?{transform:value}:value;
}

export function ImageViewer({preview,full,alt,index,count,move,close,origin,destination}:Props) {
  const modal = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLElement>(null);
  const initial = useRef({full,origin});
  const start = useRef(0);
  useLayoutEffect(()=>{
    modal.current?.showModal();
    const from=initial.current.origin;
    if(!from || !frame.current) return;
    const flight=frame.current.animate([
      pose(from(frame.current.getBoundingClientRect())),
      {transform:'none',clipPath:'inset(0%)'}
    ],{duration:710,easing:'cubic-bezier(.3,.65,.23,1)'});
    return ()=>flight.cancel();
  },[]);
  const dismiss=()=>{
    const dialog=modal.current!;
    if(dialog.dataset.closing) return;
    if(!origin || !frame.current) return dialog.close();
    dialog.dataset.closing='true';
    const {offsetWidth:width,offsetHeight:height}=frame.current;
    const rect=new DOMRect(frame.current.offsetLeft,frame.current.offsetTop,width,height);
    const returning=full===initial.current.full?pose(origin(rect)):destination?.(rect);
    const current=getComputedStyle(frame.current);
    const exit=frame.current.animate([
      {transform:current.transform,opacity:current.opacity,clipPath:current.clipPath==='none'?'inset(0%)':current.clipPath},
      returning??{transform:'scale(.94)',opacity:0},
    ],{duration:returning?480:240,easing:'cubic-bezier(.45,0,.2,1)',fill:'forwards'});
    exit.onfinish=()=>dialog.close();
  };
  const step=(n:number)=>{if(!modal.current?.dataset.closing) move(n)};
  return <dialog className="still-view" ref={modal} aria-label="عرض الصور" onClose={close}
    data-flight={Boolean(origin && initial.current.full===full)}
    onCancel={e=>{e.preventDefault();dismiss()}}
    onKeyDown={e=>{
      e.stopPropagation();
      if(e.key==='ArrowLeft') step(1);
      if(e.key==='ArrowRight') step(-1);
    }}
    onTouchStart={e=>{start.current=e.touches[0].clientX}}
    onTouchEnd={e=>{
      const dx=e.changedTouches[0].clientX-start.current;
      if(Math.abs(dx)>55) step(Math.sign(dx));
    }}
    onClick={e=>{if(e.target===e.currentTarget)dismiss()}}>
    <button aria-label="إغلاق" onClick={dismiss}><X/></button>
    <figure ref={frame} key={full}>
      <img src={preview} alt={alt}/>
      <img decoding="async" src={full} alt="" onLoad={e=>e.currentTarget.classList.add('loaded')}/>
    </figure>
    <div>
      <button aria-label="الصورة السابقة" onClick={()=>step(-1)}><ChevronRight/></button>
      <span dir="ltr" aria-live="polite">{index+1} / {count}</span>
      <button aria-label="الصورة التالية" onClick={()=>step(1)}><ChevronLeft/></button>
    </div>
  </dialog>;
}
