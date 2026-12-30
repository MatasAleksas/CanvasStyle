import { describe, expect, it } from 'vitest';
import { CANVAS_DEFAULT_ID, findPreset, PRESETS } from './presets';
import { parseTheme } from './records';
import { DEFAULT_SETTINGS } from './settings';

describe('presets', () => {
  it.each(PRESETS.map((preset) => [preset.id, preset] as const))('%s is a valid theme', (_, preset) => {
    expect(parseTheme(preset.theme)).toEqual({ ok: true, theme: preset.theme });
  });

  it('has unique ids', () => {
    expect(new Set(PRESETS.map(({ id }) => id)).size).toBe(PRESETS.length);
  });

  it('includes the default setting', () => {
    expect(DEFAULT_SETTINGS.activeThemeId).toBe(CANVAS_DEFAULT_ID);
    expect(findPreset(CANVAS_DEFAULT_ID)?.theme.name).toBe('Canvas Default');
  });

  it('finds nothing for an unknown id', () => {
    expect(findPreset('gone')).toBeUndefined();
  });
});
