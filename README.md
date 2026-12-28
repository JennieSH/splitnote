# SplitNote 分帳筆記

記下誰要給誰多少錢，自動算出最後誰該付給誰。適合朋友聚餐、室友、旅伴和家人使用。

*A small, private bill-splitting app. Record who owes whom and get a short list of transfers to settle up. The interface is in Traditional Chinese.*

## 畫面

### 桌機

![桌機版：左側記帳表單與帳務紀錄，右側建議轉帳與個人淨額](docs/desktop.jpg)

### 手機

| 首頁：先看誰該付給誰 | 記一筆：點人名、自動均分 |
| :---: | :---: |
| <img src="docs/mobile-home.jpg" width="280" alt="手機版首頁，上方是建議轉帳，下方是帳務紀錄"> | <img src="docs/mobile-form.jpg" width="280" alt="手機版記帳畫面，1000 元由三人分攤"> |

## 功能

- **多人均分**：一次選多位付款人，自動平分金額；除不盡時會補足尾差，加總一定等於總額。
- **建議轉帳**：把所有帳務互相抵銷，整理成幾筆轉帳就能結清。
- **個人淨額**：每個人可收回或需支付多少，一目瞭然。
- **匯出與匯入**：以 JSON 檔備份，或把資料搬到另一台裝置。
- **避免誤刪**：清除資料和移除人員前會先確認，刪除單筆帳務可以復原。
- **手機與桌機**都能使用。

## 資料與隱私

不需要註冊，也沒有伺服器。所有資料只存在你的瀏覽器（localStorage）裡，不會上傳。

因此資料不會在裝置之間同步，清除瀏覽器資料時也會一起消失，重要的紀錄請記得匯出備份。匯入備份會**取代**目前的資料，而不是合併。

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

建置結果是純靜態檔案，可以放到任何靜態網站空間。預設會部署在網域根目錄；如果要放在子路徑（例如 GitHub Pages 的專案頁面），請先設定 Vite 的 [`base`](https://vite.dev/config/shared-options.html#base)。

## 技術

React 19、TypeScript、Vite，沒有其他執行期套件。

程式裡的儲存鍵和備份代號仍是 `family-note`，這是專案的舊名稱，為了相容既有資料而保留。

## 授權

[MIT](LICENSE)
