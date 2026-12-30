import type { PanelPage } from '../core/panel-page';

/** Id of the panel's host element in the Canvas page. */
export const PANEL_HOST_ID = 'canvasstyle-panel';

// `all: initial` stops inherited Canvas styles (font, color) at the shadow boundary.
// `--canvasstyle-*` come from the active theme's page stylesheet (`themeCss`). The fallbacks are the
// Canvas Default theme's tokens, for when no theme is injected.
const PANEL_CSS = `
  :host {
    all: initial;
    display: block;
    --surface: var(--canvasstyle-surface, #ffffff);
    --text: var(--canvasstyle-text, #2d3b45);
    --space-md-sm: 16px;
    --font-sans: "Helvetica Neue", Helvetica, Arial, sans-serif;
  }
  .panel {
    box-sizing: border-box;
    padding: var(--space-md-sm);
    background: var(--surface);
  }
  .title {
    margin: 0;
    font: 700 20px/28px var(--font-sans);
    color: var(--text);
  }
`;

/** Creates the detached panel host with its Shadow DOM content (NFR-COMP-3). */
export function createPanelHost(): HTMLElement {
  const host = document.createElement('div');
  host.id = PANEL_HOST_ID;

  const title = document.createElement('h2');
  title.id = 'title';
  title.className = 'title';
  title.textContent = 'To-do list';

  const panel = document.createElement('section');
  panel.className = 'panel';
  panel.setAttribute('aria-labelledby', title.id);
  panel.append(title);

  // A constructed sheet, unlike a <style> element, is not subject to the page's CSP.
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(PANEL_CSS);

  const root = host.attachShadow({ mode: 'open' });
  root.adoptedStyleSheets = [sheet];
  root.append(panel);
  return host;
}

/** Records the page kind on the host, where the page-level sidebar styles read it. */
export function setPanelPage(host: HTMLElement, page: PanelPage): void {
  // Skip no-op writes, which would still queue mutation records.
  if (host.dataset.page !== page.kind) host.dataset.page = page.kind;
}
