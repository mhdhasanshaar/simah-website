import * as T from 'three';
import { createSimahStudioEnvironment } from '../three/materials/simahStudioEnv';
import { buildSubject, seatModel, sitting } from './subjects';
import { maxLights, radians, orbit, shotSize, type Setup } from './setup';

// A seamless curved floor and wall around the full camera orbit.
function sweep() {
  const profile = [new T.Vector2(0,0)];
  for(let i=0;i<=36;i++){
    const a=i*Math.PI/72;
    profile.push(new T.Vector2(2.6+1.6*Math.sin(a),1.6*(1-Math.cos(a))));
  }
  profile.push(new T.Vector2(4.2,15));
  const paper = new T.Mesh(new T.LatheGeometry(profile,144),
    new T.MeshStandardMaterial({side:T.BackSide,roughness:.94,envMapIntensity:.12}));
  paper.receiveShadow = true;
  return paper;
}

function equipment(camera:boolean) {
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
  if(camera){
    head.add(new T.Mesh(new T.BoxGeometry(.61,.39,.27),charcoal));
    const lens = new T.Mesh(new T.CylinderGeometry(.15,.16,.34,28),steel);
    lens.rotation.x=Math.PI/2;
    lens.position.z=.29;
    const screen = new T.Mesh(new T.BoxGeometry(.42,.26,.014),face);
    screen.position.z=-.143;
    face.color.set('#e5b459');
    head.add(lens,screen);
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

export function createStage(canvas:HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({canvas,antialias:true,alpha:false});
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  const scene = new T.Scene();
  scene.background=new T.Color('#14101b');
  const environment = createSimahStudioEnvironment(renderer);
  scene.environment=environment.texture;
  scene.environmentIntensity=.43;
  const camera = new T.PerspectiveCamera(29,1,.05,45);
  const overview = new T.PerspectiveCamera(39,1,.1,65);
  const target = new T.Vector3(0,1,0);
  const focus = target.clone();
  const paper=sweep();
  const rig = new T.Group();
  const platform = new T.Mesh(new T.CylinderGeometry(5.65,5.72,.16,128),new T.MeshStandardMaterial({roughness:.9}));
  platform.position.y=-.08;
  platform.receiveShadow=true;
  const grid = new T.PolarGridHelper(5.65,12,6,96,0x88748e,0x88748e);
  grid.position.y=.006;
  if(!Array.isArray(grid.material)) {
    grid.material.transparent=true;
    grid.material.opacity=.34;
  }
  rig.add(platform,grid);
  const stands = Array.from({length:maxLights+1},(_,i)=>equipment(i===maxLights));
  const patterns = new Map<number,T.CanvasTexture>();
  const lights = stands.slice(0,maxLights).map((_,i)=>{
    const light=new T.SpotLight(0xffffff,0,0,.68,.92,2);
    light.target.position.copy(target);
    light.castShadow=true;
    light.shadow.mapSize.setScalar(i===0?1024:512);
    light.shadow.camera.near=.3;
    light.shadow.camera.far=12;
    light.shadow.bias=-.0002;
    light.shadow.normalBias=.009;
    light.shadow.radius=4;
    light.visible=false;
    scene.add(light,light.target);
    return light;
  });
  const bounce = new T.HemisphereLight('#fff8ff','#bb9bbe',.22);
  scene.add(paper,rig,bounce);
  const subjects = new Map<number,T.Group>();
  let state:Setup, wide=false, frame=0;

  const props=new T.Group();
  scene.add(props);
  let previous:Setup["items"]|undefined;
  function compose() {
    if(previous!==state.items){
      const existing=props.children.slice();
      props.clear();
      state.items.forEach((item,i)=>{
        const style=item.seat??0;
        const id=item.kind+10*style;
        if(!subjects.has(id)){
          const shape=item.kind===3?sitting(style):item.kind===1?seatModel(style):buildSubject[item.kind]();
          subjects.set(id,shape);
        }
        const source=subjects.get(id)!;
        const old=previous?.[i];
        const model=old?.kind===item.kind && old.seat===item.seat ? existing[i] : source.clone();
        model.position.set(item.x,0,item.z);
        model.scale.copy(source.scale).multiplyScalar(item.size/100);
        model.rotation.y=radians(item.turn);
        props.add(model);
      });
      previous=state.items;
    }
    paper.material.color.set(state.background);
    platform.material.color.set(state.background);
    focus.y=state.camera.focus/100;
    camera.position.set(...orbit(state.camera.angle,state.camera.height,5.15)).add(focus);
    camera.lookAt(focus);
    if(wide) rig.children.slice(2).forEach(obj=>obj.visible=false);
    lights.forEach((lamp,i)=>{
      const light=state.lights[i];
      lamp.visible=!!light;
      if(!light) return;
      lamp.target.position.x=light.aim??0;
      lamp.angle=light.mask ? .48:.68;
      lamp.penumbra=light.mask ? .22:.92;
      lamp.map=null;
      if(light.mask){
        const key=light.mask+':'+(light.rotation??0);
        let texture=patterns.get(i);
        if(!texture || texture.name!==key){
          texture?.dispose();
          texture=gobo(light.mask,light.rotation??0);
          texture.name=key;
          patterns.set(i,texture);
        }
        lamp.map=texture;
      }
      lamp.position.set(...orbit(light.angle,light.height,3.8)).add(target);
      lamp.color.set(light.color);
      lamp.intensity=light.power*.94;
      if(wide){
        const {group,face}=stands[i](lamp.position,lamp.target.position); group.visible=true;
        face.color.copy(lamp.color).multiplyScalar(light.power/55);
        if(!group.parent) rig.add(group);
      }
    });
    if(wide) {
      const {group}=stands[maxLights](camera.position,focus); group.visible=true;
      if(!group.parent) rig.add(group);
    }
  }

  function render(width:number,height:number,showRig:boolean) {
    const aspect=width/height;
    if(canvas.width!==width || canvas.height!==height) renderer.setSize(width,height,false);
    rig.visible=showRig;
    paper.visible=!showRig;
    const view=showRig?overview:camera;
    view.aspect=aspect;
    if(showRig) {
      overview.position.set(6,10,12).multiplyScalar(1.13/Math.min(aspect,1));
      overview.lookAt(target);
    } else {
      camera.zoom=state.camera.zoom/100*Math.min(1,aspect/.9);
    }
    view.updateProjectionMatrix();
    renderer.render(scene,view);
  }

  function preview() {
    frame=0;
    const scale=Math.min(devicePixelRatio,2,1920/Math.max(1,canvas.clientWidth));
    if(canvas.clientWidth && canvas.clientHeight && state){
      compose();
      render(Math.round(canvas.clientWidth*scale),Math.round(canvas.clientHeight*scale),wide);
    }
  }
  function invalidate() {
    if(!frame) frame=requestAnimationFrame(preview);
  }
  const resize = new ResizeObserver(invalidate);
  resize.observe(canvas);
  return {
    update(next:Setup,showRig:boolean) {
      state=next;
      wide=showRig;
      invalidate();
    },
    capture() {
      cancelAnimationFrame(frame);
      compose();
      const [width,height]=shotSize(canvas.clientWidth,canvas.clientHeight);
      try {
        render(width,height,false);
        return canvas.toDataURL('image/png');
      } finally {
        preview();
      }
    },
    dispose() {
      cancelAnimationFrame(frame);
      resize.disconnect();
      lights.forEach(lamp=>lamp.shadow.dispose());
      patterns.forEach(texture=>texture.dispose());
      props.clear();
      subjects.forEach(group=>props.add(group));
      scene.traverse(obj=>{
        if(obj instanceof T.Mesh || obj instanceof T.LineSegments){
          obj.geometry.dispose();
          obj.material.map?.dispose();
          obj.material.dispose();
        }
      });
      environment.dispose();
      renderer.dispose();
    }
  };
}
