export const THEME_SCHEMA = 'canvasstyle/theme@1';

/** Every color of a theme, in display order. */
export const COLOR_TOKENS = [
  'primary',
  'secondary',
  'accent',
  'background',
  'surface',
  'text',
  'textMuted',
  'border',
] as const;

export type ColorToken = (typeof COLOR_TOKENS)[number];

export interface Theme {
  schema: typeof THEME_SCHEMA;
  name: string;
  mode?: 'light' | 'dark';
  /** 6-digit hex colors, like `#5B8DEF`. */
  colors: Record<ColorToken, string>;
  /** 6-digit hex colors by Canvas course id. */
  courseColors?: Record<string, string>;
}

export type ThemeResult =
  | { ok: true; theme: Theme }
  /** `field` is a path like `colors.text`, or `theme` when the value is not an object. */
  | { ok: false; field: string; message: string };

/** A todo item the user added. Stays on this machine and is never sent to Canvas. */
export interface CustomItem {
  id: string;
  title: string;
  /** `null` means "No course". */
  courseId: number | null;
  /** ISO 8601, UTC. */
  dueAt: string;
  description: string;
  /** ISO 8601, UTC. */
  createdAt: string;
}

/** The user's own check or uncheck of one todo item. */
export interface CheckEntry {
  checked: boolean;
  /** When the user last changed it. ISO 8601, UTC. */
  at: string;
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isDateText(value: unknown): value is string {
  return typeof value === 'string' && !Number.isNaN(Date.parse(value));
}

function isFilledText(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== '';
}

export function isHexColor(value: unknown): value is string {
  return typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);
}

const HEX_COLOR_MESSAGE = 'Use a 6-digit hex color, like #5B8DEF.';
const MAX_THEME_NAME_LENGTH = 60;

/** Control characters, line breaks, and bidi overrides, which can disguise or break up a name. */
const NOT_PLAIN_TEXT = /[\p{Cc}\p{Zl}\p{Zp}\p{Bidi_Control}]/u;

function invalid(field: string, message: string): ThemeResult {
  return { ok: false, field, message };
}

/**
 * Validates an untrusted theme and reports the first field that fails. The returned theme is a copy
 * holding only known fields, because colors end up in CSS. The name is plain text, not escaped HTML:
 * render it with `textContent`.
 */
export function parseTheme(value: unknown): ThemeResult {
  if (!isRecord(value)) return invalid('theme', 'A theme must be an object.');
  // Checked first: the other rules only hold for this version.
  if (value.schema !== THEME_SCHEMA) {
    return invalid('schema', `Unknown theme version. CanvasStyle reads "${THEME_SCHEMA}".`);
  }

  const { mode, colors, courseColors } = value;
  if (!isFilledText(value.name)) return invalid('name', 'The theme needs a name.');
  const name = value.name.trim();
  if (name.length > MAX_THEME_NAME_LENGTH) {
    return invalid('name', `The name must be ${MAX_THEME_NAME_LENGTH} characters or fewer.`);
  }
  if (NOT_PLAIN_TEXT.test(name)) {
    return invalid('name', 'The name must be plain text on one line.');
  }
  if (mode !== undefined && mode !== 'light' && mode !== 'dark') {
    return invalid('mode', 'The mode must be "light" or "dark".');
  }

  if (!isRecord(colors)) return invalid('colors', 'The theme needs a "colors" object.');
  const badToken = COLOR_TOKENS.find((token) => !isHexColor(colors[token]));
  if (badToken) return invalid(`colors.${badToken}`, HEX_COLOR_MESSAGE);
  const theme: Theme = {
    schema: THEME_SCHEMA,
    name,
    colors: Object.fromEntries(
      COLOR_TOKENS.map((token) => [token, colors[token]]),
    ) as Theme['colors'],
  };
  if (mode !== undefined) theme.mode = mode;

  if (courseColors !== undefined) {
    if (!isRecord(courseColors) || !Object.keys(courseColors).every((id) => /^\d+$/.test(id))) {
      return invalid('courseColors', 'Course colors must be an object keyed by Canvas course id.');
    }
    const badCourse = Object.keys(courseColors).find((id) => !isHexColor(courseColors[id]));
    if (badCourse) return invalid(`courseColors.${badCourse}`, HEX_COLOR_MESSAGE);
    theme.courseColors = { ...courseColors } as Record<string, string>;
  }
  return { ok: true, theme };
}

/** Whether a stored value is a valid theme, by the same rules as an imported one. */
export function isTheme(value: unknown): value is Theme {
  return parseTheme(value).ok;
}

export function isCustomItem(value: unknown): value is CustomItem {
  return (
    isRecord(value) &&
    isFilledText(value.id) &&
    isFilledText(value.title) &&
    (value.courseId === null || Number.isInteger(value.courseId)) &&
    isDateText(value.dueAt) &&
    typeof value.description === 'string' &&
    isDateText(value.createdAt)
  );
}

export function isCheckEntry(value: unknown): value is CheckEntry {
  return isRecord(value) && typeof value.checked === 'boolean' && isDateText(value.at);
}
