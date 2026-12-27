import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Box3, Vector3} from 'three';
import {directorPage, pageFor} from '../config/pages';
import {buildSubject,seatModel,sitting} from './subjects';
import {initial, seats, looks, orbit, planAngle, setupForLook, shotSize, subjects, wrap} from './setup';

test('the director honours a preview choice without changing the default setup', () => {
  for (const look of looks) {
    const setup = setupForLook(look.id);
    assert.equal(setup.lights, look.lights);
    assert.equal(setup.background, look.background);
    assert.deepEqual(setup.items, initial.items);
  }
  for (const id of [null, '', 'unknown']) assert.equal(setupForLook(id), initial);
  assert.equal(initial.lights, looks[0].lights);
});

test('director route is separate from the photography portfolio',()=>{
  assert.equal(pageFor('/photography/director'),directorPage);
  assert.equal(pageFor('/photography/director/'),directorPage);
  assert.notEqual(pageFor('/photography/'),directorPage);
});

test('overhead light positions and lens angles use the same coordinates',()=>{
  for(const look of looks){
    assert.equal(look.lights.length,3);
    for(const light of look.lights) {
      const [x,y,z]=orbit(light.angle,light.height,3.8);
      assert.equal(planAngle(x,z),light.angle);
      assert.ok(Math.abs(Math.hypot(x,y,z)-3.8)<1e-8);
      assert.ok(y>0);
    }
  }
  assert.equal(wrap(181),-179);
  assert.equal(wrap(-541),179);
  assert.equal(planAngle(0,1),0);
  assert.equal(planAngle(1,0),90);
});

test('portrait, landscape and square captures preserve framing',()=>{
  assert.deepEqual(shotSize(360,450),[1536,1920]);
  assert.deepEqual(shotSize(800,450),[1920,1080]);
  assert.deepEqual(shotSize(320,320),[1920,1920]);
});

test('each selectable subject rests on the stage and fits the initial frame',()=>{
  // The headless geometry check needs only a drawing surface for label textures.
  const context = {save(){},restore(){},translate(){},rotate(){},strokeRect(){},fillRect(){},fillText(){}};
  const canvas = {getContext:()=>context};
  const original=globalThis.document;
  try {
    Object.defineProperty(globalThis,'document',{configurable:true,value:{createElement:()=>canvas}});
    assert.equal(buildSubject.length,subjects.length);
    seats.forEach((name,style)=>{
      const chair=new Box3().setFromObject(seatModel(style),true);
      const posed=new Box3().setFromObject(sitting(style),true);
      assert.ok(Math.abs(chair.min.y)<.02,name);
      assert.ok(Math.abs(posed.min.y)<.02,name);
      assert.ok(posed.max.y>chair.max.y && posed.max.y<2.1,name);
    });
    for (const build of buildSubject) {
      const bounds=new Box3().setFromObject(build(),true);
      assert.ok(Math.abs(bounds.min.y)<.02,build.name);
      assert.ok(bounds.max.y>1.8 && bounds.max.y<2.1,build.name);
      assert.ok(bounds.getSize(new Vector3()).x<2.2,build.name);
    }
  } finally {
    if(original) Object.defineProperty(globalThis,'document',{configurable:true,value:original});
    else Reflect.deleteProperty(globalThis,'document');
  }
});
