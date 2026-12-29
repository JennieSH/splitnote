# SplitNote 分帳筆記

**繁體中文** | [English](README.en.md)

記下誰要給誰多少錢，自動算出最後誰該付給誰。適合朋友聚餐、室友、旅伴和家人使用。

**直接使用：<https://jenniesh.github.io/splitnote/>**

## 畫面

### 桌機

![桌機版：左側記帳表單與帳務紀錄，右側建議轉帳與個人淨額](docs/desktop.jpg)

### 深色模式

![深色模式的桌機畫面](docs/desktop-dark.jpg)

### 手機

| 首頁：先看誰該付給誰 | 記一筆：點人名、自動均分 |
| :---: | :---: |
| <img src="docs/mobile-home.jpg" width="280" alt="手機版首頁，上方是建議轉帳，下方是帳務紀錄"> | <img src="docs/mobile-form.jpg" width="280" alt="手機版記帳畫面，1000 元由三人分攤"> |

## 功能

- **多人均分**：一次選多位付款人，自動平分金額；除不盡時會補足尾差，加總一定等於總額。
- **建議轉帳**：把所有帳務互相抵銷，整理成幾筆轉帳就能結清。
- **個人淨額**：每個人可收回或需支付多少，一目瞭然。
- **匯出與匯入**：以 JSON 檔備份，或把資料搬到另一台裝置。
- **匯出 CSV**：把帳務紀錄存成 CSV，用 Excel、Numbers 或 Google 試算表開啟。CSV 只供查看，不能再匯入。
- **避免誤刪**：清除資料和移除人員前會先確認，刪除單筆帳務可以復原。
- **中英文介面**：預設依瀏覽器語言，也可以隨時切換。
- **深色模式**：預設跟隨系統，也可以手動切換。
- **可安裝、可離線**：能裝到手機或電腦桌面，沒有網路也能記帳。
- **手機與桌機**都能使用。

## 資料與隱私

不需要註冊，也沒有伺服器。所有資料只存在你的瀏覽器（localStorage）裡，不會上傳。

因此資料不會在裝置之間同步，清除瀏覽器資料時也會一起消失，重要的紀錄請記得匯出備份。匯入備份會**取代**目前的資料，而不是合併。

## 安裝成 App

網站需要以 HTTPS 開啟（本機的 `localhost` 除外）。

- **iPhone／iPad**：用 Safari 開啟，點「分享」→「加入主畫面」。
- **Android**：用 Chrome 開啟，從選單選「安裝應用程式」或「加到主畫面」。
- **電腦**：用 Chrome 或 Edge 開啟，點網址列右側的安裝圖示。

在 iPhone 和 iPad 上，主畫面的 App 和 Safari 各自存放資料。如果已經在 Safari 記了帳，請先匯出備份，再到 App 裡匯入。

開啟過一次後就能離線使用。有新版本時，連上網路重新開啟就會更新。

## 開始使用

建議使用 Node.js 26（已寫在 `.nvmrc`，用 nvm 的話執行 `nvm use` 即可）。最低需求是 20.19 以上的 20.x，或 22.12 以上。

```bash
npm install
npm run dev
```

接著打開終端機顯示的網址，預設是 http://localhost:5173 。

| 指令 | 用途 |
| --- | --- |
| `npm run dev` | 啟動開發伺服器 |
| `npm run build` | 檢查型別並建置到 `dist/` |
| `npm run preview` | 預覽建置結果 |
| `npm run lint` | 執行 ESLint |
| `npm test` | 執行單元測試（需要 Node.js 22.12 以上） |

建置結果是純靜態檔案，可以放到任何靜態網站空間。預設會部署在網域根目錄；如果要放在子路徑，建置時加上 [`base`](https://vite.dev/config/shared-options.html#base)，例如 `npm run build -- --base=/splitnote/`。

推送到 `main` 後，GitHub Actions 會先跑 lint 和測試，通過後才建置並部署到 GitHub Pages，設定在 `.github/workflows/deploy.yml`。

## 技術

React 19、TypeScript、Vite，沒有其他執行期套件。

介面文字集中在 `src/i18n.ts`。離線功能在 `src/sw.js`，只在建置後的版本啟用，可用 `npm run build` 和 `npm run preview` 測試。

## 授權

[MIT](LICENSE)
