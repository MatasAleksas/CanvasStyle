import { defineManifest } from '@crxjs/vite-plugin';
import pkg from './package.json' with { type: 'json' };

/** Oldest supported Chrome: stable was 160 at scaffold time, minus two versions (NFR-COMP-1). */
export const MIN_CHROME_VERSION = 158;

export default defineManifest({
  manifest_version: 3,
  name: 'CanvasStyle',
  version: pkg.version,
  description: pkg.description,
  minimum_chrome_version: String(MIN_CHROME_VERSION),
  permissions: ['storage', 'scripting', 'sidePanel'],
  background: {
    service_worker: 'src/background/service-worker.ts',
    type: 'module',
  },
  content_scripts: [
    {
      matches: ['https://*.instructure.com/*'],
      js: ['src/content/main.ts'],
    },
  ],
});
