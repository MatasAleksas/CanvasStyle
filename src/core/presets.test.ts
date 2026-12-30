import { describe, expect, it } from 'vitest';
import { contrastRatio } from './contrast';
import { CANVAS_DEFAULT_ID, findPreset, PRESETS } from './presets';
import { parseTheme } from './records';
import { DEFAULT_SETTINGS } from './settings';

describe('presets', () => {
  it.each(PRESETS.map((preset) => [preset.id, preset] as const))('%s is a valid theme', (_, preset) => {
    expect(parseTheme(preset.theme)).toEqual({ ok: true, theme: preset.theme });
  });

  it('ships the six built-in themes in display order (FR-THM-2)', () => {
    expect(PRESETS.map(({ theme }) => theme.name)).toEqual([
      'Canvas Default',
      'Midnight',
      'Nord',
      'Solarized Light',
      'Forest',
      'High Contrast',
    ]);
  });

  it.each(PRESETS.map((preset) => [preset.id, preset] as const))('%s is readable', (id, preset) => {
    const { colors } = preset.theme;
    // WCAG AA, or AAA for the theme that promises more.
    const minimum = id === 'high-contrast' ? 7 : 4.5;
    for (const ink of ['text', 'textMuted', 'accent'] as const) {
      for (const fill of ['background', 'surface'] as const) {
        expect(contrastRatio(colors[ink], colors[fill]), `${ink} on ${fill}`).toBeGreaterThanOrEqual(
          minimum,
        );
      }
    }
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
