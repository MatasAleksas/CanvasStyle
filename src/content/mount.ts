import { CANVAS_SELECTORS } from '../core/canvas-selectors';
import { panelPageFor } from '../core/panel-page';
import { createPanelHost, PANEL_HOST_ID, setPanelPage } from './panel';

/** Inserts allowed per page load. Stops an endless fight if a Canvas script keeps removing the panel. */
const MAX_INSERTS = 20;

const { sidebar, sidebarContent } = CANVAS_SELECTORS;
const MOUNTED_SIDEBAR = `${sidebar}:has(> #${PANEL_HOST_ID})`;

// Every rule depends on the host being present, so removing the host restores Canvas's own sidebar.
// Canvas hides the sidebar on course pages without sidebar content, so those force it open. The
// dashboard does not: List View hides the sidebar on purpose.
const SIDEBAR_CSS = `
  ${MOUNTED_SIDEBAR} {
    flex: 0 0 320px;
    padding-inline: 0;
  }
  ${sidebar}:has(> #${PANEL_HOST_ID}[data-page="course"]) {
    display: block;
  }
  ${MOUNTED_SIDEBAR} > ${sidebarContent} {
    display: none;
  }
`;

/**
 * Mounts the to-do panel in place of Canvas's sidebar content, and puts it back whenever Canvas
 * re-renders the sidebar. On any failure it removes the panel and leaves Canvas as it was (NFR-REL-1).
 * Returns a function that removes the panel for good.
 */
export function mountPanel(): () => void {
  let host: HTMLElement | undefined;
  let sheet: CSSStyleSheet | undefined;
  let observer: MutationObserver | undefined;
  let framePending = false;
  let inserts = 0;
  let unmounted = false;

  function unmount(): void {
    unmounted = true;
    observer?.disconnect();
    host?.remove();
    document.adoptedStyleSheets = document.adoptedStyleSheets.filter((other) => other !== sheet);
  }

  function stop(reason: unknown): void {
    unmount();
    console.warn('[CanvasStyle] To-do panel turned off on this page:', reason);
  }

  function sync(): void {
    // Read the path every time: Canvas changes pages without a reload in places.
    const page = panelPageFor(location.pathname);
    const target =
      page && !document.body.matches(CANVAS_SELECTORS.noPanelBody)
        ? document.querySelector(sidebar)
        : null;
    if (!page || !target) {
      host?.remove();
      return;
    }

    host ??= createPanelHost();
    setPanelPage(host, page);
    if (host.parentElement === target) return;

    if (inserts >= MAX_INSERTS) {
      stop(`removed ${MAX_INSERTS} times`);
      return;
    }
    inserts += 1;
    target.prepend(host);
  }

  function guardedSync(): void {
    // A frame queued before unmounting must not put the panel back.
    if (unmounted) return;
    try {
      sync();
    } catch (error) {
      stop(error);
    }
  }

  try {
    sheet = new CSSStyleSheet();
    sheet.replaceSync(SIDEBAR_CSS);
    document.adoptedStyleSheets.push(sheet);

    observer = new MutationObserver(() => {
      // Canvas mutates in bursts; one check per frame is enough.
      if (framePending) return;
      framePending = true;
      requestAnimationFrame(() => {
        framePending = false;
        guardedSync();
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });
  } catch (error) {
    stop(error);
    return unmount;
  }
  guardedSync();
  return unmount;
}
