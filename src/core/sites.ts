/** A web site as Chrome's permission API sees it. `origin` is a match pattern, like `https://host/*`. */
export interface Site {
  host: string;
  origin: string;
}

/** What the Settings tab can offer for the page in the active tab. */
export type SiteState =
  /** Chrome hides the address until the user clicks the extension icon on that tab. */
  | { kind: 'unknown' }
  | { kind: 'not-canvas' }
  /** Matched by the manifest, so there is no permission to give or take back. */
  | { kind: 'built-in'; site: Site }
  | { kind: 'available'; site: Site }
  | { kind: 'enabled'; site: Site };

/** The site of a page address, or `null` if the address is hidden or not HTTPS. */
export function siteFor(url: string | undefined): Site | null {
  if (!url || !URL.canParse(url)) return null;
  const { protocol, hostname } = new URL(url);
  return protocol === 'https:' ? { host: hostname, origin: `https://${hostname}/*` } : null;
}

/** Whether HTTPS pages on `host` match any of the origin match patterns. */
export function isCovered(host: string, patterns: readonly string[]): boolean {
  return patterns.some((pattern) => {
    if (pattern === '<all_urls>') return true;
    const patternHost = /^(?:https|\*):\/\/([^/]+)\//.exec(pattern)?.[1];
    if (patternHost === undefined) return false;
    if (patternHost === '*') return true;
    if (!patternHost.startsWith('*.')) return host === patternHost;
    // `*.example.com` also matches `example.com` itself.
    const domain = patternHost.slice(2);
    return host === domain || host.endsWith(`.${domain}`);
  });
}

/** The granted origins that the user enabled, without those the manifest already matches. */
export function customOrigins(
  granted: readonly string[] | undefined,
  builtIn: readonly string[],
): string[] {
  return (granted ?? []).filter((origin) => !builtIn.includes(origin));
}

export function siteStateFor(page: {
  url: string | undefined;
  isCanvas: boolean;
  granted: readonly string[];
  builtIn: readonly string[];
}): SiteState {
  if (!page.url) return { kind: 'unknown' };
  const site = siteFor(page.url);
  if (!site) return { kind: 'not-canvas' };
  if (isCovered(site.host, page.builtIn)) return { kind: 'built-in', site };
  // Checked before `isCanvas`, so a site enabled by mistake can still be disabled.
  if (isCovered(site.host, page.granted)) return { kind: 'enabled', site };
  return page.isCanvas ? { kind: 'available', site } : { kind: 'not-canvas' };
}
