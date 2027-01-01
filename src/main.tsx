import { createRoot, hydrateRoot } from 'react-dom/client';
import { App } from './App';
import './style.css';

const root = document.getElementById('root')!;
const app = <App path={location.pathname} />;
// The built site already has the page as HTML. `npm run dev` does not.
if (root.firstChild) hydrateRoot(root, app);
else createRoot(root).render(app);

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    const base = import.meta.env.BASE_URL;
    navigator.serviceWorker.register(`${base}sw.js`, { scope: base }).catch(() => {
      // Offline caching is progressive enhancement; ignore registration failures.
    });
  });
}
