// AdZero: YouTube sayfasının kendi dünyasında (MAIN world) çalışır.
// Oynatıcı verisindeki reklam bilgisini ve "reklam engelleyiciler yasak" uyarısını,
// YouTube onları görmeden siler.
// Gizli çalışır: sayfaya global değişken bırakmaz; değiştirilen fonksiyonlar
// Proxy ile sarıldığı için toString() hâlâ "[native code]" döndürür.
(() => {
  const AD_KEYS = ['adPlacements', 'adSlots', 'playerAds'];
  const ENFORCEMENT = 'enforcementMessageViewModel';
  const STRIPPED_EVENT = 'zqpr'; // youtube-ui.js ile aynı olmalı

  function pruneAds(o) {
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

  // Uyarı, verinin derinlerinde bir "enforcementMessageViewModel" anahtarı olarak gelir.
  function pruneEnforcement(o, depth = 0) {
    if (!o || typeof o !== 'object' || depth > 14) return;
    if (Array.isArray(o)) {
      for (const x of o) pruneEnforcement(x, depth + 1);
      return;
    }
    for (const k of Object.keys(o)) {
      if (k === ENFORCEMENT) delete o[k];
      else if (o[k] && typeof o[k] === 'object') pruneEnforcement(o[k], depth + 1);
    }
  }

  function prune(data, deep) {
    if (!data || typeof data !== 'object') return data;
    const items = Array.isArray(data) ? (data.length <= 20 ? data : []) : [data];
    let hit = false;
    for (const item of items) {
      if (!item || typeof item !== 'object') continue;
      if (pruneAds(item)) hit = true;
      if (pruneAds(item.playerResponse)) hit = true;
    }
    if (deep) pruneEnforcement(data);
    if (hit) window.dispatchEvent(new Event(STRIPPED_EVENT));
    return data;
  }

  // 0) Sarılan fonksiyonların toString() sonucu orijinaliyle birebir aynı kalsın
  //    (ör. "function parse() { [native code] }"), aksi halde site farkı görebilir.
  const nativeToString = Function.prototype.toString;
  const disguised = new WeakMap(); // proxy -> orijinal fonksiyon
  const disguise = (proxy, original) => { disguised.set(proxy, original); return proxy; };
  Function.prototype.toString = disguise(new Proxy(nativeToString, {
    apply(target, thisArg, args) {
      return Reflect.apply(target, disguised.get(thisArg) || thisArg, args);
    },
  }), nativeToString);

  // 1) JSON.parse ile okunan veriler (YouTube API cevapları dahil)
  const nativeParse = JSON.parse;
  JSON.parse = disguise(new Proxy(nativeParse, {
    apply(target, thisArg, args) {
      const result = Reflect.apply(target, thisArg, args);
      try {
        const text = args[0];
        prune(result, typeof text === 'string' && text.includes(ENFORCEMENT));
      } catch { /* yok say */ }
      return result;
    },
  }), nativeParse);

  // 2) fetch(...).json(): metni alıp yukarıdaki JSON.parse'tan geçir.
  const nativeText = Response.prototype.text;
  const nativeJson = Response.prototype.json;
  Response.prototype.json = disguise(new Proxy(nativeJson, {
    apply(target, thisArg) {
      return Reflect.apply(nativeText, thisArg, []).then((text) => JSON.parse(text));
    },
  }), nativeJson);

  // 3) Sayfa ilk açılırken HTML'e gömülü gelen veriler
  for (const name of ['ytInitialPlayerResponse', 'ytInitialData']) {
    let value;
    try {
      Object.defineProperty(window, name, {
        configurable: true,
        enumerable: true,
        get: () => value,
        set: (v) => { value = prune(v, true); },
      });
    } catch { /* yok say */ }
  }
})();
