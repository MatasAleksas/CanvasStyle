import { describe, expect, it } from 'vitest';
import { findPreset } from './presets';
import type { Theme } from './records';
import { editDraft, isSameDraft, isThemeDraft, parseHexInput, startDraft } from './theme-draft';

const midnight = findPreset('midnight')?.theme as Theme;
const mine: Theme = { ...midnight, name: 'Mine', courseColors: { '12': '#F59E0B' } };

describe('startDraft', () => {
  it('copies a preset under a new id and name', () => {
    const draft = startDraft({ id: 'midnight', theme: midnight }, 'new-id');
    expect(draft).toEqual({ themeId: 'new-id', theme: { ...midnight, name: 'Midnight copy' } });
  });

  it('keeps the id and name of a saved theme, so saving updates it', () => {
    expect(startDraft({ id: 'mine', theme: mine }, 'new-id')).toEqual({
      themeId: 'mine',
      theme: mine,
    });
  });
});

describe('editDraft', () => {
  const draft = { themeId: 'mine', theme: mine };

  it('changes one token and leaves the original alone', () => {
    const edited = editDraft(draft, 'primary', '#112233');
    expect(edited).toEqual({
      themeId: 'mine',
      theme: { ...mine, colors: { ...mine.colors, primary: '#112233' } },
    });
    expect(draft.theme.colors.primary).toBe('#5B8DEF');
  });

  it.each([
    ['#FFFFFF', 'light'],
    ['#000000', 'dark'],
  ])('matches the mode to a %s background', (background, mode) => {
    expect(editDraft(draft, 'background', background).theme.mode).toBe(mode);
  });
});

describe('isSameDraft', () => {
  const draft = { themeId: 'mine', theme: mine };

  it('ignores key order, which chrome.storage does not keep', () => {
    const colors = Object.fromEntries(Object.entries(mine.colors).reverse()) as Theme['colors'];
    expect(isSameDraft(draft, { theme: { ...mine, colors }, themeId: 'mine' })).toBe(true);
    expect(isSameDraft(undefined, undefined)).toBe(true);
  });

  it('tells apart another color, another theme, and no draft', () => {
    expect(isSameDraft(draft, editDraft(draft, 'text', '#112233'))).toBe(false);
    expect(isSameDraft(draft, { ...draft, themeId: 'other' })).toBe(false);
    expect(isSameDraft(draft, undefined)).toBe(false);
  });
});

describe('parseHexInput', () => {
  it.each([
    ['#5b8def', '#5B8DEF'],
    [' 5B8DEF ', '#5B8DEF'],
  ])('reads %j', (input, color) => {
    expect(parseHexInput(input)).toBe(color);
  });

  it.each(['', '#5B8', '#5B8DEF0', '##5B8DEF', 'red', '#GGGGGG'])('rejects %j', (input) => {
    expect(parseHexInput(input)).toBeUndefined();
  });
});

describe('isThemeDraft', () => {
  it('accepts a draft holding a valid theme', () => {
    expect(isThemeDraft({ themeId: 'mine', theme: mine })).toBe(true);
  });

  it.each([
    undefined,
    { theme: mine },
    { themeId: '', theme: mine },
    { themeId: 'mine', theme: { ...mine, colors: {} } },
  ])('rejects %j', (value) => {
    expect(isThemeDraft(value)).toBe(false);
  });
});
