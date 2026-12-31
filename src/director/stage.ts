import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {createSimahStudioEnvironment} from '../three/materials/simahStudioEnv';
import {buildSubject,seatModel,sitting} from './subjects';
import {radians,clamp} from './setup';
import {create,type Kind,aim,activeCamera,directed,isLight,frame,type Scene,type Node3} from './project';

function equipment(kind:Node3['kind']) {
  const group = new T.Group(), head = new T.Group();
  const charcoal = new T.MeshStandardMaterial({color:'#302938',roughness:.39,metalness:.6});
  const steel = new T.MeshStandardMaterial({color:'#93889f',roughness:.3,metalness:.76});
  const face = new T.MeshBasicMaterial();
  const pole = new T.Mesh(new T.CylinderGeometry(.026,.026,1,16),steel);
  group.add(head,pole);
  for(let i=0;i<3;i++) {
    const foot = new T.Mesh(new T.CylinderGeometry(.026,.021,.64,10),charcoal);
    const a=i*Math.PI*2/3;
    foot.position.set(.19*Math.sin(a),.253,.19*Math.cos(a));
    foot.rotation.set(-.65,a,0,'YXZ');
    group.add(foot);
  }
  if(kind==='camera'){
    head.add(new T.Mesh(new T.BoxGeometry(.61,.39,.27),charcoal));
    const lens = new T.Mesh(new T.CylinderGeometry(.15,.16,.34,28),steel);
    lens.rotation.x=Math.PI/2;
    lens.position.z=.29;
    const screen = new T.Mesh(new T.BoxGeometry(.42,.26,.014),face);
    screen.position.z=-.143;
    face.color.set('#e5b459');
    head.add(lens,screen);
  } else if(kind==='box'||kind==='tube'){
    const body=new T.Mesh(new T.BoxGeometry(.98,.98,.44),charcoal);
    const panel=new T.Mesh(new T.BoxGeometry(.95,.95,.025),face);
    panel.position.z=.22;head.add(body,panel);
  } else {
    const hood = new T.Mesh(new T.CylinderGeometry(.59,.19,.46,8),charcoal);
    hood.rotation.x=Math.PI/2;
    const diffuser = new T.Mesh(new T.CircleGeometry(.556,8),face);
    diffuser.position.z=.232;
    diffuser.material.side=T.DoubleSide;
    head.add(hood,diffuser);
  }
  return (position:T.Vector3, target:T.Vector3) => {
    group.position.set(position.x,0,position.z);
    pole.scale.y=position.y-.35;
    pole.position.y=(position.y+.35)/2;
    head.position.y=position.y;
    head.lookAt(target);
    return {group,face};
  };
}

function gobo(mask:number,rotation:number){
  const c=document.createElement('canvas');
  c.width=c.height=512;
  const ctx=c.getContext('2d')!;
  ctx.fillStyle='black';
  ctx.fillRect(0,0,512,512);
  ctx.translate(256,256);
  ctx.rotate(radians(rotation));
  ctx.translate(-256,-256);
  ctx.fillStyle='white';
  if(mask===3){
    ctx.beginPath();
    ctx.arc(256,210,149,Math.PI,0);
    ctx.lineTo(405,453);
    ctx.lineTo(107,453);
    ctx.clip();
  }
  ctx.fillRect(107,58,298,395);
  ctx.fillStyle='black';
  if(mask===2){
    for(let i=58;i<453;i+=37)ctx.fillRect(107,i,298,18);
  } else {
    ctx.fillRect(246,50,20,410);
    for(const y of [187,315])ctx.fillRect(100,y,315,17);
  }
  const texture=new T.CanvasTexture(c);
  texture.center.set(.5,.5);
  return texture;
}



function object(n:Node3){
 const k=n.kind;
 const factory={person:buildSubject[2],product:buildSubject[0],sitting:()=>sitting(n.seat),chair:()=>seatModel(n.seat),plant:buildSubject[4],shelf:buildSubject[5]};
 const g=new T.Group();
 function part(color:string,x:number,y:number,z:number,w:number,h:number,d:number,round=false){
  const mesh=new T.Mesh(round?new T.CylinderGeometry(.5,.5,1,16):new T.BoxGeometry(),new T.MeshStandardMaterial({color}));
  mesh.scale.set(w,h,d);mesh.position.set(x,y,z);mesh.castShadow=mesh.receiveShadow=true;g.add(mesh);
  return mesh;
 }
 const ink='#27222e',steel='#9996a0',wood='#925b36';
 if(k in factory)g.add(factory[k as keyof typeof factory]());
 else if(k==='desk'){
  part(n.color,0,.96,0,1,.08,1);
  for(const x of [-.44,.44])for(const z of [-.4,.4])part(ink,x,.46,z,.045,.92,.07);
 }else if(k==='sofa'){
  part(n.color,0,.29,0,1,.48,1);part(n.color,0,.75,-.39,1,.5,.22);
  for(const x of [-.45,.45])part(n.color,x,.54,0,.1,.49,1);
 }else if(k==='window'||k==='door'){
  for(const x of [-.47,.47])part(wood,x,.5,0,.06,1,1);
  part(wood,0,.97,0,1,.06,1);
  if(k==='window'){
   part(wood,0,.03,0,1,.06,1);part(wood,0,.5,0,.025,1,.6);part(wood,0,.5,0,1,.03,.6);
  }else{
   part(n.color,0,.47,0,.88,.94,.52);part(steel,.32,.46,.35,.12,.02,.22);
  }
 }else if(k==='mic'||k==='boom'||k==='tripod'){
  part(steel,0,.41,0,.045,.82,.045,true);
  for(let i=0;i<3;i++){
   const a=i*Math.PI*2/3;
   part(ink,.24*Math.sin(a),.16,.24*Math.cos(a),.04,.57,.05).rotation.set(-1,a,0,'YXZ');
  }
  if(k==='boom')part(steel,.36,.83,0,1,.025,.05).rotation.z=.22;
  part(ink,k==='boom'?.84:0,.905,0,k==='mic'?.44:.15,.19,k==='mic'?.44:.15,true);
 }else part(n.color,0,.5,0,1,1,1);
 // Batch repeated opaque geometry by material, once per design.
 g.updateMatrixWorld(true);
 const batches=new Map<T.Material,T.Mesh[]>();
 g.traverse(o=>{if(o instanceof T.Mesh&&!o.material.transparent){
  const list=batches.get(o.material)??[];list.push(o);batches.set(o.material,list);
 }});
 for(const [mat,list] of batches){
  if(list.length<3)continue;
  const parts=list.map(o=>{
   const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
   geo.applyMatrix4(o.matrixWorld);o.removeFromParent();o.geometry.dispose();return geo;
  });
  const mesh=new T.Mesh(mergeGeometries(parts),mat);
  parts.forEach(p=>p.dispose());mesh.castShadow=mesh.receiveShadow=true;g.add(mesh);
 }
 const bounds=new T.Box3().setFromObject(g,true),size=bounds.getSize(new T.Vector3());
 g.position.set(-(bounds.min.x+bounds.max.x)/2,-bounds.min.y,-(bounds.min.z+bounds.max.z)/2);
 const unit=new T.Group();unit.add(g);unit.scale.set(1/size.x,1/size.y,1/size.z);
 return unit;
}

function dispose(root:T.Object3D){
 root.traverse(o=>{if(o instanceof T.Mesh||o instanceof T.LineSegments){
  o.geometry.dispose();o.material.map?.dispose();o.material.dispose();
 }});
}
function kelvin(k:number){
 const t=k/100,channel=(v:number)=>clamp(v,0,255)/255;
 return new T.Color().setRGB(channel(t<=66?255:329.698*Math.pow(t-60,-.1332)),
 channel(t<=66?99.47*Math.log(t)-161.12:288.12*Math.pow(t-60,-.0755)),
 channel(t>=66?255:t<=19?0:138.52*Math.log(t-10)-305.04),T.SRGBColorSpace);
}
export function cameraFor(n:Node3,s:Scene){
 const f=frame(n),c=new T.PerspectiveCamera(f.vfov*180/Math.PI,f.aspect,.025,250);
 c.position.set(n.x,n.y,n.z);
 c.lookAt(new T.Vector3(...aim(n,s).dir).add(c.position));c.updateMatrixWorld();
 return c;
}

export function createStage(view:HTMLCanvasElement,monitor:HTMLCanvasElement,onLost:()=>void){
 const renderer=new T.WebGLRenderer({antialias:true});
 renderer.domElement.addEventListener('webglcontextlost',onLost);
 renderer.toneMapping=T.ACESFilmicToneMapping;
 renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;
 const world=new T.Scene(),env=createSimahStudioEnvironment(renderer);
 world.environment=env.texture;world.environmentIntensity=.35;
 const rig=new T.Group(),room=new T.Group();
 const overhead=new T.PerspectiveCamera(42,1,.04,300);
 const controls=new OrbitControls(overhead,view);
 controls.maxPolarAngle=Math.PI*.49;controls.minDistance=.5;controls.maxDistance=120;
 const light=new T.HemisphereLight('#fff8ff','#bb9bbe',.32);
 const marker=new T.Box3Helper(new T.Box3(),0xffcf78);
 world.add(room,rig,light,marker);
 const models=new Map<string,T.Group>(),placed=new T.Group();
 world.add(placed);
 const stands=new Map<string,ReturnType<typeof equipment>>();
 const lamps=new Map<string,T.SpotLight>();
 let shape='',prev='',pending=0,state:Scene,selected='',dirty=true;
 let refreshFrame=true,refreshSelection=true,refreshShadows=true;
 function reset(){
  if(!state)return;
  const m=Math.max(state.depth,state.width)*Math.max(1,view.clientHeight/Math.max(1,view.clientWidth));
  overhead.position.set(.66*m,1.04*m,1.14*m);
  controls.target.set(0,.65,0);controls.update();
 }
 function compose(){
  const s=state;
  if(prev!==s.id){prev=s.id; reset(); for(const [id,l] of lamps){l.map?.dispose();l.shadow.dispose();world.remove(l,l.target)}lamps.clear();dispose(rig);rig.clear();stands.clear()}
  world.background=new T.Color(s.background);
  const openings=s.nodes.filter(n=>!n.hidden&&['window','door'].includes(n.kind));
  const key=[s.width,s.depth,s.height,s.closed,s.background,s.closed?JSON.stringify(openings):''].join('/');
  if(shape!==key){
   shape=key;dispose(room);room.clear();
   const {width:w,depth:d,height:h}=s;
   function plane(x:number,y:number,z:number,a:number,b:number,r:number,floor=false){
    let geo:T.BufferGeometry=new T.PlaneGeometry(a,b);
    if(!floor&&openings.length){
     const shape=new T.Shape();
     shape.moveTo(-a/2,-b/2);shape.lineTo(a/2,-b/2);shape.lineTo(a/2,b/2);shape.lineTo(-a/2,b/2);shape.closePath();
     let holes=0;
     for(const n of openings){
      const dist=(n.x-x)*Math.sin(r)+(n.z-z)*Math.cos(r);
      if(Math.abs(dist)>n.d/2+.025||Math.abs(Math.sin(r+radians(n.yaw)))>.03)continue;
      const mid=(n.x-x)*Math.cos(r)-(n.z-z)*Math.sin(r);
      const left=Math.max(-a/2+.001,mid-n.w*.48),right=Math.min(a/2-.001,mid+n.w*.48);
      const base=Math.max(-b/2+.001,n.y-y),top=Math.min(b/2-.001,n.y-y+n.h);
      if(left>=right||base>=top)continue;
      const hole=new T.Path();
      hole.moveTo(left,base);hole.lineTo(left,top);hole.lineTo(right,top);hole.lineTo(right,base);hole.closePath();
      shape.holes.push(hole);holes++;
     }
     if(holes){geo.dispose();geo=new T.ShapeGeometry(shape)}
    }
    const wall=new T.Mesh(geo,new T.MeshStandardMaterial({color:s.background,roughness:.89}));
    wall.rotation.set(floor?-Math.PI/2:0,r,0);wall.position.set(x,y,z);wall.receiveShadow=true;room.add(wall);
   }
   plane(0,0,0,w,d,0,true);
   if(s.closed){
    plane(0,h/2,-d/2,w,h,0);plane(0,h/2,d/2,w,h,Math.PI);
    plane(w/2,h/2,0,d,h,-Math.PI/2);plane(-w/2,h/2,0,d,h,Math.PI/2);
   }
  }
  const inUse=new Set<string>();
  marker.visible=false;
  for(const [id,l] of lamps)if(!s.nodes.some(n=>n.id===id&&!n.hidden&&isLight(n.kind))){
    l.map?.dispose();l.shadow.dispose();world.remove(l,l.target);lamps.delete(id);
  }
  for(const [id] of stands)if(!s.nodes.some(n=>n.id===id&&!n.hidden&&directed(n.kind))){
   stands.delete(id);
   const child=rig.children.find(g=>g.name===id);
   if(child){rig.remove(child);dispose(child)}
  }
  const former=new Map(placed.children.map(o=>[o.name,o]));placed.clear();
  for(const n of s.nodes){
   if(n.hidden)continue;
   let node:T.Object3D;
   if(directed(n.kind)){
    const pos=new T.Vector3(n.x,n.y,n.z),target=new T.Vector3(...aim(n,s).dir).add(pos);
    if(!stands.has(n.id))stands.set(n.id,equipment(n.kind));
    const {group,face}=stands.get(n.id)!(pos,target);
    group.name=n.id;if(!group.parent)rig.add(group);
    const head=group.children[0];
    head.scale.set(n.w/0.98,n.h/0.98,n.d/.46);
    if(n.kind==='camera')head.scale.set(n.w/.61,n.h/.39,n.d/.61);
    node=group;
    if(isLight(n.kind)){
     if(!lamps.has(n.id)){
      const l=new T.SpotLight();l.castShadow=true;l.shadow.mapSize.setScalar(512);
      l.shadow.camera.near=.04;l.shadow.camera.far=100;l.shadow.bias=-.0002;l.shadow.normalBias=.009;
      lamps.set(n.id,l);world.add(l,l.target);
     }
     const l=lamps.get(n.id)!;
     l.position.copy(pos);l.target.position.copy(target);
     l.color.set(n.color).multiply(kelvin(n.kelvin));l.intensity=n.power;
     l.angle=radians(n.spread/2);l.penumbra=n.soft/100;l.shadow.radius=1+n.soft*.075;
     const mask=n.mask?n.mask+'/'+n.rotation:'';
     if((l.map?.name??'')!==mask){
       l.map?.dispose();l.map=n.mask?gobo(n.mask,n.rotation):null;if(l.map)l.map.name=mask;
     }
     face.color.copy(l.color).multiplyScalar(n.power/55);
    }
   }else{
    const id=[n.kind,n.seat,n.color].join('/');
    inUse.add(id);
    if(!models.has(id))models.set(id,object(n));
    const source=models.get(id)!;
    const existing=former.get(n.id);
    node=existing?.userData.design===id?existing:source.clone();
    node.name=n.id;node.userData.design=id;
    node.position.set(n.x,n.y,n.z);node.scale.copy(source.scale).multiply(new T.Vector3(n.w,n.h,n.d));
    node.rotation.y=-radians(n.yaw);placed.add(node);
   }
   if(n.id===selected){marker.box.setFromObject(node);marker.visible=true}
  }
  for(const [id,g] of models)if(!inUse.has(id)){models.delete(id);dispose(g)}
  if(refreshShadows)renderer.shadowMap.needsUpdate=true;
  refreshShadows=false;
 }
 // Both live views share one buffer. Viewport changes do not reallocate the WebGL context.
 function reserve(w:number,h:number){
  const el=renderer.domElement;
  if(el.width<w||el.height<h||el.width>1440||el.height>1440)renderer.setSize(w,h,false);
 }
 function copy(canvas:HTMLCanvasElement,w:number,h:number){
  if(canvas.width!==w)canvas.width=w;
  if(canvas.height!==h)canvas.height=h;
  const source=renderer.domElement;
  canvas.getContext('2d')!.drawImage(source,0,source.height-h,w,h,0,0,w,h);
 }
 function draw(canvas:HTMLCanvasElement,cam:T.PerspectiveCamera,wide:boolean,w:number,h:number){
  rig.visible=wide;marker.visible=wide&&!!selected&&state.nodes.some(n=>n.id===selected&&!n.hidden);
  renderer.setViewport(0,0,w,h);renderer.render(world,cam);copy(canvas,w,h);
 }
 function shoot(canvas:HTMLCanvasElement,n:Node3,size:number){
  const cam=cameraFor(n,state),a=cam.aspect;
  draw(canvas,cam,false,Math.max(1,Math.round(size*Math.min(1,a))),Math.max(1,Math.round(size/Math.max(1,a))));
 }
 const ray=new T.Raycaster();
 function projectRay(x:number,y:number){
  const b=view.getBoundingClientRect();
  ray.setFromCamera(new T.Vector2((x-b.left)*2/b.width-1,1-(y-b.top)*2/b.height),overhead);
 }
 function render(){
  pending=0;if(!state)return;
  if(dirty){compose();dirty=false}
  if(refreshSelection){
   const object=[...placed.children,...rig.children].find(o=>o.name===selected);
   if(object)marker.box.setFromObject(object);
   refreshSelection=false;
  }
  const w=view.clientWidth,h=view.clientHeight;
  const cam=activeCamera(state);
  const size=cam&&monitor.clientWidth?Math.min(1280,Math.ceil(Math.max(monitor.clientWidth,monitor.clientHeight)*devicePixelRatio)):0;
  const ratio=cam?frame(cam).aspect:1;
  const scale=Math.min(1.6,devicePixelRatio,1440/Math.max(1,w,h));
  const width=Math.round(w*scale),height=Math.round(h*scale);
  reserve(Math.max(1,width,Math.round(size*Math.min(1,ratio))),Math.max(1,height,Math.round(size/Math.max(1,ratio))));
  if(width&&height){
   overhead.aspect=w/h;overhead.updateProjectionMatrix();
   draw(view,overhead,true,width,height);
  }
  if(refreshFrame){
   if(cam&&size)shoot(monitor,cam,size);
   else monitor.width=1;
   refreshFrame=false;
  }
 }
 function invalidate(){if(!pending)pending=requestAnimationFrame(render)}
 controls.addEventListener('change',invalidate);
 const obs=new ResizeObserver(entries=>{
  if(entries.some(entry=>entry.target===monitor))refreshFrame=true;
  invalidate();
 });obs.observe(view);obs.observe(monitor);
 return {
  thumbnail(kind:Kind){
   const thumb=new T.Scene(),n=create(kind);
   const item=directed(kind)?equipment(kind)(new T.Vector3(0,1.3,0),new T.Vector3(.6,1,1)).group:object(n);
   if(kind==='camera')item.children[0].scale.set(1.3,1.3,1.3);
   else if(directed(kind))item.children[0].scale.set(n.w/.98,n.h/.98,n.d/.46);
   else item.scale.multiply(new T.Vector3(n.w,n.h,n.d));
   const bounds=new T.Box3().setFromObject(item,true);
   const center=bounds.getCenter(new T.Vector3());
   const size=bounds.getSize(new T.Vector3()).length()*.48;
   const eye=new T.OrthographicCamera(-size*1.35,size*1.35,size,-size,.01,100);
   eye.position.set(3,2,6).add(center);eye.lookAt(center);
   const key=new T.DirectionalLight('#fff4e5',3);key.position.set(3,4,3);
   thumb.environment=env.texture;thumb.background=new T.Color('#211e2a');
   thumb.add(item,key,new T.HemisphereLight('#fffaff','#c8b7cc',1));
   reserve(180,132);renderer.setViewport(0,0,180,132);renderer.render(thumb,eye);
   const preview=document.createElement('canvas');copy(preview,180,132);
   const url=preview.toDataURL();dispose(thumb);
   return url;
  },
  pick(x:number,y:number){
   projectRay(x,y);
   const intersection=ray.intersectObjects([...placed.children,...rig.children],true)[0];
   let hit=intersection?.object;
   while(hit&&hit.parent!==placed&&hit.parent!==rig)hit=hit.parent!;
   return hit?{id:hit.name,height:intersection.point.y}:null;
  },
  ground(x:number,y:number,height=0){
   projectRay(x,y);
   return ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-height),new T.Vector3());
  },
  orbit(enabled:boolean){controls.enabled=enabled},
  update(s:Scene,id:string){
   const areaChanged=!state||s.id!==state.id||s.background!==state.background||s.closed!==state.closed||
    s.width!==state.width||s.depth!==state.depth||s.height!==state.height;
   if(areaChanged||s===state||s.nodes!==state.nodes){
    dirty=true;refreshFrame=true;
    if(areaChanged||s===state||s.nodes.length!==state.nodes.length||s.nodes.some((n,i)=>n!==state.nodes[i]&&n.kind!=='camera'))refreshShadows=true;
   }
   if(!state||s.active!==state.active)refreshFrame=true;
   if(id!==selected)refreshSelection=true;
   state=s;selected=id;
   if(dirty||refreshSelection||refreshFrame)invalidate();
  },
  highlight(id:string){if(id!==selected){selected=id;refreshSelection=true;invalidate()}},
  reset,
  capture(n:Node3,size=1920){
   if(dirty){compose();dirty=false}
   const aspect=frame(n).aspect;
   reserve(Math.round(size*Math.min(1,aspect)),Math.round(size/Math.max(1,aspect)));
   const canvas=document.createElement('canvas');shoot(canvas,n,size);return canvas;
  },
  dispose(){
   cancelAnimationFrame(pending);controls.dispose();obs.disconnect();
   lamps.forEach(l=>{l.shadow.dispose();l.map?.dispose()});dispose(world);
   renderer.domElement.removeEventListener('webglcontextlost',onLost);
   env.dispose();renderer.dispose();
  }
 };
}
