import { describe, expect, it } from 'vitest';
import { THEME_SELECTORS } from './canvas-selectors';
import { findPreset } from './presets';
import type { Theme } from './records';
import { themeCss } from './theme-css';

const midnight = findPreset('midnight')?.theme as Theme;

describe('themeCss', () => {
  const css = themeCss(midnight);

  it('overrides the Canvas brand variables', () => {
    expect(css).toContain('--ic-brand-primary: #5B8DEF;');
    expect(css).toContain('--ic-brand-global-nav-bgd: #5B8DEF;');
    expect(css).toContain('--ic-brand-button--secondary-bgd: #8B5CF6;');
    expect(css).toContain('--ic-link-color: #38BDF8;');
    expect(css).toContain('--ic-brand-font-color-dark: #E6E8EE;');
  });

  it('keeps labels readable on light fills', () => {
    expect(css).toContain('--ic-brand-button--primary-text: #000000;');
  });

  it('overrides the shades Canvas derives from brand colors', () => {
    expect(css).toContain(
      '--ic-brand-primary-darkened-5: color-mix(in srgb, #5B8DEF, black 5%);',
    );
    expect(css).toContain('--ic-link-color-lightened-10: color-mix(in srgb, #38BDF8, white 10%);');
  });

  it('exposes every token to the to-do panel', () => {
    for (const [token, color] of Object.entries(midnight.colors)) {
      expect(css).toContain(`--canvasstyle-${token}: ${color};`);
    }
  });

  it('gives each mapped selector its own rule, so one bad selector cannot drop the others', () => {
    for (const selector of THEME_SELECTORS.surface) {
      expect(css).toContain(`${selector} { background-color: #181B22; }`);
    }
    for (const selector of THEME_SELECTORS.textMuted) {
      expect(css).toContain(`${selector} { color: #9AA1AE; }`);
    }
  });

  it('beats the inline background that Canvas sets on the body', () => {
    expect(css).toContain('body { background-color: #0F1115 !important; }');
  });

  it('beats the inline course color on card titles, which can vanish on a dark surface', () => {
    expect(css).toContain('.ic-DashboardCard__header-title span { color: #E6E8EE !important; }');
  });

  it('keeps card badge numbers readable on a light primary color', () => {
    expect(css).toContain('.ic-DashboardCard__action-badge { color: #000000; }');
  });

  it('keeps a hovered course list row readable, where Canvas hard-codes a light fill', () => {
    expect(css).toContain('.course-list-table-row:hover { background-color: #181B22; }');
  });

  it('applies on screen only, and only to pages with the Canvas app shell', () => {
    expect(css.trim()).toMatch(/^@media screen \{\s*html:has\(#application\.ic-app\) \{/);
    expect(css.split('{')).toHaveLength(css.split('}').length);
  });

  it('sets the color scheme only when the theme has a mode', () => {
    expect(css).toContain('color-scheme: dark;');
    const { schema, name, colors } = midnight;
    expect(themeCss({ schema, name, colors })).not.toContain('color-scheme');
  });
});
