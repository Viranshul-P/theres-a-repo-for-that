import { Language, LANGUAGES, splitLanguage, useText } from './language';
import { GITHUB, page } from './links';
import { AddTool } from './pages/AddTool';
import { Browse } from './pages/Browse';
import { Home } from './pages/Home';
import { NotFound } from './pages/NotFound';
import { Requests } from './pages/Requests';
import { ToolPage } from './pages/ToolPage';
import { written } from './tools';

/** Picks the page for an address. Every page that exists is listed in prerender.tsx too. */
function Page({ path }: { path: string }) {
  const [first = '', id = ''] = path.split('/');
  if (!first) return <Home />;
  if (first === 'tool' && written.has(id)) return <ToolPage id={id} />;
  if (first === 'browse') return <Browse />;
  if (first === 'add') return <AddTool />;
  if (first === 'requests') return <Requests />;
  return <NotFound />;
}

function Site({ path }: { path: string }) {
  const { lang, t, link } = useText();
  return (
    <>
      <a className="skip" href="#main">{t('skip')}</a>
      <header className="top">
        <a className="brand" href={link()}>There's a Repo for That</a>
        <nav aria-label={t('nav.label')}>
          <a href={link('browse/')}>{t('nav.browse')}</a>
          <a href={link('requests/')}>{t('nav.wanted')}</a>
          <a href={link('add/')}>{t('nav.add')}</a>
          <a href={GITHUB}>GitHub</a>
          {Object.keys(LANGUAGES).filter((other) => other !== lang).map((other) => (
            <a key={other} href={page(path, other)} lang={other} hrefLang={other}>{LANGUAGES[other].name || other}</a>
          ))}
        </nav>
      </header>
      <main id="main"><Page path={path} /></main>
      <footer className="foot">
        <p>{t('footer.about')}</p>
        <p><a href={GITHUB}>{t('footer.help')}</a></p>
      </footer>
    </>
  );
}

export function App({ path }: { path: string }) {
  const [lang, rest] = splitLanguage(path.slice(page().length));
  return (
    <Language value={lang}>
      <Site path={rest} />
    </Language>
  );
}
