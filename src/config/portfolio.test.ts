import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {agencyWorks,studioFilms,episodes,trainingCampaign,lesson} from './portfolio';
import {pages,divisionPages} from './pages';
import {ALL_CATALOG_SERVICES} from './servicesCatalog';
import {serviceExamples} from './serviceExamples';

test('كل مادة لها غلاف محلي ورابط مستقل',()=>{
  const items=[...agencyWorks,...studioFilms,...episodes,trainingCampaign,lesson];
  assert.equal(new Set(items.map(item=>item.url)).size,items.length);
  for(const item of items) {
    assert.ok(existsSync('public'+item.image),item.image);
    assert.ok(item.kind && item.title);
    if(item.video) assert.match(item.video,/^[\w-]{11}$/);
  }
  assert.ok(new Set(agencyWorks.map(item=>item.kind)).size>=5);
});
test('صفحات المركز والبودكاست مستقلة عن الخدمات',()=>{
  for(const page of Object.values(divisionPages)) assert.ok(pages.includes(page));
  for(const service of ALL_CATALOG_SERVICES){
    const commercial=['agency','studio'].includes(service.divisionId);
    assert.equal(pages.some(p=>p.path===service.routePath),commercial);
    const examples=serviceExamples(service);
    if(!commercial) assert.equal(examples.length,0);
    for(const item of examples) assert.ok((service.divisionId==='agency'?agencyWorks:studioFilms).includes(item));
  }
});
