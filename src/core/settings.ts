import { isDateText, isRecord } from './records';

const RANGE_PRESETS = ['today', 'week', 'next7', 'month', 'next30', 'custom'] as const;

export type RangePreset = (typeof RANGE_PRESETS)[number];

export interface RangeSetting {
  preset: RangePreset;
  /** Set only for the `custom` preset, together with `end`. */
  start?: string;
  end?: string;
}

/** The user's choices, synced across their signed-in Chrome profiles (FR-SET-7). */
export interface Settings {
  activeThemeId: string;
  range: RangeSetting;
  includeOverdue: boolean;
  hideCompleted: boolean;
  celebrations: boolean;
  censorGrades: boolean;
  /** Opt-in: the only setting that lets CanvasStyle write to Canvas. */
  syncChecksToCanvas: boolean;
}

export const DEFAULT_SETTINGS: Readonly<Settings> = {
  activeThemeId: 'canvas-default',
  range: { preset: 'next7' },
  includeOverdue: true,
  hideCompleted: true,
  celebrations: true,
  censorGrades: false,
  syncChecksToCanvas: false,
};

const isBoolean = (value: unknown): value is boolean => typeof value === 'boolean';

function isRange(value: unknown): value is RangeSetting {
  if (!isRecord(value) || !RANGE_PRESETS.some((preset) => preset === value.preset)) return false;
  return value.preset !== 'custom' || (isDateText(value.start) && isDateText(value.end));
}

const VALIDATORS: { [F in keyof Settings]: (value: unknown) => value is Settings[F] } = {
  activeThemeId: (value): value is string => typeof value === 'string' && value !== '',
  range: isRange,
  includeOverdue: isBoolean,
  hideCompleted: isBoolean,
  celebrations: isBoolean,
  censorGrades: isBoolean,
  syncChecksToCanvas: isBoolean,
};

/**
 * A stored field, or its default if it is missing or invalid. Another machine may run a different
 * version, so one bad field must not cost the user the rest.
 */
export function parseSetting<F extends keyof Settings>(field: F, value: unknown): Settings[F] {
  return VALIDATORS[field](value) ? value : DEFAULT_SETTINGS[field];
}
