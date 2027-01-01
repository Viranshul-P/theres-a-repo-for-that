// Runs at the end of `npm run build`. Writes every page as HTML, so search engines can read it.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { renderToString } from 'react-dom/server';
import { App } from './App';
import { LANGUAGES, lookup, type Key } from './language';
import { page, SITE } from './links';
import { written } from './tools';

const template = readFileSync('dist/index.html', 'utf8');
const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

const fixed: { path: string; title: Key; about: Key }[] = [
  { path: '', title: 'home.title', about: 'home.about' },
  { path: 'browse/', title: 'browse.title', about: 'browse.about' },
  { path: 'add/', title: 'add.title', about: 'add.about' },
  { path: 'requests/', title: 'requests.title', about: 'requests.about' },
];
const pages = (lang: string) => [
  ...fixed.map(({ path, title, about }) => ({ path, title: lookup(LANGUAGES[lang], title), about: lookup(LANGUAGES[lang], about) })),
  ...[...written].map(([id, tool]) => ({
    path: `tool/${id}/`,
    title: `${tool.name}: ${tool.solves[0]}`,
    about: tool.about,
  })),
];

function write(file: string, lang: string, path: string, title: string, about: string) {
  const dir = LANGUAGES[lang].dir === 'rtl' ? ' dir="rtl"' : '';
  const html = template
    .replace('<html lang="en">', () => `<html lang="${lang}"${dir}>`)
    .replace(/<title>.*?<\/title>/, () => `<title>${escape(title)}</title>`)
    .replace(/(<meta property="og:title" content=")[^"]*/, (_, start) => start + escape(title))
    .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*/g, (_, start) => start + escape(about))
    .replace('<div id="root"></div>', () => `<div id="root">${renderToString(<App path={page(path, lang)} />)}</div>`);
  mkdirSync(`dist/${file}`.replace(/\/[^/]*$/, ''), { recursive: true });
  writeFileSync(`dist/${file}`, html);
}

const urls: string[] = [];
for (const lang of Object.keys(LANGUAGES)) {
  for (const { path, title, about } of pages(lang)) {
    const address = page(path, lang);
    write(`${address.slice(page().length)}index.html`, lang, path, title, about);
    urls.push(`<url><loc>${SITE}${address}</loc></url>`);
  }
}
write('404.html', 'en', 'missing', lookup(LANGUAGES.en, 'missing.heading'), '');
writeFileSync('dist/sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
console.log(`Wrote ${urls.length} pages.`);
