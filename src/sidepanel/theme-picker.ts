import { PRESETS, type Preset } from '../core/presets';
import type { Theme } from '../core/records';
import {
  clearThemeDraft,
  getSettings,
  onSettingsChanged,
  themes,
  updateSettings,
} from '../storage/storage';

interface ThemePickerElements {
  /** The radio group that the theme cards go into. */
  options: HTMLElement;
  error: HTMLElement;
}

interface ThemeCard {
  card: HTMLElement;
  radio: HTMLInputElement;
}

function createCard({ id, theme }: Preset): ThemeCard {
  const radio = document.createElement('input');
  radio.type = 'radio';
  radio.name = 'theme';
  radio.value = id;

  const swatches = document.createElement('span');
  swatches.className = 'swatches';
  for (const token of ['background', 'primary', 'secondary'] as const) {
    const swatch = document.createElement('span');
    swatch.style.backgroundColor = theme.colors[token];
    swatches.append(swatch);
  }

  const card = document.createElement('label');
  card.className = 'theme';
  card.append(radio, swatches, theme.name);
  return { card, radio };
}

/** Runs the theme cards. Open Canvas tabs follow the saved setting, so picking one only stores it. */
export function initThemePicker({ options, error }: ThemePickerElements): void {
  const presetCards = PRESETS.map(createCard);
  let savedCards: ThemeCard[] = [];
  let latestLoad = 0;
  options.append(...presetCards.map(({ card }) => card));

  function showSaved(saved: ReadonlyMap<string, Theme>): void {
    for (const { card } of savedCards) card.remove();
    savedCards = [...saved]
      .map(([id, theme]) => ({ id, theme }))
      .sort((a, b) => a.theme.name.localeCompare(b.theme.name))
      .map(createCard);
    options.append(...savedCards.map(({ card }) => card));
  }

  function showActive(activeThemeId: string): void {
    for (const { radio } of [...presetCards, ...savedCards]) radio.checked = radio.value === activeThemeId;
  }

  async function showStored(): Promise<void> {
    latestLoad += 1;
    const thisLoad = latestLoad;
    try {
      const [{ activeThemeId }, saved] = await Promise.all([getSettings(), themes.getAll()]);
      // A newer load may already have finished; do not overwrite it with an older answer.
      if (thisLoad !== latestLoad) return;
      showSaved(saved);
      showActive(activeThemeId);
    } catch (cause) {
      if (thisLoad !== latestLoad) return;
      console.error('[CanvasStyle] Could not read the active theme:', cause);
      error.textContent = 'Could not load your theme. Close and reopen this panel.';
    }
  }

  options.addEventListener('change', async (event) => {
    if (!(event.target instanceof HTMLInputElement)) return;
    error.textContent = '';
    try {
      await updateSettings({ activeThemeId: event.target.value });
      // Unsaved edits would keep covering the picked theme. Dropped second, so the old theme never flashes.
      await clearThemeDraft();
    } catch (cause) {
      console.error('[CanvasStyle] Could not save the theme:', cause);
      error.textContent = 'Could not change the theme. Wait a minute and try again.';
      await showStored();
    }
  });

  onSettingsChanged(({ activeThemeId }) => {
    if (activeThemeId !== undefined) void showStored();
  });
  themes.onChanged(() => void showStored());
  void showStored();
}
