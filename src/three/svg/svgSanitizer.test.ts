import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import {
  buildLayerSvgMarkup,
  headerIconSvg,
  sanitizeAndClassifySvg,
} from './svgSanitizer.ts';

const LOGOS_DIR = path.resolve(process.cwd(), 'src/assets/logos');

function readLogo(filename: string): string {
  return fs.readFileSync(path.join(LOGOS_DIR, filename), 'utf8');
}

describe('SIMAH SVG Sanitizer & Layer Classifier', () => {
  it('retains only the symbol in each header, including the two horizontal logos', () => {
    for (const id of ['agency', 'studio', 'training', 'podcast'] as const) {
      const source = readLogo('simah-' + id + '.svg');
      const icon = headerIconSvg(id, source);
      const { elements } = sanitizeAndClassifySvg(id, source);
      for (const element of elements) {
        const keep = id === 'training' ? element.tag === 'polygon'
          : id === 'podcast' ? element.fill.toUpperCase() === '#D7A132'
          : !element.role.startsWith('wordmark');
        assert.equal(icon.includes(element.rawElement), keep, id + ' ' + element.role);
      }
      const [, , width, height] = sanitizeAndClassifySvg(id, icon).viewBox.split(' ').map(Number);
      assert.equal(width, height);
      assert.match(icon, /<(path|polygon)\b/);
    }
  });
  it('strips duplicate Illustrator overlay paths from simah-agency.svg and splits core vs agency', () => {
    const raw = readLogo('simah-agency.svg');
    assert.ok(!raw.includes('i:aipgf'), 'Extracted SVG must not contain AI binary bloat');

    const core = sanitizeAndClassifySvg('core', raw);
    const agency = sanitizeAndClassifySvg('agency', raw);

    assert.equal(core.removedDuplicates, 6);
    assert.equal(agency.removedDuplicates, 6);

    const coreRoles = new Set(core.elements.map((e) => e.role));
    assert.ok(coreRoles.has('primary'));
    assert.ok(coreRoles.has('secondary'));
    assert.ok(coreRoles.has('accent'));
    assert.ok(!coreRoles.has('wordmark'), 'Core emblem must omit Latin wordmark');

    const agencyWordmarks = agency.elements.filter((e) => e.role === 'wordmark');
    assert.ok(agencyWordmarks.length >= 9, 'Agency logo must retain full SIMAH AGENCY wordmark');
  });

  it('deduplicates repeated corner/beam polygons in simah-studio.svg', () => {
    const raw = readLogo('simah-studio.svg');
    const studio = sanitizeAndClassifySvg('studio', raw);

    assert.equal(studio.removedDuplicates, 5);
    const byRole = (role: string) =>
      studio.elements.filter((e) => e.role === role).length;

    assert.ok(byRole('primary') > 0, 'Studio must have shutter body primary layer');
    assert.ok(byRole('secondary') === 4, 'Studio must have 4 diamond corner prism facets');
    assert.ok(byRole('accent') >= 2, 'Studio must have clapper arm & diagonal slate beam');
    assert.ok(byRole('wordmark') >= 8, 'Studio must retain SIMAH STUDIO wordmark');
  });

  it('separates right chevron polygon and stacked typography in simah-training.svg', () => {
    const raw = readLogo('simah-training.svg');
    const training = sanitizeAndClassifySvg('training', raw);

    assert.equal(training.removedDuplicates, 0);
    assert.equal(
      training.elements.filter((e) => e.role === 'primary').length,
      1,
      'Training chevron polygon should be classified as primary',
    );
    assert.ok(training.elements.filter((e) => e.role === 'accent').length >= 4);
    assert.ok(training.elements.filter((e) => e.role === 'wordmark').length >= 6);
    assert.ok(training.elements.filter((e) => e.role === 'wordmark_sub').length >= 5);
  });

  it('preserves two-tone gold (#D7A132) and deep plum (#3D1B43) layers in simah-podcast.svg', () => {
    const raw = readLogo('simah-podcast.svg');
    const podcast = sanitizeAndClassifySvg('podcast', raw);

    assert.equal(podcast.removedDuplicates, 0);
    const goldAccents = podcast.elements.filter((e) => e.role === 'accent');
    assert.equal(goldAccents.length, 1);
    assert.equal(goldAccents[0].fill.toUpperCase(), '#D7A132');

    const plumPrimary = podcast.elements.filter((e) => e.role === 'primary');
    assert.ok(plumPrimary.length >= 4);
    assert.ok(plumPrimary.every((e) => e.fill.toUpperCase() === '#3D1B43'));

    const markup = buildLayerSvgMarkup(podcast.viewBox, goldAccents);
    assert.ok(markup.startsWith('<svg '));
    assert.ok(markup.includes(podcast.viewBox));
  });
});
