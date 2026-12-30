import { CANVAS_DEFAULT_ID, findPreset } from '../core/presets';
import { COLOR_TOKENS, type ColorToken, type Theme } from '../core/records';
import {
  editDraft,
  isSameDraft,
  parseHexInput,
  startDraft,
  type ThemeDraft,
} from '../core/theme-draft';
import {
  clearThemeDraft,
  getSettings,
  getThemeDraft,
  onSettingsChanged,
  onThemeDraftChanged,
  setThemeDraft,
  themes,
  updateSettings,
} from '../storage/storage';

interface ColorEditorElements {
  title: HTMLElement;
  status: HTMLElement;
  /** The group that the color rows go into. Disabled while nothing can be edited. */
  fields: HTMLFieldSetElement;
  error: HTMLElement;
  save: HTMLButtonElement;
  discard: HTMLButtonElement;
}

interface ColorRow {
  row: HTMLElement;
  hex: HTMLInputElement;
  isValid(): boolean;
  show(color: string): void;
}

const TOKEN_TEXT: Record<ColorToken, readonly [label: string, hint: string]> = {
  primary: ['Primary', 'Navigation bar and main buttons'],
  secondary: ['Secondary', 'Secondary buttons and badges'],
  accent: ['Accent', 'Links and active items'],
  background: ['Background', 'Page behind the content'],
  surface: ['Surface', 'Cards and panels'],
  text: ['Text', 'Titles and body text'],
  textMuted: ['Secondary text', 'Due times and captions'],
  border: ['Border', 'Dividers and card edges'],
};

/** Creates one token's picker and hex field. `onEdit` gets each valid color as the user makes it. */
function createRow(token: ColorToken, onEdit: (color: string) => void): ColorRow {
  const [labelText, hintText] = TOKEN_TEXT[token];

  const picker = document.createElement('input');
  picker.type = 'color';
  picker.className = 'color-picker';
  picker.setAttribute('aria-label', `${labelText} color picker`);

  const hex = document.createElement('input');
  hex.type = 'text';
  hex.className = 'color-hex';
  hex.id = `color-${token}`;
  hex.autocomplete = 'off';
  hex.spellcheck = false;

  const label = document.createElement('label');
  label.className = 'color-label';
  label.htmlFor = hex.id;
  label.textContent = labelText;

  const hint = document.createElement('span');
  hint.className = 'color-hint';
  hint.id = `${hex.id}-hint`;
  hint.textContent = hintText;

  const error = document.createElement('p');
  error.className = 'error';
  error.id = `${hex.id}-error`;
  error.setAttribute('role', 'alert');
  hex.setAttribute('aria-describedby', `${hint.id} ${error.id}`);

  const text = document.createElement('div');
  text.append(label, hint);
  const row = document.createElement('div');
  row.className = 'color';
  row.append(picker, text, hex, error);

  function showValidity(valid: boolean): void {
    hex.setAttribute('aria-invalid', String(!valid));
    error.textContent = valid ? '' : 'Enter a 6-digit hex, like #5B8DEF';
  }

  function show(color: string): void {
    picker.value = color.toLowerCase();
    hex.value = color.toUpperCase();
    showValidity(true);
  }

  picker.addEventListener('input', () => {
    show(picker.value);
    onEdit(picker.value.toUpperCase());
  });
  // Rewriting the field during typing would move the caret, so only the picker follows here.
  hex.addEventListener('input', () => {
    const color = parseHexInput(hex.value);
    if (!color) return;
    picker.value = color.toLowerCase();
    showValidity(true);
    onEdit(color);
  });
  // Fires on leaving the field: a half-typed color is not an error yet.
  hex.addEventListener('change', () => {
    const color = parseHexInput(hex.value);
    if (color) show(color);
    else showValidity(false);
  });

  return { row, hex, isValid: () => parseHexInput(hex.value) !== undefined, show };
}

/** Runs the Colors tab. Edits go to the stored draft, which open Canvas tabs preview. */
export function initColorEditor(elements: ColorEditorElements): void {
  const { title, status, fields, error, save, discard } = elements;
  /** The active theme, which the first edit copies. */
  let base: { id: string; theme: Theme } | undefined;
  let draft: ThemeDraft | undefined;
  let pendingWrite: ThemeDraft | undefined;
  let writing: Promise<void> | undefined;
  let isBusy = false;
  let latestLoad = 0;

  const rows = COLOR_TOKENS.map((token) => ({
    token,
    ...createRow(token, (color) => edit(token, color)),
  }));
  fields.append(...rows.map(({ row }) => row));

  function renderControls(): void {
    fields.disabled = isBusy || !base;
    save.disabled = isBusy || !draft;
    discard.disabled = isBusy || !draft;
    const theme = draft?.theme ?? base?.theme;
    const text = !theme
      ? ''
      : draft
        ? `Unsaved changes. Saving keeps them as "${theme.name}".`
        : `Active theme: ${theme.name}`;
    // Rewriting the same text would make screen readers repeat it.
    if (status.textContent !== text) status.textContent = text;
  }

  function render(): void {
    const theme = draft?.theme ?? base?.theme;
    if (theme) for (const { token, show } of rows) show(theme.colors[token]);
    renderControls();
  }

  async function load(): Promise<void> {
    latestLoad += 1;
    const thisLoad = latestLoad;
    try {
      const [{ activeThemeId }, saved, storedDraft] = await Promise.all([
        getSettings(),
        themes.getAll(),
        getThemeDraft(),
      ]);
      // An edit or a newer load came first; do not overwrite it with an older answer.
      if (thisLoad !== latestLoad) return;
      const theme = findPreset(activeThemeId)?.theme ?? saved.get(activeThemeId);
      // A deleted or unknown theme shows as plain Canvas, as it does on the page.
      base = theme ? { id: activeThemeId, theme } : findPreset(CANVAS_DEFAULT_ID);
      draft = storedDraft;
      render();
    } catch (cause) {
      if (thisLoad !== latestLoad) return;
      console.error('[CanvasStyle] Could not read the theme colors:', cause);
      error.textContent = 'Could not load your colors. Close and reopen this panel.';
    }
  }

  /** Stores the newest draft, one write at a time. Colors passed over during a drag are skipped. */
  function writeDraft(next: ThemeDraft): Promise<void> {
    pendingWrite = next;
    writing ??= (async () => {
      try {
        while (pendingWrite) {
          const current = pendingWrite;
          pendingWrite = undefined;
          await setThemeDraft(current);
        }
      } finally {
        writing = undefined;
      }
    })();
    return writing;
  }

  function edit(token: ColorToken, color: string): void {
    const current = draft ?? (base && startDraft(base, crypto.randomUUID()));
    if (!current || current.theme.colors[token].toUpperCase() === color) return;
    latestLoad += 1;
    draft = editDraft(current, token, color);
    error.textContent = '';
    renderControls();
    writeDraft(draft).catch((cause: unknown) => {
      console.error('[CanvasStyle] Could not preview the colors:', cause);
      error.textContent = 'Could not preview this color. Try again.';
    });
  }

  /** Runs an action that ends the draft, with the editor locked so no edit is lost halfway. */
  async function finish(action: () => Promise<void>, failure: string): Promise<void> {
    error.textContent = '';
    isBusy = true;
    renderControls();
    try {
      // A late draft write would bring the draft back. A failed one does not matter any more.
      await writing?.catch(() => {});
      await action();
      await load();
      title.focus();
    } catch (cause) {
      console.error('[CanvasStyle]', failure, cause);
      error.textContent = failure;
    } finally {
      isBusy = false;
      renderControls();
    }
  }

  save.addEventListener('click', () => {
    if (!draft) return;
    const invalidRow = rows.find(({ isValid }) => !isValid());
    if (invalidRow) {
      invalidRow.hex.focus();
      return;
    }
    const { themeId, theme } = draft;
    void finish(async () => {
      // The draft goes last: it covers the page until the saved theme is active, and it survives a failure.
      await themes.set(themeId, theme);
      await updateSettings({ activeThemeId: themeId });
      await clearThemeDraft();
    }, 'Could not save the theme. Wait a minute and try again.');
  });

  discard.addEventListener('click', () => {
    void finish(clearThemeDraft, 'Could not discard the changes. Try again.');
  });

  function reload(): void {
    // This panel's own unsaved edit is newer than anything stored.
    if (!writing) void load();
  }

  onSettingsChanged(({ activeThemeId }) => {
    if (activeThemeId !== undefined) reload();
  });
  themes.onChanged(reload);
  onThemeDraftChanged((stored) => {
    // Reloading for this panel's own edits would overwrite a hex field while the user types.
    if (!isSameDraft(stored, draft)) reload();
  });
  void load();
}
