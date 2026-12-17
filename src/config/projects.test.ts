import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {stories,projectForVideo} from './projects';
import {AGENCY_FILMS} from './selectedWorksData';
import {pageFor} from './pages';
import {agencyWorks,studioFilms} from './portfolio';

test('كل عمل له صفحة مستقلة وغلاف وتصنيف',()=>{
  assert.equal(stories.length,agencyWorks.length+studioFilms.length);
  assert.equal(new Set(stories.map(s=>s.path)).size,stories.length);
  for(const s of stories){
    assert.equal(pageFor(s.path.slice(0,-1)).path,s.path);
    assert.ok(s.tags.length && s.description && s.body && existsSync('public'+s.item.image));
  }
  assert.equal(pageFor('/works/fasty/').path,'/works/fasty/');
  assert.equal(pageFor('/works/al-sabah/').path,'/works/al-sabah/');
});
test('لوحات المعرض مرتبطة بنفس ملفات الفيديو',()=>{
  for(const work of AGENCY_FILMS){
    const story=projectForVideo(work.youtubeId);
    assert.equal(story?.item.image,work.gallerySrc);
    assert.equal(story?.item.video,work.youtubeId);
  }
});
