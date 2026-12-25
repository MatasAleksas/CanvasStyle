// Entry point for the content script. Runs on every page of an enabled domain, Canvas or not.
import { isCanvasPage } from '../core/canvas-page';

/** Starts CanvasStyle on a Canvas page. The UI arrives with later issues. */
function start(): void {}

// Everything that touches the page goes through start(), so non-Canvas pages stay untouched (FR-SET-3).
if (isCanvasPage(document)) {
  start();
}
