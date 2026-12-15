import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  SWASH_COMPARISON_SAMPLES,
  THMANYAH_FONT_FAMILY,
  THMANYAH_OPENTYPE_AUDIT,
  THMANYAH_WEIGHTS,
} from './typographyConfig';

test('Thmanyah Serif Display uses only Medium and Bold and local OTF assets exist', () => {
  assert.equal(THMANYAH_FONT_FAMILY, 'Thmanyah Serif Display');
  assert.deepEqual(
    THMANYAH_WEIGHTS.map((w) => w.weight),
    [500, 700],
  );

  for (const entry of THMANYAH_WEIGHTS) {
    assert.equal(entry.format, 'opentype');
    const diskPath = path.resolve(process.cwd(), 'public', entry.srcUrl.slice(1));
    assert.equal(
      fs.existsSync(diskPath),
      true,
      `Expected local OTF font asset at ${diskPath}`,
    );
  }
});

test('OpenType feature audit accurately records supported swsh and absent cswh', () => {
  const swsh = THMANYAH_OPENTYPE_AUDIT.find((f) => f.tag === 'swsh');
  const cswh = THMANYAH_OPENTYPE_AUDIT.find((f) => f.tag === 'cswh');
  const ss01 = THMANYAH_OPENTYPE_AUDIT.find((f) => f.tag === 'ss01');

  assert.equal(swsh?.supported, true);
  assert.equal(ss01?.supported, true);
  assert.equal(cswh?.supported, false);
  assert.ok(SWASH_COMPARISON_SAMPLES.length >= 4);
});
