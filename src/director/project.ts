import {orbit,radians,setupForLook,type Setup} from './setup';

export const catalog = {
 camera:['كاميرا','Camera',.46,.32,.49],tripod:['حامل','Tripod',.7,1.5,.7],
 spot:['كشّاف','Spot',.34,.34,.42],box:['سوفت بوكس','Softbox',.9,.9,.42],tube:['أنبوب ضوء','Tube',.1,1.1,.1],bounce:['عاكس','Reflector',.85,1.3,.04],
 person:['شخص واقف','Standing',.69,1.9,.46],sitting:['شخص جالس','Seated',.86,1.89,1],
 chair:['كرسي','Chair',.86,1.43,.78],desk:['طاولة','Table',1.6,.74,.8],sofa:['أريكة','Sofa',2,.87,.88],plant:['نبتة','Plant',1.14,2,1.14],shelf:['مكتبة','Bookcase',1.39,2,.36],product:['عطر','Perfume',.28,.26,.28],
 mic:['ميكروفون','Mic',.22,.39,.2],boom:['ذراع صوت','Boom',1.6,2.1,.6],
 wall:['جدار','Wall',3,2.8,.12],door:['باب','Door',1,2.15,.17],window:['نافذة','Window',1.5,1.2,.18],screen:['خلفية','Backdrop',4,2.8,.06],green:['كروما','Green screen',5,3,.06]
} as const;
export type Kind=keyof typeof catalog;
export const kinds=Object.keys(catalog) as Kind[];
export const isLight=(kind:Kind)=>['spot','box','tube'].includes(kind);
export const directed=(kind:Kind)=>kind==='camera'||isLight(kind);
export const presets=['podcast','interview','product','reel','chroma','three','empty'] as const;
export const ratios=['16:9','9:16','3:2','4:3','1:1','2.39:1'];
export const uid=()=>crypto.randomUUID?.()??Math.random().toString(36).slice(2);
export function create(kind:Kind,x=0,z=0,name=''){
 const [, ,w,h,d]=catalog[kind];
 return {id:uid(),kind,name,x,z,y:kind==='camera'?1.45:isLight(kind)?2.25:kind==='window'?.9:0,
 w:Number(w),h:Number(h),d:Number(d),yaw:0,tilt:isLight(kind)?-24:0,locked:false,hidden:false,target:'',offset:0,seat:0,
 color:kind==='green'?'#19ba63':kind==='wall'?'#847a8d':isLight(kind)?'#ffffff':'#ab8c73',
 lens:40,sensor:36,sensorH:24,ratio:'16:9',power:75,kelvin:5500,spread:62,soft:65,mask:0,rotation:0};
}
export type Node3=ReturnType<typeof create>;
export type Scene={id:string;name:string;notes:string;width:number;depth:number;height:number;closed:boolean;background:string;active:string;nodes:Node3[]};
export type Project={version:2;title:string;current:string;scenes:Scene[]};
export function frame(c:Node3){
 const [a,b]=c.ratio.split(':').map(Number),aspect=a/b;
 // Largest centered crop of the chosen sensor. Portrait turns the camera body.
 const sw=aspect<1?c.sensorH:c.sensor,sh=aspect<1?c.sensor:c.sensorH;
 const width=Math.min(sw,sh*aspect),height=width/aspect;
 return {aspect,width,height,hfov:2*Math.atan(width/(2*c.lens)),vfov:2*Math.atan(height/(2*c.lens))};
}
export function aim(n:Node3,s:Scene){
 const t=s.nodes.find(o=>o.id===n.target&&o.id!==n.id);
 const dx=t?t.x-n.x:0,dz=t?t.z-n.z:0;
 const dy=t?t.y+(directed(t.kind)?0:t.h/2)+n.offset-n.y:0;
 const yaw=t?Math.atan2(dx,-dz):radians(n.yaw),pitch=t?Math.atan2(dy,Math.hypot(dx,dz)):radians(n.tilt);
 return {yaw,pitch,distance:Math.hypot(dx,dz,dy),dir:[Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)] as const};
}
export function activeCamera(s:Scene){
 const cams=s.nodes.filter(n=>n.kind==='camera'&&!n.hidden);
 return cams.find(n=>n.id===s.active)??cams[0];
}
export function template(type:string,name:string):Scene {
 const nodes:Node3[]=[];
 function add(kind:Kind,x:number,z:number,extra:Partial<Node3>={}){
  const n={...create(kind,x,z),...extra};nodes.push(n);return n;
 }
 const s:Scene={id:uid(),name,notes:'',width:8,depth:8,height:3.2,closed:false,background:'#655474',active:'',nodes};
 const cam=add('camera',0,3.55,{name:'CAM A',lens:32,tilt:-8});s.active=cam.id;
 if(type==='empty')return s;
 const pair=type==='podcast',seated=pair||type==='interview';
 const subject=add(seated?'sitting':'person',pair?-.94:0,0,{yaw:pair?-50:0});
 let fillTarget=subject;
 if(type==='product'){
  nodes.pop();add('desk',0,0);
  Object.assign(subject,create('product'),{y:.74,w:.58,d:.58,h:.53}); nodes.push(subject);
  Object.assign(cam,{lens:80,z:2.72,y:1.18});
 }else if(pair){
  const guest=add('sitting',.94,0,{yaw:50});fillTarget=guest;
  add('desk',0,.66,{w:2.6,d:.48});
  for(const x of [-.7,.7])add('mic',x,.53,{y:.74});
  add('camera',-2.5,2.48,{target:guest.id,lens:50,name:'CAM B',offset:.32});
  add('camera',2.5,2.48,{target:subject.id,lens:50,name:'CAM C',offset:.32});
  Object.assign(cam,{lens:30,tilt:-7});
 }else if(type==='interview'){
  add('plant',-1.6,-1);add('shelf',1.58,-1.62);
  add('camera',2.6,2.5,{target:subject.id,lens:60,name:'CAM B',offset:.39});
 }else if(type==='reel')Object.assign(cam,{ratio:'9:16',lens:50,z:3.25});
 if(!pair)Object.assign(cam,{target:subject.id,offset:seated?.04:type==='product'?-.02:0});
 if(type==='chroma')s.background='#14c34e';
 add(type==='chroma'?'green':'screen',0,-2.8,{w:type==='chroma'?8:7.8,h:3.2,color:type==='chroma'?'#14c34e':'#625176'});
 for(const [x,z,power,color] of [[-2.35,1.65,90,'#ffe0bb'],[2.45,1.45,53,'#bfdaff'],[.82,-1.8,65,'#ffc6eb']] as const){
  add(z<0?'spot':'box',x,z,{target:x>0?fillTarget.id:subject.id,power,color,y:z<0?2.75:2.25,spread:pair?88:65,offset:seated?.25:0});
 }
 return s;
}
export function project(s:Scene,title:string):Project{return {version:2,current:s.id,title,scenes:[s]}}
export const storageKey='simah.director.project.v2';
export const legacyKey='simah.director.plan.v1';
// Keep the person and the seat at the same physical scale when swapping models.
export function seatSize(kind:Kind,seat:number){
 const [w,h,d]=(kind==='sitting'
  ? [[.86,1.89,1],[.78,1.59,.92],[.94,1.58,1.04],[.78,1.58,.92],[.82,1.58,1]]
  : [[.86,1.43,.78],[.68,1.07,.61],[.94,1.05,.79],[.65,.44,.65],[.82,1.26,.78]])[seat];
 return {seat,w,h,d};
}
export function legacy(old:Setup,name:string):Scene{
 const s=template('empty',name);
 s.width=s.depth=12;s.height=7;s.background=old.background;
 const c=old.camera,[x,y,z]=orbit(c.angle,c.height,5.15);
 Object.assign(s.nodes[0],{x,y:y+c.focus/100,z,yaw:-c.angle,tilt:-c.height,lens:20.25*c.zoom/100/(2*Math.tan(radians(14.5)))});
 const types:Kind[]=['product','chair','person','sitting','plant','shelf'];
 for(const item of old.items){
  if(!types[item.kind])throw Error();
  const el=create(types[item.kind],item.x,item.z);
  const k=item.size/100;
  if(el.kind==='chair'||el.kind==='sitting')Object.assign(el,seatSize(el.kind,item.seat??0));
  if(el.kind==='product')Object.assign(el,{w:2.168,h:1.965,d:2.168});
  if(el.kind==='person')Object.assign(el,{w:.776,h:1.894,d:.45});
  if(el.kind==='plant')Object.assign(el,{w:1.121,h:1.97,d:1.184});
  if(el.kind==='shelf')el.w=1.415;
  Object.assign(el,{name:item.name,yaw:-item.turn,w:el.w*k,h:el.h*k,d:el.d*k});s.nodes.push(el);
 }
 for(const l of old.lights){
  const [x,y,z]=orbit(l.angle,l.height,3.8);
  const dx=(l.aim??0)-x;
  s.nodes.push({...create('spot',x,z),name:l.name??'',y:y+1,yaw:Math.atan2(dx,z)*180/Math.PI,tilt:-Math.atan2(y,Math.hypot(dx,z))*180/Math.PI,power:+(l.power*.94).toFixed(2),color:l.color,mask:l.mask??0,rotation:l.rotation??0,spread:l.mask?55:78,soft:l.mask?22:92});
 }
 return s;
}
export function decode(raw:string):Project{
 if(raw.length>12000000)throw Error();
 const p=JSON.parse(raw);
 if(p?.version!==2||!Array.isArray(p.scenes)||!p.scenes.length||p.scenes.length>100)throw Error();
 const str=(v:unknown,max=120)=>{if(typeof v!=='string'||v.length>max)throw Error();return v};
 const num=(v:number,lo:number,hi:number)=>{if(!Number.isFinite(v)||v<lo||v>hi)throw Error();return v};
 const color=(v:string)=>{if(!/^#[a-f0-9]{6}$/i.test(str(v)))throw Error();return v};
 const scenes:Scene[]=p.scenes.map((s:Scene)=>{
  if(typeof s.closed!=='boolean'||!Array.isArray(s.nodes)||s.nodes.length>100||s.nodes.filter(n=>isLight(n.kind)).length>5)throw Error();
  const nodes=s.nodes.map(o=>{
   if(!kinds.includes(o.kind)||!ratios.includes(o.ratio))throw Error();
   const n=create(o.kind);
   for(const k of Object.keys(n) as (keyof Node3)[]){
    const val=o[k];
    if(typeof val!==typeof n[k])throw Error();
    if(typeof val==='number')num(val,-10000,10000);
    if(typeof val==='string')str(val);
    Object.assign(n,{[k]:val});
   }
   color(n.color);
   for(const d of [n.w,n.h,n.d])num(d,.001,100);
   for(const v of [n.lens,n.sensor,n.sensorH])num(v,1,1000);
   num(n.spread,1,175);num(n.kelvin,1000,15000);num(n.soft,0,100);num(n.power,0,500);
   if(!Number.isInteger(n.seat)||!Number.isInteger(n.mask)||!n.id)throw Error();
   num(n.seat,0,4);num(n.mask,0,3);
   return n;
  });
  if(nodes.some(n=>n.target&&(n.target===n.id||!nodes.some(o=>o.id===n.target))))throw Error();
  if(new Set(nodes.map(n=>n.id)).size!==nodes.length||!s.id)throw Error();
  return {id:str(s.id),name:str(s.name),notes:str(s.notes,5000),width:num(s.width,2,50),depth:num(s.depth,2,50),height:num(s.height,1,15),background:color(s.background),active:str(s.active),closed:!!s.closed,nodes};
 });
 if(!scenes.some(s=>s.id===p.current)||new Set(scenes.map(s=>s.id)).size!==scenes.length)throw Error();
 return {version:2,title:str(p.title),current:p.current,scenes};
}
export function start(en:boolean){
 const look=new URLSearchParams(location.search).get('look');
 const title=en?'Studio project':'مشروع الاستوديو';
 try{
  const raw=localStorage.getItem(storageKey);
  const saved=raw?decode(raw):null;
  if(look && ['cinematic','sunset','neon','daylight'].includes(look)){
   const scene=legacy(setupForLook(look),look);
   if(saved){
    const same=saved.scenes.find(s=>s.name===look);
    return same?{...saved,current:same.id}:saved.scenes.length<100?{...saved,current:scene.id,scenes:[...saved.scenes,scene]}:saved;
   }
   return project(scene,title);
  }
  if(saved)return saved;
  const old=localStorage.getItem(legacyKey);
  if(old)return decode(JSON.stringify(project(legacy(JSON.parse(old),en?'Previous plan':'الخطة السابقة'),title)));
 }catch{/* Leave the original intact until an explicit edit. */}
 return project(template('interview',en?'Interview':'مقابلة'),title);
}
