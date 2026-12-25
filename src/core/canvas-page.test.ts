import { describe, expect, it, vi } from 'vitest';
import { isCanvasPage } from './canvas-page';

/** Stand-in for a document, so tests need no DOM library. */
function pageWith(match: Element | null) {
  return { querySelector: vi.fn(() => match) };
}

describe('isCanvasPage', () => {
  it('accepts a page with the Canvas app shell', () => {
    expect(isCanvasPage(pageWith({} as Element))).toBe(true);
  });

  it('rejects a page without the Canvas app shell', () => {
    expect(isCanvasPage(pageWith(null))).toBe(false);
  });

  it('looks for the Canvas app shell by id and class', () => {
    const page = pageWith(null);
    isCanvasPage(page);
    expect(page.querySelector).toHaveBeenCalledExactlyOnceWith('#application.ic-app');
  });
});
