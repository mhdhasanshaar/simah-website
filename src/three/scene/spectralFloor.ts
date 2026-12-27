import * as T from 'three';
import type { DivisionId } from '../../config/universeData';
import type { WorldSculptureHandle } from '../worlds/types';

export const FLOOR_Y = -2.25;
type Sculpture = DivisionId | 'core';

// Shared by all instances. A real lower rim stays visible when the camera
// dips towards the floor, without a second transparency pass per tile.
function tileGeometry(compact: boolean) {
  const shape = new T.Shape();
  const edge = .54, flat = .46;
  shape.moveTo(-flat, -edge);
  shape.lineTo(flat, -edge);
  shape.quadraticCurveTo(edge, -edge, edge, -flat);
  shape.lineTo(edge, flat);
  shape.quadraticCurveTo(edge, edge, flat, edge);
  shape.lineTo(-flat, edge);
  shape.quadraticCurveTo(-edge, edge, -edge, flat);
  shape.lineTo(-edge, -flat);
  shape.quadraticCurveTo(-edge, -edge, -flat, -edge);
  const geometry = new T.ExtrudeGeometry(shape, {
    bevelEnabled: false, depth: .055, curveSegments: compact ? 1 : 2,
  });
  geometry.clearGroups();
  return geometry.rotateX(-Math.PI / 2);
}

export function createSpectralFloor(parent: T.Group, worlds: Pick<WorldSculptureHandle, 'id' | 'group'>[], compact = false) {
  const contacts = worlds.map(() => new T.Vector4());
  const u = {
    clock: {value: 0}, strength: {value: 0}, motion: {value: 1},
    contacts: {value: contacts}, cursor: {value: new T.Vector2()},
    trail: {value: new T.Vector2()}, pressure: {value: 0},
    focus: {value: new T.Vector2()}, pulse: {value: 0},
    activity: {value: 0},
  };
  const material = new T.ShaderMaterial({
    uniforms: u,
    defines: {CONTACTS: worlds.length, EXTENT: compact ? '12.' : '15.'},
    // Add the emitted light and attenuate the studio reflection underneath
    // each sculpture, including in the bright part of the agency camera arc.
    transparent: true, depthWrite: false, blending: T.CustomBlending,
    blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
    vertexShader: `
      uniform float clock, motion, pressure, pulse, activity;
      uniform vec2 cursor, trail, focus;
      uniform vec4 contacts[CONTACTS];
      varying vec2 tile;
      varying float light, gold, mask, shade, wall;
      float bell(float x){ return exp(-x*x); }
      void main(){
        vec2 p = instanceMatrix[3].xz;
        float t = clock*.56;
        float seed = fract(sin(dot(p,vec2(51.7,19.2)))*413.2);
        float drift = .5+.5*sin(.91*p.x+.47*p.y+t+1.6*sin(.64*p.y-t));
        drift *= .82+.18*sin(.42*p.x-.78*p.y-1.3*t);
        float r = length(p-focus);
        float pool = bell((r-2.05)*.65);
        float touch = pressure*(bell(length(p-cursor)*.72)+.43*bell(length(p-trail)*.47));
        float wave = bell((r-max(0.,pulse-.16)*7.8)*.94)*smoothstep(.14,.52,pulse)*(1.-smoothstep(1.,1.77,pulse));
        gold = .62*wave + .55*pool*activity + .18*touch;
        light = (.054+.73*drift*drift*drift+.41*pool+.88*touch+.21*wave)*(.73+.27*seed);
        mask = (1.-smoothstep(EXTENT*.58,EXTENT,length(p)))*(1.-smoothstep(6.,12.,p.y));
        shade = 1.;
        // Evaluate on the corners of each tile so the penumbra crosses its surface.
        vec4 v = instanceMatrix*vec4(position,1.);
        for(int i=0; i<CONTACTS; ++i){
          vec4 c = contacts[i];
          vec2 d = (v.xz-c.xy)/c.z;
          shade *= 1.-c.w*exp(-dot(d,d));
        }
        v.y += .012+motion*(.029*seed+.054*light+.095*gold+.045*touch);
        tile = position.xz/.54;
        wall = 1.-abs(normal.y);
        gl_Position = projectionMatrix*modelViewMatrix*v;
      }`,
    fragmentShader: `
      uniform float strength;
      varying vec2 tile;
      varying float light, gold, mask, shade, wall;
      void main(){
        vec2 q = abs(tile)-.85;
        float d = length(max(q,0.))+min(max(q.x,q.y),0.)-.15;
        float aa = max(.05,fwidth(d));
        float bevel = (.05/aa)*exp(-abs(d+.038)/aa)*(.8+.28*tile.x-.29*tile.y);
        float frost = .45+.12*tile.y+.22*exp(-abs(d)*4.);
        vec3 glass = mix(vec3(.44,.064,.45),vec3(1.,.54,.15),min(1.,gold));
        vec3 shine = mix(vec3(.96,.55,1.),vec3(1.,.88,.57),min(1.,gold));
        vec3 rgb = mix(glass*frost + shine*bevel, glass*.44 + shine*.29, wall);
        float alpha = mask*strength;
        float glow = min(.97,.82*light+.56*gold);
        gl_FragColor = vec4(rgb*glow*shade*alpha, (1.-shade)*alpha*.86);
      }`,
  });
  const geometry = tileGeometry(compact);
  const mesh = new T.InstancedMesh(geometry, material, 27*27);
  mesh.name = 'spectral-floor';
  mesh.renderOrder = -1;
  const matrix = new T.Matrix4().makeRotationY(Math.PI/4);
  let count = 0;
  for(let x=-13; x<=13; x++) for(let z=-13; z<=13; z++){
    const a=(x-z)*.82, b=(x+z)*.82;
    if(Math.hypot(a,b) > (compact ? 12 : 15) || b>12) continue;
    mesh.setMatrixAt(count++,matrix.setPosition(a,FLOOR_Y,b));
  }
  mesh.count = count;
  parent.add(mesh);

  const ray = new T.Raycaster(), hit = new T.Vector3();
  const plane = new T.Plane(new T.Vector3(0,1,0),-FLOOR_Y);
  const point = new T.Vector2();
  let active: Sculpture | null = null;
  let start = 0;
  return {
    update(time: number, dt: number, id: Sculpture, hover: Sculpture | null, opacity: number,
      enabled: boolean, camera: T.Camera, pointer: T.Vector2 | null, hero: number) {
      mesh.visible = opacity > .001 && camera.position.y > FLOOR_Y;
      if (!mesh.visible) {
        u.pressure.value = 0;
        u.activity.value = 0;
        return;
      }
      const response = enabled && active ? 1 - Math.exp(-12 * dt) : 1;
      if (id !== active) {
        active = id;
        start = time;
      }
      u.clock.value = enabled ? time : 0;
      u.pulse.value = enabled ? time-start : 2;
      u.motion.value = Number(enabled);
      u.strength.value = opacity*(.55+.45*hero);
      const anchor = enabled && hover ? hover : id;
      for (let i = 0; i < worlds.length; ++i) {
        const { group, id: worldId } = worlds[i];
        const { x, y, z } = group.position;
        const scale = group.scale.x;
        const radius = (worldId === 'core' ? 1.85 : 1.04) * scale;
        const height = Math.max(0, y - FLOOR_Y - radius);
        const weight = Math.min(.96, 1.34 / (1 + .24 * height)) * T.MathUtils.smoothstep(scale, 0, .42);
        contacts[i].set(x, z, Math.max(.3, radius + .16 * height), group.visible ? weight : 0);
        if (worldId === anchor) u.focus.value.lerp(point.set(x, z), response);
      }
      u.activity.value += (Number(enabled && !!hover)-u.activity.value)*response;
      let tracking = false;
      if (enabled && pointer) {
        ray.setFromCamera(pointer,camera);
        if (hover) {
          point.copy(u.focus.value);
          tracking = true;
        } else if (ray.ray.intersectPlane(plane,hit) && hit.lengthSq() < 225) {
          point.set(hit.x,hit.z);
          tracking=true;
        }
      }
      if(tracking) {
        if(u.pressure.value<.01) {
          u.cursor.value.copy(point);
          u.trail.value.copy(point);
        }
        u.cursor.value.lerp(point,1-Math.exp(-17*dt));
      }
      u.trail.value.lerp(u.cursor.value,1-Math.exp(-6*dt));
      u.pressure.value = enabled ? T.MathUtils.damp(u.pressure.value,Number(tracking),tracking?11:6,dt) : 0;
    },
    dispose(){
      mesh.removeFromParent();
      mesh.dispose(); geometry.dispose(); material.dispose();
    },
  };
}
