import {siteUrl} from '../sitePath';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Armchair, ArrowLeft, Camera, Check, Download, Grid3X3, LampDesk, Layers, Lightbulb, Move, Orbit, Pipette, RotateCcw, Plus, UserRound, X } from 'lucide-react';
import logo from '../assets/logos/simah-studio.svg?no-inline';
import { directorPage } from '../config/pages';
import { seats, makeItem, maxLights, masks, type Item, backdrops, clamp, initial, lightNames, looks, planAngle, radians, startCamera, subjects, wrap, type Light, type Setup } from './setup';
import { createStage } from './stage';
import './director.css';

const sections = ['العناصر','الإضاءة','الكاميرا','الخلفية'];
const sectionIcons = [UserRound,Lightbulb,Camera,Layers];
const colors=['#ffffff','#ffe0ad','#ffa456','#ff807a','#ff80cf','#bd9cff','#98c8ff','#41eaff'];

function Slider({label,value,min,max,unit='°',change}: {
  label:string;value:number;min:number;max:number;unit?:string;change:(n:number)=>void;
}) {
  const ratio=(value-min)/(max-min)*100+'%';
  return <label className="dc-slider">
    <span>{label}</span><bdi dir="ltr">{value}{unit}</bdi>
    <input dir="ltr" type="range" min={min} max={max} value={value}
      aria-label={label} aria-valuetext={value+unit} onChange={e=>change(e.currentTarget.valueAsNumber)}
      style={{background:'linear-gradient(to right, var(--gold) '+ratio+', #423945 '+ratio+')'}}/>
  </label>;
}

function CustomColor({label,value,change}:{label:string;value:string;change:(v:string)=>void}) {
  return <label className="dc-custom" title={label}>
    <Pipette size={17}/><input aria-label={label} value={value} type="color" onChange={e=>change(e.currentTarget.value)}/>
  </label>;
}

function Lighting({setup,setLights}:{setup:Setup;setLights:(v:Light[])=>void}) {
  const [selected,select]=useState(0);
  const {lights,camera}=setup;
  const active=Math.max(0,Math.min(selected,lights.length-1));
  const light=lights[active];
  const add=<button className="dc-add" disabled={lights.length>=maxLights} onClick={()=>{
    select(lights.length);
    setLights([...lights,{angle:wrap(30+lights.length*87),height:22,power:75,color:'#ffffff'}]);
  }}>＋ إضافة ضوء ({lights.length}/{maxLights})</button>;
  if(!light) return <>{add}<p className="dc-tip">لا توجد أضواء موجّهة. أضف ضوءاً أو اختر إعداداً جاهزاً.</p></>;
  function edit(patch:Partial<Light>,index=active){
    setLights(lights.map((l,i)=>i===index?{...l,...patch}:l));
  }
  function drag(e:PointerEvent<HTMLButtonElement>,i:number) {
    if(!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const rect=e.currentTarget.parentElement!.getBoundingClientRect();
    const x=e.clientX-rect.left-rect.width/2,y=e.clientY-rect.top-rect.height/2;
    if(Math.hypot(x,y)>12) edit({angle:planAngle(x,y)},i);
  }
  function position(angle:number,radius:number) {
    return {left:50+radius*Math.sin(radians(angle))+'%',top:50+radius*Math.cos(radians(angle))+'%'};
  }
  return <>
    <div className="dc-row">{add}<button onClick={()=>setLights(lights.filter((_,i)=>i!==active))}>حذف الضوء</button></div>
    <div className="dc-map">
      <div className="dc-lamps">{lights.map((l,i)=>
        <button key={i} aria-pressed={i===active} onClick={()=>select(i)}>
          <span style={{background:l.color,opacity:l.power?1:.35}}>{i+1}</span> {l.name||lightNames[i]}
        </button>)}</div>
      <div className="dc-plan" dir="ltr" role="group" aria-label="توزيع الإضاءة من الأعلى">
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <circle cx="50" cy="50" r="36" fill="none" stroke="#ffffff40" strokeDasharray="2 2"/>
          <path d="M3 50H97M50 3V97" stroke="#ffffff17"/>
          {lights.map((l,i)=><path key={i} d="M50 86L41 49H59Z" fill={l.color} opacity={l.power ? (i===active ? .42 : .16) : 0} transform={'rotate('+(-l.angle)+' 50 50)'}/>)}
          <circle cx="50" cy="50" r="6" fill="#e1d8e6" stroke="#42334a" strokeWidth="2"/>
        </svg>
        <Camera size={16} style={position(camera.angle,46)} aria-hidden="true"/>
        {lights.map((l,i)=><button key={i} style={{...position(l.angle,36),zIndex:i===active?2:1}}
          aria-label={'تحريك ضوء '+lightNames[i]} aria-pressed={i===active}
          onClick={()=>select(i)} onPointerDown={e=>{select(i);e.currentTarget.setPointerCapture(e.pointerId);}}
          onPointerMove={e=>drag(e,i)} onKeyDown={e=>{
            if(['ArrowRight','ArrowLeft'].includes(e.key)) {
              e.preventDefault();
              edit({angle:wrap(l.angle+(e.key==='ArrowRight'?5:-5))},i);
            }
          }}>
          <span style={{background:l.color}}>{i+1}</span>
        </button>)}
      </div>
    </div>
    <p className="dc-tip">اسحب الأرقام حول المجسّم لتوزيع الضوء.</p>
    <input className="dc-name" aria-label="اسم الضوء" maxLength={24} placeholder={lightNames[active]} value={light.name??''} onChange={e=>edit({name:e.target.value})}/>
    <div className="dc-color-label">لون الضوء <bdi dir="ltr">{light.color.toUpperCase()}</bdi></div>
    <div className="dc-colors">
      {colors.map(color=><button key={color} style={{background:color}} aria-label={'لون '+color}
        aria-pressed={light.color===color} onClick={()=>edit({color})}/>)}
      <CustomColor label="لون ضوء مخصّص" value={light.color} change={color=>edit({color})}/>
    </div>
    <label className="dc-field">قناع الضوء (غوبو)
      <select value={light.mask??0} onChange={e=>edit({mask:Number(e.target.value)})}>{masks.map((label,i)=><option value={i} key={label}>{label}</option>)}</select>
    </label>
    {!!light.mask && <Slider label="دوران القناع" min={-180} max={180} value={light.rotation??0} change={rotation=>edit({rotation})}/>}
    <Slider label="شدّة الضوء" min={0} max={150} value={light.power} unit="%" change={power=>edit({power})}/>
    <Slider label="الاتجاه" min={-180} max={180} value={light.angle} change={angle=>edit({angle})}/>
    <Slider label="توجيه الضوء أفقياً" min={-200} max={200} unit="" value={Math.round((light.aim??0)*100)} change={n=>edit({aim:n/100})}/>
    <Slider label="ارتفاع الضوء" min={0} max={85} value={light.height} change={height=>edit({height})}/>
  </>;
}

export default function Director() {
  const [setup,set]=useState(initial);
  const [tab,setTab]=useState(0);
  const [index,choose]=useState(0);
  const [notice,notify]=useState('');
  const key='simah.director.plan.v1';
  useEffect(()=>{
    if(!notice) return;
    const timer=setTimeout(()=>notify(''),3000);
    return ()=>clearTimeout(timer);
  },[notice]);
  function plan(save:boolean){
    try{
      if(save) localStorage.setItem(key,JSON.stringify(setup));
      else {
        const raw=localStorage.getItem(key);
        if(!raw){notify('ما في خطة محفوظة بعد.');return;}
        const data=JSON.parse(raw);
        if(!Array.isArray(data.items)||data.items.length>8||!Array.isArray(data.lights)||data.lights.length>maxLights||!data.camera||data.items.some((p:Item)=>!Number.isInteger(p.kind)||!subjects[p.kind]||!seats[p.seat??0])) throw Error();
        set(data);choose(0);
      }
      notify(save?'حُفظت الخطة على هذا المتصفّح.':'استعدت الخطة المحفوظة.');
    }catch{notify('تعذّر الوصول للخطة على هذا المتصفّح.');}
  }
  const [wide,setWide]=useState(false);
  const [grid,setGrid]=useState(false);
  const [shot,setShot]=useState('');
  const [error,setError]=useState('');
  const [ready,setReady]=useState(false);
  const dialog=useRef<HTMLDialogElement>(null);
  const canvas=useRef<HTMLCanvasElement>(null);
  const engine=useRef<ReturnType<typeof createStage> | null>(null);
  const drag=useRef<{x:number;y:number;camera:Setup['camera']} | null>(null);
  const {camera,items,background}=setup;
  const item=items[index];
  function update(data:Partial<Item>){
    patch({items:items.map((p,i)=>i===index?{...p,...data}:p)});
  }
  function addItem(kind:number){
    const next=makeItem(kind,items.length);
    for(let i=0;i<8;i++){
      const slot=makeItem(kind,i);
      if(!items.some(p=>Math.hypot(p.x-slot.x,p.z-slot.z)<.55)){
        next.x=slot.x;next.z=slot.z;break;
      }
    }
    choose(items.length);
    patch({items:[...items,next],camera:items.length===1 && camera.zoom===100 ? {...camera,zoom:68} : camera});
  }
  const tools=useRef<HTMLElement>(null);
  function resetPanelScroll(){if(tools.current) tools.current.scrollTop=0;}
  function patch(data:Partial<Setup>){set(prev=>({...prev,...data}));}
  function adjust(data:Partial<Setup['camera']>){patch({camera:{...camera,...data}});}
  useEffect(()=>{
    document.title=directorPage.title;
    const el=canvas.current!;
    function lost(){ setError('توقّف العرض الثلاثي الأبعاد. أعد تحميل الصفحة للمحاولة مجدداً.');setReady(false); }
    el.addEventListener('webglcontextlost',lost);
    try {
      engine.current=createStage(el);
      setReady(true);
    } catch {
      setError('يحتاج الاستوديو إلى WebGL 2. جرّب متصفّحاً حديثاً مع تسريع الرسوميات.');
    }
    return ()=>{el.removeEventListener('webglcontextlost',lost);engine.current?.dispose();engine.current=null;};
  },[]);
  useEffect(()=>{engine.current?.update(setup,wide);},[setup,wide]);

  function move(e:PointerEvent<HTMLCanvasElement>) {
    if(!drag.current || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const from=drag.current;
    adjust({
      angle:wrap(Math.round(from.camera.angle-(e.clientX-from.x)*.5)),
      height:clamp(Math.round(from.camera.height+(e.clientY-from.y)*.3),0,65),
    });
  }
  function capture(){
    if(!ready || !engine.current) return;
    try {
      setShot(engine.current.capture());
      setError('');
      dialog.current?.showModal();
    } catch { setError('تعذّر حفظ اللقطة. جرّب التصوير مجدداً.'); }
  }
  return <main className="dc" dir="rtl">
    <header>
      <a href={siteUrl('/photography/')}><img src={logo} alt="استوديو سِمة"/></a>
      <h1 className="ar-heading">كرسي المخرج</h1>
      <button className="dc-reset" title="إعادة الضبط" aria-label="إعادة الضبط" onClick={()=>{set(initial);choose(0);notify("");setWide(false);setGrid(false);setTab(0);}}>
        <RotateCcw size={17}/><span>إعادة الضبط</span>
      </button>
      <a className="dc-back" href={siteUrl('/photography/')}>تصويرنا <ArrowLeft size={18}/></a>
    </header>
    <div className="dc-workspace">
      <section className="dc-main" aria-label="معاينة المشهد">
        <div className="dc-toolbar">
          <div className="dc-segments">{['العدسة','الاستوديو'].map((name,i)=>
            <button key={name} onClick={()=>setWide(!!i)} aria-pressed={wide===!!i}>
              {i?<LampDesk size={17}/>:<Camera size={17}/>}{name}
            </button>)}</div>
          <div className="dc-readout" dir="ltr"><Orbit size={16}/> {camera.angle}° <span/> {camera.zoom}%</div>
          <button title="شبكة التكوين" aria-label="شبكة التكوين" aria-pressed={grid} className="dc-icon" onClick={()=>setGrid(!grid)}><Grid3X3 size={18}/></button>
        </div>
        <div className="dc-finder">
          <canvas ref={canvas} aria-label={'معاينة ثلاثية الأبعاد، '+items.map(p=>p.name).join('، ')} onPointerDown={e=>{
            if(!e.isPrimary) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current={x:e.clientX,y:e.clientY,camera};
          }} onPointerMove={move} onLostPointerCapture={()=>drag.current=null}/>
          {grid && <div className="dc-grid"/>}
          <div className="dc-corners"><i/><i/><i/><i/></div>
          {ready && <span className="dc-live" dir="ltr">LIVE</span>}
          {!error && <span className="dc-hint"><Move size={15}/>اسحب لتغيير زاوية الكاميرا</span>}
          {error && <p role="alert">{error}</p>}
        </div>
        <div className="dc-actions">
          <div className="dc-subjects">
            <button onClick={()=>plan(true)}>حفظ الخطة</button>
            <button onClick={()=>plan(false)}>استعادة الخطة</button>
          </div>
          <button className="dc-shoot" disabled={!ready} onClick={capture}><Camera size={22}/>التقط صورة</button>
          {shot && <button className="dc-last" aria-label="عرض آخر لقطة" onClick={()=>dialog.current?.showModal()}><img src={shot} alt=""/></button>}
        </div>
        {notice && <button className="dc-notice" onClick={()=>notify('')}><span role="status">{notice}</span> ×</button>}
      </section>
      <aside ref={tools} className="dc-side" aria-label="أدوات التصوير">
        <div className="dc-tabs">{sections.map((s,i)=>{
          const Icon=sectionIcons[i];
          return <button key={s} aria-pressed={tab===i} onClick={()=>{setTab(i);resetPanelScroll();}}><Icon size={18}/>{s}</button>;
        })}</div>
        <div className="dc-tools">
          {tab===0 && <>
            <h2>أضف إلى المشهد</h2>
            <div className="dc-angles">{subjects.map((s,i)=>
              <button key={s} disabled={items.length>=8} onClick={()=>addItem(i)}><Plus size={14}/>{s}</button>)}</div>
            <div className="dc-row">
              <button onClick={()=>{patch({items:[makeItem(2,0)],camera:startCamera});choose(0);}}>شخص واقف فقط</button>
              <button onClick={()=>{patch({items:[makeItem(3,0)],camera:startCamera});choose(0);}}>شخص جالس فقط</button>
            </div>
            <div className="dc-row">عناصر المشهد ({items.length}/8)
              <button onClick={()=>{patch({items:[makeItem(3,0),makeItem(4,1),{...makeItem(5,2),z:-1.45}],camera:{...startCamera,angle:0,zoom:66}});choose(0);}}>مشهد مقابلة جاهز</button>
            </div>
            <div className="dc-list">{items.map((p,i)=><button key={i} aria-pressed={i===index} onClick={()=>choose(i)}>{i+1} · {p.name||subjects[p.kind]}</button>)}</div>
            {item && <>
              <label>اسم العنصر<input className="dc-name" maxLength={36} value={item.name} placeholder={subjects[item.kind]} onChange={e=>update({name:e.target.value})}/></label>
              {(item.kind===2 || item.kind===3) && <div className="dc-list dc-pose">
                {[2,3].map(kind=><button key={kind} aria-pressed={kind===item.kind} onClick={()=>{
                  const name=item.name.startsWith(subjects[item.kind]+' ')?item.name.replace(subjects[item.kind],subjects[kind]):item.name;
                  update({kind,name});
                }}>{subjects[kind]}</button>)}
              </div>}
              {(item.kind===1||item.kind===3) && <label className="dc-field">نوع الكرسي
                <select value={item.seat??0} onChange={e=>{
                  const seat=Number(e.target.value);
                  const prev=seats[item.seat??0];
                  const name=item.kind===1 && item.name.startsWith(prev+' ')?item.name.replace(prev,seats[seat]):item.name;
                  update({seat,name});
                }}>{seats.map((name,i)=><option key={name} value={i}>{name}</option>)}</select>
              </label>}
              <div className="dc-floor" dir="ltr" aria-label="مخطط من الأعلى">
                {items.map((p,i)=><button key={i} aria-pressed={i===index} title={p.name}
                  aria-label={p.name||subjects[p.kind]} style={{left:(50+p.x*20)+'%',top:(50+p.z*22)+'%',zIndex:i===index?1:0}}
                  onClick={()=>choose(i)} onPointerDown={e=>{choose(i);e.currentTarget.setPointerCapture(e.pointerId);}}
                  onPointerMove={e=>{
                    if(!e.currentTarget.hasPointerCapture(e.pointerId)) return;
                    const rect=e.currentTarget.parentElement!.getBoundingClientRect();
                    const x=clamp(Math.round(((e.clientX-rect.left)/rect.width-.5)*500),-210,210)/100;
                    const z=clamp(Math.round(((e.clientY-rect.top)/rect.height-.5)*10000/22),-180,180)/100;
                    patch({items:items.map((obj,j)=>j===i?{...obj,x,z}:obj)});
                  }}>{i+1}</button>)}
              </div>
              <p className="dc-tip">اسحب الأرقام لترتيب العناصر من الأعلى.</p>
              <Slider label="يمين ويسار" min={-210} max={210} unit="" value={Math.round(item.x*100)} change={v=>update({x:v/100})}/>
              <Slider label="خلف وأمام" min={-180} max={180} unit="" value={Math.round(item.z*100)} change={v=>update({z:v/100})}/>
              <Slider label="دوران العنصر" min={-180} max={180} value={item.turn} change={turn=>update({turn})}/>
              <Slider label="الحجم" min={15} max={150} unit="%" value={item.size} change={size=>update({size})}/>
              <div className="dc-row"><button onClick={()=>update({x:0,z:0})}>توسيط العنصر</button>
                <button onClick={()=>{patch({items:items.filter((_,i)=>i!==index)});choose(Math.max(0,index-1));}}>حذف العنصر</button></div>
            </>}
          </>}
          {tab===1 && <>
            <div className="dc-looks">{looks.map(look=>
              <button key={look.name} aria-pressed={setup.lights===look.lights && background===look.background}
                onClick={()=>patch({lights:look.lights,background:look.background})}>
                <span style={{background:'linear-gradient(125deg,'+look.lights.map(l=>l.color).join(',')+')'}}/>{look.name}
              </button>)}</div>
            <Lighting setup={setup} setLights={lights=>patch({lights})}/>
          </>}
          {tab===2 && <>
            <h2>زاوية التصوير</h2>
            <div className="dc-angles">{['أمامية','جانبية','علوية'].map((v,i)=>
              <button key={v} onClick={()=>adjust({angle:i===1?90:0,height:i===2?60:5})}>{v}</button>)}</div>
            <Slider label="الدوران" min={-180} max={180} value={camera.angle} change={angle=>adjust({angle})}/>
            <Slider label="ارتفاع الكاميرا" min={0} max={65} value={camera.height} change={height=>adjust({height})}/>
            <Slider label="التقريب" min={60} max={220} value={camera.zoom} unit="%" change={zoom=>adjust({zoom})}/>
            <Slider label="ارتفاع مركز الكادر" min={40} max={170} value={camera.focus} unit="%" change={focus=>adjust({focus})}/>
            <button className="dc-restore" onClick={()=>patch({camera:startCamera})}><RotateCcw size={16}/>استعادة زاوية البداية</button>
          </>}
          {tab===3 && <>
            <h2>لون الخلفية</h2>
            <div className="dc-backgrounds">{backdrops.map(([name,color])=>
              <button key={name} aria-pressed={background===color} onClick={()=>patch({background:color})}>
                <span style={{background:color}}>{background===color && <Check size={18}/>}</span>{name}
              </button>)}</div>
            <div className="dc-color-label">لون مخصّص <bdi dir="ltr">{background.toUpperCase()}</bdi>
              <CustomColor label="لون خلفية مخصّص" value={background} change={color=>patch({background:color})}/>
            </div>
            <p className="dc-tip">يتغيّر مظهر الخلفية بحسب لون الإضاءة وشدّتها.</p>
          </>}
        </div>
      </aside>
    </div>
    <dialog ref={dialog} aria-label="نتيجة التصوير" onClick={e=>{if(e.target===e.currentTarget) dialog.current?.close();}}>
      <div>
        <div className="dc-result"><h2>لقطتك</h2><button className="dc-icon" aria-label="إغلاق" onClick={()=>dialog.current?.close()}><X size={20}/></button></div>
        {shot && <img src={shot} alt="نتيجة التصوير من عدسة الاستوديو"/>}
        <div className="dc-result">
          <a className="dc-shoot" href={shot} download="simah-studio.png"><Download size={18}/>تنزيل الصورة</a>
          <button onClick={()=>dialog.current?.close()}>متابعة التصوير <ArrowLeft size={17}/></button>
        </div>
      </div>
    </dialog>
  </main>;
}
