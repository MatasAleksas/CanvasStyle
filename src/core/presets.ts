import { THEME_SCHEMA, type Theme } from './records';

export interface Preset {
  id: string;
  theme: Theme;
}

/** Leaves Canvas untouched: no stylesheet is injected for it. Its colors only describe Canvas. */
export const CANVAS_DEFAULT_ID = 'canvas-default';

/** Built-in themes, in display order. */
export const PRESETS: readonly Preset[] = [
  {
    id: CANVAS_DEFAULT_ID,
    theme: {
      schema: THEME_SCHEMA,
      name: 'Canvas Default',
      mode: 'light',
      colors: {
        primary: '#0374B5',
        secondary: '#394B58',
        accent: '#0374B5',
        background: '#F5F5F5',
        surface: '#FFFFFF',
        text: '#2D3B45',
        textMuted: '#5C6770',
        border: '#C7CDD1',
      },
    },
  },
  {
    id: 'midnight',
    theme: {
      schema: THEME_SCHEMA,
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
    },
  },
  {
    id: 'nord',
    theme: {
      schema: THEME_SCHEMA,
      name: 'Nord',
      mode: 'dark',
      colors: {
        primary: '#88C0D0',
        secondary: '#B48EAD',
        accent: '#88C0D0',
        background: '#2E3440',
        surface: '#3B4252',
        text: '#ECEFF4',
        textMuted: '#D8DEE9',
        border: '#4C566A',
      },
    },
  },
  {
    // Text and accent are darker than official Solarized, which falls below 4.5:1 on its own background.
    id: 'solarized-light',
    theme: {
      schema: THEME_SCHEMA,
      name: 'Solarized Light',
      mode: 'light',
      colors: {
        primary: '#268BD2',
        secondary: '#6C71C4',
        accent: '#1A6499',
        background: '#EEE8D5',
        surface: '#FDF6E3',
        text: '#073642',
        textMuted: '#50666D',
        border: '#D3CBB7',
      },
    },
  },
  {
    id: 'forest',
    theme: {
      schema: THEME_SCHEMA,
      name: 'Forest',
      mode: 'light',
      colors: {
        primary: '#2F6B3F',
        secondary: '#7A5230',
        accent: '#2F6B3F',
        background: '#F1F5EE',
        surface: '#FFFFFF',
        text: '#1F2D23',
        textMuted: '#526156',
        border: '#C5D1C3',
      },
    },
  },
  {
    id: 'high-contrast',
    theme: {
      schema: THEME_SCHEMA,
      name: 'High Contrast',
      mode: 'light',
      colors: {
        primary: '#000000',
        secondary: '#4B0082',
        accent: '#0000CC',
        background: '#FFFFFF',
        surface: '#FFFFFF',
        text: '#000000',
        textMuted: '#333333',
        border: '#000000',
      },
    },
  },
];

export function findPreset(id: string): Preset | undefined {
  return PRESETS.find((preset) => preset.id === id);
}
