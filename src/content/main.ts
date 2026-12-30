// Entry point for the content script. Runs on every page of an enabled domain, Canvas or not.
import { isCanvasPage } from '../core/canvas-page';
import { mountPanel } from './mount';

/** Starts CanvasStyle on a Canvas page. */
function start(): void {
  mountPanel();
}

// Everything that touches the page goes through start(), so non-Canvas pages stay untouched (FR-SET-3).
if (isCanvasPage(document)) {
  start();
}
