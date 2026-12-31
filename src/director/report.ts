import {aim,catalog,directed,isLight,type Scene,type Node3} from './project';
import {label,planImage} from './plan';
import {masks} from './setup';

// One JPEG per A4 page keeps the browser's Arabic shaping and embedded diagrams intact.
export function pdf(images:Uint8Array[]){
 const chunks:BlobPart[]=[], offsets=[0];
 let size=0;
 function put(value:string|Uint8Array){
  const bytes=typeof value==='string'?new TextEncoder().encode(value):value;
  chunks.push(bytes as BlobPart);size+=bytes.length;
 }
 function obj(id:number,value:string){offsets[id]=size;put(id+' 0 obj\n'+value+'\n')}
 put('%PDF-1.4\n');
 obj(1,'<< /Type /Catalog /Pages 2 0 R >>\nendobj');
 obj(2,'<< /Type /Pages /Count '+images.length+' /Kids ['+images.map((_,i)=>(3+3*i)+' 0 R').join(' ')+'] >>\nendobj');
 images.forEach((bytes,i)=>{
  const id=3+i*3;
  obj(id,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im '+(id+2)+' 0 R >> >> /Contents '+(id+1)+' 0 R >>\nendobj');
  const paint='q 595 0 0 842 0 0 cm /Im Do Q';
  obj(id+1,'<< /Length '+paint.length+' >>\nstream\n'+paint+'\nendstream\nendobj');
  obj(id+2,'<< /Type /XObject /Subtype /Image /Width 1240 /Height 1754 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+bytes.length+' >>\nstream');
  put(bytes);put('\nendstream\nendobj\n');
 });
 const start=size;
 put('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
 offsets.slice(1).forEach(o=>put(String(o).padStart(10,'0')+' 00000 n \n'));
 put('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF');
 return new Blob(chunks,{type:'application/pdf'});
}

export function report(title:string,s:Scene,en:boolean,capture:(n:Node3,size:number)=>HTMLCanvasElement){
 const page=document.createElement('canvas');page.width=1240;page.height=1754;
 const ctx=page.getContext('2d')!,pages:Uint8Array[]=[];
 let y=0;
 const num=(v:number)=>+v.toFixed(2);
 const metric=(str:string)=>'\u2066'+str+'\u2069';
 const dimensions=(values:number[])=>metric(values.map(num).join(' × ')+' m');
 const short=(str:string,count=24)=>str.length>count?str.slice(0,count-1)+'…':str;
 function text(value:string,x:number,top:number,size=26,width=1100,color='#281b32'){
  ctx.fillStyle=color;ctx.direction=en?'ltr':'rtl';ctx.textAlign='start';
  ctx.font='500 '+size+'px "Setar VF", Arial';ctx.fillText(value,en?x:1240-x,top,width);
 }
 function begin(){
  ctx.fillStyle='white';ctx.fillRect(0,0,1240,1754);
  text(title,70,78,40,805);text('SIMAH   /   STUDIO',930,74,25,240,'#972587');
  text(s.name+'    ·    '+dimensions([s.width,s.depth,s.height]),70,136,30);
  ctx.fillStyle='#972587';ctx.fillRect(70,164,1100,4);y=208;
 }
 function finish(){
  text('DIRECTOR’S CHAIR     /     '+(pages.length+1),70,1700,21);
  const bytes=atob(page.toDataURL('image/jpeg',.91).split(',')[1]);
  pages.push(Uint8Array.from(bytes,c=>c.charCodeAt(0)));
 }
 function space(h:number){if(y+h>1630){finish();begin()}}
 function heading(name:string){space(115);text(name,70,y+35,32,1100,'#972587');y+=69}
 begin();heading(en?'Floor plan':'مخطط التصوير');
 const plan=planImage(s,en);ctx.drawImage(plan,70,y,1100,715);plan.width=1;y+=743;
 const visible=s.nodes.filter(n=>!n.hidden);
 for(const n of visible.filter(n=>n.kind==='camera')){
  space(535);
  heading([short(label(n,en),32),metric(num(n.lens)+' mm'),metric(num(n.sensor)+' × '+num(n.sensorH)+' mm'),metric(n.ratio)].join('   ·   '));
  const img=capture(n,1300),scale=Math.min(1100/img.width,435/img.height);
  ctx.drawImage(img,(1240-img.width*scale)/2,y,img.width*scale,img.height*scale);img.width=1;y+=461;
 }
 function equipmentTitle(){
  heading(en?'Equipment and placement (m)':'المعدات والمواقع بالمتر');
  text(en?'Object':'العنصر',88,y+19,21);
  text(en?'Position':'الموقع',365,y+19,21);
  text(en?'Settings and aim':'الإعدادات والتوجيه',695,y+19,21);
  y+=35;
 }
 space(175);equipmentTitle();
 for(const n of visible){
  if(y+70>1630){finish();begin();equipmentTitle()}
  const t=s.nodes.find(o=>o.id===n.target),a=aim(n,s);
  const title=catalog[n.kind][en?1:0];
  const heading=n.name?short(n.name):title;
  const setup=isLight(n.kind)
   ?metric(num(n.power)+' cd  /  '+num(n.kelvin)+' K  /  '+num(n.spread)+'°  /  '+num(n.soft)+'%')
   :n.kind==='camera'?metric(num(n.lens)+' mm  ·  '+n.ratio):dimensions([n.w,n.h,n.d]);
  const angles=metric(num(a.yaw*180/Math.PI)+'°'+(directed(n.kind)?'  /  '+num(a.pitch*180/Math.PI)+'°':''));
  const detail=t?short(label(t,en),17)+'  ·  '+metric(a.distance.toFixed(2)+' m')+'  ·  '+angles:angles;
  ctx.fillStyle='#f6f2f7';ctx.fillRect(70,y,1100,65);
  if(isLight(n.kind)){ctx.fillStyle=n.color;ctx.fillRect(en?70:1159,y,11,65)}
  text(heading,90,y+(n.name?26:41),23,251);
  if(n.name)text(title,90,y+52,19,250,'#63536b');
  text(metric('X '+num(n.x)+'    Y '+num(n.y)+'    Z '+num(n.z)),365,y+40,22,307);
  text(setup,695,y+26,22,455);
  const mask=isLight(n.kind)&&n.mask?(en?['','Window','Blinds','Arch']:masks)[n.mask]+' · ':'';
  text(mask+detail,695,y+53,20,455,'#57435e');y+=70;
 }
 space(154);heading(en?'Notes':'ملاحظات');
 function noteLine(line:string){space(42);text(line,70,y+29);y+=42}
 ctx.font='500 26px "Setar VF", Arial';
 for(const para of (s.notes.trim()||'—').split(/\n(?:\s*\n)*/)){
  let line='';
  for(const word of para.trim().split(/\s+/)){
   const combined=line?line+' '+word:word;
   if(ctx.measureText(combined).width<=1095){line=combined;continue}
   if(line)noteLine(line);
   line='';
   for(const letter of word){
    if(ctx.measureText(line+letter).width>1095){noteLine(line);line=''}
    line+=letter;
   }
  }
  if(line)noteLine(line);
 }
 finish();return pdf(pages);
}
