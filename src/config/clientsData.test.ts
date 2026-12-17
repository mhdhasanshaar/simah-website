import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  CLIENTS_PAGE_COPY,
  CLIENTS_SECTION_COPY,
  SIMAH_CLIENTS_CATALOG,
  getAllClients,
  getFeaturedClients,
  isClientsLocation,
} from './clientsData';

test('SIMAH_CLIENTS_CATALOG contains all 97 unique verified client logos', () => {
  const all = getAllClients();
  assert.equal(all.length, 97);

  const ids = new Set(all.map((c) => c.id));
  const srcs = new Set(all.map((c) => c.logoSrc));
  assert.equal(ids.size, all.length, 'All client IDs must be unique');
  assert.equal(srcs.size, all.length, 'All logo asset paths must be unique');
});

test('Every client logo uses an optimized WebP on disk while original PNGs remain untouched', () => {
  let totalOptimizedBytes = 0;
  let featuredBytes = 0;
  for (const client of SIMAH_CLIENTS_CATALOG) {
    assert.ok(
      client.logoSrc.startsWith('/assets/clients-optimized/') &&
        client.logoSrc.endsWith('.webp'),
      `Expected optimized WebP path: ${client.logoSrc}`,
    );
    const diskPath = path.join(process.cwd(), 'public', client.logoSrc);
    assert.ok(
      fs.existsSync(diskPath),
      `Missing optimized client logo asset on disk: ${diskPath}`,
    );
    const stat = fs.statSync(diskPath);
    totalOptimizedBytes += stat.size;
    if (client.featured) featuredBytes += stat.size;
    assert.ok(
      stat.size < 35 * 1024,
      `Optimized logo should be under 35 KB (${client.id}: ${stat.size} bytes)`,
    );
    assert.ok(client.width > 0 && client.width <= 420, `Invalid width for ${client.id}`);
    assert.ok(client.height > 0 && client.height <= 300, `Invalid height for ${client.id}`);
    assert.ok(client.name.ar.trim().length > 0, `Missing Arabic name for ${client.id}`);
    assert.ok(client.name.en.trim().length > 0, `Missing English name for ${client.id}`);
    assert.ok(
      client.opticalScale >= 0.8 && client.opticalScale <= 1.6,
      `Optical scale out of safe bounds for ${client.id}`,
    );
  }
  assert.ok(
    featuredBytes < 320 * 1024, 'Homepage logos must stay under 320 KB',
  );
  assert.ok(
    totalOptimizedBytes < 1600 * 1024,
    `Total optimized logos payload should stay under 1600 KB (got ${totalOptimizedBytes} bytes)`,
  );

  const originalPngs = fs
    .readdirSync(path.join(process.cwd(), 'public/assets/aistudio'))
    .filter((f) => f.endsWith('.png') && !f.startsWith('image_'));
  assert.equal(originalPngs.length, 23, 'All 23 original PNG files must remain untouched');
});

test('Homepage curated preview is a balanced subset strictly smaller than the full catalog', () => {
  const featured = getFeaturedClients();
  assert.ok(featured.length >= 8 && featured.length <= 12);
  assert.ok(featured.length < SIMAH_CLIENTS_CATALOG.length);
});

test('Required Arabic headings and CTA strings match brand brief exactly', () => {
  assert.equal(CLIENTS_SECTION_COPY.eyebrowLatin, 'OUR CLIENTS');
  assert.equal(CLIENTS_SECTION_COPY.eyebrowAr, 'عملاؤنا');
  assert.equal(
    `${CLIENTS_SECTION_COPY.headlineArPrefix} ${CLIENTS_SECTION_COPY.headlineArAccent}`,
    'علامات تجمعها سِمتنا',
  );
  assert.equal(CLIENTS_SECTION_COPY.exploreAllCta.ar, 'اكتشف جميع عملائنا');
  assert.equal(
    `${CLIENTS_PAGE_COPY.headlineArPrefix} ${CLIENTS_PAGE_COPY.headlineArAccent}`,
    'علامات تجمعها سِمتنا',
  );
});

test('isClientsLocation detects /clients paths and #clients-page hash cleanly', () => {
  assert.equal(isClientsLocation('/clients', ''), true);
  assert.equal(isClientsLocation('/clients/', ''), true);
  assert.equal(isClientsLocation('/', '#clients-page'), true);
  assert.equal(isClientsLocation('/', ''), false);
  assert.equal(isClientsLocation('/charter', ''), false);
});
