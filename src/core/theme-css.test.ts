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

  it('makes links that Canvas gives a fixed color use the accent', () => {
    for (const selector of ['#breadcrumbs a', '[class$="-view-link"]']) {
      expect(css).toContain(`\n    ${selector} { color: #38BDF8; }`);
    }
  });

  it('keeps the active course menu item readable', () => {
    expect(css).toContain('#section-tabs a.active { color: #E6E8EE; }');
  });

  it('keeps the skip link readable on the accent color, which Canvas fills it with', () => {
    const solarized = themeCss(findPreset('solarized-light')?.theme as Theme);
    expect(css).toContain('#skip_navigation_link { color: #000000; }');
    expect(solarized).toContain('#skip_navigation_link { color: #ffffff; }');
  });

  it('keeps nav badges readable on any primary color', () => {
    const forest = themeCss(findPreset('forest')?.theme as Theme);
    expect(css).toContain('a:not(.active) > .nav-badge { color: #000000; }');
    expect(forest).toContain('a:not(.active) > .nav-badge { color: #ffffff; }');
  });

  it('keeps text dark on fills that stay light in every theme', () => {
    const forest = themeCss(findPreset('forest')?.theme as Theme);
    for (const selector of ['.comment_count', 'a.active > .nav-badge']) {
      expect(css).toContain(`\n    ${selector} { color: #000000; }`);
      expect(forest).toContain(`\n    ${selector} { color: #000000; }`);
    }
  });

  it('never darkens links, which would drop them below 4.5:1 on dark surfaces', () => {
    expect(css).toContain('--ic-link-color-darkened-10: #38BDF8;');
  });

  it('themes the tabs, placeholders, and stroked icons of the Edit Event dialog', () => {
    expect(css).toContain('.ui-dialog .ui-tabs-panel { background-color: #181B22; }');
    expect(css).toContain('.ui-dialog .ui-tabs-nav li.ui-state-active a { color: #E6E8EE; }');
    expect(css).toContain('input::placeholder { color: #9AA1AE; }');
    expect(css).toContain('[class$="-textInput__afterElement"] .lucide { stroke: #E6E8EE; }');
  });

  it('inverts dark icon images only when the surface is dark', () => {
    const forest = themeCss(findPreset('forest')?.theme as Theme);
    expect(css).toContain('.ui-dialog-titlebar-close .ui-icon { filter: invert(1); }');
    expect(forest).not.toContain('filter:');
  });

  it('leaves icon buttons alone while Canvas gives them a light fill', () => {
    expect(css).toContain(
      '[class$="-closeButton"] [class$="-baseButton__iconOnly"] [class$="-svgIcon"]:not([class$="-baseButton"]:is(:hover, [aria-expanded="true"]) *) { color: #E6E8EE; }',
    );
  });

  it('themes InstUI panels by class suffix, because the hash in the class name varies', () => {
    expect(css).toContain('[class$="-textInput__facade"] { background-color: #181B22; }');
    expect(css).toContain('[class$="-tray"] { background-color: #181B22; }');
    expect(css).not.toMatch(/css-[a-z0-9]+-/);
  });

  it('leaves links, button labels, and menu items out of the InstUI text color', () => {
    expect(css).toContain(
      '[class$="-text"]:not(a *, [class$="-view-link"] *, [class$="-baseButton__content"] *, [class$="-menuItem"] *, [class$="-optionItem"] *) { color: #E6E8EE; }',
    );
    expect(css).toContain(
      'a [class$="-text"]:not([class$="-baseButton__content"] *) { color: #38BDF8; }',
    );
  });

  it('forces the surface color only where Canvas needs it', () => {
    for (const selector of THEME_SELECTORS.surfaceForced) {
      expect(css).toContain(`${selector} { background-color: #181B22 !important; }`);
    }
    for (const selector of THEME_SELECTORS.surface) {
      expect(css).not.toContain(`\n    ${selector} { background-color: #181B22 !important; }`);
    }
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
