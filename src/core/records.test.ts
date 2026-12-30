import { describe, expect, it } from 'vitest';
import {
  isCheckEntry,
  isCustomItem,
  isTheme,
  parseTheme,
  type CustomItem,
  type Theme,
} from './records';

const theme: Theme = {
  schema: 'canvasstyle/theme@1',
  name: 'Midnight',
  mode: 'dark',
  colors: {
    primary: '#5B8DEF',
    secondary: '#8B5CF6',
    accent: '#38BDF8',
    background: '#0F1115',
    surface: '#181B22',
    text: '#E6E8EE',
    textMuted: '#9AA1AE',
    border: '#2A2F3A',
  },
  courseColors: { '12345': '#F59E0B' },
};

const item: CustomItem = {
  id: 'a',
  title: 'Read chapter 3',
  courseId: null,
  dueAt: '2026-12-30T17:00:00.000Z',
  description: '',
  createdAt: '2026-12-29T17:00:00.000Z',
};

describe('isTheme', () => {
  it('accepts a full theme and one without the optional fields', () => {
    const { schema, name, colors } = theme;
    expect(isTheme(theme)).toBe(true);
    expect(isTheme({ schema, name, colors })).toBe(true);
  });

  it.each([
    ['null', null],
    ['an unknown schema version', { ...theme, schema: 'canvasstyle/theme@2' }],
    ['a blank name', { ...theme, name: ' ' }],
    ['an unknown mode', { ...theme, mode: 'sepia' }],
    ['a missing color', { ...theme, colors: { ...theme.colors, text: undefined } }],
    ['CSS in a color', { ...theme, colors: { ...theme.colors, text: '#000000;}body{' } }],
    ['a bad course color', { ...theme, courseColors: { '1': 'red' } }],
  ])('rejects %s', (_case, value) => {
    expect(isTheme(value)).toBe(false);
  });
});

describe('parseTheme', () => {
  it('returns a full theme and one without the optional fields', () => {
    const { schema, name, colors } = theme;
    expect(parseTheme(theme)).toEqual({ ok: true, theme });
    expect(parseTheme({ schema, name, colors })).toStrictEqual({
      ok: true,
      theme: { schema, name, colors },
    });
  });

  it('drops unknown fields', () => {
    const input = { ...theme, css: 'body{}', colors: { ...theme.colors, link: 'url(//evil)' } };
    expect(parseTheme(input)).toStrictEqual({ ok: true, theme });
  });

  it('trims the name and keeps plain text that looks like markup', () => {
    const result = parseTheme({ ...theme, name: '  I <3 Canvas & 👩‍💻  ' });
    expect(result).toMatchObject({ theme: { name: 'I <3 Canvas & 👩‍💻' } });
  });

  it('accepts a name of 60 characters', () => {
    expect(parseTheme({ ...theme, name: 'a'.repeat(60) }).ok).toBe(true);
  });

  it.each([
    ['a list', [], 'theme'],
    ['a missing schema', { ...theme, schema: undefined }, 'schema'],
    ['a newer schema before other errors', { schema: 'canvasstyle/theme@2' }, 'schema'],
    ['a missing name', { ...theme, name: undefined }, 'name'],
    ['a blank name', { ...theme, name: ' ' }, 'name'],
    ['a name over 60 characters', { ...theme, name: 'a'.repeat(61) }, 'name'],
    ['a line break in the name', { ...theme, name: 'Mid\nnight' }, 'name'],
    ['a control character in the name', { ...theme, name: 'Mid\u0000night' }, 'name'],
    ['a line separator in the name', { ...theme, name: 'Mid\u2028night' }, 'name'],
    ['a bidi override in the name', { ...theme, name: 'Mid\u202Enight' }, 'name'],
    ['an unknown mode', { ...theme, mode: 'sepia' }, 'mode'],
    ['missing colors', { ...theme, colors: undefined }, 'colors'],
    ['a missing color', { ...theme, colors: { ...theme.colors, text: undefined } }, 'colors.text'],
    ['a 3-digit color', { ...theme, colors: { ...theme.colors, border: '#fff' } }, 'colors.border'],
    ['a line break after a color', { ...theme, colors: { ...theme.colors, text: '#000000\n' } }, 'colors.text'],
    ['course colors in a list', { ...theme, courseColors: ['#F59E0B'] }, 'courseColors'],
    ['a course id that is not a number', { ...theme, courseColors: { 'a}b': '#F59E0B' } }, 'courseColors'],
    ['a bad course color', { ...theme, courseColors: { '1': 'red' } }, 'courseColors.1'],
  ])('names the failing field for %s', (_case, value, field) => {
    expect(parseTheme(value)).toEqual({ ok: false, field, message: expect.stringMatching(/\S/) });
    expect(isTheme(value)).toBe(false);
  });

  it('says which version it reads when the version is unknown', () => {
    const result = parseTheme({ ...theme, schema: 'canvasstyle/theme@2' });
    expect(result).toMatchObject({ message: expect.stringContaining('canvasstyle/theme@1') });
  });
});

describe('isCustomItem', () => {
  it('accepts items with and without a course', () => {
    expect(isCustomItem(item)).toBe(true);
    expect(isCustomItem({ ...item, courseId: 42 })).toBe(true);
  });

  it.each([
    ['a string', 'item'],
    ['a blank title', { ...item, title: '' }],
    ['a text course id', { ...item, courseId: '42' }],
    ['an unreadable due date', { ...item, dueAt: 'tomorrow' }],
    ['a missing description', { ...item, description: undefined }],
  ])('rejects %s', (_case, value) => {
    expect(isCustomItem(value)).toBe(false);
  });
});

describe('isCheckEntry', () => {
  it('accepts an entry', () => {
    expect(isCheckEntry({ checked: false, at: item.createdAt })).toBe(true);
  });

  it.each([undefined, true, { checked: 'yes', at: item.createdAt }, { checked: true, at: '' }])(
    'rejects %j',
    (value) => {
      expect(isCheckEntry(value)).toBe(false);
    },
  );
});
