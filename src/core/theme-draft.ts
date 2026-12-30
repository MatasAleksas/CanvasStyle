import { readableOn } from './contrast';
import { findPreset } from './presets';
import {
  COLOR_TOKENS,
  isHexColor,
  isRecord,
  isTheme,
  type ColorToken,
  type Theme,
} from './records';

/** Unsaved color edits. Canvas tabs show them over the active theme until they are saved or dropped. */
export interface ThemeDraft {
  /** Where saving stores the theme. Fixed up front, so retrying a failed save adds no second copy. */
  themeId: string;
  theme: Theme;
}

export function isThemeDraft(value: unknown): value is ThemeDraft {
  return (
    isRecord(value) &&
    typeof value.themeId === 'string' &&
    value.themeId !== '' &&
    isTheme(value.theme)
  );
}

/** Starts a draft of a theme. A preset becomes a new theme under `newId`; a saved theme keeps its id. */
export function startDraft(base: { id: string; theme: Theme }, newId: string): ThemeDraft {
  if (!findPreset(base.id)) return { themeId: base.id, theme: base.theme };
  return { themeId: newId, theme: { ...base.theme, name: `${base.theme.name} copy` } };
}

/** Returns the draft with one token changed. `color` must be a 6-digit hex color. */
export function editDraft(draft: ThemeDraft, token: ColorToken, color: string): ThemeDraft {
  const theme: Theme = { ...draft.theme, colors: { ...draft.theme.colors, [token]: color } };
  // The mode picks the browser's own scrollbar and form colors, which must suit the new background.
  if (token === 'background') theme.mode = readableOn(color) === '#ffffff' ? 'dark' : 'light';
  return { ...draft, theme };
}

/** Whether two drafts hold the same edits. Compares by field: `chrome.storage` reorders object keys. */
export function isSameDraft(a: ThemeDraft | undefined, b: ThemeDraft | undefined): boolean {
  if (!a || !b) return a === b;
  return (
    a.themeId === b.themeId &&
    COLOR_TOKENS.every((token) => a.theme.colors[token] === b.theme.colors[token])
  );
}

/** Reads a typed color, with or without the `#`. Returns `undefined` unless it has 6 hex digits. */
export function parseHexInput(input: string): string | undefined {
  const digits = input.trim().replace(/^#/, '');
  const color = `#${digits.toUpperCase()}`;
  return isHexColor(color) ? color : undefined;
}
