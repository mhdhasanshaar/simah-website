export const subjects = ['عطر', 'كرسي المخرج', 'شخص واقف','شخص جالس','نبتة','مكتبة'] as const;
export const seats=['كرسي المخرج','كرسي خشبي','كرسي مخملي','مقعد دائري','كرسي مكتب'];
export const masks=['بدون قناع','شباك','ستائر','قوس'];
export const maxLights=5;
export type Item={seat?:number;kind:number;name:string;x:number;z:number;turn:number;size:number};
export function makeItem(kind:number,index:number):Item {
  const x=[0,-1.15,1.15,0,-1.7,1.7,-1,1][index]??0;
  return {kind,name:subjects[kind]+' '+(index+1),x,z:index<3?0:index<6?-1.4:1.3,turn:0,size:100};
}
export type Light = { mask?:number; rotation?:number; aim?:number; name?:string; angle: number; height: number; power: number; color: string };
export const lightNames = ['رئيسي', 'تعبئة', 'خلفي','إضافي ٤','إضافي ٥'];
export const backdrops = [
  ['بنفسجي', '#694581'], ['وردي', '#b26b84'], ['رملي', '#cca884'],
  ['أزرق', '#456e9a'], ['أخضر', '#376b62'], ['رمادي', '#70727c'],
  ['أبيض', '#ffffff'], ['فحمي', '#25222e'],
];

export const looks = [
  { id: 'cinematic', name: 'سينمائي', background: backdrops[0][1], lights: [
    {angle:-48, height:38, power:95, color:'#ffe0ad'},
    {angle:65, height:18, power:52, color:'#98c8ff'},
    {angle:156, height:33, power:100, color:'#ff80cf'},
  ] },
  { id: 'daylight', name: 'نهاري', background: backdrops[6][1], lights: [
    {angle:32, height:46, power:90, color:'#fff6ee'},
    {angle:-66, height:24, power:44, color:'#d5e7ff'},
    {angle:-165, height:40, power:70, color:'#ffffff'},
  ] },
  { id: 'sunset', name: 'غروب', background: backdrops[2][1], lights: [
    {angle:70, height:15, power:103, color:'#ffa456'},
    {angle:-32, height:24, power:48, color:'#ffdbbc'},
    {angle:-135, height:18, power:91, color:'#ff7064'},
  ] },
  { id: 'neon', name: 'نيون', background: backdrops[7][1], lights: [
    {angle:-65, height:18, power:120, color:'#41eaff'},
    {angle:44, height:24, power:54, color:'#a373ff'},
    {angle:125, height:31, power:130, color:'#ff367b'},
  ] },
];

export const startCamera = { angle: 18, height: 9, zoom: 100, focus: 100 };
export type Setup = {
  items:Item[];
  camera: typeof startCamera;
  lights: Light[];
  background: string;
};
export const initial: Setup = { items:[makeItem(0,0)], camera: startCamera, lights: looks[0].lights, background: looks[0].background };
export function setupForLook(id: string | null): Setup {
  const look = looks.find(preset => preset.id === id);
  return look ? { ...initial, lights: look.lights, background: look.background } : initial;
}
export const radians = (angle:number) => angle * Math.PI / 180;
export const clamp = (n:number, min:number, max:number) => Math.min(max, Math.max(min, n));
export const wrap = (degrees:number) => ((degrees + 180) % 360 + 360) % 360 - 180;

// Front of the set is +Z, pointing down in the overhead diagram.
export function orbit(angle:number, height:number, distance:number): [number,number,number] {
  const a = radians(angle), h = radians(height);
  return [distance*Math.cos(h)*Math.sin(a), distance*Math.sin(h), distance*Math.cos(h)*Math.cos(a)];
}
export function planAngle(x:number, y:number) {
  return Math.round(Math.atan2(x, y) * 180 / Math.PI);
}

export function shotSize(width:number, height:number) {
  const scale=1920/Math.max(width,height);
  return [Math.round(width*scale), Math.round(height*scale)] as const;
}
