import {useEffect,useRef,useState} from 'react';
import * as T from 'three';
import {createSimahStudioEnvironment} from '../three/materials/simahStudioEnv';
import {sculpture,serviceFinishes} from '../three/worlds/serviceSculptures';
import type {ServiceCrestVariant} from '../config/servicesCatalog';
import {ServiceCoverCrest} from './ServiceCoverCrest';

export default function ServiceModel({variant,accentHex}:{variant:ServiceCrestVariant;accentHex:string}){
  const canvas=useRef<HTMLCanvasElement>(null);
  const [fallback,setFallback]=useState(false);
  const select=useRef<(id:ServiceCrestVariant)=>void>(()=>{});
  const current=useRef(variant);
  useEffect(()=>{current.current=variant;select.current(variant)},[variant]);
  useEffect(()=>{
    const node=canvas.current!;
    let dispose=()=>{};
    const observer=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)return;
      observer.disconnect();
      let renderer:T.WebGLRenderer;
      try {renderer=new T.WebGLRenderer({canvas:node,alpha:true,antialias:true})}
      catch {setFallback(true);return}
      const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.1,30);
      const env=createSimahStudioEnvironment(renderer);
      const materials=serviceFinishes();
      scene.environment=env.texture;
      renderer.toneMapping=T.ACESFilmicToneMapping;
      renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
      scene.environmentIntensity=.54;
      const key=new T.DirectionalLight(0xffefda,2.4);
      key.position.set(-4,5,3);
      const rim=new T.DirectionalLight(0xcebfff,3.4);
      rim.position.set(3,2,-3);
      const glint=new T.DirectionalLight(0xffd49c,1.45);
      const pivot=new T.Group();
      scene.add(key,rim,glint,pivot);
      const motion=matchMedia('(prefers-reduced-motion: reduce)');
      let x=0,y=0,frame=0,visible=false,start=0,model:T.Group|undefined;
      const clear=(obj:T.Object3D)=>obj.traverse(child=>{
        if(!(child instanceof T.Mesh))return;
        child.geometry.dispose();
        if(child instanceof T.InstancedMesh)child.dispose();
        if(child.material instanceof T.MeshBasicMaterial){
          child.material.map?.dispose();
          child.material.dispose();
        }
      });
      function draw(time:number){
        frame=0;
        if(!visible)return;
        const t=motion.matches?0:time*.001;
        const progress=motion.matches?1:Math.min(1,Math.max(0,(time-start)/950));
        const intro=(1-progress)**3;
        glint.position.set(5*Math.sin(t*.49),1.2,4);
        pivot.position.y=Math.sin(t*.78)*.023;
        pivot.rotation.set(.13+Math.sin(t*.47)*.045+y*.18,-.24+Math.sin(t*.37)*.19+x*.32-intro*.68,-.04+intro*.1);
        pivot.scale.setScalar(1-intro*.21);
        renderer.render(scene,camera);
        if(!motion.matches)frame=requestAnimationFrame(draw);
      }
      const refresh=()=>{if(!frame&&visible)frame=requestAnimationFrame(draw)};
      select.current=id=>{
        if(model){
          if(visible&&!motion.matches)node.animate([
            {opacity:0,filter:'blur(5px)'},{opacity:1,filter:'blur(0px)'}
          ],{duration:680,easing:'cubic-bezier(.22,.6,.25,1)'});
          pivot.remove(model);
          clear(model);
        }
        model=sculpture(id,materials);
        pivot.add(model);
        start=performance.now();
        refresh();
      };
      select.current(current.current);
      const size=new ResizeObserver(()=>{
        const {clientWidth:w,clientHeight:h}=node;
        if(!w||!h)return;
        camera.aspect=w/h;
        camera.position.z=Math.max(5.35,6.8/camera.aspect);
        camera.updateProjectionMatrix();
        renderer.setSize(w,h,false);
        refresh();
      });
      size.observe(node);
      const view=new IntersectionObserver(([e])=>{visible=e.isIntersecting;refresh()});
      view.observe(node);
      motion.addEventListener('change',refresh);
      node.onpointermove=e=>{
        if(motion.matches||e.pointerType==='touch')return;
        x=e.offsetX/node.clientWidth-.5;y=e.offsetY/node.clientHeight-.5;
      };
      node.onpointerleave=()=>{x=y=0};
      dispose=()=>{
        cancelAnimationFrame(frame);size.disconnect();view.disconnect();
        motion.removeEventListener('change',refresh);
        node.onpointermove=node.onpointerleave=null;
        clear(scene);env.dispose();Object.values(materials).forEach(mat=>mat.dispose());renderer.dispose();
        select.current=()=>{};
      };
    },{rootMargin:'400px'});
    observer.observe(node);
    return ()=>{observer.disconnect();dispose()};
  },[]);
  return fallback?<ServiceCoverCrest variant={variant} accentHex={accentHex}/>:<canvas aria-hidden="true" ref={canvas}/>;
}
