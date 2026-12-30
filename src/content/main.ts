// Entry point for the content script. Runs on every page of an enabled domain, Canvas or not.
import { isCanvasPage } from '../core/canvas-page';
import { isSitesChangedMessage } from '../core/messages';
import { isCovered } from '../core/sites';
import { mountPanel } from './mount';
import { startTheme } from './theme';

/** Resolves once the HTML is parsed. The script runs at `document_start`, before there is a body. */
function domReady(): Promise<void> {
  if (document.readyState !== 'loading') return Promise.resolve();
  return new Promise((resolve) => {
    document.addEventListener('DOMContentLoaded', () => resolve(), { once: true });
  });
}

/** Starts CanvasStyle on a Canvas page. Returns a function that removes everything it added. */
function start(): () => void {
  let stopped = false;
  let removePanel: (() => void) | undefined;

  // The one thing that cannot wait for the Canvas check, or the page would flash unthemed. Its rules
  // match nothing outside Canvas's app shell, so non-Canvas pages do not change (FR-SET-3).
  const removeTheme = startTheme();

  function stop(): void {
    stopped = true;
    removePanel?.();
    removeTheme();
  }

  // Everything else that touches the page goes after the check.
  void domReady().then(() => {
    if (stopped) return;
    if (isCanvasPage(document)) removePanel = mountPanel();
    else stop();
  });
  return stop;
}

const stop = start();

// Chrome leaves a running content script in place when site access is removed, so clean up here (FR-SET-4).
chrome.runtime.onMessage.addListener((message: unknown) => {
  if (isSitesChangedMessage(message) && !isCovered(location.hostname, message.enabledOrigins)) {
    stop();
  }
});
