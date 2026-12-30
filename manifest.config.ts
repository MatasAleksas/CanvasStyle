import { defineManifest } from '@crxjs/vite-plugin';
import pkg from './package.json' with { type: 'json' };

/** Oldest supported Chrome: stable was 160 at scaffold time, minus two versions (NFR-COMP-1). */
export const MIN_CHROME_VERSION = 158;

/** UNH's custom Canvas domain, matched only by `npm run dev` so production asks via "Enable on this site". */
const DEV_MATCHES = ['https://mycourses.unh.edu/*'];

export default defineManifest(({ command }) => ({
  manifest_version: 3,
  name: 'CanvasStyle',
  version: pkg.version,
  description: pkg.description,
  minimum_chrome_version: String(MIN_CHROME_VERSION),
  // `activeTab` reveals a tab's address when the user clicks the icon, so Settings can name the site.
  permissions: ['storage', 'scripting', 'sidePanel', 'activeTab'],
  // Never requested as a whole: "Enable on this site" asks for one origin at a time (FR-SET-2).
  optional_host_permissions: ['https://*/*'],
  // No `default_popup`: with one set, Chrome opens it instead of the side panel.
  action: { default_title: 'CanvasStyle' },
  side_panel: { default_path: 'src/sidepanel/index.html' },
  background: {
    service_worker: 'src/background/service-worker.ts',
    type: 'module',
  },
  content_scripts: [
    {
      matches: ['https://*.instructure.com/*', ...(command === 'serve' ? DEV_MATCHES : [])],
      js: ['src/content/main.ts'],
      // Early enough to theme the page before its first paint (NFR-PERF-1).
      run_at: 'document_start',
    },
  ],
}));
