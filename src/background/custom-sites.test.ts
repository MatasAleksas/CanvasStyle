import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { announceEnabledSites, syncCustomSites } from './custom-sites';

const BUILT_IN = 'https://*.instructure.com/*';
const UNH = 'https://mycourses.unh.edu/*';

let granted: string[];
let registered: chrome.scripting.RegisteredContentScript[];
const sendMessage = vi.fn<(tabId: number, message: unknown) => Promise<void>>(async () => {});

beforeEach(() => {
  granted = [BUILT_IN];
  registered = [];
  sendMessage.mockClear();
  vi.stubGlobal('chrome', {
    runtime: {
      getManifest: () => ({
        content_scripts: [{ matches: [BUILT_IN], js: ['content.js'], run_at: 'document_start' }],
      }),
    },
    permissions: { getAll: async () => ({ origins: granted }) },
    scripting: {
      getRegisteredContentScripts: async () => [...registered],
      unregisterContentScripts: async () => {
        registered = [];
      },
      // Like Chrome, refuse a duplicate id.
      registerContentScripts: async (scripts: chrome.scripting.RegisteredContentScript[]) => {
        if (registered.length > 0) throw new Error('Duplicate script ID');
        registered = scripts;
      },
    },
    tabs: { query: async () => [{ id: 1 }, { id: 2 }, {}], sendMessage },
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('syncCustomSites', () => {
  it('registers the content script on a granted site', async () => {
    granted.push(UNH);
    await syncCustomSites();
    expect(registered).toEqual([
      expect.objectContaining({ matches: [UNH], excludeMatches: [BUILT_IN], js: ['content.js'] }),
    ]);
  });

  it('runs as early on custom sites as on built-in ones', async () => {
    granted.push(UNH);
    await syncCustomSites();
    expect(registered).toEqual([expect.objectContaining({ runAt: 'document_start' })]);
  });

  it('registers nothing when only built-in sites are granted', async () => {
    await syncCustomSites();
    expect(registered).toEqual([]);
  });

  it('unregisters the content script after the last site is removed', async () => {
    granted.push(UNH);
    await syncCustomSites();
    granted = [BUILT_IN];
    await syncCustomSites();
    expect(registered).toEqual([]);
  });

  it('survives overlapping calls', async () => {
    granted.push(UNH);
    await Promise.all([syncCustomSites(), syncCustomSites()]);
    expect(registered).toHaveLength(1);
  });
});

describe('announceEnabledSites', () => {
  it('tells every tab which sites are still enabled, even if one tab has no listener', async () => {
    sendMessage.mockRejectedValueOnce(new Error('Could not establish connection'));
    await announceEnabledSites();
    const message = { type: 'sites-changed', enabledOrigins: [BUILT_IN] };
    expect(sendMessage.mock.calls).toEqual([
      [1, message],
      [2, message],
    ]);
  });
});
