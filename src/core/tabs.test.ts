import { describe, expect, it } from 'vitest';
import { TABS, tabForKey } from './tabs';

describe('TABS', () => {
  it('holds exactly Themes, Colors, and Settings, in order', () => {
    expect(TABS).toEqual(['themes', 'colors', 'settings']);
  });
});

describe('tabForKey', () => {
  it.each([
    ['themes', 'ArrowRight', 'colors'],
    ['colors', 'ArrowRight', 'settings'],
    ['settings', 'ArrowLeft', 'colors'],
    ['colors', 'Home', 'themes'],
    ['colors', 'End', 'settings'],
  ] as const)('moves from %s on %s to %s', (current, key, expected) => {
    expect(tabForKey(current, key)).toBe(expected);
  });

  it('wraps around at both ends', () => {
    expect(tabForKey('settings', 'ArrowRight')).toBe('themes');
    expect(tabForKey('themes', 'ArrowLeft')).toBe('settings');
  });

  it.each(['Tab', 'Enter', ' ', 'ArrowDown', 'a'])('ignores the key "%s"', (key) => {
    expect(tabForKey('themes', key)).toBeNull();
  });
});
