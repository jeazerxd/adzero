// AdZero (YouTube sayfası):
//  - reklam kutularını gizler, kaçan video reklamlarını sessize alıp geçer
//  - "Reklam engelleyiciler yasak" uyarısını kapatır, videoyu devam ettirir
//  - Sponsor atlama (SponsorBlock verisiyle, varsayılan kapalı)
//  - Dislike sayısını gösterir (Return YouTube Dislike verisiyle, varsayılan açık)
//  - Odak modu: Shorts / yorumlar / video sonu / ana sayfa akışı gizleme
// Gizli çalışır: stiller sayfaya <style> ya da <html> özelliği olarak eklenmez,
// arka plan tarafından tarayıcı seviyesinde (kullanıcı stili) eklenir; sayfa göremez.
(() => {
  const DEFAULTS = {
    enabled: true, youtube: true, allowlist: [], pauses: {},
    sponsor: false, sponsorCats: ['sponsor', 'selfpromo', 'interaction'], dislikes: true,
    hideShorts: false, hideComments: false, hideEndscreen: false, hideHome: false,
    lang: 'auto',
  };
  // Metinler shared/locales.js + shared/i18n.js'ten (t fonksiyonu)
  const CATS = ['sponsor', 'selfpromo', 'interaction', 'intro', 'outro'];
  const catName = (c) => t(`cat_${CATS.includes(c) ? c : 'sponsor'}`);
  const isYouTube = (h) => h === 'youtube.com' || h.endsWith('.youtube.com');
  // Sayfaya eklediğimiz öğelerin sınıf adları (nötr, eklentiyi ele vermesin)
  const C = { dl: 'zq-dl', dlBtn: 'zq-dlb', toast: 'zq-t', show: 'zq-on', ov: 'zq-ov' };
  const STRIPPED_EVENT = 'zqpr'; // youtube-main.js ile aynı olmalı

  let s = null; // ayarlar
  const st = {
    videoId: null,
    segments: [], segVideo: null, skipped: new Set(),
    dislikes: null, dislikeVideo: null,
    inAd: false, saved: null,
  };

  const send = (msg) => new Promise((resolve) => {
    try { chrome.runtime.sendMessage(msg, (r) => { void chrome.runtime.lastError; resolve(r); }); }
    catch { resolve(undefined); } // eklenti yenilendi
  });
  const report = (kind, n = 1, extra = {}) => { send({ type: 'count', kind, n, ...extra }); };

  const ytPaused = () => {
    const now = Date.now();
    return s.allowlist.some(isYouTube) || Object.entries(s.pauses || {}).some(([h, u]) => u > now && isYouTube(h));
  };
  const adblockOn = () => s.enabled && s.youtube && !ytPaused();

  function currentVideoId() {
    if (location.pathname !== '/watch') return null;
    const v = new URLSearchParams(location.search).get('v');
    return v && /^[A-Za-z0-9_-]{11}$/.test(v) ? v : null;
  }

  // --- Stiller (arka plan aracılığıyla görünmez eklenir) --------------------
  const AD_CSS = `:is(#masthead-ad, #player-ads, ytd-ad-slot-renderer, ytd-in-feed-ad-layout-renderer,
    ytd-banner-promo-renderer, ytd-statement-banner-renderer, ytd-promoted-sparkles-web-renderer,
    ytd-promoted-video-renderer, ytd-compact-promoted-video-renderer, ytd-display-ad-renderer,
    ytd-action-companion-ad-renderer, ytd-companion-slot-renderer, ytd-player-legacy-desktop-watch-ads-renderer,
    ytd-search-pyv-renderer, ytd-rich-item-renderer:has(ytd-ad-slot-renderer),
    ytd-rich-section-renderer:has(ytd-statement-banner-renderer), .ytp-ad-overlay-container, .ytp-ad-overlay-slot,
    ytm-promoted-sparkles-web-renderer, ytm-companion-ad-renderer, ad-slot-renderer,
    ytd-enforcement-message-view-model, tp-yt-paper-dialog:has(ytd-enforcement-message-view-model)){display:none!important}
    body:has(ytd-enforcement-message-view-model) tp-yt-iron-overlay-backdrop{display:none!important}`;
  // Kullanıcı stilleri sitenin stillerine yenilir; !important olmayan her bildirimi güçlendir.
  const important = (css) => css.replace(/([^;{}]+:[^;{}!]+)(;|})/g, '$1!important$2');
  const UI_CSS = important(`.${C.dlBtn}{width:auto!important;padding:0 14px 0 12px!important}
    .${C.dl}{margin-inline-start:6px;font-size:14px;font-weight:500;line-height:1;white-space:nowrap}
    .${C.toast}{position:absolute;left:12px;bottom:64px;z-index:70;display:flex;align-items:center;gap:10px;
      padding:8px 10px 8px 12px;border-radius:10px;background:rgba(18,18,20,.92);color:#fff;
      font:500 13px/1.3 Roboto,Arial,sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.35);
      opacity:0;transform:translateY(6px);transition:opacity .2s,transform .2s;pointer-events:auto}
    .${C.toast}.${C.show}{opacity:1;transform:none}
    .${C.toast} b{color:#e63946}
    .${C.toast} button{border:0;border-radius:6px;padding:5px 9px;background:#3a3a42;color:#fff;font:inherit;font-weight:600;cursor:pointer}
    .${C.toast} button:hover{background:#4a4a54}
    .${C.ov}{position:absolute;inset:0;z-index:1000;display:flex;flex-direction:column;align-items:center;justify-content:center;
      gap:6px;padding:16px;background:#0f0f0f;color:#f1f1f1;font:500 15px/1.4 Roboto,Arial,sans-serif;text-align:center;pointer-events:none}
    .${C.ov} b{font-size:18px;font-weight:600}
    .${C.ov} span{opacity:.72;font-size:13px;font-variant-numeric:tabular-nums}`);
  const FOCUS_CSS = {
    hideShorts: `:is(ytd-reel-shelf-renderer, ytd-rich-shelf-renderer[is-shorts],
      ytd-rich-section-renderer:has(ytd-rich-shelf-renderer[is-shorts]),
      grid-shelf-view-model:has(a[href^="/shorts/"]), ytd-rich-item-renderer:has(a[href^="/shorts/"]),
      ytd-video-renderer:has(a[href^="/shorts/"]), ytd-grid-video-renderer:has(a[href^="/shorts/"]),
      ytd-guide-entry-renderer:has(a[title="Shorts"]), ytd-mini-guide-entry-renderer[aria-label="Shorts"],
      yt-chip-cloud-chip-renderer:has(yt-formatted-string[title="Shorts"])){display:none!important}`,
    hideComments: ':is(ytd-comments#comments, ytd-item-section-renderer#sections[section-identifier="comment-item-section"]){display:none!important}',
    hideEndscreen: ':is(.ytp-ce-element, .ytp-endscreen-content, .videowall-endscreen, .ytp-fullscreen-grid){display:none!important}',
    hideHome: () => `ytd-browse[page-subtype="home"] :is(#contents, #header, #chips-wrapper){display:none!important}
      ytd-browse[page-subtype="home"] #primary::before{content:${JSON.stringify(t('yt_home_hidden'))};
      display:block;margin:80px auto;max-width:420px;text-align:center;color:var(--yt-spec-text-secondary,#aaa);font:400 16px/1.5 Roboto,Arial,sans-serif}`,
  };

  const applied = new Map(); // ad -> css
  function setCss(name, css) {
    const prev = applied.get(name) || '';
    if (prev === (css || '')) return;
    if (prev) send({ type: 'removeCss', css: prev });
    if (css) send({ type: 'insertCss', css });
    if (css) applied.set(name, css); else applied.delete(name);
  }

  function syncStyles() {
    setCss('ui', s.enabled ? UI_CSS : '');
    setCss('ads', adblockOn() ? AD_CSS : '');
    for (const [key, css] of Object.entries(FOCUS_CSS)) {
      setCss(key, s.enabled && s[key] ? (typeof css === 'function' ? css() : css) : '');
    }
  }

  // --- Video reklamı yedek planı -----------------------------------------
  const SKIP_BTN = '.ytp-skip-ad-button, .ytp-ad-skip-button, .ytp-ad-skip-button-modern, .videoAdUiSkipButton';

  // Reklam süresince oynatıcının üstünü kapatan perde: reklam görünmez, ne olduğu yazar.
  // (YouTube reklam süresini sunucu tarafında zorunlu tuttuğu için bekleme tamamen
  // kaldırılamıyor; en azından reklam ya da boş siyah ekran yerine bu görünür.)
  function showCurtain(player) {
    let ov = player.querySelector(`.${C.ov}`);
    if (!ov) {
      ov = document.createElement('div');
      ov.className = C.ov;
      ov.append(document.createElement('b'), document.createElement('span'));
      player.appendChild(ov);
    }
    const secs = Math.max(0, Math.round((Date.now() - st.adStart) / 1000));
    ov.firstChild.textContent = t('yt_ad_hidden');
    const line = t('yt_ad_wait', { n: secs, count: secs });
    if (ov.lastChild.textContent !== line) ov.lastChild.textContent = line;
  }
  const hideCurtain = () => document.querySelectorAll(`.${C.ov}`).forEach((el) => el.remove());

  function handleAds(player, video) {
    const adShowing = !!(player && video && player.classList.contains('ad-showing'));
    if (adShowing && adblockOn()) {
      if (!st.inAd) {
        st.inAd = true;
        st.adStart = Date.now();
        st.saved = { muted: video.muted, rate: video.playbackRate };
        report('youtube');
      }
      showCurtain(player);
      video.muted = true;
      video.playbackRate = 16;
      // Sadece kısa reklam videolarını sona sar (asıl videoyu yanlışlıkla atlamamak için).
      const d = video.duration;
      if (Number.isFinite(d) && d > 0.5 && d < 300 && video.currentTime < d - 0.3) video.currentTime = d - 0.1;
      document.querySelectorAll(SKIP_BTN).forEach((b) => b.click());
    } else if (!adShowing && st.inAd) {
      st.inAd = false; // reklam bitti: perdeyi kaldır, ses ve hız ayarını geri ver
      hideCurtain();
      if (video && st.saved) {
        video.muted = st.saved.muted;
        video.playbackRate = st.saved.rate;
      }
      st.saved = null;
    }
  }

  // "Reklam engelleyiciler YouTube'da yasak" uyarısı: veriden ayıklanamadıysa
  // pencereyi kaldır ve duraklatılan videoyu devam ettir.
  function handleEnforcement(video) {
    const msg = document.querySelector('ytd-enforcement-message-view-model');
    if (!msg || !adblockOn()) return;
    const dialog = msg.closest('tp-yt-paper-dialog');
    (dialog || msg).remove();
    document.querySelectorAll('tp-yt-iron-overlay-backdrop').forEach((b) => b.remove());
    document.body.style.removeProperty('overflow');
    if (video && video.paused && !video.ended) video.play().catch(() => {});
  }

  // --- Sponsor atlama ----------------------------------------------------
  async function loadSegments(videoId) {
    st.segments = [];
    st.segVideo = null;
    st.skipped = new Set();
    if (!videoId || !s.enabled || !s.sponsor) return;
    const r = await send({ type: 'sponsor', videoId });
    if (st.videoId !== videoId) return; // bu arada başka videoya geçildi
    st.segments = r?.segments || [];
    st.segVideo = videoId;
  }

  let toastTimer = null;
  function showToast(seg, video) {
    const player = document.getElementById('movie_player');
    if (!player) return;
    let box = player.querySelector(`.${C.toast}`);
    if (!box) {
      box = document.createElement('div');
      box.className = C.toast;
      const label = document.createElement('span');
      const undo = document.createElement('button');
      undo.type = 'button';
      box.append(label, undo);
      player.appendChild(box);
    }
    const label = box.querySelector('span');
    label.textContent = '';
    const b = document.createElement('b');
    b.textContent = '⏭ ';
    label.append(b, t('yt_skipped', { cat: catName(seg.category), n: Math.round(seg.end - seg.start) }));
    const undo = box.querySelector('button');
    undo.textContent = t('yt_undo');
    undo.onclick = (e) => {
      e.stopPropagation();
      video.currentTime = seg.start;
      box.classList.remove(C.show);
    };
    requestAnimationFrame(() => box.classList.add(C.show));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => box.classList.remove(C.show), 5000);
  }

  function onTimeUpdate(e) {
    const video = e.currentTarget;
    if (!s.enabled || !s.sponsor || st.segVideo !== st.videoId || !st.segments.length) return;
    const player = document.getElementById('movie_player');
    if (player && player.classList.contains('ad-showing')) return;
    const now = video.currentTime;
    for (const seg of st.segments) {
      const key = `${seg.start}-${seg.end}`;
      if (now >= seg.start && now < seg.end - 0.3 && !st.skipped.has(key)) {
        st.skipped.add(key);
        video.currentTime = Math.min(seg.end, (video.duration || seg.end) - 0.1);
        showToast(seg, video);
        report('sponsor', 1, { sec: Math.round(seg.end - now) });
        break;
      }
    }
  }

  const hooked = new WeakSet();
  function hookVideo(video) {
    if (!video || hooked.has(video)) return;
    hooked.add(video);
    video.addEventListener('timeupdate', onTimeUpdate);
    // Reklamdan reklama geçerken YouTube sesi bir anlığına açabilir: yeni reklam
    // videosu yüklenir yüklenmez (döngüyü beklemeden) sessize al.
    const muteIfAd = () => {
      const player = video.closest('.html5-video-player');
      if (player && player.classList.contains('ad-showing') && s && adblockOn()) video.muted = true;
    };
    for (const ev of ['loadstart', 'loadeddata', 'playing', 'volumechange']) video.addEventListener(ev, muteIfAd);
  }

  // --- Dislike sayısı ----------------------------------------------------
  const compact = new Intl.NumberFormat(document.documentElement.lang || navigator.language || 'en', {
    notation: 'compact', maximumFractionDigits: 1,
  });

  async function loadDislikes(videoId) {
    st.dislikes = null;
    st.dislikeVideo = null;
    if (!videoId || !s.enabled || !s.dislikes) return;
    const r = await send({ type: 'dislikes', videoId });
    if (st.videoId !== videoId) return;
    st.dislikes = r?.dislikes ?? null;
    st.dislikeVideo = videoId;
    renderDislikes();
  }

  // YouTube sayfada gizli kopyalar tutabiliyor (önceki video, mini oynatıcı, farklı
  // düzen denemeleri). Sadece ekranda gerçekten görünen dislike butonunu seç.
  const DISLIKE_SELECTORS = [
    'ytd-watch-metadata dislike-button-view-model button',
    'ytd-watch-metadata #segmented-dislike-button button',
    'segmented-like-dislike-button-view-model dislike-button-view-model button',
    '#top-level-buttons-computed dislike-button-view-model button',
    '#top-level-buttons-computed #segmented-dislike-button button',
    'ytd-menu-renderer dislike-button-view-model button',
  ];
  const isVisible = (el) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';

  function findDislikeButton() {
    for (const sel of DISLIKE_SELECTORS) {
      for (const btn of document.querySelectorAll(sel)) if (isVisible(btn)) return btn;
    }
    // Son çare: beğen butonunun hemen yanındaki buton
    for (const like of document.querySelectorAll('like-button-view-model button, #segmented-like-button button')) {
      if (!isVisible(like)) continue;
      const host = like.closest('like-button-view-model, #segmented-like-button');
      const btn = host?.nextElementSibling?.querySelector('button');
      if (btn && isVisible(btn)) return btn;
    }
    return null;
  }

  function removeDislikes() {
    document.querySelectorAll(`.${C.dl}`).forEach((el) => el.remove());
    document.querySelectorAll(`.${C.dlBtn}`).forEach((el) => el.classList.remove(C.dlBtn));
  }

  function renderDislikes() {
    const show = s.enabled && s.dislikes && st.dislikes != null && st.dislikeVideo === st.videoId;
    if (!show) { removeDislikes(); return; }
    const btn = findDislikeButton();
    if (!btn) return;
    let span = btn.querySelector(`.${C.dl}`);
    if (!span) {
      removeDislikes();
      span = document.createElement('span');
      span.className = C.dl;
      span.title = t('yt_dislike_title');
      btn.appendChild(span);
      btn.classList.add(C.dlBtn);
    }
    const text = compact.format(st.dislikes);
    if (span.textContent !== text) span.textContent = text;
  }

  // --- Ana döngü ---------------------------------------------------------
  function onVideoChange(videoId) {
    st.videoId = videoId;
    removeDislikes();
    loadSegments(videoId);
    loadDislikes(videoId);
  }

  let tick = 0;
  function loop() {
    const player = document.querySelector('.html5-video-player');
    const video = player && player.querySelector('video');
    handleAds(player, video);
    handleEnforcement(video);
    hookVideo(video);
    const vid = currentVideoId();
    if (vid !== st.videoId) onVideoChange(vid);
    if (++tick % 4 === 0) renderDislikes(); // YouTube butonları yeniden çizerse geri ekle
  }

  chrome.storage.local.get(DEFAULTS, (settings) => {
    s = settings;
    azSetLang(azResolveLang(s.lang));
    syncStyles();

    // Oynatıcı verisinden silinen reklamları say (youtube-main.js'ten gelir).
    window.addEventListener(STRIPPED_EVENT, () => { if (adblockOn()) report('youtube'); });

    // Ayar değişince sayfayı yenilemeden uygula.
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== 'local') return;
      let relevant = false;
      for (const k of Object.keys(DEFAULTS)) {
        if (k in changes) { s[k] = changes[k].newValue ?? DEFAULTS[k]; relevant = true; }
      }
      if (!relevant) return;
      if ('lang' in changes) {
        azSetLang(azResolveLang(s.lang));
        setCss('hideHome', ''); // metni yeni dille yeniden ekle
      }
      syncStyles();
      if ('enabled' in changes || 'sponsor' in changes || 'sponsorCats' in changes) loadSegments(st.videoId);
      if ('enabled' in changes || 'dislikes' in changes) loadDislikes(st.videoId);
    });

    setInterval(loop, 250);
  });
})();
