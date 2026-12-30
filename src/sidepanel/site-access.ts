import { CANVAS_SELECTORS } from '../core/canvas-selectors';
import { ICON_CLICKED } from '../core/messages';
import { isCovered, siteStateFor, type SiteState } from '../core/sites';

interface SiteAccessElements {
  status: HTMLElement;
  button: HTMLElement;
  error: HTMLElement;
}

interface Page {
  tabId: number;
  url: string;
  isCanvas: boolean;
}

const BUILT_IN =
  chrome.runtime.getManifest().content_scripts?.flatMap(({ matches }) => matches ?? []) ?? [];

/** Whether the tab shows Canvas. Chrome refuses pages such as `chrome://`; those count as not Canvas. */
async function hasCanvas(tabId: number): Promise<boolean> {
  try {
    const [injection] = await chrome.scripting.executeScript({
      target: { tabId },
      // Runs in the page, so it cannot use anything from this module's scope.
      func: (selector: string) => document.querySelector(selector) !== null,
      args: [CANVAS_SELECTORS.app],
    });
    return injection?.result === true;
  } catch {
    return false;
  }
}

function statusText(state: SiteState): string {
  switch (state.kind) {
    case 'unknown':
      return 'To turn CanvasStyle on or off for a site, open your Canvas page and click the CanvasStyle icon in the toolbar.';
    case 'not-canvas':
      return 'This page is not Canvas.';
    case 'built-in':
      return `CanvasStyle always runs on ${state.site.host}.`;
    case 'available':
      return `CanvasStyle is off on ${state.site.host}.`;
    case 'enabled':
      return `CanvasStyle is on for ${state.site.host}.`;
  }
}

/** Runs the "Enable on this site" and "Disable on this site" control for the window's active tab. */
export function initSiteAccess({ status, button, error }: SiteAccessElements): void {
  let state: SiteState = { kind: 'unknown' };
  // Disabling a site hides its address again. Remembering the page keeps "Enable" on offer.
  let lastPage: Page | undefined;
  /** Origin enabled from this panel, whose open page still needs a reload. */
  let awaitingReload: string | undefined;
  let latestRefresh = 0;

  function render(): void {
    const needsReload = state.kind === 'enabled' && state.site.origin === awaitingReload;
    const text = statusText(state) + (needsReload ? ' Reload the page to see it.' : '');
    // Rewriting the same text would make screen readers repeat it.
    if (status.textContent !== text) status.textContent = text;
    button.hidden = state.kind !== 'available' && state.kind !== 'enabled';
    button.textContent = state.kind === 'enabled' ? 'Disable on this site' : 'Enable on this site';
  }

  async function activePage(): Promise<Page | undefined> {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab?.id === undefined) return undefined;
    if (!tab.url) return lastPage?.tabId === tab.id ? lastPage : undefined;
    return { tabId: tab.id, url: tab.url, isCanvas: await hasCanvas(tab.id) };
  }

  async function refresh(): Promise<void> {
    latestRefresh += 1;
    const thisRefresh = latestRefresh;
    try {
      const [page, { origins = [] }] = await Promise.all([
        activePage(),
        chrome.permissions.getAll(),
      ]);
      // A newer refresh may already have finished; do not overwrite it with an older answer.
      if (thisRefresh !== latestRefresh) return;
      lastPage = page;
      state = siteStateFor({
        url: page?.url,
        isCanvas: page?.isCanvas ?? false,
        granted: origins,
        builtIn: BUILT_IN,
      });
    } catch (cause) {
      if (thisRefresh !== latestRefresh) return;
      console.error('[CanvasStyle] Could not read the active tab:', cause);
      state = { kind: 'unknown' };
    }
    render();
  }

  async function enable(origin: string): Promise<void> {
    // Must stay the first call: Chrome only shows the prompt during the click itself.
    const granted = await chrome.permissions.request({ origins: [origin] });
    if (granted) awaitingReload = origin;
  }

  async function disable(host: string, origin: string): Promise<void> {
    awaitingReload = undefined;
    await chrome.permissions.remove({ origins: [origin] });
    const { origins = [] } = await chrome.permissions.getAll();
    // A broader grant, made in Chrome's own settings, still covers the site.
    if (isCovered(host, origins)) throw new Error(`${origin} is still granted`);
  }

  button.addEventListener('click', async () => {
    if (state.kind !== 'available' && state.kind !== 'enabled') return;
    const { kind, site } = state;
    error.textContent = '';
    try {
      await (kind === 'available' ? enable(site.origin) : disable(site.host, site.origin));
    } catch (cause) {
      console.error('[CanvasStyle] Could not change site access:', cause);
      error.textContent =
        kind === 'available'
          ? 'Could not enable this site. Try again.'
          : "Could not disable this site. Remove its access in Chrome's extension settings.";
    }
    await refresh();
  });

  function refreshForNewPage(): void {
    error.textContent = '';
    void refresh();
  }

  chrome.tabs.onActivated.addListener(refreshForNewPage);
  chrome.tabs.onUpdated.addListener((tabId, { status: loadStatus }, tab) => {
    if (!tab.active || loadStatus === undefined) return;
    if (loadStatus === 'loading' && lastPage?.tabId === tabId) {
      // The tab may be leaving the site, so the remembered address no longer counts.
      lastPage = undefined;
      awaitingReload = undefined;
    }
    refreshForNewPage();
  });
  chrome.runtime.onMessage.addListener((message: unknown) => {
    if (message === ICON_CLICKED) refreshForNewPage();
  });
  // Site access can also change in Chrome's own settings.
  chrome.permissions.onAdded.addListener(() => void refresh());
  chrome.permissions.onRemoved.addListener(() => void refresh());

  render();
  void refresh();
}
