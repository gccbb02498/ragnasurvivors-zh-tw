// ==UserScript==
// @name         Ragna Survivors 繁中（載入時套用）
// @description  繁體中文介面。翻譯字典作者：米米（github.com/LemonPP-tr/ragnasurvivors-zh-tw）
// @version      1.2.0
// @namespace    https://github.com/gccbb02498/ragnasurvivors-zh-tw
// @downloadURL  https://raw.githubusercontent.com/gccbb02498/ragnasurvivors-zh-tw/main/ragna-survivors-zh-tw.user.js
// @updateURL    https://raw.githubusercontent.com/gccbb02498/ragnasurvivors-zh-tw/main/ragna-survivors-zh-tw.user.js
// @match        https://ragnasurvivors.online/
// @run-at       document-start
// @grant        none
// ==/UserScript==

// 原理：在遊戲載入任何模組前插入 import map，把原本的 i18n 模組導向改過的版本
// 需要：竄改猴設定的 Content Script API 選「UserScripts API Dynamic」並儲存
(() => {
  // ===== 翻譯設定 =====

  // 字典：LemonPP-tr/ragnasurvivors-zh-tw 的 dict.json（英文原文 → 中文）
  // 只當資料讀取，固定在指定版本；要更新就換掉這串 commit 編號
  const DICT_URL = 'https://raw.githubusercontent.com/LemonPP-tr/ragnasurvivors-zh-tw/'
    + '802d0a536e48ca679e53df7552dfed28d80721d9/dict.json';

  // 想改掉字典裡的翻譯時填這裡，會蓋過字典
  const KEYS = { // en-*.js 的 key → 中文
    'login.f.pwPh': '8 個字元以上',
  };
  const UI = {}; // 葡萄牙文原文 → 中文
  const MOBS = {}; // 怪物 id → 中文（字典沒收的填這裡，id 見 mobs-untranslated.json）

  // ===== 套用翻譯 =====

  // 葡文直翻中文語意容易走樣，只接受「遊戲官方英文 → 中文」；看起來是葡文的字串略過
  const isPortuguese = (text) => /[ãõçáéíóúâêôàÃÕÇÁÉÍÓÚÂÊÔÀ]|(^|\s)(de|do|da|dos|das|em|no|na|com|sem|para|por|um|uma|que|os|as|ao|você|seu|sua)(\s|$)|(ado|ada|ido|ida)s?\b.*\bCorrompid|Corrompid/i.test(text);

  localStorage.setItem('ragna-survivors:lang', 'en');

  // 佔位符和 HTML 標籤要跟原文完全相同才採用，避免版面壞掉或被塞入多餘標籤
  const marks = (text) => (text.match(/\{\w*\}|<[^>]*>?/g) ?? []).sort().join();

  let dict = {};
  const zh = (text) => {
    const out = Object.hasOwn(dict, text) ? dict[text] : null;
    return typeof out === 'string' && marks(out) === marks(text) ? out : text;
  };
  const walk = (node) => {
    if (!node || typeof node !== 'object') return;
    for (const [key, value] of Object.entries(node)) {
      if (typeof value === 'string') node[key] = zh(value);
      else walk(value);
    }
  };

  const loadDict = async () => {
    const cache = await caches.open('zh-dict').catch(() => null);
    let res = await cache?.match(DICT_URL);
    if (!res) {
      res = await fetch(DICT_URL, { signal: AbortSignal.timeout(15000) });
      if (!res.ok) throw new Error(`字典下載失敗 ${res.status}`);
      await cache?.put(DICT_URL, res.clone()).catch(() => {});
    }
    return res.json();
  };
  // 怪物名、地圖、說明等不在語系檔裡，寫在遊戲資料檔 chars-*.js：首頁 → index → main → chars
  const loadChars = async () => {
    const text = async (url) => {
      const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
      if (!res.ok) throw new Error(`${url} ${res.status}`);
      return res.text();
    };
    const find = (source, pattern) => {
      const hit = source.match(pattern);
      if (!hit) throw new Error(`找不到 ${pattern}`);
      return hit[0];
    };
    const index = await text(find(await text('/'), /\/assets\/index-[\w-]+\.js/));
    const main = await text('/assets/' + find(index, /main-[\w-]+\.js/));
    const chars = await text('/assets/' + find(main, /chars-[\w-]+\.js/));
    const mobs = new Map(); // id → 名字
    for (const [, raw] of chars.matchAll(/JSON\.parse\(`(\[\{"id".*?\}\])`\)/gs)) {
      const list = JSON.parse(raw.replaceAll('\\\\', '\\'));
      if (list[0] && 'hp' in list[0]) list.forEach((mob) => mob.name && mobs.set(mob.id, mob.name));
    }
    // 資料檔裡的所有字串，之後挑字典查得到的接進翻譯表
    const strings = new Set();
    for (const [, a, b, c] of chars.matchAll(/"((?:[^"\\\n]|\\.){2,600})"|'((?:[^'\\\n]|\\.){2,600})'|`([^`\\$]{2,600})`/g)) {
      strings.add(a ?? b ?? c);
    }
    return { mobs: [...mobs], strings: [...strings] };
  };

  let charData = { mobs: [], strings: [] };
  const ready = Promise.all([
    loadDict().then(
      (data) => { dict = data; },
      (e) => console.warn('[zh] 字典載入失敗，維持英文', e),
    ),
    loadChars().then(
      (data) => { charData = data; },
      (e) => console.warn('[zh] 遊戲資料檔載入失敗', e),
    ),
  ]);

  // 給改過的 i18n 模組呼叫
  window.__zh = {
    ready,
    // 介面 key、職業技能、介面字串
    apply(en, data, ui) {
      for (const mod of [en, data, ui]) walk(mod?.default);
      if (en) Object.assign(en.default, KEYS);
      if (ui) {
        // 只加到翻譯表（顯示時替換），不改遊戲資料本身
        for (const text of charData.strings) {
          if (Object.hasOwn(ui.default, text) || isPortuguese(text)) continue;
          const out = zh(text);
          if (/[\u4e00-\u9fff]/.test(out)) ui.default[text] = out;
        }
        for (const [id, name] of charData.mobs) {
          // 官方有英文的名字上面已經處理過
          const out = MOBS[id] ?? (Object.hasOwn(ui.default, name) || isPortuguese(name) ? name : zh(name));
          if (/[\u4e00-\u9fff]/.test(out)) ui.default[name] = out;
        }
        Object.assign(ui.default, UI);
      }
    },
    // 道具名稱與說明
    async items(json) {
      await ready;
      walk(json);
      return json;
    },
  };

  const fail = (reason) => {
    window.__i18nHook = reason;
    console.warn('[zh] 攔截失敗，遊戲維持原版：', reason);
  };

  const read = (url) => {
    const xhr = new XMLHttpRequest();
    xhr.open('GET', url, false); // 必須同步，晚一步遊戲就載入原版了
    xhr.send();
    if (xhr.status !== 200) throw new Error(`${url} ${xhr.status}`);
    return xhr.responseText;
  };

  const patch = (source, find, replace) => {
    if (!source.includes(find)) throw new Error(`找不到要改的位置: ${find}`);
    return source.replace(find, replace);
  };

  try {
    // 從首頁找目前的檔名，雜湊變了也能用
    const path = read('/').match(/\/assets\/i18n-[\w-]+\.js/)[0];
    let code = read(path);
    code = code.replaceAll('"./', `"${location.origin}/assets/`);
    // 翻譯檔載入完、遊戲套用之前，先換成中文
    code = patch(code, 'ce[u]?.().catch(()=>{})]);', 'ce[u]?.().catch(()=>{}),window.__zh.ready]);window.__zh.apply(e,t,o);');
    // 道具檔抓回來之後換成中文
    code = patch(code, '.then(e=>e.ok?e.json():null)', '.then(e=>e.ok?e.json():null).then(j=>window.__zh.items(j))');

    const map = document.createElement('script');
    map.type = 'importmap';
    map.textContent = JSON.stringify({
      imports: { [location.origin + path]: URL.createObjectURL(new Blob([code], { type: 'text/javascript' })) },
    });
    const insert = () => {
      // 遊戲主程式已經在頁面上，代表注入太晚，import map 不會生效
      if (document.querySelector('script[type=module][src]')) return fail('注入太晚');
      (document.head || document.documentElement).appendChild(map);
      window.__i18nHook = 'ok';
    };
    if (document.documentElement) insert();
    else {
      // 連 <html> 都還沒建立時，等它一出現就插入
      new MutationObserver((_, o) => {
        if (!document.documentElement) return;
        o.disconnect();
        insert();
      }).observe(document, { childList: true });
    }
  } catch (e) {
    fail(e.message);
  }
})();
