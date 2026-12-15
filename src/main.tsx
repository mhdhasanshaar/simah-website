import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Preserve bookmarked links from the former service catalog.
const previous = location.pathname.match(/^\/services\/(training|podcast)(?:\/|$)/);
if (previous) history.replaceState(null, '', '/' + previous[1] + '/');

createRoot(document.getElementById('root')!).render(<App />);
