import { PRESETS, type Preset } from '../core/presets';
import { getSettings, onSettingsChanged, updateSettings } from '../storage/storage';

interface ThemePickerElements {
  /** The radio group that the theme cards go into. */
  options: HTMLElement;
  error: HTMLElement;
}

function createCard({ id, theme }: Preset): { card: HTMLElement; radio: HTMLInputElement } {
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
  const cards = PRESETS.map(createCard);
  options.append(...cards.map(({ card }) => card));

  function showActive(activeThemeId: string): void {
    for (const { radio } of cards) radio.checked = radio.value === activeThemeId;
  }

  async function showStored(): Promise<void> {
    try {
      showActive((await getSettings()).activeThemeId);
    } catch (cause) {
      console.error('[CanvasStyle] Could not read the active theme:', cause);
      error.textContent = 'Could not load your theme. Close and reopen this panel.';
    }
  }

  options.addEventListener('change', async (event) => {
    if (!(event.target instanceof HTMLInputElement)) return;
    error.textContent = '';
    try {
      await updateSettings({ activeThemeId: event.target.value });
    } catch (cause) {
      console.error('[CanvasStyle] Could not save the theme:', cause);
      error.textContent = 'Could not change the theme. Wait a minute and try again.';
      await showStored();
    }
  });

  onSettingsChanged(({ activeThemeId }) => {
    if (activeThemeId !== undefined) showActive(activeThemeId);
  });
  void showStored();
}
