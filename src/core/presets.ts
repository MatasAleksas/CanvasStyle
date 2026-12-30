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
];

export function findPreset(id: string): Preset | undefined {
  return PRESETS.find((preset) => preset.id === id);
}
