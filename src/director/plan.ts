import {activeCamera,aim,directed,frame,isLight,catalog,type Scene,type Node3} from './project';
import {radians} from './setup';
export const label=(n:Node3,en:boolean)=>n.name||catalog[n.kind][en?1:0];
export const accent=(n:Node3)=>n.kind==='camera'?'#69dcd0':isLight(n.kind)?n.color:['person','sitting'].includes(n.kind)?'#f2c47e':'#c0addd';
export type Pan=readonly [number,number];
export function layout(w:number,h:number,s:Scene,zoom=1,pad=Math.min(w,h)<280?18:32,pan:Pan=[0,0]){
 // Keep equipment reachable when a smaller room is entered around an existing set.
 const visible=s.nodes.filter(n=>!n.hidden);
 const width=Math.max(s.width,...visible.map(n=>Math.abs(n.x)*2));
 const depth=Math.max(s.depth,...visible.map(n=>Math.abs(n.z)*2));
 const scale=Math.min(Math.max(w-pad*2,10)/width,Math.max(h-pad*2,10)/depth)*zoom;
 const point=(x:number,z:number)=>[w/2+(x-pan[0])*scale,h/2+(z-pan[1])*scale] as const;
 const world=(x:number,y:number)=>[(x-w/2)/scale+pan[0],(y-h/2)/scale+pan[1]] as const;
 return {scale,point,world};
}
export function footprint(n:Node3,s:Scene){
 const {yaw,pitch,distance}=aim(n,s);
 const f=n.kind==='camera'?frame(n).hfov:radians(n.spread);
 const length=distance||Math.min(s.depth,s.width)*.48;
 return {yaw,depth:Math.cos(pitch)*length,half:Math.tan(f/2)*length,distance};
}
export function paint(canvas:HTMLCanvasElement,s:Scene,selected:string,en:boolean,guides:boolean,zoom=1,exporting=false,pan:Pan=[0,0]){
 const w=exporting?1600:canvas.clientWidth,h=exporting?1040:canvas.clientHeight;
 if(!w||!h)return;
 const dpr=exporting?1:Math.min(devicePixelRatio,2);
 if(canvas.width!==Math.round(w*dpr))canvas.width=Math.round(w*dpr);
 if(canvas.height!==Math.round(h*dpr))canvas.height=Math.round(h*dpr);
 const c=canvas.getContext('2d')!,{point,scale}=layout(w,h,s,zoom,exporting?68:undefined,pan);
 const compact=Math.min(w,h)<280,u=exporting?1.85:compact?.88:1;
 c.setTransform(dpr,0,0,dpr,0,0);c.fillStyle='#111119';c.fillRect(0,0,w,h);
 const W=s.width*scale,D=s.depth*scale,[x,y]=point(-s.width/2,-s.depth/2);
 const live=activeCamera(s)?.id;
 c.fillStyle='#1b1b26';c.fillRect(x,y,W,D);
 function line(a:number,b:number,p:number,q:number,color:string){
  c.strokeStyle=color;c.beginPath();c.moveTo(a,b);c.lineTo(p,q);c.stroke();
 }
 function text(t:string,a:number,b:number,color='#eeeaf6',bg=false){
  c.direction=/^[\dX]/.test(t)||en?'ltr':'rtl';
  c.font='500 '+12*u+'px "Setar VF",sans-serif';c.textAlign='center';c.textBaseline='middle';
  const width=c.measureText(t).width+10*u;
  if(bg){c.fillStyle='#10101ce0';c.beginPath();c.roundRect(a-width/2,b-10*u,width,20*u,5*u);c.fill()}
  c.fillStyle=color;c.fillText(t,a,b);
 }
 const step=scale>58?.5:scale>20?1:2;
 for(let a=step;a<s.width;a+=step)line(x+a*scale,y,x+a*scale,y+D,a%1?'#242431':'#30303e');
 for(let a=step;a<s.depth;a+=step)line(x,y+a*scale,x+W,y+a*scale,a%1?'#242431':'#30303e');
 c.strokeStyle=s.closed?'#aaa4bd':'#555267';c.lineWidth=s.closed?4:1;c.strokeRect(x,y,W,D);c.lineWidth=1;
 if(guides){
  text(+s.width.toFixed(2)+' m',x+W/2,y-12*u);text(+s.depth.toFixed(2)+' m',Math.max(17,x-18*u),y+D/2);
  c.save();c.beginPath();c.rect(x,y,W,D);c.clip();
  for(const n of s.nodes.filter(n=>!n.hidden&&directed(n.kind))){
   const {yaw,depth,half,distance}=footprint(n,s),color=accent(n);
   c.save();c.translate(...point(n.x,n.z));c.rotate(yaw);
   c.beginPath();c.moveTo(0,0);c.lineTo(-half*scale,-depth*scale);c.lineTo(half*scale,-depth*scale);c.closePath();
   c.fillStyle=color+(n.id===selected?'49':n.id===live?'2d':'12');c.fill();
   c.strokeStyle=color+(n.id===selected||n.id===live?'c8':'68');c.setLineDash([5,5]);c.stroke();
   line(0,0,0,-depth*scale,color+'91');c.restore();
   if(distance && (exporting||n.id===selected||n.id===live&&!compact)){
    const t=s.nodes.find(o=>o.id===n.target)!;
    text(distance.toFixed(2)+' m',...point((n.x+t.x)/2,(n.z+t.z)/2),color,true);
   }
  }
  c.restore();
 }
 const captions:{name:string;x:number;y:number;color:string;priority:number}[]=[];
 const nodes=s.nodes.filter(n=>!n.hidden).sort((a,b)=>Number(directed(a.kind))-Number(directed(b.kind)));
 for(const n of nodes){
  const [a,b]=point(n.x,n.z),color=accent(n),sel=selected===n.id;
  const r=Math.max((scale<34?6:9)*u,n.w*scale/2),v=Math.max((scale<34?5:7)*u,n.d*scale/2);
  c.save();c.translate(a,b);c.rotate(aim(n,s).yaw);
  c.lineWidth=sel?2.5:n.id===live?2:1.35;c.strokeStyle=sel?'#ffffff':color;c.fillStyle=sel?'#574263':n.id===live?'#174840':'#282839';
  c.beginPath();
  if(isLight(n.kind)||['person','sitting','plant'].includes(n.kind))c.ellipse(0,0,r,v,0,0,Math.PI*2);
  else c.roundRect(-r,-v,r*2,v*2,3);
  c.fill();c.stroke();
  if(directed(n.kind)){
   c.fillStyle=color;c.beginPath();c.moveTo(-6*u,-v+1);c.lineTo(0,-v-7*u);c.lineTo(6*u,-v+1);c.fill();
   c.beginPath();c.arc(0,0,4*u,0,Math.PI*2);c.fill();
  }else if(n.kind==='person'||n.kind==='sitting'){
   c.fillStyle=color;c.beginPath();c.arc(0,0,r*.5,0,Math.PI*2);c.fill();
   line(-r*.36,v*.72,r*.36,v*.72,color);
  }else line(-r+3,-v+4,r-3,-v+4,color);
  c.restore();
  const camera=n.kind==='camera';
  if(sel||guides&&(scale>38||camera||exporting)){
   const title=label(n,en).slice(0,compact?12:22);
   const name=compact&&camera?title.replace(/^CAM /,''):title;
   captions.push({name:(n.locked?'▣ ':'')+name,x:a,y:b+v+13*u,color:sel?'#fff':color,priority:sel?3:camera?2:directed(n.kind)?1:0});
  }
 }
 const occupied:number[][]=[];
 for(const caption of captions.sort((a,b)=>b.priority-a.priority)){
  c.font='500 '+12*u+'px "Setar VF",sans-serif';
  const half=(c.measureText(caption.name).width+11*u)/2;
  const x=Math.max(half,Math.min(w-half,caption.x));
  if(caption.x<0||caption.x>w||caption.y<0||caption.y>h+35*u)continue;
  const y=Math.min(h-11*u,caption.y);
  if(occupied.some(([a,b,r])=>Math.abs(x-a)<half+r&&Math.abs(y-b)<21*u))continue;
  text(caption.name,x,y,caption.color,true);
  occupied.push([x,y,half]);
 }
 if(guides&&selected&&!compact&&w>340){
  const a=s.nodes.find(o=>o.id===selected&&!o.hidden);
  if(a)text('X '+a.x.toFixed(2)+'   Z '+a.z.toFixed(2)+' m',w-73,h-15,'#f2c47e',true);
 }
}
export function planImage(s:Scene,en:boolean,guides=true){
 const canvas=document.createElement('canvas');paint(canvas,s,'',en,guides,1,true);return canvas;
}
