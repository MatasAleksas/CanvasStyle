import { describe, expect, it } from 'vitest';
import { customOrigins, isCovered, siteFor, siteStateFor } from './sites';

const BUILT_IN = ['https://*.instructure.com/*'];
const UNH = 'https://mycourses.unh.edu/*';

describe('siteFor', () => {
  it('reduces a page address to its host and origin pattern', () => {
    expect(siteFor('https://mycourses.unh.edu/courses/12?x=1#y')).toEqual({
      host: 'mycourses.unh.edu',
      origin: UNH,
    });
  });

  it('drops the port, which match patterns for permissions do not need', () => {
    expect(siteFor('https://canvas.school.edu:8443/')?.origin).toBe('https://canvas.school.edu/*');
  });

  it.each([undefined, '', 'not a url', 'http://canvas.school.edu/', 'chrome://extensions/', 'file:///C:/a.html'])(
    'rejects %s',
    (url) => {
      expect(siteFor(url)).toBeNull();
    },
  );
});

describe('isCovered', () => {
  it.each([
    ['mycourses.unh.edu', UNH],
    ['unh.instructure.com', 'https://*.instructure.com/*'],
    ['instructure.com', 'https://*.instructure.com/*'],
    ['mycourses.unh.edu', 'https://*/*'],
    ['mycourses.unh.edu', '*://*/*'],
    ['mycourses.unh.edu', '<all_urls>'],
  ])('covers %s with %s', (host, pattern) => {
    expect(isCovered(host, [pattern])).toBe(true);
  });

  it.each([
    ['evilinstructure.com', 'https://*.instructure.com/*'],
    ['instructure.com.evil.test', 'https://*.instructure.com/*'],
    ['other.unh.edu', UNH],
    ['mycourses.unh.edu', 'http://mycourses.unh.edu/*'],
  ])('does not cover %s with %s', (host, pattern) => {
    expect(isCovered(host, [pattern])).toBe(false);
  });

  it('covers nothing when no site is enabled', () => {
    expect(isCovered('mycourses.unh.edu', [])).toBe(false);
  });
});

describe('customOrigins', () => {
  it('keeps the sites the user granted and drops the built-in ones', () => {
    expect(customOrigins([...BUILT_IN, UNH], BUILT_IN)).toEqual([UNH]);
  });

  it('treats missing origins as none', () => {
    expect(customOrigins(undefined, BUILT_IN)).toEqual([]);
  });
});

describe('siteStateFor', () => {
  const url = 'https://mycourses.unh.edu/';
  const site = { host: 'mycourses.unh.edu', origin: UNH };

  it('is unknown while Chrome hides the address', () => {
    expect(siteStateFor({ url: undefined, isCanvas: false, granted: [], builtIn: BUILT_IN })).toEqual({
      kind: 'unknown',
    });
  });

  it('offers a custom Canvas site that is not enabled', () => {
    expect(siteStateFor({ url, isCanvas: true, granted: BUILT_IN, builtIn: BUILT_IN })).toEqual({
      kind: 'available',
      site,
    });
  });

  it('does not offer a page that is not Canvas', () => {
    expect(siteStateFor({ url, isCanvas: false, granted: [], builtIn: BUILT_IN })).toEqual({
      kind: 'not-canvas',
    });
  });

  it('does not offer a page that is not HTTPS', () => {
    expect(
      siteStateFor({ url: 'chrome://extensions/', isCanvas: false, granted: [], builtIn: BUILT_IN }),
    ).toEqual({ kind: 'not-canvas' });
  });

  it('can disable an enabled site even on a page that is not Canvas', () => {
    expect(siteStateFor({ url, isCanvas: false, granted: [UNH], builtIn: BUILT_IN })).toEqual({
      kind: 'enabled',
      site,
    });
  });

  it('marks instructure.com as built in', () => {
    expect(
      siteStateFor({
        url: 'https://unh.instructure.com/',
        isCanvas: true,
        granted: BUILT_IN,
        builtIn: BUILT_IN,
      }),
    ).toEqual({
      kind: 'built-in',
      site: { host: 'unh.instructure.com', origin: 'https://unh.instructure.com/*' },
    });
  });
});
