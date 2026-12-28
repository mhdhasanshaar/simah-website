import {useEffect, useRef} from 'react';

type Photo = {image:string; title:string; ratio:number};
type Props = {
  items:Photo[];
  mode:'bento'|'wall'|'sheet'|'infinite'|'ribbon';
  paused:boolean;
  frozen:boolean;
  open:(index:number,tile:HTMLButtonElement)=>void;
};

function Bento({items,open}:Pick<Props,'items'|'open'>){
  // Stack occasional landscape pairs beside full-height prints. Each flex line
  // distributes its width in proportion to the columns' intrinsic aspect ratios.
  const columns:number[][]=[];
  for(let i=0;i<items.length;i++){
    const pair=items[i].ratio>1 && items[i+1]?.ratio>1 && columns.length%3===1;
    columns.push(pair?[i,i+1]:[i]);
    if(pair)i++;
  }
  return <div className="photo-bento" data-columns={columns.length}>
    {columns.map(indices=>{
      const ratio=items[indices[0]].ratio/indices.length;
      return <div key={indices[0]} style={{flexGrow:ratio,flexBasis:`calc((var(--row) - ${indices.length===2?'var(--gap)':'0px'}) * ${ratio})`}}>
        {indices.map(i=><button key={i} style={{aspectRatio:items[i].ratio}} onClick={e=>open(i,e.currentTarget)}>
          <img loading="lazy" src={items[i].image} alt={items[i].title}/>
        </button>)}
      </div>;
    })}
  </div>;
}

const mod=(n:number,size:number)=>((n%size)+size)%size;
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
const tau=Math.PI*2;

export default function PhotoLayouts(props:Props){
  return props.mode==='bento'?<Bento {...props}/>:<MovingPhotos {...props}/>;
}

function MovingPhotos({items,mode,paused,frozen,open}:Props){
  const stage=useRef<HTMLDivElement>(null);
  const stopped=useRef(paused);
  stopped.current=paused;
  const viewing=useRef(frozen);
  viewing.current=frozen;
  const openPhoto=useRef(open);
  openPhoto.current=open;
  const resume=useRef(()=>{});
  const dragged=useRef(false);
  const rows=5;
  const count=mode==='wall'?rows*8:mode==='infinite'?36:Math.max(16,items.length);
  useEffect(()=>{
    const root=stage.current!;
    const cards=Array.from(root.querySelectorAll('button'));
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    let w=1,h=1,unit=1,frame=0,last=0,phase=0,clock=0,velocity=0;
    let x=0,y=0,dx=0,pan=0,lift=0,pointer=-1,hover=-1;
    let active=true;
    function draw(){
      const narrow=w<700;
      const cols=count/rows;
      const cell=Math.max(w/5.3,Math.min(w/(narrow?2.12:4.15),h*.47));
      const tour=reduced.matches?0:Math.pow((1-Math.cos(clock*.32))/2,1.8);
      cards.forEach((card,i)=>{
        let left=0,top=0,size=1,opacity=1,tilt=0,depth=0,skew=0;
        const ratio=items[i%items.length].ratio;
        if(mode==='wall'){
          const row=i%rows;
          const col=mod(Math.floor(i/rows)+row*.42-phase+cols/2,cols)-cols/2;
          const perspective=1/(1+col*.049);
          left=col*cell*perspective;
          top=((row-2)*cell*.77-col*cell*.09)*perspective;
          size=cell*.94*perspective;
          depth=1-col/cols;
          skew=-19;
          tilt=-5;
        }else if(mode==='sheet'){
          // Each print develops near the centre, then curls out of the frame.
          const t=mod(i/count+phase/count,1);
          const a=i*2.39996+t*.68+pan;
          const radius=.07+.65*t*(.65+.35*t);
          left=Math.cos(a)*w*radius;
          top=Math.sin(a)*h*radius;
          size=unit*(.105+.32*t);
          tilt=Math.sin(i*31)*11;
          depth=t;
          opacity=clamp(t*9)*clamp((1-t)*9);
        }else if(mode==='infinite'){
          // Stagger the depth of adjacent cells so each plane has a foreground print.
          const row=Math.floor(i/6),col=i%6;
          const t=mod((col*2+row*3)/7+phase/18,1);
          const zoom=.89+t*.61;
          const px=mod((col+.5+.19*Math.sin(i*17))/6+pan/(w*1.72),1)-.5;
          const py=mod((row+.5+.18*Math.cos(i*13))/6+lift/(h*1.72),1)-.5;
          left=px*w*1.72*zoom;
          top=py*h*1.72*zoom;
          size=unit*(.115+.245*t);
          opacity=clamp(t*8)*clamp((1-t)*7)*(.32+.68*t);
          depth=t;
        }else{
          // A figure eight alternates between an overview and a close pass.
          const a=(i-phase)*tau/count;
          depth=(1+Math.cos(a))/2;
          const zoom=1+tour*1.9;
          left=Math.sin(a)*w*.41*zoom;
          top=Math.sin(a*2)*h*.24*zoom;
          size=unit*(.092+.125*depth)*(1+tour*1.45);
          opacity=(.32+.68*depth)*(1-tour*(1-depth));
          skew=Math.sin(a)*32;
          tilt=Math.cos(a*2)*-7;
        }
        const width=mode==='wall'?size*(size/(cell*.94)):size*Math.min(1,ratio);
        card.style.width=width+'px';
        card.style.height=(mode==='wall'?size*.74:width/ratio)+'px';
        card.style.transform=`translate(-50%,-50%) translate3d(${left}px,${top}px,0) perspective(1000px) rotateY(${skew}deg) rotateZ(${tilt}deg)`;
        card.style.opacity=String(i===hover?1:opacity);
        card.style.zIndex=String(i===hover?2000:Math.round(depth*1000));
        card.style.pointerEvents=opacity<.12?'none':'auto';
      });
    }
    function tick(now:number){
      frame=0;
      if(viewing.current)return;
      const dt=Math.min(.05,(now-last)/1000);
      last=now;
      const auto=!stopped.current && !reduced.matches && hover<0 && pointer<0;
      if(auto) clock+=dt;
      const rate=mode==='wall' ? .29 : mode==='ribbon' ? .66 : 1.04;
      velocity+=((auto?rate:0)-velocity)*(1-Math.exp(-dt*6));
      phase+=velocity*dt;
      if(pointer<0){
        const ease=reduced.matches?1:1-Math.exp(-dt*10);
        phase+=dx*ease;
        dx*=1-ease;
      }
      draw();
      if(auto || Math.abs(velocity)+Math.abs(dx)>.001) wake();
    }
    function wake(){
      if(active && !frame)frame=requestAnimationFrame(tick);
    }
    resume.current=wake;
    const resize=new ResizeObserver(()=>{
      w=root.clientWidth;h=root.clientHeight;
      unit=Math.min(w,h*1.25);
      draw();
    });
    resize.observe(root);
    function down(e:PointerEvent){
      if(!e.isPrimary || e.button!==0)return;
      pointer=e.pointerId;
      x=e.clientX;y=e.clientY;
      dx=velocity=0;
      dragged.current=false;
      (e.target as HTMLElement).setPointerCapture(pointer);
    }
    function move(e:PointerEvent){
      if(pointer!==e.pointerId)return;
      const mx=e.clientX-x,my=e.clientY-y;
      if(!dragged.current && Math.hypot(mx,my)<5)return;
      dragged.current=true;hover=-1;
      if(mode==='infinite'){
        pan+=mx;lift+=my;
      }else if(mode==='sheet'){
        pan+=mx/unit*2;
        phase-=my/unit*9;
      }else{
        const distance=mode==='wall'||Math.abs(mx)>Math.abs(my)?mx:my;
        phase-=distance/unit*4;
      }
      x=e.clientX;y=e.clientY;
      wake();
    }
    function end(e:PointerEvent){
      if(e.pointerId!==pointer)return;
      pointer=-1;
      wake();
    }
    function over(e:PointerEvent){
      if(e.pointerType!=='mouse'||pointer>=0)return;
      hover=cards.indexOf(e.target as HTMLButtonElement);
      wake();
    }
    function leave(){hover=-1;wake()}
    function wheel(e:WheelEvent){
      if(e.ctrlKey)return;
      e.preventDefault();
      dx+=Math.max(-2,Math.min(2,(e.deltaY||e.deltaX)*.006));
      hover=-1;
      wake();
    }
    function key(e:KeyboardEvent){
      if(e.key==='Enter'){
        e.preventDefault();
        const closest=cards.reduce((best,c,i)=>{
          const r=c.getBoundingClientRect();
          const dist=Math.hypot(r.left+r.width/2-w/2,r.top+r.height/2-h/2);
          return Number(c.style.opacity)>.2 && dist<best.dist?{i,dist}:best;
        },{i:0,dist:Infinity});
        openPhoto.current(closest.i%items.length,cards[closest.i]);
      }
      if(!e.key.startsWith('Arrow'))return;
      e.preventDefault();
      const next=e.key==='ArrowLeft'||e.key==='ArrowDown'?1:-1;
      if(mode==='infinite' && (e.key==='ArrowLeft'||e.key==='ArrowRight'))pan+=next*w*.18;
      else dx+=next;
      wake();
    }
    function visibility(){active=!document.hidden;wake()}
    document.addEventListener('visibilitychange',visibility);
    reduced.addEventListener('change',wake);
    root.addEventListener('pointerdown',down);
    root.addEventListener('pointermove',move);
    root.addEventListener('lostpointercapture',end);
    root.addEventListener('pointerover',over);
    root.addEventListener('pointerleave',leave);
    root.addEventListener('wheel',wheel,{passive:false});
    root.addEventListener('keydown',key);
    wake();
    return ()=>{
      active=false;
      cancelAnimationFrame(frame);
      resize.disconnect();
      document.removeEventListener('visibilitychange',visibility);
      reduced.removeEventListener('change',wake);
      root.removeEventListener('pointerdown',down);
      root.removeEventListener('pointermove',move);
      root.removeEventListener('lostpointercapture',end);
      root.removeEventListener('pointerover',over);
      root.removeEventListener('pointerleave',leave);
      root.removeEventListener('wheel',wheel);
      root.removeEventListener('keydown',key);
    };
  },[items,mode,count]);
  useEffect(()=>resume.current(),[paused,frozen]);
  return <div ref={stage} className={'photo-motion mode-'+mode} tabIndex={0} role="group"
    aria-label="استخدم الأسهم للتصفّح ومفتاح الإدخال لتكبير أقرب صورة">
    {Array.from({length:count},(_,i)=>{
      const index=i%items.length;
      return <button key={i} tabIndex={-1} onClick={e=>{
        if(!dragged.current || !e.detail)open(index,e.currentTarget);
      }}><img src={items[index].image} draggable={false} alt={items[index].title}/></button>;
    })}
  </div>;
}
