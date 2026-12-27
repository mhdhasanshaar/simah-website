import { headerIconSvg, sanitizeAndClassifySvg } from './src/three/svg/svgSanitizer.ts';
import { ALL_CATALOG_SERVICES } from './src/config/servicesCatalog.ts';
import { pages, stories } from './src/config/pages.ts';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';

function escapeHtml(text: string) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

function writeArabicPages(siteUrl: string, base: string) {
  const dist = path.resolve('dist');
  const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
  const links = pages.map(page => '<li><a href="' + base + page.path.slice(1) + '">' + escapeHtml(page.title) + '</a></li>').join('');
  const origin = siteUrl ? new URL(siteUrl).origin : '';
  if (origin && !/^https?:\/\//.test(origin)) throw new Error('Invalid VITE_SITE_URL');
  for (const page of pages) {
    const dir = path.join(dist, page.path);
    fs.mkdirSync(dir, {recursive: true});
    const title = escapeHtml(page.title);
    const description = escapeHtml(page.description);
    const story = stories.find(item => item.path === page.path);
    const canonical = origin ? '<link rel="canonical" href="' + origin + base + page.path.slice(1) + '">' : '';
    const html = template
      .replace(/<!-- opening:start -->[^]*?<!-- opening:end -->/, match => page.path === '/' ? match : '')
      .replace(/<title>.*?<\/title>/, () => '<title>' + title + '</title>' + canonical)
      .replace(/(<meta\s+property="og:title"\s+content=")[^"]*/g, (_, tag) => tag + title)
      .replace(/(<meta\s+(?:name="description"|property="og:description")\s+content=")[^"]*/g, (_, tag) => tag + description)
      .replace('<div id="root"></div>', () => '<div id="root"></div><noscript><main><h1>' + title +
        '</h1><p>' + description + '</p>' + (story ? '<p>' + escapeHtml(story.body) + '</p>' : '') +
        '<a href="mailto:info@simahagency.com">تواصل معنا</a><ul>' + links + '</ul></main></noscript>');
    fs.writeFileSync(path.join(dir, 'index.html'), html);
  }
  // Keep old course and podcast bookmarks working on static hosts.
  for (const {divisionId, routePath} of ALL_CATALOG_SERVICES) {
    if (divisionId !== 'training' && divisionId !== 'podcast') continue;
    const dir = path.join(dist, routePath);
    fs.mkdirSync(dir, {recursive:true});
    const target = base + divisionId + '/';
    fs.writeFileSync(path.join(dir, 'index.html'),
      '<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="robots" content="noindex">' +
      '<meta http-equiv="refresh" content="0;url=' + target + '"><a href="' + target + '">تابع إلى سِمة</a></html>');
  }
  if (origin) {
    const urls = pages.map(page => '<url><loc>' + origin + base + page.path.slice(1) + '</loc></url>').join('\n');
    fs.writeFileSync(path.join(dist, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + urls + '</urlset>');
    fs.writeFileSync(path.join(dist, 'robots.txt'), 'User-agent: *\nAllow: /\nSitemap: ' + origin + base + 'sitemap.xml\n');
  }
}

export default defineConfig(({mode}) => {
  const { VITE_SITE_URL = '' } = loadEnv(mode, process.cwd(), 'VITE_SITE_URL');
  let base = '/';
  return {
    plugins: [
      react(),
      {
        name: 'simah-first-frame',
        // Ship the same silhouette as the WebGL core before React or Three loads.
        transformIndexHtml(html, context) {
          const svg = fs.readFileSync('src/assets/logos/simah-agency.svg', 'utf8');
          const mark = sanitizeAndClassifySvg('core', svg).elements
            .map(({rawElement}) => rawElement.replace(/fill="[^"]*"/, 'pathLength="1"')).join('');
          const opening = fs.readFileSync('src/opening.html', 'utf8')
            .replaceAll('%SITE_BASE%', context.server?.config.base ?? base).replace('<!-- emblem -->', mark);
          const favicon = 'data:image/svg+xml,' + encodeURIComponent(headerIconSvg('core', svg));
          return {
            html: html.replace('<div id="root">', () => opening + '<div id="root">'),
            tags: [{ tag: 'link', attrs: { rel: 'icon', type: 'image/svg+xml', href: favicon } }],
          };
        },
      },
      tailwindcss(),
      {
        name: 'arabic-page-metadata',
        apply: 'build',
        configResolved(config) { base = config.base; },
        writeBundle() { writeArabicPages(VITE_SITE_URL, base); },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve('.'),
      },
    },
    server: {
      // Allow proxied AI Studio preview hosts in Vite 8
      allowedHosts: true as const,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
