import { CANVAS_DEFAULT_ID, findPreset } from '../core/presets';
import type { Theme } from '../core/records';
import { themeCss } from '../core/theme-css';
import {
  getSettings,
  getThemeDraft,
  onSettingsChanged,
  onThemeDraftChanged,
  themes,
} from '../storage/storage';

/** The theme to inject, unsaved edits first, or `undefined` to leave Canvas as it is. */
async function activeTheme(): Promise<Theme | undefined> {
  const [{ activeThemeId }, draft] = await Promise.all([getSettings(), getThemeDraft()]);
  if (draft) return draft.theme;
  if (activeThemeId === CANVAS_DEFAULT_ID) return undefined;
  // A deleted or unknown theme falls back to plain Canvas.
  return findPreset(activeThemeId)?.theme ?? (await themes.getAll()).get(activeThemeId);
}

/**
 * Injects the active theme and follows every later change to it, from any tab or machine. Safe at
 * `document_start`, before the page has a body. On any failure Canvas is left unthemed (NFR-REL-1).
 * Returns a function that removes the theme for good.
 */
export function startTheme(): () => void {
  let sheet: CSSStyleSheet | undefined;
  let latestRefresh = 0;
  let stopped = false;

  function clear(): void {
    document.adoptedStyleSheets = document.adoptedStyleSheets.filter((other) => other !== sheet);
    sheet = undefined;
  }

  function apply(theme: Theme | undefined): void {
    if (!theme) {
      clear();
      return;
    }
    const css = themeCss(theme);
    if (sheet) {
      sheet.replaceSync(css);
      return;
    }
    // Adopted sheets come after the page's own, so the brand variables win even at equal specificity.
    sheet = new CSSStyleSheet();
    sheet.replaceSync(css);
    document.adoptedStyleSheets.push(sheet);
  }

  async function refresh(): Promise<void> {
    latestRefresh += 1;
    const thisRefresh = latestRefresh;
    // A newer refresh may finish first; an older answer must not overwrite it.
    const isStale = () => stopped || thisRefresh !== latestRefresh;
    try {
      const theme = await activeTheme();
      if (!isStale()) apply(theme);
    } catch (error) {
      if (isStale()) return;
      clear();
      console.warn('[CanvasStyle] Theme turned off on this page:', error);
    }
  }

  // Chrome does not deliver storage changes to pages in the back/forward cache.
  function onPageShow(event: PageTransitionEvent): void {
    if (event.persisted) void refresh();
  }

  const unsubscribeSettings = onSettingsChanged((changed) => {
    if ('activeThemeId' in changed) void refresh();
  });
  const unsubscribeThemes = themes.onChanged(() => void refresh());
  const unsubscribeDraft = onThemeDraftChanged((draft) => {
    if (!draft) {
      void refresh();
      return;
    }
    // Skips the storage read: during a drag, each edit would make the previous read stale. Counting
    // up keeps a read that is already in flight from overwriting this edit.
    latestRefresh += 1;
    apply(draft.theme);
  });
  window.addEventListener('pageshow', onPageShow);
  void refresh();

  return () => {
    stopped = true;
    unsubscribeSettings();
    unsubscribeThemes();
    unsubscribeDraft();
    window.removeEventListener('pageshow', onPageShow);
    clear();
  };
}
