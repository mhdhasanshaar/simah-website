import assert from 'node:assert/strict';
import test from 'node:test';
import { Euler, PerspectiveCamera, Vector3 } from 'three';
import {
  SELECTED_WORKS_CATALOG,
  AGENCY_FILMS,
  exhibitionProgress,
  SELECTED_WORKS_EXHIBITION_COPY,
  buildYouTubeEmbedUrl,
  computeExhibitionLayout,
  computeGalleryCameraFov,
  computeGalleryCameraRig,
  extractYouTubeVideoId,
  filterExhibitionWorks,
  selectVisibleExhibitionWindow,
} from './selectedWorksData';

test('selected works catalog includes the featured YouTube films & vertical shorts', () => {
  assert.equal(SELECTED_WORKS_CATALOG.length, 17);

  const landscapeCount = SELECTED_WORKS_CATALOG.filter(
    (w) => w.aspectPreset === 'wide',
  ).length;
  const portraitCount = SELECTED_WORKS_CATALOG.filter(
    (w) => w.aspectPreset === 'portrait',
  ).length;
  assert.equal(landscapeCount, 13);
  assert.equal(portraitCount, 4);

  for (const work of SELECTED_WORKS_CATALOG) {
    assert.ok(work.youtubeId, `${work.id} missing youtubeId`);
    assert.ok(work.youtubeUrl, `${work.id} missing youtubeUrl`);
    assert.equal(extractYouTubeVideoId(work.youtubeUrl), work.youtubeId);
    assert.ok(
      buildYouTubeEmbedUrl(work.youtubeId).startsWith(
        `https://www.youtube.com/embed/${work.youtubeId}`,
      ),
    );
    const clickPlayUrl = buildYouTubeEmbedUrl(work.youtubeId, {
      autoplay: true,
      muted: false,
    });
    assert.equal(clickPlayUrl.includes('autoplay=1'), true);
    assert.equal(clickPlayUrl.includes('mute=1'), false);
    assert.equal(new URL(clickPlayUrl).searchParams.has('controls'), false);
    const story = new URL(buildYouTubeEmbedUrl(work.youtubeId, { controls: false, muted: false }));
    assert.equal(story.searchParams.get('controls'), '0');
    assert.equal(story.searchParams.has('mute'), false);
  }

  assert.equal(SELECTED_WORKS_EXHIBITION_COPY.viewDetails.ar, 'تفاصيل العمل');
  assert.equal(SELECTED_WORKS_EXHIBITION_COPY.backToVideo.ar, 'العودة للفيديو');

  assert.equal(filterExhibitionWorks('all').length, 17);
  assert.equal(filterExhibitionWorks('agency').length, 10);
  assert.equal(filterExhibitionWorks('studio').length, 5);
  assert.equal(filterExhibitionWorks('podcast').length, 2);
});

test('extractYouTubeVideoId parses standard, short youtu.be, and Shorts URLs safely', () => {
  assert.equal(
    extractYouTubeVideoId('https://youtu.be/h_G3EPO1luY?si=8MJx-oKhnLY42HJW'),
    'h_G3EPO1luY',
  );
  assert.equal(
    extractYouTubeVideoId('https://youtu.be/-lWoW9vwHC0?si=3BievgfvZlhHu4U7'),
    '-lWoW9vwHC0',
  );
  assert.equal(
    extractYouTubeVideoId('https://youtube.com/shorts/5eQCphFSKZc?si=clfXCM9We6PQ3VLs'),
    '5eQCphFSKZc',
  );
  assert.equal(
    extractYouTubeVideoId('https://www.youtube.com/watch?v=2UxDMbz5wWY'),
    '2UxDMbz5wWY',
  );
  assert.equal(extractYouTubeVideoId('not-a-valid-url'), null);
});

test('exhibition layout alternates sides asymmetrically with comfortable Z depth', () => {
  const layout = computeExhibitionLayout(SELECTED_WORKS_CATALOG, 1.6);
  assert.equal(layout.canvases.length, SELECTED_WORKS_CATALOG.length);

  for (let i = 0; i < layout.canvases.length; i++) {
    const c = layout.canvases[i];
    assert.equal(c.side, i % 2 === 0 ? 'left' : 'right');
    if (i > 0) {
      const prev = layout.canvases[i - 1];
      assert.ok(prev.position.z - c.position.z >= 5.0);
    }
  }
});

test('gallery frames fit between navigation and caption and use the available space', () => {
  for (const [width, height] of [[1440,900], [1136,678], [900,900], [768,1024], [390,844], [844,390]]) {
    const aspect = width / height;
    const frameFraction = 1 - (height < 540 ? 108 : 148) / height;
    const layout = computeExhibitionLayout(SELECTED_WORKS_CATALOG, aspect);

    for (const [index, canvas] of layout.canvases.entries()) {
      const p = index / (layout.canvases.length - 1);
      const fov = computeGalleryCameraFov(aspect, frameFraction, layout, p);
      const rig = computeGalleryCameraRig(p, layout, aspect);
      const camera = new PerspectiveCamera(fov, aspect, .1, 100);
      camera.position.copy(rig.position);
      camera.lookAt(new Vector3().copy(rig.target));
      camera.updateMatrixWorld();

      // Include the bevel and project all four tilted corners into the actual lens.
      const rotation = new Euler(canvas.rotation.x, canvas.rotation.y, canvas.rotation.z);
      let coverage = 0;
      for (const x of [-1, 1]) {
        for (const y of [-1, 1]) {
          const point = new Vector3(x * (canvas.width / 2 + .09), y * (canvas.height / 2 + .1), .06)
            .applyEuler(rotation).add(canvas.position).project(camera);
          coverage = Math.max(coverage, Math.abs(point.x), Math.abs(point.y) / frameFraction);
        }
      }
      assert.ok(coverage <= 1 && coverage >= .72,
        `${width}x${height} ${canvas.item.id} frame coverage ${coverage}`);
      const distance = Math.abs(rig.position.z - canvas.position.z);
      assert.ok(distance >= 9.5 && distance <= 12.5);
    }
  }
});

test('windowed lazy loader activates only nearby canvases and marks distant ones for disposal', () => {
  const layout = computeExhibitionLayout(SELECTED_WORKS_CATALOG, 1.6);
  const startWindow = selectVisibleExhibitionWindow(
    layout,
    layout.corridorStartZ,
  );
  assert.ok(startWindow.activeIds.has(SELECTED_WORKS_CATALOG[0].id));
  assert.ok(
    !startWindow.activeIds.has(
      SELECTED_WORKS_CATALOG[SELECTED_WORKS_CATALOG.length - 1].id,
    ),
  );
  assert.ok(
    startWindow.disposeIds.has(
      SELECTED_WORKS_CATALOG[SELECTED_WORKS_CATALOG.length - 1].id,
    ),
  );
});

test('the first and last films have a full stop before the gallery unpins', () => {
  for (const height of [678, 844]) {
    const count = AGENCY_FILMS.length;
    const slot = .82 * height;
    const runway = count * slot;
    const frame = (y: number) => exhibitionProgress(y, runway, height, count);
    assert.deepEqual(frame(0), {blend: 1, progress: 0});
    assert.deepEqual(frame(runway), {blend: 1, progress: 1});
    for (let i = 0; i < count; i++) {
      for (const offset of [.4, .5, .6]) {
        assert.deepEqual(frame((i + offset) * slot), {blend: 1, progress: i / (count - 1)});
      }
    }
    assert.deepEqual(frame(-height), {blend: 0, progress: 0});
    assert.deepEqual(frame(runway + height), {blend: 0, progress: 1});
  }
});

test('exhibition camera aim stays continuous across adjacent works in either direction', () => {
  for (const aspect of [390 / 844, 1136 / 678]) {
    const layout = computeExhibitionLayout(AGENCY_FILMS, aspect);
    for (let i = 1; i < AGENCY_FILMS.length; i++) {
      const halfway = (i - .5) / (AGENCY_FILMS.length - 1);
      const a = computeGalleryCameraRig(halfway - .0001, layout, aspect);
      const b = computeGalleryCameraRig(halfway + .0001, layout, aspect);
      assert.ok(Math.abs(a.target.x - b.target.x) < .01);
      assert.ok(Math.abs(a.position.x - b.position.x) < .01);
      assert.ok(a.position.z > b.position.z);
    }
  }
});
