import {useState,type ReactNode} from 'react';
import {Copy,Lock,Unlock,Eye,EyeOff,Trash2} from 'lucide-react';
import {aim,catalog,directed,frame,isLight,ratios,seatSize,type Scene,type Node3} from './project';
import {label} from './plan';

import {seats,masks} from './setup';

export function Field({title,children}:{title:string;children:ReactNode}){
 return <label className="dp-field"><span>{title}</span>{children}</label>
}
export function NumberBox({title,value,min,max,step=.01,change,slider=false,commit=false}:{
 title:string;value:number;min:number;max:number;step?:number;change:(n:number)=>void;slider?:boolean;commit?:boolean
}){
 const [draft,set]=useState<string>();
 return <div className="dp-field"><span>{title}</span>
 <input aria-label={title} dir="ltr" type="number" step={step} min={min} max={max} value={draft??+value.toFixed(3)}
 onChange={e=>{
  set(e.target.value);
  const v=e.target.valueAsNumber;
  if(!commit&&v>=min&&v<=max)change(v)
 }}
 onBlur={e=>{
  const v=e.target.valueAsNumber;
  if(commit&&v>=min&&v<=max&&v!==value)change(v);
  set(undefined);
 }} onKeyDown={e=>{if(e.key==='Enter')e.currentTarget.blur()}}/>
 {slider&&<input dir="ltr" aria-label={title} type="range" min={min} max={max} step={step} value={value} onChange={e=>change(e.target.valueAsNumber)}/>}</div>
}
export function Inspector({n,s,en,edit,remove,clone}:{
 n:Node3;s:Scene;en:boolean;edit:(patch:Partial<Node3>)=>void;remove:()=>void;clone:()=>void
}){
 const t=(ar:string,eng:string)=>en?eng:ar;
 const light=isLight(n.kind),cam=n.kind==='camera',orient=directed(n.kind);
 const num=(key:keyof Node3,title:string,min:number,max:number,step=.01,slider=false)=>
  <NumberBox {...{title,min,max,step,slider}} value={n[key] as number} change={v=>edit({[key]:v})}/>;
 const list=(key:'mask'|'seat',title:string,ar:string[],eng:string[])=><Field title={title}>
  <select value={n[key]} onChange={e=>edit(key==='seat'?seatSize(n.kind,+e.target.value):{mask:+e.target.value})}>
   {(en?eng:ar).map((v,i)=><option key={i} value={i}>{v}</option>)}
  </select>
 </Field>;
 const stops=(key:'lens'|'kelvin',values:number[])=><div className="dp-pills" dir="ltr">{values.map(v=>
  <button key={v} aria-pressed={n[key]===v} onClick={()=>edit({[key]:v})}>{v}</button>)}</div>;
 const a=aim(n,s);
 const sensors=[['Full frame',36,24],['APS-C',23.5,15.6],['MFT',17.3,13]] as const;
 return <>
 <div className="dp-row dp-actions">
  <input aria-label={t('اسم العنصر','Object name')} maxLength={100} value={n.name} disabled={n.locked}
   placeholder={catalog[n.kind][en?1:0]} onChange={e=>edit({name:e.target.value})}/>
  <button title={t('قفل أو تحرير','Toggle lock')} aria-pressed={n.locked} onClick={()=>edit({locked:!n.locked})}>{n.locked?<Lock/>:<Unlock/>}</button>
  <button disabled={n.locked} title={t('إظهار أو إخفاء','Toggle visibility')} aria-pressed={n.hidden} onClick={()=>edit({hidden:!n.hidden})}>{n.hidden?<EyeOff/>:<Eye/>}</button>
  <button title={t('تكرار','Duplicate')} onClick={clone}><Copy/></button>
  <button title={t('حذف','Delete')} disabled={n.locked} onClick={remove}><Trash2/></button>
 </div>
 {n.hidden&&<p>{t('مخفي من المشهد والتصدير','Hidden from scene and exports')}</p>}
 {n.locked&&<p>{t('حرّر القفل لتعديل العنصر','Unlock this object to edit it')}</p>}
 <fieldset disabled={n.locked}>
 {cam&&<>
  {num('lens',t('العدسة (مم)','Lens (mm)'),5,600,1,true)}
  {stops('lens',[24,35,50,85])}
  <Field title={t('نسبة الكادر','Aspect ratio')}><select dir="ltr" value={n.ratio} onChange={e=>edit({ratio:e.target.value})}>{ratios.map(r=><option key={r}>{r}</option>)}</select></Field>
 </>}
 {light&&<>
  {num('power',t('الشدة (كانديلا)','Intensity (cd)'),0,500,1,true)}
  {num('kelvin',t('الحرارة (كلفن)','Temperature (K)'),1000,15000,50,true)}
  {stops('kelvin',[3200,4300,5600])}
 </>}
 {orient&&<>
  <Field title={t('توجيه نحو','Aim at')}><select value={n.target} onChange={e=>edit({target:e.target.value,yaw:a.yaw*180/Math.PI,tilt:a.pitch*180/Math.PI,offset:0})}>
   <option value="">{t('يدوي','Manual')}</option>
   {s.nodes.map((o,i)=>o.id!==n.id&&<option key={o.id} value={o.id}>{i+1} · {label(o,en)}</option>)}
  </select></Field>
  {n.target?<>{num('offset',t('إزاحة الهدف (م)','Target offset (m)'),-10,10,.05,true)}
   <p>{t('المسافة','Distance')} · <bdi dir="ltr">{a.distance.toFixed(2)} m</bdi></p>
  </>:num('tilt',t('الميل °','Tilt °'),-90,90,1,true)}
  {num('y',t('الارتفاع (م)','Height (m)'),0,30,.05)}
 </>}
 {!n.target&&num('yaw',t('الدوران °','Rotation °'),-180,180,1,true)}
 {light&&<>
  {num('spread',t('الانتشار °','Beam °'),1,175,1,true)}
  {num('soft',t('النعومة %','Softness %'),0,100,1,true)}
  {list('mask',t('قناع','Gobo'),masks,['None','Window','Blinds','Arch'])}
  {!!n.mask&&num('rotation',t('دوران القناع','Gobo °'),-180,180,1,true)}
 </>}
 {cam&&<>
  <h3>{t('المستشعر','Sensor')}</h3>
  <div className="dp-pills dp-sensors" dir="ltr">{sensors.map(([name,sensor,sensorH])=>
   <button key={name} aria-pressed={n.sensor===sensor&&n.sensorH===sensorH} onClick={()=>edit({sensor,sensorH})}>{name}</button>)}</div>
  {num('sensor',t('العرض (مم)','Width (mm)'),2,100)}
  {num('sensorH',t('الطول (مم)','Height (mm)'),2,100)}
  <p>{t('المجال الأفقي','Horizontal FOV')} · {(frame(n).hfov*180/Math.PI).toFixed(1)}°</p>
 </>}
 {(light||['wall','door','screen','green','desk','sofa','bounce'].includes(n.kind))&&<Field title={t('اللون','Color')}><input type="color" value={n.color} onChange={e=>edit({color:e.target.value})}/></Field>}
 {['chair','sitting'].includes(n.kind)&&list('seat',t('المقعد','Seat'),seats,['Director','Wood','Velvet','Stool','Office'])}
 <h3>{t('الموقع والأبعاد بالمتر','Placement and size in metres')}</h3>
 {num('x','X',-50,50)}{num('z','Z',-50,50)}{!orient&&num('y',t('الارتفاع عن الأرض','Elevation'),0,30)}
 {num('w',t('العرض','Width'),.01,50)}{num('h',t('الطول','Height'),.01,50)}{num('d',t('العمق','Depth'),.01,50)}
 </fieldset></>
}
