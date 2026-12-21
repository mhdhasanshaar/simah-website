import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { inquiryOffice, offices } from './worldContact.ts';
import { accounts } from './portfolio.ts';

test('direct calls and inquiry previews use the same local office', () => {
  for (const [world, office] of Object.entries(offices)) {
    const digits = office.number.replace(/\D/g, '');
    assert.equal(office.phone, 'tel:+' + digits);
    assert.equal(office.url, 'https://wa.me/' + digits);
    assert.equal(inquiryOffice(world), office);
  }
  assert.equal(offices.training.url, accounts.training['واتساب المركز']);
  assert.equal(offices.studio.url, accounts.studio['واتساب الحجز']);
  assert.equal(offices.podcast.url, offices.studio.url);
  assert.equal(inquiryOffice('all'), offices.agency);
});
