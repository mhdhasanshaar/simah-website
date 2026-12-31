import {activeCamera,create,directed,isLight,uid,type Kind,type Node3,type Scene} from './project';
import {clamp,radians} from './setup';

export const fit=(v:number,extent:number)=>+clamp(v,-extent/2,extent/2).toFixed(2);
export const opening=(n:Node3)=>n.kind==='door'||n.kind==='window';

export function attach(n:Node3,s:Scene,x:number,z:number){
 if(s.width/2-Math.abs(x)<s.depth/2-Math.abs(z))
  return {x:Math.sign(x||1)*s.width/2,z:fit(z,Math.max(0,s.depth-n.w)),yaw:90};
 return {x:fit(x,Math.max(0,s.width-n.w)),z:Math.sign(z||-1)*s.depth/2,yaw:0};
}

export function resizeArea(s:Scene,axis:'width'|'depth'|'height',size:number){
 const next={...s,[axis]:size};
 if(axis==='height')return next;
 next.nodes=s.nodes.map(n=>{
  if(n.locked||!s.closed||!opening(n))return n;
  const depth=axis==='depth',v=depth?n.z:n.x;
  if(Math.abs(Math.abs(v)-s[axis]/2)>.01)return n;
  return {...n,[depth?'z':'x']:Math.sign(v)*size/2};
 });
 return next;
}

function radius(n:Node3){
 return directed(n.kind)?Math.max(.26,n.w/2):Math.min(1.35,Math.hypot(n.w,n.d)*.45);
}
function available(s:Scene,n:Node3,x:number,z:number){
 const r=radius(n);
 return !s.nodes.some(o=>!o.hidden && Math.hypot(x-o.x,z-o.z)<radius(o)+r+.06
  &&(directed(o.kind)||directed(n.kind)||o.y+o.h>n.y+.001&&o.y<n.y+n.h));
}
function cameraName(s:Scene){
 for(let i=0;;i++){
  const name='CAM '+(i<26?String.fromCharCode(i+65):i+1);
  if(!s.nodes.some(n=>n.name===name))return name;
 }
}
export function place(s:Scene,kind:Kind,selected?:Node3,point?:readonly number[],source?:Node3){
 const n=source?{...source,id:uid(),locked:false,hidden:false}:create(kind);
 if(kind==='camera')n.name=cameraName(s);
 else if(source?.name)n.name=source.name.slice(0,96)+' +';
 const activeTarget=activeCamera(s)?.target;
 const target=s.nodes.find(o=>o===selected&&!directed(o.kind)&&!o.hidden)
  ??s.nodes.find(o=>o.id===activeTarget&&!o.hidden)
  ??s.nodes.find(o=>['person','sitting','product'].includes(o.kind)&&!o.hidden);
 if(!source&&directed(kind)&&target){
  n.target=target.id;n.offset=target.kind==='sitting'?.15:0;
 }
 let x=0,z=0;
 if(source){x=source.x;z=source.z}
 else if(kind==='camera'){x=s.nodes.some(o=>o.kind===kind)?-s.width*.24:0;z=s.depth*.42}
 else if(isLight(kind)){x=-s.width*.28;z=s.depth*.21}
 else if(['screen','green','wall','shelf','door','window'].includes(kind))z=-s.depth*.42;
 else if(kind==='product'||kind==='mic'){
  const table=s.nodes.find(o=>o.kind==='desk'&&!o.hidden&&(!point||(
   Math.abs((point[0]-o.x)*Math.cos(radians(o.yaw))+(point[1]-o.z)*Math.sin(radians(o.yaw)))<=o.w/2&&
   Math.abs((point[1]-o.z)*Math.cos(radians(o.yaw))-(point[0]-o.x)*Math.sin(radians(o.yaw)))<=o.d/2)));
  if(table){x=table.x;z=table.z;n.y=+(table.y+table.h).toFixed(3)}
 }
 if(point)[x,z]=point;
 n.x=fit(x,s.width);n.z=fit(z,s.depth);
 const dock=s.closed&&opening(n);
 if(dock)Object.assign(n,attach(n,s,x,z));
 if(!point){
  // Search outwards from the intended spot. Dropping explicitly always wins.
  const step=Math.max(.24,radius(n)*.65);
  outer:for(let ring=0;ring<=16;ring++){
   const count=ring?12*ring:1;
   for(let i=0;i<count;i++){
    const a=2*Math.PI*i/count;
    const px=x+step*ring*Math.cos(a),pz=z-step*ring*Math.sin(a);
    if(Math.abs(px)>s.width/2||Math.abs(pz)>s.depth/2)continue;
    const p=dock?attach(n,s,px,pz):{x:fit(px,s.width),z:fit(pz,s.depth)};
    if(available(s,n,p.x,p.z)){Object.assign(n,p);break outer}
   }
  }
 }
 return n;
}
