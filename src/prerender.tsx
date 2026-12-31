// Runs at the end of `npm run build`. Writes every page as HTML, so search engines can read it.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { renderToString } from 'react-dom/server';
import { App } from './App';
import { page, SITE } from './links';
import { written } from './tools';

const template = readFileSync('dist/index.html', 'utf8');
const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

const pages = [
  { path: '', title: "There's a Repo for That", about: 'Say what you want to do in plain words and find a free, open-source tool that does it.' },
  { path: 'browse/', title: 'Browse free tools by topic', about: 'Free, open-source tools for files, photos, video, documents, studying and more, with simple steps.' },
  { path: 'add/', title: 'Add a tool', about: 'List a free, open-source tool so more people can find it.' },
  { path: 'requests/', title: 'Tools people want', about: 'Free tools people asked for and nobody has built yet.' },
  ...[...written].map(([id, tool]) => ({
    path: `tool/${id}/`,
    title: `${tool.name}: ${tool.solves[0]}`,
    about: tool.about,
  })),
];

function write(file: string, path: string, title: string, about: string) {
  const html = template
    .replace(/<title>.*?<\/title>/, () => `<title>${escape(title)}</title>`)
    .replace(/(<meta property="og:title" content=")[^"]*/, (_, start) => start + escape(title))
    .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*/g, (_, start) => start + escape(about))
    .replace('<div id="root"></div>', () => `<div id="root">${renderToString(<App path={page(path)} />)}</div>`);
  mkdirSync(`dist/${file}`.replace(/\/[^/]*$/, ''), { recursive: true });
  writeFileSync(`dist/${file}`, html);
}

for (const { path, title, about } of pages) write(`${path}index.html`, path, title, about);
write('404.html', 'missing', 'This page does not exist', '');
writeFileSync('dist/sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(({ path }) => `<url><loc>${SITE}${page(path)}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log(`Wrote ${pages.length} pages.`);
