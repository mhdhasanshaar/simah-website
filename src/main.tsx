import {sitePath, siteUrl} from './sitePath';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import {photoGalleryPage} from './config/pages';
import {StudioPhotos} from './components/StudioPhotos';
import {SimahCrystalCursor} from './components/SimahCrystalCursor';

// Preserve bookmarked links from the former service catalog.
const previous = sitePath().match(/^\/services\/(training|podcast)(?:\/|$)/);
if (previous) history.replaceState(null, '', siteUrl('/' + previous[1] + '/'));

if (sitePath() === '/') {
  const legacy: Record<string,string> = {'#selected-works':'agency','#our-services':'agency','#photography':'studio'};
  const world = legacy[location.hash];
  if (world) history.replaceState(null,'',siteUrl('/'+world+'/'+location.hash));
}
const gallery = sitePath().replace(/\/+$/, '')+'/' === photoGalleryPage.path;
if(gallery) document.title=photoGalleryPage.title;
createRoot(document.getElementById('root')!).render(gallery ? <><StudioPhotos/><SimahCrystalCursor/></> : <App />);
