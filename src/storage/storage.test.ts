import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CheckEntry, Theme } from '../core/records';
import { DEFAULT_SETTINGS } from '../core/settings';
import {
  checks,
  clearThemeDraft,
  customItems,
  getSettings,
  getThemeDraft,
  onSettingsChanged,
  onThemeDraftChanged,
  setThemeDraft,
  themes,
  updateSettings,
} from './storage';

type Changes = Record<string, chrome.storage.StorageChange>;
type Listener = (changes: Changes, area: string) => void;

const listeners = new Set<Listener>();

/** One storage area that, like Chrome, announces only real changes. */
function fakeArea(area: string) {
  const data = new Map<string, unknown>();
  function commit(changes: Changes): void {
    if (Object.keys(changes).length === 0) return;
    for (const listener of listeners) listener(changes, area);
  }
  return {
    data,
    getKeys: async () => [...data.keys()],
    get: async (keys: string[]) =>
      Object.fromEntries(keys.filter((key) => data.has(key)).map((key) => [key, data.get(key)])),
    set: vi.fn(async (items: Record<string, unknown>) => {
      const changes: Changes = {};
      for (const [key, newValue] of Object.entries(items)) {
        const oldValue = data.get(key);
        if (JSON.stringify(oldValue) === JSON.stringify(newValue)) continue;
        data.set(key, newValue);
        changes[key] = { oldValue, newValue };
      }
      commit(changes);
    }),
    remove: async (key: string) => {
      if (!data.has(key)) return;
      const oldValue = data.get(key);
      data.delete(key);
      commit({ [key]: { oldValue } });
    },
  };
}

let sync: ReturnType<typeof fakeArea>;
let local: ReturnType<typeof fakeArea>;

const theme: Theme = {
  schema: 'canvasstyle/theme@1',
  name: 'Midnight',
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
};
const checked: CheckEntry = { checked: true, at: '2026-12-29T17:00:00.000Z' };

beforeEach(() => {
  listeners.clear();
  sync = fakeArea('sync');
  local = fakeArea('local');
  vi.stubGlobal('chrome', {
    storage: {
      sync,
      local,
      onChanged: {
        addListener: (listener: Listener) => listeners.add(listener),
        removeListener: (listener: Listener) => listeners.delete(listener),
      },
    },
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('settings', () => {
  it('returns the defaults when nothing is stored', async () => {
    expect(await getSettings()).toEqual(DEFAULT_SETTINGS);
  });

  it('writes only the patched fields to sync storage', async () => {
    await updateSettings({ celebrations: false });
    expect([...sync.data]).toEqual([['setting:celebrations', false]]);
    expect(await getSettings()).toEqual({ ...DEFAULT_SETTINGS, celebrations: false });
  });

  it('keeps patches to different fields made at the same time', async () => {
    await Promise.all([updateSettings({ celebrations: false }), updateSettings({ censorGrades: true })]);
    expect(await getSettings()).toMatchObject({ celebrations: false, censorGrades: true });
  });

  it('reports the changed fields only', async () => {
    const listener = vi.fn();
    onSettingsChanged(listener);
    await updateSettings({ range: { preset: 'week' } });
    expect(listener.mock.calls).toEqual([[{ range: { preset: 'week' } }]]);
  });

  it('reports the default when a field is removed', async () => {
    await updateSettings({ hideCompleted: false });
    const listener = vi.fn();
    onSettingsChanged(listener);
    await sync.remove('setting:hideCompleted');
    expect(listener.mock.calls).toEqual([[{ hideCompleted: true }]]);
  });

  it('ignores other records, other areas, and unknown fields', async () => {
    const listener = vi.fn();
    onSettingsChanged(listener);
    await themes.set('a', theme);
    await local.set({ 'setting:celebrations': false });
    await sync.set({ 'setting:fromNewerVersion': 1 });
    expect(listener).not.toHaveBeenCalled();
  });

  it('stops reporting after unsubscribing', async () => {
    const listener = vi.fn();
    const unsubscribe = onSettingsChanged(listener);
    unsubscribe();
    await updateSettings({ celebrations: false });
    expect(listener).not.toHaveBeenCalled();
  });
});

describe('collections', () => {
  it('syncs themes and keeps checks and custom items on this machine', async () => {
    await themes.set('a', theme);
    await checks.set('canvas:assignment:1', checked);
    await customItems.set('b', {
      id: 'b',
      title: 'Read',
      courseId: null,
      dueAt: checked.at,
      description: '',
      createdAt: checked.at,
    });
    expect([...sync.data.keys()]).toEqual(['theme:a']);
    expect([...local.data.keys()]).toEqual(['check:canvas:assignment:1', 'custom:b']);
  });

  it('keeps both checks when two tabs write at the same time', async () => {
    await Promise.all([checks.set('custom:1', checked), checks.set('custom:2', checked)]);
    expect(await checks.getAll()).toEqual(
      new Map([
        ['custom:1', checked],
        ['custom:2', checked],
      ]),
    );
  });

  it('skips records that fail validation', async () => {
    await sync.set({ 'theme:bad': { name: 'No colors' }, 'theme:good': theme });
    expect([...(await themes.getAll()).keys()]).toEqual(['good']);
  });

  it('reports writes and removals from any tab', async () => {
    const listener = vi.fn();
    checks.onChanged(listener);
    await checks.set('custom:1', checked);
    await checks.remove('custom:1');
    expect(listener.mock.calls).toEqual([
      [{ updated: new Map([['custom:1', checked]]), removed: [] }],
      [{ updated: new Map(), removed: ['custom:1'] }],
    ]);
  });

  it('reports a record that became invalid as removed, as getAll() would', async () => {
    await themes.set('a', theme);
    const listener = vi.fn();
    themes.onChanged(listener);
    await sync.set({ 'theme:a': 'broken' });
    expect(listener.mock.calls).toEqual([[{ updated: new Map(), removed: ['a'] }]]);
  });

  it('ignores other collections and areas', async () => {
    const listener = vi.fn();
    checks.onChanged(listener);
    await themes.set('a', theme);
    await local.set({ 'custom:1': {} });
    await sync.set({ 'check:custom:1': checked });
    expect(listener).not.toHaveBeenCalled();
  });

  it('stops reporting after unsubscribing', async () => {
    const listener = vi.fn();
    checks.onChanged(listener)();
    await checks.set('custom:1', checked);
    expect(listener).not.toHaveBeenCalled();
  });

  it('passes quota errors to the caller', async () => {
    sync.set.mockRejectedValueOnce(new Error('QUOTA_BYTES_PER_ITEM quota exceeded'));
    await expect(themes.set('a', theme)).rejects.toThrow('QUOTA_BYTES_PER_ITEM');
  });
});

describe('theme draft', () => {
  const draft = { themeId: 'a', theme };

  it('stays on this machine, clear of the sync write limit', async () => {
    await setThemeDraft(draft);
    expect(await getThemeDraft()).toEqual(draft);
    expect([...local.data.keys()]).toEqual(['theme-draft']);
    expect(sync.data.size).toBe(0);
  });

  it('is undefined when missing or invalid', async () => {
    expect(await getThemeDraft()).toBeUndefined();
    await local.set({ 'theme-draft': { themeId: 'a', theme: 'broken' } });
    expect(await getThemeDraft()).toBeUndefined();
  });

  it('reports edits and removal, and nothing else', async () => {
    const listener = vi.fn();
    const unsubscribe = onThemeDraftChanged(listener);
    await setThemeDraft(draft);
    await checks.set('custom:1', checked);
    await clearThemeDraft();
    unsubscribe();
    await setThemeDraft(draft);
    expect(listener.mock.calls).toEqual([[draft], [undefined]]);
  });
});
