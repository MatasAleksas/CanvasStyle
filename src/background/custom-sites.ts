import type { SitesChangedMessage } from '../core/messages';
import { customOrigins } from '../core/sites';

const SCRIPT_ID = 'custom-sites';

/** The manifest's content script. Read at run time because the build renames its file. */
function builtInScript(): {
  matches: string[];
  js: string[];
  runAt: chrome.extensionTypes.RunAt | undefined;
} {
  const script = chrome.runtime.getManifest().content_scripts?.[0];
  return { matches: script?.matches ?? [], js: script?.js ?? [], runAt: script?.run_at };
}

async function grantedCustomOrigins(): Promise<string[]> {
  const { origins } = await chrome.permissions.getAll();
  return customOrigins(origins, builtInScript().matches);
}

async function replaceRegistration(): Promise<void> {
  const matches = await grantedCustomOrigins();
  const existing = await chrome.scripting.getRegisteredContentScripts({ ids: [SCRIPT_ID] });
  if (existing.length > 0) await chrome.scripting.unregisterContentScripts({ ids: [SCRIPT_ID] });
  if (matches.length === 0) return;

  const builtIn = builtInScript();
  await chrome.scripting.registerContentScripts([
    {
      id: SCRIPT_ID,
      matches,
      // A broad grant from Chrome's own settings would otherwise run the script twice on built-in sites.
      excludeMatches: builtIn.matches,
      js: builtIn.js,
      runAt: builtIn.runAt,
    },
  ]);
}

// Only orders calls within one service worker lifetime; the state itself lives in Chrome.
let lastSync: Promise<void> = Promise.resolve();

/** Makes the registered content script match the sites the user granted. Overlapping calls run in turn. */
export function syncCustomSites(): Promise<void> {
  // Run after a failed sync too, or one failure would block every later one.
  lastSync = lastSync.then(replaceRegistration, replaceRegistration);
  return lastSync;
}

/**
 * Tells every tab which sites are still enabled, so pages on a removed site clean up at once.
 * Goes to all tabs because Chrome hides the address of tabs we no longer have access to.
 */
export async function announceEnabledSites(): Promise<void> {
  const message: SitesChangedMessage = {
    type: 'sites-changed',
    enabledOrigins: [...builtInScript().matches, ...(await grantedCustomOrigins())],
  };
  const tabs = await chrome.tabs.query({});
  // Tabs without our content script reject the message, which is expected.
  await Promise.allSettled(
    tabs.flatMap(({ id }) => (id === undefined ? [] : [chrome.tabs.sendMessage(id, message)])),
  );
}
