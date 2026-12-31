import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

type Point = [number, number, number];
function finish(color:string, roughness=.6, metalness=0) {
  return new T.MeshStandardMaterial({color, roughness, metalness});
}

function sculpt(parent:T.Group) {
  function mesh(geo:T.BufferGeometry, mat:T.Material, pos:Point) {
    const m = new T.Mesh(geo, mat);
    m.position.set(...pos);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  }
  function box(mat:T.Material, pos:Point, size:Point, bevel=.015) {
    return mesh(new RoundedBoxGeometry(...size, bevel>=.05?2:1, bevel), mat, pos);
  }
  function oval(mat:T.Material, pos:Point, size:Point) {
    const hero=Math.max(...size)>.14;
    const m = mesh(new T.SphereGeometry(1,hero?24:16,hero?16:10), mat, pos);
    m.scale.set(...size);
    return m;
  }
  function column(mat:T.Material, y:number, radius:number, height:number, bottom=radius) {
    return mesh(new T.CylinderGeometry(radius, bottom, height, radius>.4?64:40), mat, [0,y,0]);
  }
  function rod(mat:T.Material, a:Point, b:Point, r:number, end=r) {
    const start = new T.Vector3(...a), delta = new T.Vector3(...b).sub(start);
    const m = mesh(new T.CylinderGeometry(end, r, delta.length(), r>.07?16:12), mat,
      start.addScaledVector(delta,.5).toArray());
    m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());
    return m;
  }
  return {mesh,box,oval,column,rod};
}

function lettering(bottle:boolean) {
  const canvas = document.createElement('canvas');
  canvas.width=1024;
  canvas.height=bottle ? 1024 : 256;
  const ctx=canvas.getContext('2d')!;
  ctx.fillStyle='#ffde9b';
  ctx.textAlign='center';
  if (bottle) {
    ctx.strokeStyle='#ffde9b';
    ctx.lineWidth=5;
    ctx.strokeRect(12,12,1000,1000);
    ctx.strokeRect(28,28,968,968);
    ctx.save();
    ctx.translate(512,225);
    ctx.rotate(Math.PI/4);
    ctx.strokeRect(-73,-73,146,146);
    ctx.fillRect(-40,-40,80,80);
    ctx.restore();
    ctx.font='142px Georgia, serif';
    ctx.fillText('S I M A H',512,540);
    ctx.font='56px Georgia, serif';
    ctx.fillText('N °   0 1',512,683);
    ctx.font='32px Arial';
    ctx.fillText('E A U   D E   P A R F U M',512,875);
  } else {
    ctx.font='bold 104px Arial';
    ctx.fillText('D I R E C T O R',512,163);
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=4;
  return new T.MeshStandardMaterial({map,transparent:true,roughness:.36,metalness:.24});
}

function perfume() {
  const bottle = new T.Group();
  const {box, column, mesh} = sculpt(bottle);
  const gold = finish('#efbb68',.24,.86);
  const dark = finish('#1b1123',.27,.52);
  const crystal = new T.MeshPhysicalMaterial({
    color:'#541049',roughness:.14,metalness:.28,clearcoat:1,clearcoatRoughness:.085,
  });
  const base = finish('#38273e',.36,.45);
  column(base,.125,1.08,.25);
  column(gold,.192,1.084,.014);
  column(gold,.238,1.082,.006);
  column(dark,.255,1.055,.012);
  box(crystal,[0,.868,0],[1.04,1.22,.61],.116);
  box(dark,[0,.313,0],[.97,.106,.56],.045);
  box(gold,[0,.347,0],[.983,.014,.565],.007);
  // Raised fluting catches the side and back lights.
  for(const s of [-1,1]) {
    for(let i=-4;i<=4;i++) box(crystal,[s*.519,.88,i*.04],[.027,1.03,.026],.013);
    for(let i=0;i<3;i++) box(crystal,[s*(.355+i*.034),.88,.304],[.022,1.01,.021],.01);
  }
  box(dark,[0,.89,.305],[.647,.663,.023],.011);
  mesh(new T.PlaneGeometry(.637,.65),lettering(true),[0,.89,.318]).castShadow=false;
  column(gold,1.493,.235,.047,.269);
  column(dark,1.553,.176,.085);
  column(gold,1.565,.185,.054);
  column(gold,1.62,.307,.037,.285);
  column(dark,1.784,.314,.295);
  for(let i=0;i<64;i++){
    const a=i*Math.PI/32;
    box(gold,[.312*Math.sin(a),1.785,.312*Math.cos(a)],[.024,.28,.011],.005).rotation.y=a;
  }
  column(gold,1.936,.297,.035,.317);
  column(dark,1.956,.273,.009);
  box(gold,[0,1.962,0],[.157,.006,.157],.002).rotation.y=Math.PI/4;
  return bottle;
}

function chair() {
  const frame = new T.Group();
  const {box,rod,mesh} = sculpt(frame);
  const wood = finish('#ab5e31',.35);
  const brass = finish('#efb864',.23,.8);
  const canvas = finish('#201c2b',.89);
  const rubber = finish('#141217');
  for(const side of [-1,1]) {
    const x=side*.525;
    for(const z of [-.39,.39]) {
      const rail=box(wood,[0,.51,z+.036*side],[.095,1.385,.066],.014);
      rail.rotation.z=side*.785;
      box(rubber,[side*.482,.032,z+.036*side],[.128,.065,.09]);
      rod(brass,[0,.51,z-.09],[0,.51,z+.09],.044);
      rod(wood,[x,.982,z],[x,1.31,z],.04);
      rod(brass,[x,1.25,z],[x,1.29,z],.043);
    }
    box(wood,[x,.977,0],[.11,.095,.99]);
    box(wood,[x,1.34,0],[.145,.066,1.03],.031);
    rod(wood,[x,1,-.38],[x,1.94,-.525],.042);
    rod(brass,[x,1.935,-.524],[x,1.967,-.529],.043);
    rod(wood,[side*.245,.265,-.39],[side*.245,.265,.39],.035);
  }
  box(canvas,[0,1.02,0],[1.05,.061,.9],.027);
  box(canvas,[0,1.692,-.488],[1.129,.44,.087],.036).rotation.x=-.155;
  for(const z of [-.442,-.533]) {
    const label=mesh(new T.PlaneGeometry(.95,.238),lettering(false),[0,1.692,z]);
    label.rotation.set(-.155,z<-.5?Math.PI:0,0);
    label.castShadow=false;
  }
  return frame;
}

// A stylised, posed fashion figure, built locally so no model downloads are needed.
function model(seated=false) {
  const figure = new T.Group();
  const {box,oval,rod} = sculpt(figure);
  const skin=finish('#c78359'), hair=finish('#261a1a',.79), jeans=finish('#222738',.88);
  const jacket=finish('#286263',.72), rib=finish('#19363c'), tee=finish('#fff1d2');
  const sole=finish('#ded1bb'), lenses=finish('#180f21',.16,.45), trim=finish('#edb862',.25,.78);
  oval(jeans,[0,.894,0],[.226,.15,.145]);
  for (const s of [-1,1]){
    const x=s*.127, foot=s===1?.183:-.149, z=seated ? .45:s===1?.058:-.047;
    const knee=seated ? .87:.49, ankle=seated ? .46:.152;
    rod(jeans,[x,.91,0],[foot,knee,z+.022],.117,.092);
    oval(jeans,[foot,knee,z+.022],[.093,.12,.093]);
    rod(jeans,[foot,knee,z+.022],[foot,ankle,z],.094,.079);
    const shoe=figure.children.length;
    box(tee,[foot,.096,z+.041],[.182,.154,.323],.069).rotation.y=s*.15;
    box(sole,[foot,.031,z+.044],[.187,.061,.329],.028).rotation.y=s*.15;
    for(let i=0;i<3;i++) box(rib,[foot,.172,z+.04+i*.022],[.084,.009,.009]);
    if(seated) figure.children.slice(shoe).forEach(m=>m.position.y+=.31);
    oval(jacket,[s*.222,1.362,0],[.119,.114,.137]);
    const elbow:Point=[s*.30,1.116,seated ? .055:-.01];
    const wrist:Point=seated?[s*.17,1.025,.324]:[s*.23,.965,.115];
    rod(jacket,[s*.222,1.375,0],elbow,.111,.087);
    oval(jacket,elbow,[.088,.094,.088]);
    rod(jacket,elbow,wrist,.09,.063);
    oval(rib,wrist,[.067,.06,.062]);
    const palm:Point=seated?[s*.145,1.015,.399]:[s*.202,.9,.122];
    oval(skin,palm,[.064,.052,.066]);
    if(seated){
      for(let f=0;f<4;f++){
        const finger=palm[0]+s*(f-1.5)*.023;
        rod(skin,[finger,1.012,.43],[finger,.976,.488-Math.abs(f-1)*.008],.014,.011);
      }
      oval(skin,[s*.09,1,.41],[.018,.021,.043]);
    }
    box(jacket,[s*.145,1.178,.026],[.192,.558,.325],.086).rotation.z=-s*.046;
    box(rib,[s*.154,1.264,.19],[.119,.097,.012],.006);
    box(jacket,[s*.154,1.291,.201],[.128,.037,.012],.005);
    oval(trim,[s*.154,1.287,.21],[.009,.009,.005]);
    rod(trim,[s*.051,.939,.175],[s*.083,1.382,.173],.006);
    rod(rib,[s*.157,1.473,.094],[s*.07,1.333,.177],.039);
  }
  box(tee,[0,1.185,0],[.372,.557,.296],.09);
  rod(skin,[0,1.411,0],[0,1.597,0],.083);
  const head=new T.Group();
  figure.add(head);
  head.position.y=1.665;
  head.scale.setScalar(.85);
  head.rotation.set(.035,-.115,-.035);
  const face=sculpt(head);
  const blush=finish('#9c533c'), eyes=finish('#fff2d8'), iris=finish('#512c20');
  face.oval(skin,[0,.02,0],[.165,.201,.158]);
  face.oval(hair,[0,-.093,.019],[.143,.124,.133]);
  face.oval(skin,[0,-.019,.044],[.145,.161,.132]);
  face.oval(skin,[0,-.037,.169],[.021,.045,.02]);
  face.oval(skin,[0,-.064,.18],[.03,.019,.02]);
  face.oval(blush,[0,-.118,.144],[.043,.009,.01]);
  face.oval(hair,[0,-.096,.154],[.048,.011,.008]);
  face.oval(hair,[0,.088,-.054],[.177,.153,.149]);
  for(let i=0;i<8;i++){
    const t=i/7;
    const wave=face.oval(hair,[-.135+t*.26,.164+.035*Math.sin(t*3),.074-Math.abs(t-.45)*.1],[.051,.081,.099]);
    wave.rotation.set(-.31,-.23,-.64);
  }
  for(const s of [-1,1]){
    face.oval(skin,[s*.157,-.025,0],[.032,.053,.035]);
    face.oval(blush,[s*.168,-.022,.026],[.014,.028,.012]);
    face.oval(hair,[s*.147,.062,.015],[.024,.084,.062]);
    const eye=face.oval(eyes,[s*.066,.002,.157],[.035,.021,.012]);
    eye.rotation.y=s*.43;
    face.oval(iris,[s*.064,.003,.166],[.017,.02,.009]);
    face.oval(lenses,[s*.064,.003,.173],[.011,.014,.005]);
    face.oval(eyes,[s*.064-.004,.01,.178],[.004,.004,.003]);
    const brow=face.oval(hair,[s*.067,.046,.15],[.043,.01,.011]);
    brow.rotation.set(0,s*.43,-s*.13);
  }
  return figure;
}

export function seatModel(style:number){
  if(style===0){
    const frame=chair();
    frame.scale.setScalar(.72);
    return frame;
  }
  const group=new T.Group();
  const {box,rod,column,oval}=sculpt(group);
  const wood=finish('#95562e',.38),velvet=finish('#84284b',.92);
  const leather=finish('#25232d',.54),metal=finish('#aaa9b5',.29,.83);
  if(style===1){
    box(wood,[0,.406,0],[.68,.06,.57],.023);
    for(const s of [-1,1]){
      for(const z of [-.22,.22]) rod(wood,[s*.31,0,z*1.14],[s*.27,.41,z],.024,.039);
      rod(wood,[s*.27,.41,-.22],[s*.27,1.04,-.296],.031);
    }
    for(let i=-2;i<=2;i++) rod(wood,[i*.09,.41,-.22],[i*.09,.975,-.29],.015);
    box(wood,[0,1.008,-.287],[.64,.114,.056],.027);
  } else if(style===2){
    for(const x of [-.33,.33])for(const z of [-.24,.24]) rod(metal,[x,0,z],[x,.21,z],.026);
    box(velvet,[0,.255,0],[.89,.23,.69],.094);
    box(velvet,[0,.373,0],[.73,.133,.65],.066);
    box(velvet,[0,.651,-.31],[.891,.81,.21],.101).rotation.x=-.105;
    for(const s of [-1,1])box(velvet,[s*.403,.48,0],[.137,.457,.68],.067);
    for(let x=-2;x<=2;x++) oval(velvet,[x*.14,.807,-.214],[.025,.025,.022]);
  } else if(style===3){
    column(metal,.019,.285,.038);
    column(metal,.204,.044,.36);
    column(wood,.373,.327,.055);
    column(leather,.415,.315,.044);
  } else {
    column(metal,.222,.045,.313);
    for(let i=0;i<5;i++){
      const a=i*Math.PI*.4,x=.33*Math.sin(a),z=.33*Math.cos(a);
      rod(metal,[0,.126,0],[x,.067,z],.027);
      oval(leather,[x,.04,z],[.045,.04,.045]);
    }
    box(leather,[0,.38,0],[.692,.116,.607],.057);
    rod(metal,[0,.31,-.24],[0,1.06,-.34],.043);
    box(leather,[0,.853,-.298],[.62,.819,.13],.065).rotation.x=-.128;
    for(const s of [-1,1]){
      rod(metal,[s*.32,.37,0],[s*.373,.68,0],.024);
      box(leather,[s*.373,.685,0],[.076,.054,.394],.025);
    }
  }
  return group;
}

export function sitting(style=0){
  const group=new T.Group();
  const person=model(true);
  person.position.set(0,style===0?-.014:-.31,-.075);
  group.add(seatModel(style),person);
  if(style===0){
    const {rod}=sculpt(group);
    const rail=finish('#a5623c');
    for(const s of [-1,1]) rod(rail,[s*.30,.49,.28],[s*.30,.287,.44],.022);
    rod(rail,[-.32,.287,.44],[.32,.287,.44],.022);
  }
  return group;
}

function plant(){
  const group=new T.Group();
  const {column,oval,rod}=sculpt(group);
  const clay=finish('#ca7752'),stem=finish('#36583b');
  column(clay,.23,.27,.46,.185);
  column(clay,.43,.287,.085);
  column(finish('#36251f'),.467,.256,.01);
  const greens=['#396f40','#5c9748','#236242'].map(c=>finish(c));
  for(let i=0;i<24;i++){
    const a=i*2.4, r=.37-i*.012, y=.73+i*.044;
    const x=Math.sin(a)*r,z=Math.cos(a)*r;
    rod(stem,[x*.18,.46,z*.18],[x,y,z],.011,.005);
    const leaf=oval(greens[i%3],[x,y,z],[.105,.255,.033]);
    leaf.rotation.set(1.48-i*.045,a,.15,'YXZ');
  }
  return group;
}

function bookshelf(){
  const group=new T.Group();
  const {box}=sculpt(group);
  const wood=finish('#75412a'), paper=finish('#f2d5a5');
  const books=['#723b48','#265354','#c07d42','#333548','#a99c77'].map(c=>finish(c));
  box(wood,[0,1,-.15],[1.39,2,.04]);
  for(const sign of [-1,1]) box(wood,[sign*.68,1,0],[.055,2,.36]);
  for(let j=0;j<=5;j++){
    box(wood,[0,.025+.39*j,0],[1.34,.05,.36]);
    if(j===5) break;
    for(let i=0;i<12;i++){
      const x=-.59+i*.104,h=.21+.1*Math.abs(Math.sin(i*7+j)),y=.05+.39*j;
      box(books[(i*3+j)%5],[x,y+h/2,.016],[.098,h,.24],.008);
      box(paper,[x,y+h*.76,.138],[.067,.012,.005]);
    }
  }
  return group;
}

export const buildSubject = [perfume,chair,model,sitting,plant,bookshelf];
