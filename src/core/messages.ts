/** Sent by the service worker to every tab when a site's access is removed. */
export interface SitesChangedMessage {
  type: 'sites-changed';
  /** Match patterns of every site CanvasStyle may still run on, built-in ones included. */
  enabledOrigins: string[];
}

/** Sent by the service worker to the side panel when an icon click reveals the active tab's address. */
export const ICON_CLICKED = 'icon-clicked';

export function isSitesChangedMessage(message: unknown): message is SitesChangedMessage {
  return (
    typeof message === 'object' &&
    message !== null &&
    'type' in message &&
    message.type === 'sites-changed' &&
    'enabledOrigins' in message &&
    Array.isArray(message.enabledOrigins)
  );
}
