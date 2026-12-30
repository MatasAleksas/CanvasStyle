// Entry point for the extension's service worker.

// Clicking the extension icon opens the side panel. There is no popup (FR-SET-8).
chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch((error: unknown) => {
  console.error('[CanvasStyle] Could not link the extension icon to the side panel:', error);
});
