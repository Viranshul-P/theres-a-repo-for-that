import fs from 'node:fs';
import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

function precacheAssetsPlugin(): Plugin {
  return {
    name: 'precache-sw-assets',
    writeBundle(options, bundle) {
      if (!options.dir || options.dir.endsWith('.prerender')) return;
      const swPath = path.join(options.dir, 'sw.js');
      if (!fs.existsSync(swPath)) return;
      const assets = Object.keys(bundle)
        .filter((file) => file.startsWith('assets/'))
        .map((file) => `./${file}`);
      const sw = fs.readFileSync(swPath, 'utf8');
      fs.writeFileSync(swPath, sw.replace('/* __PRECACHE_URLS__ */ []', JSON.stringify(assets)));
    },
  };
}

export default defineConfig({
  // The site lives in a folder on GitHub Pages: <name>.github.io/theres-a-repo-for-that/
  base: '/theres-a-repo-for-that/',
  plugins: [react(), precacheAssetsPlugin()],
});
