# CanvasStyle Privacy Policy

CanvasStyle is a Chrome extension that themes Canvas LMS and adds a local todo list with progress rings. It collects no data and sends no data to the developer or to anyone else.

## What the extension does with your data

- **No collection.** CanvasStyle has no analytics, telemetry, tracking, advertising, or accounts. It does not collect personal information, usage statistics, or crash reports.
- **No network requests of its own.** The extension's code makes no network requests. It only reads and changes the Canvas pages your browser already loaded, from your Canvas site, on pages matching `https://*.instructure.com/*` and on any site you explicitly enable with **Enable on this site**.
- **Local and synced storage.** Settings and todo records are stored with `chrome.storage.sync` and `chrome.storage.local`. That storage belongs to your Chrome profile: `sync` data is synced by Chrome through your own Google account, and `local` data stays on your device. The developer has no access to it.
- **No sharing.** CanvasStyle does not sell, share, or transfer any data to third parties.

## Permissions

- `storage` — saves your settings and todo records in Chrome storage.
- `scripting` and optional host permissions — lets you enable the extension on a Canvas site that is not under `instructure.com`, one site at a time, after you click **Enable on this site**.
- `sidePanel` — shows the extension's side panel.
- `activeTab` — lets Settings name the site of the tab you are on when you click the extension icon.

## Changes

If this policy changes, the change will be posted in this repository. Questions can be raised in the repository's issues.
