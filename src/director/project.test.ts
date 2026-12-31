import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {template,project,decode,frame,aim,activeCamera,presets,legacy,isLight,seatSize} from './project';
import {cameraFor} from './stage';
import {footprint,layout} from './plan';
import {initial} from './setup';
import {pdf} from './report';
import {attach,place,resizeArea} from './placement';

test('floor plan, lens and lamp track the same moving subject',()=>{
 const s=template('interview','مقابلة');
 const c=activeCamera(s)!,l=s.nodes.find(n=>isLight(n.kind))!,t=s.nodes.find(n=>n.id===c.target)!;
 const before=aim(l,s);
 const map=layout(900,600,s);
 [t.x,t.z]=map.world(...map.point(1.2,-.3));
 assert.notEqual(before.yaw,aim(l,s).yaw);
 const cam=cameraFor(c,s);
 const p=new Vector3(t.x,t.y+t.h/2+c.offset,t.z).project(cam);
 assert.ok(Math.hypot(p.x,p.y)<1e-8);
 assert.ok(Math.abs(frame(c).vfov-cam.fov*Math.PI/180)<1e-8);
 const half=footprint(c,s).half;c.lens*=2;
 assert.ok(Math.abs(footprint(c,s).half*2-half)<1e-7);
 c.ratio='9:16';assert.equal(cameraFor(c,s).aspect,9/16);
 c.sensor=24;assert.equal(frame(c).height,24);
 l.spread=90;assert.ok(Math.abs(footprint(l,s).half-aim(l,s).distance)<1e-6);
});
test('all scenes and old plans round trip, bad imports are rejected',()=>{
 const p=project(legacy(initial,'أصل'),'مشروع');
 p.scenes.push(...presets.map(k=>template(k,k)));
 assert.deepEqual(decode(JSON.stringify(p)),JSON.parse(JSON.stringify(p)));
 const s=p.scenes[1],a=activeCamera(s)!;a.hidden=true;
 assert.notEqual(activeCamera(s)?.id,a.id);
 a.lens=0;assert.throws(()=>decode(JSON.stringify(p)));
});
test('PDF offsets resolve even with binary content',async()=>{
 const bytes=await pdf([new Uint8Array([255,0,254]),new Uint8Array([253])]).arrayBuffer();
 const data=Buffer.from(bytes).toString('latin1');
 const start=Number(data.split('startxref\n')[1].split('\n')[0]);
 assert.equal(data.slice(start,start+4),'xref');
 data.slice(start).split('\n').slice(3,11).forEach((line,i)=>assert.ok(data.slice(Number(line.slice(0,10))).startsWith((i+1)+' 0 obj')));
});

test('camera and light placement follow the subject and explicit drops win',()=>{
 const s=template('interview','Interview'),person=s.nodes[1];
 const extra=place(s,'person');
 assert.ok(Math.hypot(extra.x-person.x,extra.z-person.z)>.8);
 const second=place(s,'person',undefined,[0,0]);
 assert.deepEqual([second.x,second.z],[0,0]);
 const c=place(s,'camera',person);
 assert.equal(c.name,'CAM C');
 assert.equal(c.target,person.id);
 assert.ok(s.nodes.every(n=>n.x!==c.x||n.z!==c.z));
 const key=s.nodes.find(n=>n.kind==='box')!;
 const copy=place(s,key.kind,undefined,undefined,{...key,locked:true,hidden:true});
 assert.notEqual(copy.id,key.id);
 assert.equal(copy.locked||copy.hidden,false);
 assert.equal(copy.target,person.id);
 assert.ok(Math.hypot(key.x-copy.x,key.z-copy.z)>.5);
 const product=template('product','Product');
 const mic=place(product,'mic',undefined,[.5,0]);
 assert.equal(mic.y,product.nodes.find(o=>o.kind==='desk')!.h);
});

test('studio openings follow resized walls without displacing locked gear',()=>{
 const s=template('empty','Room');s.closed=true;
 const win=place(s,'window'),door=place(s,'door',undefined,[-3.9,.8]);
 assert.equal(win.z,-4);assert.deepEqual([door.x,door.yaw],[-4,90]);
 s.nodes.push(win,{...door,locked:true});
 const next=resizeArea(resizeArea(s,'width',4),'depth',3);
 assert.equal(next.nodes[1].z,-1.5);assert.equal(next.nodes[2].x,-4);
 const small=layout(205,155,next);
 for(const n of next.nodes){
  const [x,y]=small.point(n.x,n.z);assert.ok(x>0&&x<205&&y>0&&y<155);
 }
 assert.deepEqual(attach(win,next,1.98,-1.45),{x:2,z:-.75,yaw:90});
 const zoom=layout(750,420,next,2.25,undefined,[.58,-.32]);
 const [x,z]=zoom.world(...zoom.point(-1.3,1.2));
 assert.ok(Math.hypot(x+1.3,z-1.2)<1e-8);
});

test('common framing presets keep the subject inside the shot',()=>{
 for(const type of ['interview','reel','chroma','three','product']){
  const s=template(type,type),c=activeCamera(s)!;
  const subject=s.nodes.find(n=>n.id===c.target)!;
  const lens=cameraFor(c,s);
  for(const height of [0,subject.h]){
   const point=new Vector3(subject.x,subject.y+height,subject.z).project(lens);
   assert.ok(Math.abs(point.y)<.98,type+' head and foot room');
  }
 }
 const pair=template('podcast','Pair').nodes.filter(n=>n.kind==='sitting');
 assert.ok(pair[0].x<pair[1].x&&pair[0].yaw<0&&pair[1].yaw>0);
 assert.ok(seatSize('chair',3).h<.5);
 assert.ok(seatSize('sitting',3).h<seatSize('sitting',0).h);
});

test('project import rejects ambiguous IDs, missing targets and invalid room sizes',()=>{
 for(const invalidate of [
  (s:ReturnType<typeof template>)=>s.nodes[1].id=s.nodes[0].id,
  (s:ReturnType<typeof template>)=>s.nodes[0].target='absent',
  (s:ReturnType<typeof template>)=>s.width=-1,
  (s:ReturnType<typeof template>)=>s.nodes[1].h=0,
 ]){
  const s=template('interview','Interview');invalidate(s);
  assert.throws(()=>decode(JSON.stringify(project(s,'Test'))));
 }
});
test('legacy plans retain the seat style, scale and gobo settings',()=>{
 const old={...initial,items:[{kind:1,seat:3,name:'مقعد',size:120,x:1,z:2,turn:25}],
  lights:[{...initial.lights[0],mask:1,rotation:30}]};
 const [,seat,light]=legacy(old,'Old').nodes;
 assert.equal(seat.name,'مقعد');
 assert.equal(seat.h,seatSize('chair',3).h*1.2);
 assert.equal(seat.yaw,-25);
 assert.equal(light.rotation,30);assert.equal(light.soft,22);assert.equal(light.spread,55);
 assert.equal(old.items[0].size,120);
});
