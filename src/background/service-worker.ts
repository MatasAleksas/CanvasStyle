// Entry point for the extension's service worker.
import { ICON_CLICKED } from '../core/messages';
import { announceEnabledSites, syncCustomSites } from './custom-sites';

function reportFailure(task: string): (error: unknown) => void {
  return (error) => console.error(`[CanvasStyle] Could not ${task}:`, error);
}

// Clicking the extension icon opens the side panel. There is no popup (FR-SET-8).
// The click must reach `action.onClicked`: it grants `activeTab`, which reveals the tab's address to
// the Settings tab. Set to false explicitly because Chrome remembers `true` from earlier versions.
chrome.sidePanel
  .setPanelBehavior({ openPanelOnActionClick: false })
  .catch(reportFailure('take over the extension icon click'));

chrome.action.onClicked.addListener((tab) => {
  // Call open() before anything async, or Chrome no longer counts it as a user gesture.
  chrome.sidePanel.open({ windowId: tab.windowId }).catch(reportFailure('open the side panel'));
  // Refreshes a panel that is already open. Rejects when none is listening, which is fine.
  chrome.runtime.sendMessage(ICON_CLICKED).catch(() => undefined);
});

// Chrome clears registered content scripts when the extension updates.
chrome.runtime.onInstalled.addListener(() => {
  syncCustomSites().catch(reportFailure('restore enabled sites'));
});

// These also fire when the user changes site access in Chrome's own settings.
chrome.permissions.onAdded.addListener(() => {
  syncCustomSites().catch(reportFailure('enable the site'));
});
chrome.permissions.onRemoved.addListener(() => {
  syncCustomSites().catch(reportFailure('unregister the disabled site'));
  announceEnabledSites().catch(reportFailure('clean up open tabs'));
});
