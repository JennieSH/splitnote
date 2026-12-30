# Development guide

For what SplitNote does and how to use it, see the [README](../README.md).

## Setup

Node.js 26 is recommended (it's set in [`.nvmrc`](../.nvmrc), so `nvm use` picks it up). The minimum is 20.19 or later in the 20.x line, or 22.12 or later.

```bash
npm install
npm run dev
```

Then open the address shown in the terminal, http://localhost:5173 by default.

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Type-check and build to `dist/` |
| `npm run preview` | Preview the build |
| `npm run lint` | Run ESLint |
| `npm test` | Run the unit tests (needs Node.js 22.12 or later) |

## Project structure

The app uses React 19, TypeScript and Vite, with no other runtime dependencies.

| Path | What it contains |
| --- | --- |
| `src/App.tsx` | App state, saving to the browser, and page layout |
| `src/components/` | Interface components |
| `src/split.ts` | Splitting a total into shares |
| `src/settle.ts` | Balances and suggested transfers |
| `src/edit.ts` | Changing a saved entry |
| `src/describe.ts`, `src/dateGroups.ts` | Entry descriptions and grouping by day |
| `src/people.ts` | Checking for duplicate names |
| `src/backup.ts`, `src/csv.ts` | Backup files (JSON) and CSV export |
| `src/backupReminder.ts` | When to remind people to back up |
| `src/persistence.ts` | Asking the browser not to clear saved data |
| `src/storage.ts` | Writing several `localStorage` keys, or none if one fails |
| `src/i18n.ts` | All interface text, in English and Traditional Chinese |
| `src/preferences.ts` | Language and theme |
| `src/sw.js` | Offline support |
| `vite.config.ts` | Build settings, including the step that generates `dist/sw.js` |
| `public/` | Icons and the web app manifest |

## Data

People, entries, preferences and the time of the last backup are stored in `localStorage` under keys that start with `splitnote:`. There is no server.

A recorded payment is an entry with `kind: 'payment'`. It runs the opposite way to the debt it settles: `fromId` is the person who received the money and `toId` is the person who paid.

## Offline support

The service worker only runs in production builds, so it never hides changes during development. To try it, run `npm run build` and `npm run preview`.

Installing the app and using it offline both need HTTPS, except on `localhost`.

## Tests

`npm test` covers splitting, settlement, editing, duplicate names, date grouping, backup, safe restore, backup reminders and CSV logic. There are no automated tests for the interface.

Not yet tested by hand:

- Installing, working offline and exporting files on a real iPhone or Android phone
- Bottom sheets on a real phone, including with the on-screen keyboard open
- Typing with a Chinese input method
- Opening the exported CSV in Excel

## Deployment

Pushing to `main` runs lint and the tests in GitHub Actions, then builds the app and deploys it to GitHub Pages if they pass. The workflow is in [`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml) and can also be started by hand.

The build is fully static, so any static host will do. It expects to be served from the domain root. To host it under a subpath, pass [`base`](https://vite.dev/config/shared-options.html#base) when building:

```bash
npm run build -- --base=/splitnote/
```
