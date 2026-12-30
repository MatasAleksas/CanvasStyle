import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { findPreset } from '../core/presets';
import type { Theme } from '../core/records';
import { DEFAULT_SETTINGS, type Settings } from '../core/settings';
import type { ThemeDraft } from '../core/theme-draft';
import type { CollectionChange } from '../storage/storage';
import { startTheme } from './theme';

const store = vi.hoisted(() => ({
  getSettings: vi.fn(),
  getThemes: vi.fn(),
  getThemeDraft: vi.fn(),
  settingsListeners: new Set<(changed: Partial<Settings>) => void>(),
  themeListeners: new Set<(change: CollectionChange<Theme>) => void>(),
  draftListeners: new Set<(draft: ThemeDraft | undefined) => void>(),
}));

vi.mock('../storage/storage', () => {
  const subscribe =
    <T>(listeners: Set<T>) =>
    (listener: T) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    };
  return {
    getSettings: store.getSettings,
    getThemeDraft: store.getThemeDraft,
    onSettingsChanged: subscribe(store.settingsListeners),
    onThemeDraftChanged: subscribe(store.draftListeners),
    themes: { getAll: store.getThemes, onChanged: subscribe(store.themeListeners) },
  };
});

class FakeSheet {
  css = '';
  replaceSync(css: string): void {
    this.css = css;
  }
}

const canvasSheet = new FakeSheet();
const midnight = findPreset('midnight')?.theme as Theme;
const custom: Theme = { ...midnight, colors: { ...midnight.colors, primary: '#112233' } };

let page: EventTarget;
let fakeDocument: { adoptedStyleSheets: FakeSheet[] };
let stop: () => void;

const settle = () => new Promise((resolve) => setTimeout(resolve));
const injected = () => fakeDocument.adoptedStyleSheets.filter((sheet) => sheet !== canvasSheet);
const storeTheme = (activeThemeId: string) =>
  store.getSettings.mockResolvedValue({ ...DEFAULT_SETTINGS, activeThemeId });

function select(activeThemeId: string): void {
  storeTheme(activeThemeId);
  for (const listener of store.settingsListeners) listener({ activeThemeId });
}

function changeDraft(draft: ThemeDraft | undefined): void {
  store.getThemeDraft.mockResolvedValue(draft);
  for (const listener of store.draftListeners) listener(draft);
}

beforeEach(() => {
  page = new EventTarget();
  fakeDocument = { adoptedStyleSheets: [canvasSheet] };
  vi.stubGlobal('document', fakeDocument);
  vi.stubGlobal('window', page);
  vi.stubGlobal('CSSStyleSheet', FakeSheet);
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  store.getThemes.mockReset().mockResolvedValue(new Map([['mine', custom]]));
  store.getThemeDraft.mockReset().mockResolvedValue(undefined);
  store.getSettings.mockReset();
  storeTheme('midnight');
});

afterEach(() => {
  stop();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('startTheme', () => {
  it('injects the active preset next to the existing sheets', async () => {
    stop = startTheme();
    await settle();
    expect(fakeDocument.adoptedStyleSheets).toContain(canvasSheet);
    expect(injected()).toHaveLength(1);
    expect(injected()[0]?.css).toContain('--ic-brand-primary: #5B8DEF;');
  });

  it.each(['canvas-default', 'deleted-theme'])('injects nothing for %s', async (id) => {
    storeTheme(id);
    stop = startTheme();
    await settle();
    expect(injected()).toEqual([]);
  });

  it('switches themes in place and back to plain Canvas', async () => {
    stop = startTheme();
    await settle();
    select('mine');
    await settle();
    expect(injected()).toHaveLength(1);
    expect(injected()[0]?.css).toContain('--ic-brand-primary: #112233;');
    select('canvas-default');
    await settle();
    expect(injected()).toEqual([]);
  });

  it('follows edits to a saved theme', async () => {
    storeTheme('mine');
    stop = startTheme();
    await settle();
    store.getThemes.mockResolvedValue(new Map([['mine', midnight]]));
    for (const listener of store.themeListeners) listener({ updated: new Map(), removed: [] });
    await settle();
    expect(injected()[0]?.css).toContain('--ic-brand-primary: #5B8DEF;');
  });

  it('previews a draft over the active theme until it is dropped', async () => {
    stop = startTheme();
    await settle();
    changeDraft({ themeId: 'new', theme: custom });
    expect(injected()).toHaveLength(1);
    expect(injected()[0]?.css).toContain('--ic-brand-primary: #112233;');
    changeDraft(undefined);
    await settle();
    expect(injected()[0]?.css).toContain('--ic-brand-primary: #5B8DEF;');
  });

  it('shows a stored draft on load, even over Canvas Default', async () => {
    storeTheme('canvas-default');
    store.getThemeDraft.mockResolvedValue({ themeId: 'new', theme: custom });
    stop = startTheme();
    await settle();
    expect(injected()[0]?.css).toContain('--ic-brand-primary: #112233;');
  });

  it('keeps a new draft when an older read finishes late', async () => {
    let finishFirst!: (draft: undefined) => void;
    store.getThemeDraft.mockReturnValueOnce(new Promise((resolve) => (finishFirst = resolve)));
    stop = startTheme();
    changeDraft({ themeId: 'new', theme: custom });
    finishFirst(undefined);
    await settle();
    expect(injected()[0]?.css).toContain('--ic-brand-primary: #112233;');
  });

  it('ignores a slow read that a newer one overtook', async () => {
    let finishFirst!: (settings: Settings) => void;
    store.getSettings.mockReturnValueOnce(new Promise((resolve) => (finishFirst = resolve)));
    stop = startTheme();
    select('canvas-default');
    await settle();
    finishFirst({ ...DEFAULT_SETTINGS, activeThemeId: 'midnight' });
    await settle();
    expect(injected()).toEqual([]);
  });

  it('refreshes a page restored from the back/forward cache', async () => {
    stop = startTheme();
    await settle();
    storeTheme('canvas-default');
    page.dispatchEvent(Object.assign(new Event('pageshow'), { persisted: true }));
    await settle();
    expect(injected()).toEqual([]);
  });

  it('leaves Canvas unthemed when storage fails', async () => {
    store.getSettings.mockRejectedValue(new Error('storage is down'));
    stop = startTheme();
    await settle();
    expect(injected()).toEqual([]);
    expect(console.warn).toHaveBeenCalled();
  });

  it('removes everything when stopped, even with a read in flight', async () => {
    stop = startTheme();
    stop();
    await settle();
    expect(injected()).toEqual([]);
    expect(store.settingsListeners.size + store.themeListeners.size + store.draftListeners.size).toBe(0);
  });
});
