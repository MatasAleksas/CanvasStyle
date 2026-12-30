import { describe, expect, it } from 'vitest';
import { isCheckEntry, isCustomItem, isTheme, type CustomItem, type Theme } from './records';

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
