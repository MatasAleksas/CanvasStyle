export const THEME_SCHEMA = 'canvasstyle/theme@1';

const COLOR_TOKENS = [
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

function isHexColor(value: unknown): value is string {
  return typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);
}

/** Whether a stored value is safe to use as a theme. Colors end up in CSS, so only plain hex passes. */
export function isTheme(value: unknown): value is Theme {
  if (!isRecord(value) || value.schema !== THEME_SCHEMA || !isFilledText(value.name)) return false;
  const { mode, colors, courseColors } = value;
  if (mode !== undefined && mode !== 'light' && mode !== 'dark') return false;
  if (!isRecord(colors) || !COLOR_TOKENS.every((token) => isHexColor(colors[token]))) return false;
  return (
    courseColors === undefined ||
    (isRecord(courseColors) && Object.values(courseColors).every(isHexColor))
  );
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
