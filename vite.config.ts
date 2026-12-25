import { crx } from '@crxjs/vite-plugin';
import { defineConfig } from 'vite';
import manifest, { MIN_CHROME_VERSION } from './manifest.config.ts';

export default defineConfig({
  plugins: [crx({ manifest })],
  build: {
    target: `chrome${MIN_CHROME_VERSION}`,
  },
});
