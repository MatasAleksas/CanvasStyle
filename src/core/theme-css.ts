import {
  BRAND_SHADES,
  BRAND_VARIABLES,
  CANVAS_SELECTORS,
  DARK_ICON_IMAGES,
  THEME_SELECTORS,
  type ThemeColor,
} from './canvas-selectors';
import { readableOn } from './contrast';
import type { Theme } from './records';

const PROPERTIES: Record<
  keyof typeof THEME_SELECTORS,
  readonly [property: string, color: ThemeColor, priority?: '!important']
> = {
  pageBackground: ['background-color', 'background', '!important'],
  background: ['background-color', 'background'],
  surface: ['background-color', 'surface'],
  surfaceForced: ['background-color', 'surface', '!important'],
  text: ['color', 'text'],
  iconStroke: ['stroke', 'text'],
  accent: ['color', 'accent'],
  cardTitle: ['color', 'text', '!important'],
  textMuted: ['color', 'textMuted'],
  border: ['border-color', 'border'],
  onPrimary: ['color', 'onPrimary'],
  onLightFill: ['color', 'onLightFill'],
  onAccent: ['color', 'onAccent'],
};

/**
 * The stylesheet that applies a validated theme to a Canvas page.
 * Everything nests under the Canvas app shell, which keeps other pages untouched and outranks
 * Canvas's own rules. Only inline styles need `!important`. Print is left out: light text would
 * vanish on paper.
 */
export function themeCss({ colors, mode }: Theme): string {
  const palette: Record<ThemeColor, string> = {
    ...colors,
    onPrimary: readableOn(colors.primary),
    onSecondary: readableOn(colors.secondary),
    onAccent: readableOn(colors.accent),
    onLightFill: '#000000',
  };

  const declarations = [
    ...(mode ? [`color-scheme: ${mode};`] : []),
    ...Object.entries(colors).map(([token, color]) => `--canvasstyle-${token}: ${color};`),
    ...Object.entries(BRAND_VARIABLES).map(([name, color]) => `${name}: ${palette[color]};`),
    ...BRAND_SHADES.map(([name, toward, percent]) => {
      const base = palette[BRAND_VARIABLES[name]];
      const suffix = toward === 'black' ? 'darkened' : 'lightened';
      return `${name}-${suffix}-${percent}: color-mix(in srgb, ${base}, ${toward} ${percent}%);`;
    }),
  ];

  // One rule per selector: Chrome drops a whole rule if any selector in its list is invalid.
  const rules = (Object.keys(PROPERTIES) as (keyof typeof PROPERTIES)[]).flatMap((role) => {
    const [property, color, priority] = PROPERTIES[role];
    const value = priority ? `${palette[color]} ${priority}` : palette[color];
    return THEME_SELECTORS[role].map((selector) => `${selector} { ${property}: ${value}; }`);
  });

  if (readableOn(colors.surface) === '#ffffff') {
    rules.push(...DARK_ICON_IMAGES.map((selector) => `${selector} { filter: invert(1); }`));
  }

  return `@media screen {
  html:has(${CANVAS_SELECTORS.app}) {
    ${[...declarations, ...rules].join('\n    ')}
  }
}`;
}
