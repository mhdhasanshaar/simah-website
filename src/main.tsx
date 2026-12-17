import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Preserve bookmarked links from the former service catalog.
const previous = location.pathname.match(/^\/services\/(training|podcast)(?:\/|$)/);
if (previous) history.replaceState(null, '', '/' + previous[1] + '/');

if (location.pathname === '/') {
  const legacy: Record<string,string> = {'#selected-works':'agency','#our-services':'agency','#photography':'studio'};
  const world = legacy[location.hash];
  if (world) history.replaceState(null,'','/'+world+'/'+location.hash);
}
createRoot(document.getElementById('root')!).render(<App />);
