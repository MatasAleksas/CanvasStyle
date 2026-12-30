// Entry point for the content script. Runs on every page of an enabled domain, Canvas or not.
import { isCanvasPage } from '../core/canvas-page';
import { isSitesChangedMessage } from '../core/messages';
import { isCovered } from '../core/sites';
import { mountPanel } from './mount';

/** Starts CanvasStyle on a Canvas page. Returns a function that removes everything it added. */
function start(): () => void {
  return mountPanel();
}

// Everything that touches the page goes through start(), so non-Canvas pages stay untouched (FR-SET-3).
if (isCanvasPage(document)) {
  const stop = start();

  // Chrome leaves a running content script in place when site access is removed, so clean up here (FR-SET-4).
  chrome.runtime.onMessage.addListener((message: unknown) => {
    if (isSitesChangedMessage(message) && !isCovered(location.hostname, message.enabledOrigins)) {
      stop();
    }
  });
}
