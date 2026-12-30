import { crx } from '@crxjs/vite-plugin';
import { defineConfig } from 'vite';
import manifest, { MIN_CHROME_VERSION } from './manifest.config.ts';

export default defineConfig({
  plugins: [
    crx({
      manifest,
      // One self-contained file. A chunk shared with other entries would need `web_accessible_resources`,
      // which CRXJS limits to the manifest's matches, so it would not load on user-enabled sites.
      contentScripts: { standaloneFiles: ['src/content/main.ts'] },
    }),
  ],
  build: {
    target: `chrome${MIN_CHROME_VERSION}`,
  },
});
