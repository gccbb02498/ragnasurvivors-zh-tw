# Ragna Survivors 繁體中文

[點此安裝](https://raw.githubusercontent.com/gccbb02498/ragnasurvivors-zh-tw/main/ragna-survivors-zh-tw.user.js)（需先安裝 Tampermonkey）

## 安裝前設定（Chrome）

1. `chrome://extensions` → Tampermonkey →「詳細資料」→ 打開「允許使用者腳本」
2. Tampermonkey「管理面板」→「設定」→ 設定模式選「進階」→ Content Script API 選「UserScripts API Dynamic」→ 按「儲存」
3. 停用其他翻譯腳本，只開一個遊戲分頁，重新整理

沒變中文：在 Console 輸入 `window.__i18nHook` 查原因。

## 翻譯來源

字典作者：米米（[LemonPP-tr/ragnasurvivors-zh-tw](https://github.com/LemonPP-tr/ragnasurvivors-zh-tw)）。本專案不含字典內容，腳本執行時讀取固定版本。

`mobs-untranslated.json` 是字典尚未收錄的怪物名（`id`、原名、待填的 `zh`）。

## 熱更

安裝的是載入器，每次開遊戲會抓本專案最新的 `runtime.js` 執行。改 `runtime.js` 並推送後，使用者重新整理即套用（GitHub raw 約有 5 分鐘快取）。

## 更新提醒

開著遊戲時，每 10 分鐘（以及切回分頁時）檢查米米的字典（`dict.json`，以及有提供時的 `dict.v2.json`）、`runtime.js` 和遊戲本體有沒有更新，有的話在畫面下方提示重新載入。
