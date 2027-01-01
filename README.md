# CanvasStyle

A free, lightweight Chrome extension that themes Canvas LMS and adds a todo list with progress rings. No popups, no accounts.

CanvasStyle collects no data and makes no network requests of its own. See [PRIVACY.md](PRIVACY.md) for the privacy policy.

## Development

Requires Node 22.13 or newer and Chrome 158 or newer.

```sh
npm install
npm run build
```

Then load the extension:

1. Open `chrome://extensions` and turn on **Developer mode**.
2. Click **Load unpacked** and select the `dist` folder.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts Vite with hot reload; load `dist` as above |
| `npm run typecheck` | Type-checks without emitting files |
| `npm run lint` | Lints with ESLint |
| `npm test` | Runs the unit tests once |
| `npm run test:coverage` | Runs the tests and enforces 80% line coverage on each file in `src/core` |
| `npm run build` | Type-checks, then builds to `dist` |
