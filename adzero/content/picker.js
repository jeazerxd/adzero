// AdZero öğe seçici: "Bu öğeyi gizle".
// Popup bunu etkin sekmenin üst çerçevesine shared/locales.js + shared/i18n.js ile birlikte enjekte eder.
//  - fareyle üzerine gelinen öğe vurgulanır, tıklanınca seçilir
//  - alttaki çubuktan Daha geniş / Daha dar / Gizle / İptal
//  - Gizle: sağlam bir CSS seçici üretir, chrome.storage.local.customHides[host] içine kaydeder
// Tüm arayüz kapalı bir shadow root içinde; sayfaya görünen adlarda "adzero" geçmez.
(() => {
  const KEY = '__azPicker';

  // Yeniden enjekte edildiyse eski seçiciyi kapat (iki seçici aynı anda çalışmasın).
  const old = window[KEY];
  if (old && typeof old.stop === 'function') { try { old.stop(); } catch { /* yok say */ } }

  const api = { stop() { api.dead = true; }, dead: false };
  window[KEY] = api;

  // i18n.js yüklenemediyse anahtarın kendisini göster.
  const tr = (key, vars = {}) => {
    try { if (typeof t === 'function') return t(key, vars); } catch { /* yok say */ }
    return String(key).replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
  };
  const isRtl = () => {
    try { return typeof AZ_RTL !== 'undefined' && AZ_RTL.includes(AZ_LANG); } catch { return false; }
  };

  try {
    chrome.storage.local.get({ lang: 'auto' }, (s) => {
      try { if (typeof azSetLang === 'function') azSetLang(azResolveLang(s && s.lang)); } catch { /* yok say */ }
      if (!api.dead && window[KEY] === api) start();
    });
  } catch {
    start(); // eklenti bağlamı yoksa varsayılan dille devam et
  }

  // ---------- Seçici üretimi ----------

  // Üretilmiş (her derlemede değişen) görünen ad mı? Hash, çok rakam, css-module, styled-components…
  function looksRandom(name) {
    if (!name || name.length > 40) return true;
    if (/^\d/.test(name)) return true;
    if (/\d{5,}/.test(name)) return true;
    const digits = (name.match(/\d/g) || []).length;
    if (digits >= 3 && digits / name.length > 0.3) return true;
    if (/^_/.test(name) && /\d/.test(name)) return true; // _abc123
    if (/^(css|sc|jsx|emotion|styled|svelte|astro|tw)-[a-z0-9]{4,}$/i.test(name)) return true;
    if (/__[a-zA-Z0-9-]{5,}$/.test(name) && /\d/.test(name.split('__').pop())) return true; // Module__x7Yz9
    for (const seg of name.split(/[-_]+/)) {
      if (seg.length < 5) continue;
      if (/\d+x\d+/.test(seg)) continue; // 300x250 gibi boyutlar anlamlıdır
      if (/\d/.test(seg) && /[a-z]/i.test(seg) && !/^[a-z]+\d{1,2}$/i.test(seg)) return true; // a8f3k2
      if (/[a-z][A-Z].*[a-z][A-Z].*[a-z][A-Z]/.test(seg) && !/^[a-z]+([A-Z][a-z]+)+$/.test(seg)) return true; // xYzAbQ
    }
    return false;
  }
  // Fareyle/tıklamayla değişen durum sınıfları seçiciye girmesin.
  const STATE_CLASS = /^(is-|has-)?(active|hover|hovered|focus|focused|selected|open|opened|visible|show|shown|loaded|loading|current|expanded|collapsed)$/i;

  const esc = (s) => (window.CSS && CSS.escape ? CSS.escape(s) : s.replace(/[^\w-]/g, '\\$&'));

  function safeAll(sel) {
    try { return document.querySelectorAll(sel); } catch { return null; }
  }
  const matchesOnly = (sel, el) => {
    const m = safeAll(sel);
    return !!m && m.length === 1 && m[0] === el;
  };
  const goodId = (el) => el.id && !looksRandom(el.id) && (safeAll('#' + esc(el.id)) || []).length === 1;

  function segment(el) {
    let s = esc(el.localName);
    const classes = [...el.classList].filter((c) => !looksRandom(c) && !STATE_CLASS.test(c)).slice(0, 3);
    for (const c of classes) s += '.' + esc(c);
    return s;
  }
  function nthOfType(el) {
    const p = el.parentElement;
    if (!p) return '';
    const same = [...p.children].filter((c) => c.localName === el.localName);
    return same.length > 1 ? `:nth-of-type(${same.indexOf(el) + 1})` : '';
  }

  // Önce #id, sonra etiket+sınıf; gerekirse :nth-of-type ve atalar eklenir.
  function buildSelector(el) {
    if (goodId(el)) return '#' + esc(el.id);
    const chain = [];
    let node = el;
    while (node && node.nodeType === 1 && node !== document.documentElement) {
      // Benzersiz ve kalıcı id'li bir ata bulunduysa zinciri ona bağla.
      if (node !== el && goodId(node)) {
        chain.unshift('#' + esc(node.id));
        const sel = chain.join(' > ');
        if (matchesOnly(sel, el)) return sel;
        chain.shift();
      }
      const seg = segment(node);
      chain.unshift(seg);
      let sel = chain.join(' > ');
      if (matchesOnly(sel, el)) return sel;
      const nth = nthOfType(node);
      if (nth) {
        chain[0] = seg + nth;
        sel = chain.join(' > ');
        if (matchesOnly(sel, el)) return sel;
      }
      node = node.parentElement;
    }
    const sel = chain.join(' > ');
    return matchesOnly(sel, el) ? sel : null;
  }
  function validSelector(sel, el) {
    if (!sel) return false;
    try {
      if (window.CSS && CSS.supports && !CSS.supports(`selector(${sel})`)) return false;
      const m = document.querySelectorAll(sel);
      return [...m].includes(el);
    } catch { return false; }
  }

  // ---------- Kaydetme ve gizleme ----------

  const siteHost = () => location.hostname.replace(/^www\./, '');
  const MAX_PER_HOST = 200;

  function save(sel) {
    return new Promise((resolve) => {
      try {
        chrome.storage.local.get({ customHides: {} }, (s) => {
          const all = s && s.customHides && typeof s.customHides === 'object' ? s.customHides : {};
          const host = siteHost();
          let list = Array.isArray(all[host]) ? all[host].filter((x) => typeof x === 'string') : [];
          list = list.filter((x) => x !== sel);
          list.push(sel);
          if (list.length > MAX_PER_HOST) list = list.slice(-MAX_PER_HOST); // en eskiler düşer
          all[host] = list;
          chrome.storage.local.set({ customHides: all }, () => resolve(true));
        });
      } catch { resolve(false); }
    });
  }

  // Gizleme kuralları bu betiğe ait tek bir <style> içinde toplanır.
  function applyHide(sel) {
    let st = window.__azPickerHideStyle;
    if (!st || !st.isConnected) {
      st = document.createElement('style');
      (document.head || document.documentElement).appendChild(st);
      window.__azPickerHideStyle = st;
    }
    st.textContent += `${sel}{display:none!important}\n`;
  }

  // ---------- Arayüz ----------

  const CSS_TEXT = `
    /* Gölge ağacındaki !important, sayfanın (satır içi dahil) tüm kurallarını yener. */
    :host { all: initial !important; position: fixed !important; top: 0 !important; left: 0 !important;
      width: 0 !important; height: 0 !important; display: block !important; visibility: visible !important;
      opacity: 1 !important; z-index: 2147483647 !important; pointer-events: auto !important; }
    * { box-sizing: border-box; }
    .ov { position: fixed; inset: 0; cursor: crosshair; background: transparent; pointer-events: auto; }
    .box { position: fixed; display: none; pointer-events: none; border: 2px solid #2f7bf6;
      background: rgba(47,123,246,.14); border-radius: 2px; transition: background .08s; }
    .box.sel { border-color: #e63946; background: rgba(230,57,70,.28);
      box-shadow: 0 0 0 99999px rgba(0,0,0,.28); }
    .lbl { position: absolute; left: -2px; bottom: 100%; margin-bottom: 3px; white-space: nowrap;
      font: 600 11px/1.5 system-ui, -apple-system, "Segoe UI", sans-serif; color: #fff;
      background: #2f7bf6; padding: 1px 6px; border-radius: 3px; max-width: 70vw;
      overflow: hidden; text-overflow: ellipsis; }
    .box.sel .lbl { background: #e63946; }
    .box.in .lbl { bottom: auto; top: 0; margin: 2px; }
    .bar { position: fixed; left: 50%; bottom: 16px; transform: translateX(-50%);
      max-width: calc(100vw - 32px); min-width: 260px; display: flex; flex-wrap: wrap; align-items: center;
      gap: 8px 12px; padding: 10px 12px; border-radius: 12px; background: #1c1c20; color: #f4f4f5;
      border: 1px solid #2a2a30; box-shadow: 0 8px 30px rgba(0,0,0,.45); cursor: default;
      font: 13px/1.4 system-ui, -apple-system, "Segoe UI", sans-serif; pointer-events: auto; }
    .txt { display: flex; flex-direction: column; min-width: 0; flex: 1 1 200px; }
    .ttl { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .hint { color: #9a9aa3; font-size: 12px; }
    .btns { display: flex; gap: 6px; flex-wrap: wrap; }
    .b { font: 600 12px/1 system-ui, -apple-system, "Segoe UI", sans-serif; padding: 8px 11px;
      border-radius: 8px; border: 1px solid #3a3a42; background: #24242a; color: #f4f4f5; cursor: pointer;
      user-select: none; }
    .b:hover { background: #2e2e36; }
    .b.pri { background: #e63946; border-color: #e63946; color: #fff; }
    .b.pri:hover { background: #c92f3b; }
    .b.off { opacity: .4; cursor: default; }
    .b[hidden] { display: none; }
    .toast { position: fixed; left: 50%; bottom: 24px; transform: translateX(-50%); padding: 10px 16px;
      border-radius: 10px; background: #16a34a; color: #fff; box-shadow: 0 8px 30px rgba(0,0,0,.35);
      font: 600 13px/1.4 system-ui, -apple-system, "Segoe UI", sans-serif; opacity: 1;
      transition: opacity .4s ease; pointer-events: none; }
    .toast.out { opacity: 0; }
  `;

  function randomTag() {
    let s = '';
    for (let i = 0; i < 6; i++) s += String.fromCharCode(97 + Math.floor(Math.random() * 26));
    return `x-${s}`;
  }
  function mk(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  }

  function start() {
    const host = document.createElement(randomTag());
    host.style.cssText = 'all:initial!important;position:fixed!important;top:0!important;left:0!important;'
      + 'width:0!important;height:0!important;margin:0!important;padding:0!important;border:0!important;'
      + 'display:block!important;visibility:visible!important;opacity:1!important;transform:none!important;'
      + 'filter:none!important;clip-path:none!important;contain:none!important;overflow:visible!important;'
      + 'z-index:2147483647!important;pointer-events:auto!important;';
    const root = host.attachShadow({ mode: 'closed' });
    try {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(CSS_TEXT);
      root.adoptedStyleSheets = [sheet];
    } catch {
      root.appendChild(mk('style', '', CSS_TEXT));
    }

    const ov = mk('div', 'ov');
    const box = mk('div', 'box');
    const lbl = mk('div', 'lbl');
    box.appendChild(lbl);
    const bar = mk('div', 'bar');
    bar.dir = isRtl() ? 'rtl' : 'ltr';
    const txt = mk('div', 'txt');
    const ttl = mk('div', 'ttl', tr('picker_hint'));
    const hint = mk('div', 'hint', tr('picker_hint'));
    hint.hidden = true;
    txt.append(ttl, hint);
    const btns = mk('div', 'btns');
    const bWider = mk('div', 'b', tr('picker_wider'));
    const bNarrower = mk('div', 'b', tr('picker_narrower'));
    const bHide = mk('div', 'b pri', tr('picker_hide'));
    const bCancel = mk('div', 'b', tr('picker_cancel'));
    for (const b of [bWider, bNarrower, bHide, bCancel]) b.setAttribute('role', 'button');
    btns.append(bWider, bNarrower, bHide, bCancel);
    bar.append(txt, btns);
    root.append(ov, box, bar);
    document.documentElement.appendChild(host);

    let phase = 'hover'; // 'hover' | 'chosen' | 'done'
    let hovered = null; // fare altındaki öğe
    let path = []; // [tıklanan, ebeveyn, ...]
    let idx = 0; // path içindeki seçili kademe
    let raf = 0;

    const current = () => (phase === 'chosen' ? path[idx] : hovered);
    const pickable = (el) => el && el.nodeType === 1 && el !== host
      && el !== document.documentElement && el !== document.body && el.isConnected;

    function describe(el) {
      let s = el.localName;
      if (el.id && !looksRandom(el.id)) s += '#' + el.id;
      else {
        const c = [...el.classList].find((x) => !looksRandom(x));
        if (c) s += '.' + c;
      }
      const r = el.getBoundingClientRect();
      return `${s}  ${Math.round(r.width)}×${Math.round(r.height)}`;
    }

    function render() {
      const el = current();
      if (!el || !el.isConnected) { box.style.display = 'none'; return; }
      const r = el.getBoundingClientRect();
      box.style.display = 'block';
      box.style.left = `${r.left - 2}px`;
      box.style.top = `${r.top - 2}px`;
      box.style.width = `${r.width + 4}px`;
      box.style.height = `${r.height + 4}px`;
      box.classList.toggle('sel', phase === 'chosen');
      box.classList.toggle('in', r.top < 22);
      lbl.textContent = describe(el);
    }
    function loop() {
      render();
      raf = requestAnimationFrame(loop);
    }

    function updateBar() {
      const chosen = phase === 'chosen';
      ttl.textContent = chosen ? tr('picker_selected', { name: describe(path[idx]) }) : tr('picker_hint');
      hint.hidden = !chosen;
      bWider.hidden = bNarrower.hidden = bHide.hidden = !chosen;
      bWider.classList.toggle('off', !chosen || !pickable(path[idx] && path[idx].parentElement));
      bNarrower.classList.toggle('off', !chosen || idx === 0);
    }

    // Sayfa öğesini nokta altından bul (kendi arayüzümüzü atla). Kaplama iframe'leri de yakalar.
    function elementAt(x, y) {
      for (const el of document.elementsFromPoint(x, y)) {
        if (el === host) continue;
        return pickable(el) ? el : null;
      }
      return null;
    }

    function select(el) {
      if (!pickable(el)) return;
      path = [];
      for (let n = el; pickable(n); n = n.parentElement) path.push(n);
      idx = 0;
      phase = 'chosen';
      updateBar();
      render();
    }
    function wider() {
      if (phase !== 'chosen' || idx >= path.length - 1) return;
      idx++;
      updateBar();
      render();
    }
    function narrower() {
      if (phase !== 'chosen' || idx === 0) return;
      idx--;
      updateBar();
      render();
    }

    async function hide() {
      if (phase !== 'chosen') return;
      const el = path[idx];
      if (!el || !el.isConnected) { cancel(); return; }
      let sel = buildSelector(el);
      if (!validSelector(sel, el)) sel = null;
      phase = 'done';
      teardown(false);
      if (sel) {
        applyHide(sel);
        await save(sel);
        api.lastSelector = sel;
        toast(tr('picker_saved'));
      } else {
        // Güvenilir seçici yoksa yalnızca bu sayfada gizle (kaydetme).
        el.style.setProperty('display', 'none', 'important');
        removeHost();
      }
    }
    function cancel() {
      phase = 'done';
      teardown(true);
    }

    function toast(text) {
      const tEl = mk('div', 'toast', text);
      tEl.dir = isRtl() ? 'rtl' : 'ltr';
      root.appendChild(tEl);
      setTimeout(() => tEl.classList.add('out'), 1400);
      setTimeout(removeHost, 1900);
    }
    function removeHost() {
      host.remove();
      if (window[KEY] === api) delete window[KEY];
    }

    // Sayfanın kendi dinleyicileri tetiklenmesin: tüm fare/klavye olayları pencerede, yakalama evresinde.
    const MOUSE = ['mousedown', 'mouseup', 'click', 'dblclick', 'auxclick', 'contextmenu',
      'pointerdown', 'pointerup', 'pointermove', 'mousemove', 'mouseover', 'mouseout',
      'pointerover', 'pointerout', 'touchstart', 'touchend', 'touchmove'];
    const inRect = (el, x, y) => {
      const r = el.getBoundingClientRect();
      return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
    };
    function onMouse(e) {
      if (phase === 'done') return;
      const x = e.clientX, y = e.clientY;
      const hasPoint = typeof x === 'number' && !(e.type.startsWith('touch'));
      const overBar = hasPoint && inRect(bar, x, y);
      e.stopImmediatePropagation();
      if (e.type !== 'pointermove' && e.type !== 'mousemove' && e.cancelable) e.preventDefault();
      if (!hasPoint) return;
      if (e.type === 'mousemove') {
        if (phase === 'hover' && !overBar) {
          const el = elementAt(x, y);
          if (el !== hovered) { hovered = el; render(); }
        }
        return;
      }
      if (e.type !== 'click' || e.button !== 0) return;
      if (overBar) {
        const btn = [bWider, bNarrower, bHide, bCancel].find((b) => !b.hidden && inRect(b, x, y));
        if (btn === bWider) wider();
        else if (btn === bNarrower) narrower();
        else if (btn === bHide) hide();
        else if (btn === bCancel) cancel();
        return;
      }
      select(elementAt(x, y)); // seçiliyken başka bir öğeye tıklamak seçimi değiştirir
    }
    function onKey(e) {
      if (phase === 'done') return;
      const k = e.key;
      let handled = true;
      if (k === 'Escape') { if (e.type === 'keydown') cancel(); }
      else if (k === 'Enter' && phase === 'chosen') { if (e.type === 'keydown') hide(); }
      else if (k === 'ArrowUp' && phase === 'chosen') { if (e.type === 'keydown') wider(); }
      else if (k === 'ArrowDown' && phase === 'chosen') { if (e.type === 'keydown') narrower(); }
      else handled = false;
      if (handled) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    }
    const opts = { capture: true, passive: false };
    for (const type of MOUSE) window.addEventListener(type, onMouse, opts);
    for (const type of ['keydown', 'keyup', 'keypress']) window.addEventListener(type, onKey, opts);

    function teardown(removeAll) {
      cancelAnimationFrame(raf);
      for (const type of MOUSE) window.removeEventListener(type, onMouse, opts);
      for (const type of ['keydown', 'keyup', 'keypress']) window.removeEventListener(type, onKey, opts);
      ov.remove();
      box.remove();
      bar.remove();
      if (removeAll) removeHost();
    }

    api.stop = () => {
      api.dead = true;
      phase = 'done';
      teardown(true);
    };
    // Test/teşhis için iç durum (sayfa bu dünyayı göremez).
    api.state = () => {
      const r = (el) => { const b = el.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2, hidden: el.hidden }; };
      return { phase, idx, depth: path.length, current: current(), box: box.isConnected && box.style.display !== 'none',
        title: ttl.textContent, buttons: bar.isConnected ? { wider: r(bWider), narrower: r(bNarrower), hide: r(bHide), cancel: r(bCancel) } : null };
    };
    api.host = host;

    updateBar();
    loop();
  }
})();
