// AdZero (tüm siteler):
//  - gizleme stillerini arka plandan ister (EasyList + kendi listemiz + "Bu öğeyi gizle")
//    Stiller sayfaya <style> olarak değil, tarayıcı seviyesinde eklenir: site göremez.
//  - engellenen reklam görsel/çerçevelerinin bıraktığı boş alanları kapatır
//  - gizlenen reklam kutularını sayar
// ADZERO_BLOCKLIST, content/blocklist.js'ten gelir (aynı script ortamı).
(() => {
  const AD_ENTRIES = ADZERO_BLOCKLIST.ads.map((e) => {
    const i = e.indexOf('/');
    return { host: i < 0 ? e : e.slice(0, i), path: i < 0 ? '' : e.slice(i) };
  });
  function isAdUrl(url) {
    let u;
    try { u = new URL(url, location.href); } catch { return false; }
    const h = u.hostname;
    return AD_ENTRIES.some(({ host, path }) => (h === host || h.endsWith('.' + host)) && (!path || u.pathname.startsWith(path)));
  }

  function topHost() {
    try {
      return window.top.location.hostname;
    } catch {
      const origins = location.ancestorOrigins;
      if (origins && origins.length) {
        try { return new URL(origins[origins.length - 1]).hostname; } catch { /* yok say */ }
      }
      return location.hostname;
    }
  }

  if (!/^https?:$/.test(location.protocol)) return;

  let active = false;

  // Engellenen reklam görseli/çerçevesi yerinde boş kutu bırakmasın.
  // (Sayfaya sınıf ya da stil etiketi eklemeden, öğenin kendi stiliyle gizlenir.)
  window.addEventListener('error', (e) => {
    const el = e.target;
    if (!active || !(el instanceof Element) || (el.tagName !== 'IMG' && el.tagName !== 'IFRAME')) return;
    if (isAdUrl(el.src)) el.style.setProperty('display', 'none', 'important');
  }, true);

  chrome.runtime.sendMessage({ type: 'cosmetic', host: location.hostname, topHost: topHost() }, (res) => {
    void chrome.runtime.lastError;
    if (!res?.active) return;
    active = true;

    // Sayaç için geçerli seçicileri ayıkla (geçersiz biri tüm sorguyu bozmasın).
    const selectors = (res.count || []).filter((sel) => {
      try { document.querySelector(sel); return true; } catch { return false; }
    });
    if (!selectors.length) return;
    const joined = selectors.join(',');

    const seen = new WeakSet();
    let timer = null;
    function count() {
      timer = null;
      let n = 0;
      for (const el of document.querySelectorAll(joined)) {
        // İç içe eşleşmeleri tek reklam say.
        if (seen.has(el) || (el.parentElement && el.parentElement.closest(joined))) continue;
        seen.add(el);
        n++;
      }
      if (n > 0) try { chrome.runtime.sendMessage({ type: 'count', kind: 'cosmetic', n }); } catch { /* eklenti yenilendi */ }
    }
    const schedule = () => { if (!timer) timer = setTimeout(count, 1000); };
    new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
    schedule();
  });
})();
