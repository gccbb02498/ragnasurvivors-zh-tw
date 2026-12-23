// ==UserScript==
// @name         Ragna Survivors 繁中（載入時套用）
// @description  繁體中文介面。翻譯字典作者：米米（github.com/LemonPP-tr/ragnasurvivors-zh-tw）
// @version      2.0.0
// @namespace    https://github.com/gccbb02498/ragnasurvivors-zh-tw
// @downloadURL  https://raw.githubusercontent.com/gccbb02498/ragnasurvivors-zh-tw/main/ragna-survivors-zh-tw.user.js
// @updateURL    https://raw.githubusercontent.com/gccbb02498/ragnasurvivors-zh-tw/main/ragna-survivors-zh-tw.user.js
// @match        https://ragnasurvivors.online/
// @run-at       document-start
// @grant        none
// ==/UserScript==

// 載入器：每次開遊戲抓最新的 runtime.js 執行；抓不到就用上次成功的版本
// 需要：竄改猴設定的 Content Script API 選「UserScripts API Dynamic」並儲存
(() => {
  const URL_RUNTIME = 'https://raw.githubusercontent.com/gccbb02498/ragnasurvivors-zh-tw/main/runtime.js';
  const CACHE_KEY = 'zh-runtime';

  let code = null;
  try {
    const xhr = new XMLHttpRequest();
    xhr.open('GET', URL_RUNTIME, false); // 必須同步，晚一步就攔不到遊戲模組
    xhr.send();
    if (xhr.status !== 200) throw new Error(`HTTP ${xhr.status}`);
    code = xhr.responseText;
    try { localStorage.setItem(CACHE_KEY, code); } catch { /* 存不下就不快取 */ }
  } catch (e) {
    console.warn('[zh] 抓取主程式失敗，改用上次的版本', e);
    code = localStorage.getItem(CACHE_KEY);
  }

  if (!code) {
    window.__i18nHook = '主程式下載失敗';
    return;
  }
  (0, eval)(code);
})();
