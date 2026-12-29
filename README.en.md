# SplitNote

[繁體中文](README.md) | **English**

Record who owes whom, and SplitNote works out who should pay whom. Made for group dinners, roommates, trips and families.

**Try it: <https://jenniesh.github.io/splitnote/>**

## Screenshots

### Desktop

![Desktop view with the entry form and entries on the left, suggested transfers and balances on the right](docs/desktop-en.jpg)

### Dark mode

![Desktop view in dark mode, shown in Chinese](docs/desktop-dark.jpg)

### Mobile

| Home: who should pay whom | New entry: tap names to split |
| :---: | :---: |
| <img src="docs/mobile-home.jpg" width="280" alt="Mobile home screen with suggested transfers above the entries, shown in Chinese"> | <img src="docs/mobile-form.jpg" width="280" alt="Mobile entry form splitting 1,000 between three people, shown in Chinese"> |

## Features

- **Split between several people**: pick everyone who owes and the total is divided for you. Leftover cents are distributed so the shares always add up.
- **Suggested transfers**: entries cancel each other out, leaving a few transfers to settle up.
- **Balances**: see what each person gets back or owes.
- **Export and import**: back up to a JSON file, or move your data to another device.
- **CSV export**: save your entries as a CSV file for Excel, Numbers or Google Sheets. CSV files can't be imported back.
- **Safe deletion**: clearing data and removing people ask first, and deleting an entry can be undone.
- **English and Traditional Chinese**: follows your browser language, and you can switch at any time.
- **Dark mode**: follows your system, and you can switch it yourself.
- **Installable, works offline**: add it to your phone or computer and record entries without a connection.
- Works on **mobile and desktop**.

## Data and privacy

There is no sign-up and no server. Everything stays in your browser (localStorage) and is never uploaded.

This also means that data doesn't sync between devices, and clearing your browser data deletes it. Export a backup of anything you want to keep. Importing a backup **replaces** your current data rather than merging with it.

Amounts are shown with a plain `$` sign and entered as whole numbers. There is no currency conversion.

## Install as an app

The site must be served over HTTPS (`localhost` is the exception).

- **iPhone and iPad**: open it in Safari, then tap Share → Add to Home Screen.
- **Android**: open it in Chrome, then choose Install app or Add to Home screen from the menu.
- **Computer**: open it in Chrome or Edge, then click the install icon in the address bar.

On iPhone and iPad, the Home Screen app and Safari store their data separately. If you already have entries in Safari, export a backup there and import it in the app.

It works offline after the first visit. To get a new version, reopen it while online.

## Getting started

Node.js 26 is recommended (it's set in `.nvmrc`, so `nvm use` picks it up). The minimum is 20.19 or later in the 20.x line, or 22.12 or later.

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

The build is fully static, so any static host will do. It expects to be served from the domain root; to host it under a subpath, pass [`base`](https://vite.dev/config/shared-options.html#base) when building, for example `npm run build -- --base=/splitnote/`.

Pushing to `main` runs lint and the tests in GitHub Actions, then builds the app and deploys it to GitHub Pages if they pass; see `.github/workflows/deploy.yml`.

## Tech

React 19, TypeScript and Vite, with no other runtime dependencies. Interface text lives in `src/i18n.ts`. Offline support lives in `src/sw.js` and only runs in production builds; try it with `npm run build` and `npm run preview`.

## License

[MIT](LICENSE)
