import { createRoot, hydrateRoot } from 'react-dom/client';
import { App } from './App';
import { LANGUAGES, splitLanguage } from './language';
import { page } from './links';
import './style.css';

const root = document.getElementById('root')!;
const app = <App path={location.pathname} />;
const [lang] = splitLanguage(location.pathname.slice(page().length));
// The built site already has the page as HTML. `npm run dev` does not, and 404.html is always in English.
if (root.firstChild && document.documentElement.lang === lang) hydrateRoot(root, app);
else {
  document.documentElement.lang = lang;
  document.documentElement.dir = LANGUAGES[lang].dir === 'rtl' ? 'rtl' : 'ltr';
  createRoot(root).render(app);
}

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    const base = import.meta.env.BASE_URL;
    navigator.serviceWorker.register(`${base}sw.js`, { scope: base }).catch(() => {
      // Offline caching is progressive enhancement; ignore registration failures.
    });
  });
}
