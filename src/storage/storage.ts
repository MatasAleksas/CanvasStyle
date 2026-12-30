// The only file that calls `chrome.storage`.
// Every setting and record has its own key. `chrome.storage` has no transactions, so two tabs
// rewriting one shared object would lose changes, and `sync` allows only 8 KB per key.
import { isCheckEntry, isCustomItem, isTheme } from '../core/records';
import { DEFAULT_SETTINGS, parseSetting, type Settings } from '../core/settings';
import { isThemeDraft, type ThemeDraft } from '../core/theme-draft';

type AreaName = 'sync' | 'local';
type Unsubscribe = () => void;

export interface CollectionChange<T> {
  /** Added or changed records by id. */
  updated: ReadonlyMap<string, T>;
  removed: readonly string[];
}

/** Records of one kind, each stored under its own id. Writes reject if Chrome's quota is exceeded. */
export interface Collection<T> {
  /** Every valid record by id. Invalid ones are left out. */
  getAll(): Promise<Map<string, T>>;
  set(id: string, value: T): Promise<void>;
  remove(id: string): Promise<void>;
  /** Reports changes made anywhere, including by the caller's own page. */
  onChanged(listener: (change: CollectionChange<T>) => void): Unsubscribe;
}

const SETTING_PREFIX = 'setting:';
const SETTING_FIELDS = Object.keys(DEFAULT_SETTINGS) as (keyof Settings)[];

function onAreaChanged(
  area: AreaName,
  listener: (changes: Record<string, chrome.storage.StorageChange>) => void,
): Unsubscribe {
  const handler = (changes: Record<string, chrome.storage.StorageChange>, changed: string) => {
    if (changed === area) listener(changes);
  };
  chrome.storage.onChanged.addListener(handler);
  return () => chrome.storage.onChanged.removeListener(handler);
}

/** Parses the given fields. `read` returns the stored value of a storage key. */
function parseFields(
  fields: readonly (keyof Settings)[],
  read: (key: string) => unknown,
): Partial<Settings> {
  return Object.fromEntries(
    fields.map((field) => [field, parseSetting(field, read(SETTING_PREFIX + field))]),
  );
}

export async function getSettings(): Promise<Settings> {
  const stored = await chrome.storage.sync.get<Record<string, unknown>>(
    SETTING_FIELDS.map((field) => SETTING_PREFIX + field),
  );
  return { ...DEFAULT_SETTINGS, ...parseFields(SETTING_FIELDS, (key) => stored[key]) };
}

/** Saves only the given fields. Rejects if Chrome's quota or write rate is exceeded. */
export async function updateSettings(patch: Partial<Settings>): Promise<void> {
  await chrome.storage.sync.set(
    Object.fromEntries(
      Object.entries(patch).map(([field, value]) => [SETTING_PREFIX + field, value]),
    ),
  );
}

/** Reports the new values of changed fields, whether changed here, in another tab, or by sync. */
export function onSettingsChanged(listener: (changed: Partial<Settings>) => void): Unsubscribe {
  return onAreaChanged('sync', (changes) => {
    const fields = SETTING_FIELDS.filter((field) => SETTING_PREFIX + field in changes);
    if (fields.length > 0) listener(parseFields(fields, (key) => changes[key]?.newValue));
  });
}

function collection<T>(
  area: AreaName,
  prefix: string,
  isValid: (value: unknown) => value is T,
): Collection<T> {
  return {
    async getAll() {
      // List keys first, so reading one collection does not load everything else in the area.
      const keys = (await chrome.storage[area].getKeys()).filter((key) => key.startsWith(prefix));
      const stored = await chrome.storage[area].get<Record<string, unknown>>(keys);
      const records = new Map<string, T>();
      for (const [key, value] of Object.entries(stored)) {
        if (isValid(value)) records.set(key.slice(prefix.length), value);
      }
      return records;
    },
    async set(id, value) {
      await chrome.storage[area].set({ [prefix + id]: value });
    },
    async remove(id) {
      await chrome.storage[area].remove(prefix + id);
    },
    onChanged(listener) {
      return onAreaChanged(area, (changes) => {
        const updated = new Map<string, T>();
        const removed: string[] = [];
        for (const [key, { newValue }] of Object.entries(changes)) {
          if (!key.startsWith(prefix)) continue;
          const id = key.slice(prefix.length);
          // An invalid record counts as removed, matching what getAll() returns.
          if (isValid(newValue)) updated.set(id, newValue);
          else removed.push(id);
        }
        if (updated.size > 0 || removed.length > 0) listener({ updated, removed });
      });
    },
  };
}

/** Saved themes by theme id, synced across the user's Chrome profiles (FR-SET-7). */
export const themes = collection('sync', 'theme:', isTheme);

/** In `local`: dragging a color picker would exceed the write limit of `sync`. */
const THEME_DRAFT_KEY = 'theme-draft';

const parseThemeDraft = (value: unknown): ThemeDraft | undefined =>
  isThemeDraft(value) ? value : undefined;

/** The unsaved color edits, or `undefined` if there are none. */
export async function getThemeDraft(): Promise<ThemeDraft | undefined> {
  const stored = await chrome.storage.local.get<Record<string, unknown>>([THEME_DRAFT_KEY]);
  return parseThemeDraft(stored[THEME_DRAFT_KEY]);
}

export async function setThemeDraft(draft: ThemeDraft): Promise<void> {
  await chrome.storage.local.set({ [THEME_DRAFT_KEY]: draft });
}

export async function clearThemeDraft(): Promise<void> {
  await chrome.storage.local.remove(THEME_DRAFT_KEY);
}

/** Reports every edit of the draft, and `undefined` once it is saved or dropped. */
export function onThemeDraftChanged(
  listener: (draft: ThemeDraft | undefined) => void,
): Unsubscribe {
  return onAreaChanged('local', (changes) => {
    const change = changes[THEME_DRAFT_KEY];
    if (change) listener(parseThemeDraft(change.newValue));
  });
}

/** The user's checks by `TodoItem.key`, on this machine only. */
export const checks = collection('local', 'check:', isCheckEntry);

/** Custom todo items by id. Must stay in `local`: they never leave this machine. */
export const customItems = collection('local', 'custom:', isCustomItem);
