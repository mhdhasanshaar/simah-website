import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import type {ServiceCrestVariant} from '../../config/servicesCatalog';

export function serviceFinishes(){
  const metal=(color:number,roughness:number,metalness=.88)=>new T.MeshStandardMaterial({color,roughness,metalness});
  return {
    gold:metal(0xe7bc83,.26),
    plum:metal(0x512c57,.29,.72),
    dark:metal(0x211a2a,.36,.68),
    white:metal(0xcac3d1,.25),
    glass:new T.MeshPhysicalMaterial({color:0x392841,roughness:.13,metalness:.35,clearcoat:1,
      transparent:true,opacity:.72,side:T.DoubleSide,depthWrite:false}),
    panel:metal(0x956ea2,.32,.45),
    light:new T.MeshStandardMaterial({color:0xffdc98,emissive:0xffb949,emissiveIntensity:1.25})
  };
}

// Draw the small emblems at a fixed resolution so the edges stay sharp at any DPR.
function emblem(name:'facebook'|'instagram'|'youtube'|'linkedin'|'comments'|'messages'){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=256;
  const ctx=canvas.getContext('2d')!;
  ctx.scale(256/24,256/24);
  ctx.fillStyle=ctx.strokeStyle='#ffdfaa';
  ctx.lineWidth=1.8;
  ctx.lineJoin=ctx.lineCap='round';
  function dot(x:number,y:number,r:number){
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
  }
  function frame(x:number,y:number,w:number,h:number,r:number){
    ctx.beginPath();ctx.roundRect(x,y,w,h,r);
  }
  switch(name){
    case 'facebook':
      ctx.fill(new Path2D('M13.62 21v-8.21h2.76l.41-3.2h-3.17V7.55c0-.93.26-1.56 1.59-1.56h1.7V3.13c-.29-.04-1.3-.13-2.47-.13-2.45 0-4.12 1.49-4.12 4.24v2.35H7.56v3.2h2.76V21Z'));
      break;
    case 'instagram':
      frame(4,4,16,16,4);ctx.stroke();
      ctx.beginPath();ctx.arc(12,12,3.8,0,Math.PI*2);ctx.stroke();dot(17,7,1);
      break;
    case 'youtube':
      frame(2,5,20,14,4);ctx.fill();
      ctx.globalCompositeOperation='destination-out';
      ctx.fill(new Path2D('M10 8.5L16 12L10 15.5Z'));
      break;
    case 'linkedin':
      dot(5.5,5.7,1.95);ctx.fillRect(3.7,9,3.6,11);
      ctx.fill(new Path2D('M10 9h3.4v1.6C15 7.7 21 7.8 21 13.5V20h-3.6v-6c0-3.1-4-3-4 .1V20H10Z'));
      break;
    case 'comments':
      ctx.stroke(new Path2D('M6 5H18Q21 5 21 8V14Q21 17 18 17H11L6 21V17Q3 17 3 14V8Q3 5 6 5Z'));
      for(const x of [8,12,16])dot(x,11,1.1);
      break;
    case 'messages':
      frame(2.5,5,19,14,2);ctx.stroke();ctx.stroke(new Path2D('M3 6L12 13L21 6'));
  }
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  return new T.MeshBasicMaterial({map,transparent:true,toneMapped:false});
}

export function sculpture(id:ServiceCrestVariant, m:ReturnType<typeof serviceFinishes>){
  const group=new T.Group();
  const {gold,plum,dark,white,glass,light}=m;
  function add(geo:T.BufferGeometry,material:T.Material|T.Material[],x=0,y=0,z=0){
    const mesh=new T.Mesh(geo,material);
    mesh.position.set(x,y,z);
    group.add(mesh);
    return mesh;
  }
  function box(w:number,h:number,d:number,mat:T.Material,x=0,y=0,z=0,r=.08){
    return add(new RoundedBoxGeometry(w,h,d,3,r),mat,x,y,z);
  }
  function disk(r:number,d:number,mat:T.Material,x=0,y=0,z=0){
    const a=add(new T.CylinderGeometry(r,r,d,64),mat,x,y,z);
    a.rotation.x=Math.PI/2;
    return a;
  }
  function ring(r:number,t:number,x=0,y=0,z=0){
    return add(new T.TorusGeometry(r,t,12,80),gold,x,y,z);
  }
  function ticks(count:number,r:number,z:number,length:number,mat:T.Material){
    const marks=new T.InstancedMesh(new T.BoxGeometry(.011,1,.011),mat,count);
    const stamp=new T.Object3D();
    for(let i=0;i<count;i++){
      const a=i*Math.PI*2/count;
      const h=i%5?length*.4:length;
      stamp.position.set((r-h/2)*Math.sin(a),(r-h/2)*Math.cos(a),z);
      stamp.rotation.z=-a;
      stamp.scale.set(i%5?1:2,h,1);
      stamp.updateMatrix();
      marks.setMatrixAt(i,stamp.matrix);
    }
    group.add(marks);
  }
  function rod(a:T.Vector3,b:T.Vector3,r:number,mat:T.Material){
    const mid=a.clone().lerp(b,.5);
    const bar=add(new T.CylinderGeometry(r,r,a.distanceTo(b),10),mat,mid.x,mid.y,mid.z);
    bar.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.clone().sub(a).normalize());
  }
  function outline(points:number[][],mat:T.Material,z:number,bevel=.009){
    const path=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
    return add(new T.ExtrudeGeometry(path,{depth:.12,bevelSize:bevel,bevelThickness:bevel,bevelSegments:3}),mat,0,0,z);
  }
  switch(id){
    case 'compass':
      disk(1.09,.32,plum);
      for(const z of [-.15,.1])ring(1.085,.018,0,0,z);
      disk(1.04,.055,gold,0,0,.17);
      disk(.99,.04,dark,0,0,.195);
      ring(1.055,.035,0,0,.187);
      ring(.74,.009,0,0,.218);
      ring(.46,.006,0,0,.218);
      ticks(120,.96,.22,.15,gold);
      ticks(60,.7,.22,.055,white);
      for(let i=0;i<8;i++){
        outline([[-.06,.48],[0,i%2?.61:.71],[.06,.48]],i%2?plum:gold,.115).rotation.z=i*Math.PI/4;
      }
      for(const flip of [0,Math.PI]){
        for(const side of [-1,1]){
          const face=outline([[0,0],[side*.133,0],[0,.815]],flip?(side<0?white:plum):(side<0?gold:dark),.28,0);
          face.rotation.z=flip+.52;
        }
      }
      disk(.13,.085,gold,0,0,.45);
      disk(.086,.03,dark,0,0,.502);
      disk(.038,.025,white,0,0,.525);
      group.rotation.set(.24,-.13,.03);
      break;
    case 'monolith': {
      const loop=(radius:number,y:number,offset:number)=>Array.from({length:8},(_,i)=>{
        const a=(i+offset)*Math.PI/4;
        return new T.Vector3(radius*Math.cos(a),y,radius*Math.sin(a));
      });
      const crown=loop(.62,.76,.5),belt=loop(1.14,.28,0);
      const tip=new T.Vector3(0,-1.03,0);
      const faces:number[]=[];
      for(let i=0;i<8;i++){
        const j=(i+1)%8;
        for(const v of [belt[i],crown[i],belt[j],belt[j],crown[i],crown[j],belt[j],tip,belt[i]])faces.push(...v.toArray());
        rod(belt[i],belt[j],.014,gold);
        rod(crown[i],crown[j],.012,gold);
        rod(crown[i],belt[i],.009,white);
        rod(belt[i],tip,.008,gold);
      }
      const cut=new T.BufferGeometry();
      cut.setAttribute('position',new T.Float32BufferAttribute(faces,3));
      cut.computeVertexNormals();
      add(cut,glass);
      add(new T.CylinderGeometry(.61,.61,.015,8),glass,0,.76).rotation.y=Math.PI/8;
      add(new T.OctahedronGeometry(.63),plum,0,.1).rotation.y=.39;
      group.rotation.set(.29,.18,-.16);
      break;
    }
    case 'signal': {
      const labels=['facebook','instagram','youtube','linkedin','comments','messages'] as const;
      labels.forEach((name,i)=>{
        const a=i*Math.PI/3;
        const x=.89*Math.sin(a),y=.89*Math.cos(a),z=i%2?.13:-.09;
        rod(new T.Vector3(),new T.Vector3(x,y,z),.02,gold);
        disk(.37,.13,plum,x,y,z);
        ring(.355,.018,x,y,z+.064);
        disk(.33,.012,dark,x,y,z+.066);
        add(new T.PlaneGeometry(.59,.59),emblem(name),x,y,z+.08);
      });
      disk(.185,.18,gold);
      disk(.135,.04,plum,0,0,.1);
      ring(.105,.012,0,0,.126);
      group.rotation.y=.2;
      break;
    }
    case 'pulse': {
      // Revolve the outer shell and the acoustic throat around the same axis.
      const axis=.14;
      const turn=(mat:T.Material,profile:[number,number][])=>{
        const points=profile.map(([x,r])=>new T.Vector2(r,x));
        add(new T.LatheGeometry(points,96),mat,0,axis).rotation.z=-Math.PI/2;
      };
      const trim=(x:number,r:number,width:number,mat=gold)=>{
        add(new T.TorusGeometry(r,width,10,96),mat,x,axis).rotation.y=Math.PI/2;
      };
      turn(plum,[[-.56,.296],[-.42,.3],[-.26,.315],[-.08,.345],[.1,.392],
        [.26,.45],[.41,.52],[.55,.599],[.68,.69],[.75,.738],[.79,.74]]);
      turn(dark,[[.79,.74],[.807,.72],[.795,.697],[.68,.61],[.55,.526],
        [.4,.446],[.23,.378],[.06,.323],[-.12,.28],[-.33,.25],[-.4,0]]);
      trim(.79,.721,.024);
      trim(.722,.72,.009);
      trim(.55,.527,.008,white);
      trim(.41,.452,.006);
      // Recessed driver with a polished bezel and concentric grille.
      turn(plum,[[-.38,.112],[.26,.133],[.49,.168],[.637,.212],[.675,.21],[.68,0]]);
      turn(dark,[[.68,.195],[.694,.187],[.694,0]]);
      trim(.677,.208,.013);
      for(let i=1;i<6;i++)trim(.696,.031*i,.006,i===5?gold:plum);

      turn(dark,[[-1.15,0],[-1.15,.235],[-1.135,.28],[-1.1,.313],
        [-1.05,.328],[-.62,.328],[-.564,.315],[-.535,.295]]);
      for(let i=0;i<6;i++)trim(-1.032+i*.044,.329,.011,plum);
      trim(-1.09,.319,.009,white);
      trim(-.663,.328,.013);
      trim(-.57,.315,.012);
      trim(-.47,.299,.007);
      const grip=new T.Group();
      grip.position.set(-.767,-.113,0);
      grip.rotation.z=.19;
      group.add(grip);
      grip.add(box(.342,.83,.296,dark,0,-.37,0,.062));
      grip.add(box(.357,.103,.31,plum,0,-.755,0,.033));
      grip.add(box(.347,.017,.302,gold,0,-.708,0,.008));
      grip.add(box(.125,.215,.147,gold,.167,-.173,0,.031));
      for(const side of [-1,1]){
        grip.add(box(.232,.58,.022,plum,0,-.373,side*.146,.011));
        for(const y of [-.14,-.605])grip.add(disk(.022,.012,gold,0,y,side*.159));
      }
      group.rotation.set(.09,-.49,.22);
      break;
    }
    case 'cinema': {
      box(2,1.18,.22,gold,0,-.37,0,.06);
      box(1.91,1.07,.036,dark,0,-.37,.11,.036);
      outline([[-.17,-.08],[-.17,-.68],[.34,-.38]],gold,.13);
      for(const y of [-.81,-.785])box(1.69,.009,.015,gold,0,y,.14);
      for(const tilt of [0,.35]){
        const slat=new T.Group();
        slat.position.set(-.97,.285,0);
        slat.rotation.z=tilt;
        group.add(slat);
        slat.add(box(2,.25,.28,dark,.97,tilt?.245:0));
        for(let i=0;i<5;i++){
          const skew=tilt?.064:-.064;
          const stripe=outline([[-.095-skew,-.121],[.095-skew,-.121],[.095+skew,.121],[-.095+skew,.121]],i%2?white:gold,.04,0);
          stripe.position.set(.31+i*.366,tilt?.245:0,.04);
          slat.add(stripe);
        }
      }
      disk(.132,.063,gold,-.891,.31,.165);
      disk(.057,.04,dark,-.891,.31,.202);
      group.rotation.set(.02,.035,-.065);
      break;
    }
    case 'grid':
      for(const z of [-.54,0,.54]){
        box(2.05,1.43,.06,z<0?m.panel:glass,0,0,z,.027);
        for(const y of [-.7,.7])box(2,.028,.034,gold,0,y,z);
        for(const x of [-1,1])box(.028,1.4,.034,gold,x,0,z);
      }
      for(const x of [-.84,-.72,-.6])disk(.04,.025,light,x,.55,.58);
      box(2,.019,.02,white,0,.415,.58);
      box(.69,.86,.048,m.panel,-.52,-.126,.58,.024);
      disk(.085,.022,gold,-.67,.1,.616);
      outline([[-.83,-.48],[-.63,-.19],[-.54,-.29],[-.38,-.07],[-.21,-.48]],gold,.51,0);
      for(const [i,w] of [.85,.67,.76].entries())box(w,.054,.024,white,.85-w/2,.19-i*.15,.58);
      box(.43,.15,.03,gold,.64,-.39,.58);
      group.rotation.set(.21,-.32,-.07);
      break;
    case 'beacon': {
      const pin=new T.Shape();
      pin.moveTo(0,-.67);
      pin.lineTo(-.52,.12);
      pin.absarc(0,.45,.616,Math.PI+.565,-.565,true);
      pin.closePath();
      const hole=new T.Path();
      hole.absarc(0,.45,.31,0,Math.PI*2,false);
      pin.holes.push(hole);
      add(new T.ExtrudeGeometry(pin,{depth:.26,bevelSegments:3,bevelThickness:.032,bevelSize:.026}),[plum,gold],0,0,-.13);
      ring(.29,.017,0,.45,.164);
      for(let i=0;i<8;i++){
        const points=Array.from({length:64},(_,j)=>{
          const a=j*Math.PI/32;
          const r=(.19+i*.135)*(1+.12*Math.sin(3*a+i*.21)+.085*Math.cos(5*a));
          return new T.Vector3(r*Math.cos(a),-.76-i*.027,r*Math.sin(a));
        });
        add(new T.TubeGeometry(new T.CatmullRomCurve3(points,true),80,.009,6,true),i%3?gold:white);
      }
      group.rotation.x=.19;
      group.scale.setScalar(.91);
      group.position.y=.09;
    }
  }
  return group;
}
