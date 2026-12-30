import assert from 'node:assert/strict';
import test from 'node:test';
import { PerspectiveCamera, Vector3 } from 'three';
import { getWorldSpec, UNIVERSE_CAMERA_PRESET } from '../../config/universeData';
import {
  agencyStageAtScroll, evaluateScrollCameraRig, homeScrollStops, nearestWorldStop, progressAtScroll, WORLD_ROUTE,
} from '../../config/scrollChoreography';
import { dockProgress, frameChapters, frameHero, HERO_FOV, homeMarkOpacity } from './heroFraming';
import { WorldFlight } from './worldFlight';

test('the projected home constellation stays between the header and the copy after resize', () => {
  for (const [width, height, left, top] of [
    [320, 568, 16, 290], [390, 844, 20, 435], [768, 1024, 38, 530],
    [844, 390, 397, 58], [1058, 730, 530, 138], [2340, 980, 1084, 250],
  ]) {
    const frame = frameHero(width, height, { copyLeft: left, copyTop: top, heroHeight: height, headerHeight: 48 });
    const camera = new PerspectiveCamera(HERO_FOV, width / height, .1, 180);
    camera.position.copy(UNIVERSE_CAMERA_PRESET.position);
    const { x, y, z } = UNIVERSE_CAMERA_PRESET.target;
    camera.lookAt(x, y, z);
    camera.setViewOffset(width, height, frame.offsetX, frame.offsetY, width, height);
    camera.updateMatrixWorld();
    const core = new Vector3().copy(getWorldSpec('core').position).project(camera);
    const positions = WORLD_ROUTE.map(id => frame.satellites[id].position.clone().project(camera));
    for (const p of [core, ...positions]) {
      const cx = (p.x + 1) * width / 2, cy = (1 - p.y) * height / 2;
      assert.ok(cx > 0 && cx < (frame.stacked ? width : left), String(width));
      assert.ok(cy > 48 && cy < (frame.stacked ? top : height), String(height));
    }
    assert.equal(new Set(positions.map(p => Math.sign(p.x - core.x) + '/' + Math.sign(p.y - core.y))).size, 4);
  }
});

test('the stage follows the measured card column and reserves space above a long phone card', () => {
  const portrait = frameChapters(390, 844, 48, 370);
  const landscape = frameChapters(844, 390, 48, 395);
  assert.equal(portrait.offsetX, 0);
  assert.ok(844 / 2 - portrait.offsetY < 844 * .3);
  assert.ok(844 / 2 - landscape.offsetX > 395);
  assert.ok(landscape.scale > portrait.scale);
  const cards = WORLD_ROUTE.map((_, i) => ({ top: 2300 + i * 680, height: 410 }));
  const stops = homeScrollStops({top: 600, height: 450}, {top: 1050, height: 900}, cards,
    {top: 1950, height: 2900}, 6800, 8000, 568, true);
  cards.forEach((card, i) => assert.ok(card.top - stops[4 + i].y >= .43 * 568 - .001));
});

test('the pinned cards and the camera settle on the same world from either direction', () => {
  const marks = [2200, 3010, 3820, 4630];
  const stops = homeScrollStops({top: 720, height: 460}, {top: 1180, height: 1020}, marks,
    {top: marks[0], height: 3430}, 7740, 9200, 844, true, 844);
  const at = (y: number) => progressAtScroll(stops, y);
  assert.equal(nearestWorldStop(at(marks[0] - 200)), null);
  assert.equal(nearestWorldStop(at(marks.at(-1)! + 500)), null);
  const release = marks[0] + 3430 - 844;
  assert.equal(at(release), at(marks.at(-1)!));
  assert.ok(at(release + 1) > at(release));
  for (const [i, y] of marks.entries()) {
    const goal = evaluateScrollCameraRig(at(y), 'ar');
    assert.equal(goal.focusWorld, WORLD_ROUTE[i]);
    assert.equal(goal.chapterBlend, 1);
    for (const direction of [-1, 1]) {
      if (!marks[i + direction]) continue;
      const step = marks[i + direction] - y;
      const {x, y: py, z} = evaluateScrollCameraRig(at(y + step * .18), 'ar').position;
      assert.ok(Math.hypot(x - goal.position.x, py - goal.position.y, z - goal.position.z) < 1e-8);
      assert.equal(nearestWorldStop(at(y + step * .45)), at(y));
      assert.equal(nearestWorldStop(at(y + step * .55)), at(marks[i + direction]));
    }
  }
});

test('chapter logos centre in the reserved slot on wide, stacked and short screens', () => {
  for (const [width, height, left, top, w, h] of [
    [1920, 1199, 876, 279, 929, 837], [390, 844, 20, 182, 350, 273], [568, 320, 295, 126, 256, 174],
  ]) {
    const orbit = {left, top, width: w, height: h};
    const frame = frameChapters(width, height, 48, left, undefined, orbit);
    assert.equal(width / 2 - frame.offsetX, left + w / 2);
    assert.equal(height / 2 - frame.offsetY, top + h / 2);
    assert.ok(frame.scale > 0 && frame.scale * height * .8 <= w && frame.scale * height * .65 <= h);
  }
});

test('the agency mark crosses the stage before docking, even during an early scroll or resize', () => {
  for (const [span, height] of [[450, 844], [1180, 720], [3420, 1440]]) {
    const stage = (y: number) => agencyStageAtScroll(y, span, height);
    assert.equal(stage(-height), 0);
    assert.equal(stage(span - Math.min(height * .82, span * .52)), 1);
    assert.equal(stage(span + height), 2);
    for (let y = 1; y <= span; y++) {
      const change = stage(y) - stage(y - 1);
      assert.ok(change >= 0 && change < .02);
    }
  }
  assert.equal(agencyStageAtScroll(0, 0, 844), 0);
  assert.equal(agencyStageAtScroll(0, 1180, 0), 0);
});

test('the white home mark fades in continuously before the 3D scene retires', () => {
  assert.equal(homeMarkOpacity(0), 0);
  assert.equal(homeMarkOpacity(.75), 1);
  assert.ok(Math.abs(homeMarkOpacity(.495) - .5) < .001);
  for (let i = 1; i <= 100; i++) {
    const change = homeMarkOpacity(i / 100) - homeMarkOpacity((i - 1) / 100);
    assert.ok(change >= 0 && change < .04);
  }
});

test('a split-screen mark clears the headline before crossing into the header', () => {
  for (const split of [true, false]) {
    let previous = dockProgress(0, split);
    assert.deepEqual(previous, {rise: 0, travel: 0, shrink: 0});
    for (let step = 1; step <= 100; step++) {
      const current = dockProgress(step / 100, split);
      assert.ok(current.rise >= previous.rise && current.travel >= previous.travel && current.shrink >= previous.shrink);
      if (split && current.travel >= .5) assert.equal(current.rise, 1);
      previous = current;
    }
    assert.deepEqual(previous, {rise: 1, travel: 1, shrink: 1});
  }
});

test('division flights start at the direct URL, reverse continuously and respect reduced motion', () => {
  const flight = new WorldFlight();
  assert.equal(flight.advance('studio', 0, true), 1);
  assert.equal(flight.weights.studio, 1);
  assert.equal(flight.advance('podcast', .45, true), 1);
  const halfway = {...flight.weights};
  assert.ok(halfway.podcast > 0 && halfway.studio > 0);
  flight.advance('training', 0, true);
  assert.deepEqual(flight.weights, halfway);
  assert.equal(flight.advance('training', 1, true), 1);
  assert.equal(flight.advance(null, .41, true), .5);
  assert.equal(flight.advance('agency', 0, false), 1);
  assert.equal(flight.weights.agency, 1);
  assert.equal(flight.moving, false);
  assert.equal(flight.advance(null, 0, false), 0);
});
