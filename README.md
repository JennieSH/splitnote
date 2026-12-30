# SplitNote

English | [繁體中文](README.zh-TW.md)

Record who owes whom, and SplitNote works out who should pay whom. It's made for group dinners, roommates, trips and families.

**Open the app: <https://jenniesh.github.io/splitnote/>**

## Highlights

- **Settle up in a few transfers.** Entries cancel each other out, so you see a short list of who pays whom.
- **Shares that always add up.** Pick who shares the cost and the total is split evenly, down to the last cent.
- **No sign-up, nothing uploaded.** Your entries stay in your own browser.
- **Works offline.** After the first visit, you can record entries without a connection, and you can install it like an app.

## Screenshots

![Desktop view with the entry form and entries on the left, suggested transfers and balances on the right](docs/screenshots/desktop.jpg)

The interface comes in English and Traditional Chinese. The screenshots below show the Chinese version.

| Home: who should pay whom | New entry: tap names to split |
| :---: | :---: |
| <img src="docs/screenshots/mobile-home.jpg" width="280" alt="Mobile home screen with suggested transfers above the balances, in Chinese"> | <img src="docs/screenshots/mobile-form.jpg" width="280" alt="Mobile entry form splitting 1,000 between three people, in Chinese"> |

![Desktop view in dark mode, in Chinese](docs/screenshots/desktop-dark.jpg)

## Getting started

1. Open the [app](https://jenniesh.github.io/splitnote/) and add everyone's name.
2. Record an entry. On a phone, tap the **+** button first. Under **Split between**, pick everyone who shares the cost. Under **Owed to**, pick who paid. Enter the **Total**, then choose **Add entry**.
3. Check **Suggested transfers** to see who should pay whom.

For example, Alex pays 900 for dinner with Ben and Chloe, and all three share it. Choose **Everyone**, pick Alex under **Owed to**, and enter 900. Ben and Chloe each owe Alex 300, and Alex's own 300 is left out. If Alex paid but didn't eat, leave Alex out of **Split between**, and Ben and Chloe each owe 450.

## Using SplitNote

- **See each person's balance**: **Balances** shows what each person gets back or owes. On a phone, it's under **Settle up**.
- **Record a payment**: once the money has been sent, choose **Mark as paid** next to the suggested transfer. The payment is added to your entries and the balances update. You can change its amount and note later, but not who paid or who was paid.
- **Edit an entry**: tap it in **Entries** to change who owes, who it's owed to, the amount or the note. Choose **Everyone** to split that entry evenly between everyone instead.
- **Delete an entry**: click the trash icon. On a phone, tap the entry, then **Delete**. You can **Undo** it for about six seconds.
- **Remove a person**: tap their name at the top of the page. On a phone, tap **Manage**, then the trash icon. This also deletes their entries, so the app asks first.
- **Back up or move your data**: open the **Data** menu (**Settings**, the gear icon, on a phone) and choose **Back up now**. On a phone, this opens the share sheet so you can choose where to save the file. On the other device, choose **Restore backup**. You can compare the backup with your current data before confirming. Backups include your language and appearance settings, and older `.json` backups still work. If you haven't backed up for more than 30 days, the home screen reminds you. You can close the reminder; it comes back after 14 days if there's still no new backup.
- **Open entries in a spreadsheet**: choose **Export CSV** in the same place. The file is meant for Excel, Numbers or Google Sheets, and can't be used to restore your data.
- **Start over**: **Clear all data** in the same place deletes everything and resets language and appearance. The app asks first, shows when you last backed up, and offers to make a backup.
- **Change language or theme**: both follow your browser and system at first. Use the buttons at the top to switch, or **Settings** on a phone.

### Install it as an app

- **iPhone and iPad**: open it in Safari, then tap Share → Add to Home Screen.
- **Android**: open it in Chrome, then choose Install app or Add to Home screen from the menu.
- **Computer**: open it in Chrome or Edge, then click the install icon in the address bar.

SplitNote has only been tested in Chrome on a Mac, including at phone screen sizes. It hasn't been tested on a real phone or in other browsers yet.

## Good to know

- **Clearing your browser data deletes your entries.** Back up anything you want to keep.
- **Your browser may also clear data on its own**, for example when space runs low or you haven't opened the app for a while. SplitNote asks for persistent storage when you add an entry to prevent this, but the browser decides. The **Data** menu (**Settings** on a phone) shows the status.
- **Data doesn't sync between devices.** Use a backup file to move it.
- **Restoring a backup replaces your current data.** It doesn't merge the two, and it can't be undone.
- **On iPhone and iPad, the Home Screen app and Safari store data separately.** If you already have entries in Safari, make a backup there and restore it in the app.

## FAQ

**Can I use other currencies?**
Amounts are shown with a plain `$` sign, and there is no currency conversion. If everyone uses the same currency, the results still work.

**Can I enter cents?**
New entries take whole numbers. Shares can still have cents: 1,000 split three ways becomes 333.34, 333.33 and 333.33. When you edit an entry, you can enter up to two decimal places.

**If I edit one person's share, do the others change?**
No. A split is saved as one entry per person, and each is edited on its own. To split a different total, delete those entries and add a new one.

**Can several people share one list?**
No. Each browser keeps its own data. You can send someone a backup file, but later changes won't sync.

**How do I get a new version?**
Reopen the app while you're online.

## Under the hood

- **React 19 and TypeScript, with no other runtime libraries.** Settlement, splitting, CSV and offline support are all written in this repo.
- **Money is calculated in cents.** This avoids decimal rounding errors, and leftover cents are handed out so shares match the total.
- **Settlement pairs the largest debt with the largest credit.** Each transfer clears at least one person, so a group never needs more transfers than its size minus one.
- **A small hand-written service worker** makes the app work offline. Its cache version comes from the built files, so a new release replaces the old cache.
- **Unit tests guard the core logic.** GitHub Actions runs them before every deployment to GitHub Pages.

## Development

See the [development guide](docs/DEVELOPMENT.md) for setup, project structure and deployment.

## License

[MIT](LICENSE)
