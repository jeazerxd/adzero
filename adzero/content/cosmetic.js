// AdZero (tüm siteler):
//  - reklam kutularını gizler
//  - engellenen reklam iframe/görsellerinin bıraktığı boş alanları kapatır
//  - engellenenleri "reklam" ve "takipçi" olarak ayrı sayar
// ADZERO_BLOCKLIST, content/blocklist.js'ten gelir (aynı script ortamı).
(() => {
  if (window.__adzeroCosmetic) return;
  window.__adzeroCosmetic = true;

  const SELECTORS = [
    'ins.adsbygoogle',
    '.adsbygoogle',
    '[id^="google_ads_iframe"]',
    'iframe[id^="google_ads_"]',
    '[id^="div-gpt-ad"]',
    '[id^="gpt-ad-"]',
    '[data-google-query-id]',
    '[id^="taboola-"]',
    '.trc_related_container',
    '.OUTBRAIN',
    '.ob-widget',
    'amp-ad',
    'amp-embed[type="taboola"]',
    'amp-embed[type="outbrain"]',
  ];
  // Reklam sunucusundan yüklenen iframe'ler de reklamdır: gizle (boş kutu kalmasın).
  const AD_HOSTS = ADZERO_BLOCKLIST.ads.filter((e) => !e.includes('/'));
  const FRAME_SELECTORS = AD_HOSTS.map((h) => `iframe[src*="${h}"]`);
  const JOINED = [...SELECTORS, ...FRAME_SELECTORS].join(',');

  // Adresin hangi listeye girdiğini bul: 'ads' | 'trackers' | null
  const ENTRIES = Object.entries(ADZERO_BLOCKLIST).flatMap(([cat, list]) =>
    list.map((e) => {
      const i = e.indexOf('/');
      return { cat, host: i < 0 ? e : e.slice(0, i), path: i < 0 ? '' : e.slice(i) };
    }));
  function classify(url) {
    let u;
    try { u = new URL(url, location.href); } catch { return null; }
    const h = u.hostname;
    for (const { cat, host, path } of ENTRIES) {
      if ((h === host || h.endsWith('.' + host)) && (!path || u.pathname.startsWith(path))) return cat;
    }
    return null;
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
  const matchesHost = (host, entry) => host === entry || host.endsWith('.' + entry);

  chrome.storage.local.get({ enabled: true, trackers: true, allowlist: [] }, (s) => {
    if (!s.enabled) return;
    if (s.allowlist.some((e) => matchesHost(topHost(), e))) return;

    const style = document.createElement('style');
    style.id = 'adzero-cosmetic';
    style.textContent = `${JOINED}{display:none!important;visibility:hidden!important}
      .adzero-collapsed{display:none!important}`;
    (document.head || document.documentElement).appendChild(style);

    const send = (kind, n) => {
      if (n > 0) try { chrome.runtime.sendMessage({ type: 'count', kind, n }); } catch { /* eklenti yenilendi */ }
    };

    // 1) Engellenen reklam görseli/çerçevesi yerinde boş kutu bırakmasın.
    //    (Sayım tarayıcının engelleme kaydından yapılır, burada sadece gizlenir.)
    window.addEventListener('error', (e) => {
      const el = e.target;
      if (!(el instanceof Element) || (el.tagName !== 'IMG' && el.tagName !== 'IFRAME')) return;
      if (classify(el.src) === 'ads') el.classList.add('adzero-collapsed');
    }, true);

    // 2) Gizlenen reklam kutuları: her birini bir kez say.
    const seen = new WeakSet();
    let timer = null;
    function count() {
      timer = null;
      let n = 0;
      for (const el of document.querySelectorAll(JOINED)) {
        if (seen.has(el) || (el.parentElement && el.parentElement.closest(JOINED))) continue;
        seen.add(el);
        n++;
      }
      send('cosmetic', n);
    }
    const schedule = () => { if (!timer) timer = setTimeout(count, 800); };
    new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
    schedule();
  });
})();
