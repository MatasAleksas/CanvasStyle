// Entry point for the side panel page. An extension page, so it needs no Shadow DOM.
import { TABS, tabForKey, type TabId } from '../core/tabs';
import { initSiteAccess } from './site-access';
import { initThemePicker } from './theme-picker';

function elementById(id: string): HTMLElement {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Side panel markup is missing #${id}`);
  return element;
}

const views = TABS.map((id) => ({
  id,
  tab: elementById(`tab-${id}`),
  panel: elementById(`panel-${id}`),
}));

function selectTab(selected: TabId): void {
  for (const { id, tab, panel } of views) {
    const isSelected = id === selected;
    tab.setAttribute('aria-selected', String(isSelected));
    // Only the selected tab is a Tab stop; arrow keys reach the others.
    tab.tabIndex = isSelected ? 0 : -1;
    panel.hidden = !isSelected;
  }
}

for (const { id, tab } of views) {
  tab.addEventListener('click', () => selectTab(id));
  tab.addEventListener('keydown', (event) => {
    // Leave browser shortcuts such as Alt+Left alone.
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const next = tabForKey(id, event.key);
    if (!next) return;
    event.preventDefault();
    selectTab(next);
    elementById(`tab-${next}`).focus();
  });
}

initThemePicker({
  options: elementById('theme-options'),
  error: elementById('theme-error'),
});

initSiteAccess({
  status: elementById('site-status'),
  button: elementById('site-button'),
  error: elementById('site-error'),
});
