// Otomatik üretildi: tools/build-youtube.mjs (klasik yöntem). Elle düzenleme, youtube-main.js'i düzenle.
// AdZero: YouTube sayfasının kendi dünyasında (MAIN world) çalışır.
//  - Ana sayfa / arama / yan önerilerdeki reklam kartlarını, YouTube onları çizmeden
//    verinin içinden siler. Böylece reklamın yerinde boş kutu kalmaz.
//  - "Reklam engelleyiciler YouTube'da yasak" uyarısını veriden siler.
//
// İki yöntem (Ayarlar → YouTube reklam yöntemi):
//  - Klasik (varsayılan, PRUNE_PLAYER = true): oynatıcının reklam alanlarını (adPlacements,
//    adSlots, playerAds) da siler; reklam hiç başlamaz. Bu dosyanın klasik kopyası
//    youtube-main-prune.js'dir (tools/build-youtube.mjs üretir, elle düzenleme).
//  - Oynatıcıda atla (PRUNE_PLAYER = false): oynatıcı verisine dokunmaz; reklam oynatıcıda
//    sessize alınıp perdeyle gizlenir ve atlanır (youtube-ui.js). Temiz tarayıcıyla yapılan
//    ölçümlerde klasik yöntem bazı videolarda YouTube'un 5-14 sn bekletmesine yol açmıştı.
//
// Gizli çalışır: sayfaya global değişken bırakmaz; değiştirilen fonksiyonların
// toString() çıktısı orijinaliyle aynıdır.
(() => {
  const ENFORCEMENT = 'enforcementMessageViewModel';
  const STRIPPED_EVENT = 'zqpr'; // youtube-ui.js ile aynı olmalı
  const PRUNE_PLAYER = true;
  const PLAYER_AD_KEYS = new Set(['adPlacements', 'adSlots', 'playerAds']);
  const QUICK_PLAYER = /"(?:adPlacements|adSlots|playerAds)"/;
  const FEED_AD_KEYS = new Set([
    'adSlotRenderer', 'inFeedAdLayoutRenderer', 'promotedSparklesWebRenderer', 'searchPyvRenderer',
    'promotedVideoRenderer', 'compactPromotedVideoRenderer', 'displayAdRenderer', 'bannerPromoRenderer',
    'statementBannerRenderer', 'actionCompanionAdRenderer', 'playerLegacyDesktopWatchAdsRenderer',
  ]);
  // Metinde bunlardan biri yoksa veriyi hiç gezmeye gerek yok (hızlı ön kontrol).
  const QUICK = /adSlotRenderer|inFeedAdLayoutRenderer|promotedSparklesWebRenderer|searchPyvRenderer|PromotedVideoRenderer|promotedVideoRenderer|displayAdRenderer|bannerPromoRenderer|statementBannerRenderer|actionCompanionAdRenderer|playerLegacyDesktopWatchAdsRenderer|enforcementMessageViewModel/;

  // Liste öğesi bir reklam kartı mı? (ör. { richItemRenderer: { content: { adSlotRenderer } } })
  function isAdItem(x) {
    if (!x || typeof x !== 'object' || Array.isArray(x)) return false;
    for (const k in x) {
      if (FEED_AD_KEYS.has(k)) return true;
      const inner = x[k] && x[k].content;
      if ((k === 'richItemRenderer' || k === 'richSectionRenderer') && inner && typeof inner === 'object') {
        for (const k2 in inner) if (FEED_AD_KEYS.has(k2)) return true;
      }
    }
    return false;
  }

  // Veriyi gez: reklam kartlarını ve uyarıyı sil. feed=false iken (oynatıcı verisi)
  // sadece uyarı silinir. Oynatıcının reklam alanlarına hiç girilmez.
  function clean(root, feed) {
    let removed = 0;
    const stack = [[root, feed, 0]];
    while (stack.length) {
      const [o, f, depth] = stack.pop();
      if (depth > 64) continue;
      if (Array.isArray(o)) {
        if (f) {
          for (let i = o.length - 1; i >= 0; i--) {
            if (isAdItem(o[i])) { o.splice(i, 1); removed++; }
          }
        }
        for (const x of o) if (x && typeof x === 'object') stack.push([x, f, depth + 1]);
        continue;
      }
      for (const k of Object.keys(o)) {
        if (PLAYER_AD_KEYS.has(k)) {
          if (PRUNE_PLAYER) {
            if (Array.isArray(o[k]) && o[k].length) removed++;
            delete o[k];
          }
          continue;
        }
        if (k === ENFORCEMENT) { delete o[k]; continue; }
        const v = o[k];
        if (!v || typeof v !== 'object') continue;
        if (f && !Array.isArray(v) && FEED_AD_KEYS.has(k)) { delete o[k]; removed++; continue; }
        stack.push([v, f && k !== 'playerResponse', depth + 1]);
      }
    }
    return removed;
  }

  function prune(data, feed) {
    if (!data || typeof data !== 'object') return data;
    // Oynatıcı cevabı (playabilityStatus içerir) akış verisi değildir.
    const removed = clean(data, feed && !('playabilityStatus' in data));
    for (let i = 0; i < Math.min(removed, 20); i++) window.dispatchEvent(new Event(STRIPPED_EVENT));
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
        if (typeof text === 'string' && text.length > 200
          && (QUICK.test(text) || (PRUNE_PLAYER && QUICK_PLAYER.test(text)))) prune(result, true);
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
  for (const [name, feed] of [['ytInitialPlayerResponse', false], ['ytInitialData', true]]) {
    let value;
    try {
      Object.defineProperty(window, name, {
        configurable: true,
        enumerable: true,
        get: () => value,
        set: (v) => { value = prune(v, feed); },
      });
    } catch { /* yok say */ }
  }
})();
