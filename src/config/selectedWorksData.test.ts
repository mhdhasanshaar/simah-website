import assert from 'node:assert/strict';
import test from 'node:test';
import {
  SELECTED_WORKS_CATALOG,
  SELECTED_WORKS_EXHIBITION_COPY,
  buildYouTubeEmbedUrl,
  computeExhibitionLayout,
  computeGalleryCameraFov,
  computeGalleryCameraRig,
  extractYouTubeVideoId,
  filterExhibitionWorks,
  selectVisibleExhibitionWindow,
} from './selectedWorksData';

test('selected works catalog includes all 12 YouTube films & vertical shorts', () => {
  assert.equal(SELECTED_WORKS_CATALOG.length, 12);

  const landscapeCount = SELECTED_WORKS_CATALOG.filter(
    (w) => w.aspectPreset === 'wide',
  ).length;
  const portraitCount = SELECTED_WORKS_CATALOG.filter(
    (w) => w.aspectPreset === 'portrait',
  ).length;
  assert.equal(landscapeCount, 8);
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
  }

  assert.equal(SELECTED_WORKS_EXHIBITION_COPY.viewDetails.ar, 'تفاصيل العمل');
  assert.equal(SELECTED_WORKS_EXHIBITION_COPY.backToVideo.ar, 'العودة للفيديو');

  assert.equal(filterExhibitionWorks('all').length, 12);
  assert.equal(filterExhibitionWorks('agency').length, 5);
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

test('all exhibition canvases remain cleanly framed on both desktop and mobile viewports', () => {
  const viewports = [
    { name: 'desktop-1440x900', aspect: 1440 / 900 },
    { name: 'tablet-768x1024', aspect: 768 / 1024 },
    { name: 'mobile-390x844', aspect: 390 / 844 },
  ];

  for (const vp of viewports) {
    const layout = computeExhibitionLayout(SELECTED_WORKS_CATALOG, vp.aspect);
    const fovDeg = computeGalleryCameraFov(vp.aspect);
    const halfFovRad = ((fovDeg / 2) * Math.PI) / 180;

    for (let i = 0; i < layout.canvases.length; i++) {
      const canvas = layout.canvases[i];
      const p =
        layout.canvases.length > 1 ? i / (layout.canvases.length - 1) : 0;
      const camRig = computeGalleryCameraRig(p, layout, vp.aspect);
      const dist = Math.abs(camRig.position.z - canvas.position.z);
      const halfVisHeight = dist * Math.tan(halfFovRad);
      const halfVisWidth = halfVisHeight * vp.aspect;

      const outerEdgeX =
        Math.abs(canvas.position.x - camRig.position.x) + canvas.width * 0.48;
      assert.ok(
        outerEdgeX <= halfVisWidth * 1.04,
        `${vp.name} canvas ${canvas.item.id} outerEdgeX=${outerEdgeX.toFixed(2)} exceeds halfVisWidth=${halfVisWidth.toFixed(2)}`,
      );
      assert.ok(
        dist >= 9.5 && dist <= 12.5,
        `${vp.name} canvas ${canvas.item.id} hero distance=${dist.toFixed(2)} outside ideal range`,
      );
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
