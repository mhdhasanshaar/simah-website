import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {stories,projectForVideo} from './projects';
import {AGENCY_FILMS} from './selectedWorksData';
import {pageFor} from './pages';
import {agencyWorks,studioFilms} from './portfolio';
import {agencyVideos} from './agencyVideos';

test('أفلام الوكالة لها صفحات فريدة وروابط لأعمال مرتبطة صالحة',()=>{
  assert.equal(new Set(agencyVideos.map(v=>v.id)).size,25);
  for(const video of agencyVideos){
    const story=projectForVideo(video.id);
    assert.equal(story?.division,'agency');
    assert.equal(story?.path,'/works/'+video.slug+'/');
    assert.equal(story?.item.url,'https://www.youtube.com/watch?v='+video.id);
  }
  for(const s of stories.filter(s=>s.relatedPath)){
    assert.ok(stories.some(other=>other!==s && other.path===s.relatedPath && other.division===s.division));
  }
});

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
  assert.deepEqual(AGENCY_FILMS.map(work=>work.youtubeId),[
    '2UxDMbz5wWY','-lWoW9vwHC0','4FwFpPXe7so','h_G3EPO1luY',
    'jcktzNAWQnA','W78W8aDoxlA','-x2Zbb4nEso','9AL2UhCctBE',
  ]);
  for(const work of AGENCY_FILMS){
    const story=projectForVideo(work.youtubeId);
    assert.equal(story?.item.image,work.gallerySrc);
    assert.equal(story?.item.video,work.youtubeId);
  }
});
