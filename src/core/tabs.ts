/** The side panel's tabs, in display order. The design allows no others. */
export const TABS = ['themes', 'colors', 'settings'] as const;

export type TabId = (typeof TABS)[number];

/**
 * The tab a key press moves to, or `null` if the key does not move between tabs.
 * Left and Right wrap around, as the ARIA tabs pattern expects.
 */
export function tabForKey(current: TabId, key: string): TabId | null {
  const index = TABS.indexOf(current);
  switch (key) {
    case 'ArrowRight':
      return TABS.at((index + 1) % TABS.length) ?? null;
    case 'ArrowLeft':
      return TABS.at(index - 1) ?? null;
    case 'Home':
      return TABS.at(0) ?? null;
    case 'End':
      return TABS.at(-1) ?? null;
    default:
      return null;
  }
}
