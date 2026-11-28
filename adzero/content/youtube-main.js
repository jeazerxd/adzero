// AdZero: YouTube sayfasının kendi dünyasında (MAIN world) çalışır.
// Oynatıcı verisindeki reklam bilgisini, oynatıcı onu görmeden siler.
(() => {
  if (window.__adzeroYT) return;
  window.__adzeroYT = true;

  const AD_KEYS = ['adPlacements', 'adSlots', 'playerAds'];

  function pruneOne(o) {
    if (!o || typeof o !== 'object') return false;
    let hit = false;
    for (const k of AD_KEYS) {
      if (k in o) {
        if (Array.isArray(o[k]) && o[k].length) hit = true;
        delete o[k];
      }
    }
    return hit;
  }

  function prune(data) {
    if (!data || typeof data !== 'object') return data;
    const items = Array.isArray(data) ? (data.length <= 20 ? data : []) : [data];
    let hit = false;
    for (const item of items) {
      if (!item || typeof item !== 'object') continue;
      if (pruneOne(item)) hit = true;
      if (pruneOne(item.playerResponse)) hit = true;
    }
    if (hit) window.dispatchEvent(new CustomEvent('adzero:yt-stripped'));
    return data;
  }

  // 1) JSON.parse ile okunan oynatıcı verisi
  JSON.parse = new Proxy(JSON.parse, {
    apply(target, thisArg, args) {
      const result = Reflect.apply(target, thisArg, args);
      try { prune(result); } catch { /* yok say */ }
      return result;
    },
  });

  // 2) fetch(...).json() ile okunan oynatıcı verisi (/youtubei/v1/player)
  Response.prototype.json = new Proxy(Response.prototype.json, {
    apply(target, thisArg, args) {
      return Reflect.apply(target, thisArg, args).then((result) => {
        try { prune(result); } catch { /* yok say */ }
        return result;
      });
    },
  });

  // 3) Sayfa ilk açılırken HTML'e gömülü gelen oynatıcı verisi
  let initial;
  try {
    Object.defineProperty(window, 'ytInitialPlayerResponse', {
      configurable: true,
      get: () => initial,
      set: (v) => { initial = prune(v); },
    });
  } catch { /* yok say */ }
})();
