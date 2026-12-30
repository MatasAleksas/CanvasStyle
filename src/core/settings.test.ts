import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, parseSetting } from './settings';

describe('parseSetting', () => {
  it.each([
    ['activeThemeId', 'midnight'],
    ['range', { preset: 'week' }],
    ['range', { preset: 'custom', start: '2026-12-01', end: '2026-12-31' }],
    ['includeOverdue', false],
    ['syncChecksToCanvas', true],
  ] as const)('keeps a valid %s', (field, value) => {
    expect(parseSetting(field, value)).toEqual(value);
  });

  it.each([
    ['activeThemeId', undefined],
    ['activeThemeId', ''],
    ['range', null],
    ['range', { preset: 'decade' }],
    ['range', { preset: 'custom' }],
    ['range', { preset: 'custom', start: 'soon', end: '2026-12-31' }],
    ['hideCompleted', 'false'],
    ['syncChecksToCanvas', 1],
  ] as const)('falls back to the default %s for %j', (field, value) => {
    expect(parseSetting(field, value)).toEqual(DEFAULT_SETTINGS[field]);
  });
});
