// AdZero (YouTube sayfası):
//  - reklam kutularını gizler, kaçan video reklamlarını sessize alıp geçer
//  - Sponsor atlama (SponsorBlock verisiyle, varsayılan kapalı)
//  - Dislike sayısını gösterir (Return YouTube Dislike verisiyle, varsayılan açık)
(() => {
  const DEFAULTS = {
    enabled: true, youtube: true, allowlist: [],
    sponsor: false, sponsorCats: ['sponsor', 'selfpromo', 'interaction'], dislikes: true,
    hideShorts: false, hideComments: false, hideEndscreen: false, hideHome: false,
    lang: 'auto',
  };
  // Dikkat dağıtıcı gizleme: <html> üzerine özellik koyulur, CSS ona göre gizler.
  const DISTRACTIONS = {
    hideShorts: 'data-az-shorts',
    hideComments: 'data-az-comments',
    hideEndscreen: 'data-az-endscreen',
    hideHome: 'data-az-home',
  };
  // Metinler shared/locales.js + shared/i18n.js'ten (t fonksiyonu)
  const CATS = ['sponsor', 'selfpromo', 'interaction', 'intro', 'outro'];
  const catName = (c) => t(`cat_${CATS.includes(c) ? c : 'sponsor'}`);
  const isYouTube = (h) => h === 'youtube.com' || h.endsWith('.youtube.com');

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

  const adblockOn = () => s.enabled && s.youtube && !s.allowlist.some(isYouTube);

  function currentVideoId() {
    if (location.pathname !== '/watch') return null;
    const v = new URLSearchParams(location.search).get('v');
    return v && /^[A-Za-z0-9_-]{11}$/.test(v) ? v : null;
  }

  // --- Stil -------------------------------------------------------------
  const HIDE = [
    '#masthead-ad', '#player-ads', 'ytd-ad-slot-renderer', 'ytd-in-feed-ad-layout-renderer',
    'ytd-banner-promo-renderer', 'ytd-statement-banner-renderer', 'ytd-promoted-sparkles-web-renderer',
    'ytd-promoted-video-renderer', 'ytd-compact-promoted-video-renderer', 'ytd-display-ad-renderer',
    'ytd-action-companion-ad-renderer', 'ytd-companion-slot-renderer',
    'ytd-player-legacy-desktop-watch-ads-renderer', 'ytd-search-pyv-renderer',
    'ytd-rich-item-renderer:has(ytd-ad-slot-renderer)',
    'ytd-rich-section-renderer:has(ytd-statement-banner-renderer)',
    '.ytp-ad-overlay-container', '.ytp-ad-overlay-slot',
    'ytm-promoted-sparkles-web-renderer', 'ytm-companion-ad-renderer', 'ad-slot-renderer',
  ];
  const EXTRA_CSS = `
    .adzero-has-dislikes{width:auto!important;padding:0 14px 0 12px!important}
    .adzero-dislikes{margin-left:6px;font-size:14px;font-weight:500;line-height:1;white-space:nowrap}
    .adzero-toast{position:absolute;left:12px;bottom:64px;z-index:70;display:flex;align-items:center;gap:10px;
      padding:8px 10px 8px 12px;border-radius:10px;background:rgba(18,18,20,.92);color:#fff;
      font:500 13px/1.3 Roboto,Arial,sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.35);
      opacity:0;transform:translateY(6px);transition:opacity .2s,transform .2s;pointer-events:auto}
    .adzero-toast.show{opacity:1;transform:none}
    .adzero-toast b{color:#e63946}
    .adzero-toast button{border:0;border-radius:6px;padding:5px 9px;background:#3a3a42;color:#fff;
      font:inherit;font-weight:600;cursor:pointer}
    .adzero-toast button:hover{background:#4a4a54}
    html[data-az-shorts] :is(ytd-reel-shelf-renderer, ytd-rich-shelf-renderer[is-shorts],
      ytd-rich-section-renderer:has(ytd-rich-shelf-renderer[is-shorts]),
      grid-shelf-view-model:has(a[href^="/shorts/"]), ytd-rich-item-renderer:has(a[href^="/shorts/"]),
      ytd-video-renderer:has(a[href^="/shorts/"]), ytd-grid-video-renderer:has(a[href^="/shorts/"]),
      ytd-guide-entry-renderer:has(a[title="Shorts"]), ytd-mini-guide-entry-renderer[aria-label="Shorts"],
      yt-chip-cloud-chip-renderer:has(yt-formatted-string[title="Shorts"])){display:none!important}
    html[data-az-comments] :is(ytd-comments#comments, ytd-item-section-renderer#sections[section-identifier="comment-item-section"]){display:none!important}
    html[data-az-endscreen] :is(.ytp-ce-element, .ytp-endscreen-content, .videowall-endscreen, .ytp-fullscreen-grid){display:none!important}
    html[data-az-home] ytd-browse[page-subtype="home"] :is(#contents, #header, #chips-wrapper){display:none!important}
    html[data-az-home] ytd-browse[page-subtype="home"] #primary::before{content:var(--az-home-msg);
      display:block;margin:80px auto;max-width:420px;text-align:center;color:var(--yt-spec-text-secondary,#aaa);font:400 16px/1.5 Roboto,Arial,sans-serif}`;

  function syncDistractions() {
    for (const [key, attr] of Object.entries(DISTRACTIONS)) {
      document.documentElement.toggleAttribute(attr, !!(s.enabled && s[key]));
    }
  }

  let adStyle = null;
  function syncStyles() {
    syncDistractions();
    if (!document.getElementById('adzero-yt-extra')) {
      const extra = document.createElement('style');
      extra.id = 'adzero-yt-extra';
      extra.textContent = EXTRA_CSS;
      (document.head || document.documentElement).appendChild(extra);
    }
    if (adblockOn() && !adStyle) {
      adStyle = document.createElement('style');
      adStyle.id = 'adzero-youtube';
      adStyle.textContent = `${HIDE.join(',')}{display:none!important}`;
      (document.head || document.documentElement).appendChild(adStyle);
    } else if (!adblockOn() && adStyle) {
      adStyle.remove();
      adStyle = null;
    }
  }

  // --- Video reklamı yedek planı -----------------------------------------
  const SKIP_BTN = '.ytp-skip-ad-button, .ytp-ad-skip-button, .ytp-ad-skip-button-modern, .videoAdUiSkipButton';

  function handleAds(player, video) {
    const adShowing = !!(player && video && player.classList.contains('ad-showing'));
    if (adShowing && adblockOn()) {
      if (!st.inAd) {
        st.inAd = true;
        st.saved = { muted: video.muted, rate: video.playbackRate };
        report('youtube');
      }
      video.muted = true;
      video.playbackRate = 16;
      if (Number.isFinite(video.duration) && video.duration > 0.5 && video.currentTime < video.duration - 0.3) {
        video.currentTime = video.duration - 0.1;
      }
      document.querySelectorAll(SKIP_BTN).forEach((b) => b.click());
    } else if (!adShowing && st.inAd) {
      st.inAd = false; // reklam bitti: ses ve hız ayarını geri ver
      if (video && st.saved) {
        video.muted = st.saved.muted;
        video.playbackRate = st.saved.rate;
      }
      st.saved = null;
    }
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
    let box = player.querySelector('.adzero-toast');
    if (!box) {
      box = document.createElement('div');
      box.className = 'adzero-toast';
      const label = document.createElement('span');
      const undo = document.createElement('button');
      undo.type = 'button';
      undo.textContent = t('yt_undo');
      box.append(label, undo);
      player.appendChild(box);
    }
    const secs = Math.round(seg.end - seg.start);
    const label = box.querySelector('span');
    label.textContent = '';
    const b = document.createElement('b');
    b.textContent = '⏭ ';
    label.append(b, t('yt_skipped', { cat: catName(seg.category), n: secs }));
    box.querySelector('button').textContent = t('yt_undo');
    box.querySelector('button').onclick = (e) => {
      e.stopPropagation();
      video.currentTime = seg.start;
      box.classList.remove('show');
    };
    requestAnimationFrame(() => box.classList.add('show'));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => box.classList.remove('show'), 5000);
  }

  function onTimeUpdate(e) {
    const video = e.currentTarget;
    if (!s.enabled || !s.sponsor || st.segVideo !== st.videoId || !st.segments.length) return;
    const player = document.getElementById('movie_player');
    if (player && player.classList.contains('ad-showing')) return;
    const t = video.currentTime;
    for (const seg of st.segments) {
      const key = `${seg.start}-${seg.end}`;
      if (t >= seg.start && t < seg.end - 0.3 && !st.skipped.has(key)) {
        st.skipped.add(key);
        video.currentTime = Math.min(seg.end, (video.duration || seg.end) - 0.1);
        showToast(seg, video);
        report('sponsor', 1, { sec: Math.round(seg.end - t) });
        break;
      }
    }
  }

  const hooked = new WeakSet();
  function hookVideo(video) {
    if (!video || hooked.has(video)) return;
    hooked.add(video);
    video.addEventListener('timeupdate', onTimeUpdate);
  }

  // --- Dislike sayısı ----------------------------------------------------
  const compact = new Intl.NumberFormat(document.documentElement.lang || navigator.language || 'tr', {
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
    document.querySelectorAll('.adzero-dislikes').forEach((el) => el.remove());
    document.querySelectorAll('.adzero-has-dislikes').forEach((el) => el.classList.remove('adzero-has-dislikes'));
  }

  function renderDislikes() {
    const show = s.enabled && s.dislikes && st.dislikes != null && st.dislikeVideo === st.videoId;
    if (!show) { removeDislikes(); return; }
    const btn = findDislikeButton();
    if (!btn) return;
    let span = btn.querySelector('.adzero-dislikes');
    if (!span) {
      removeDislikes();
      span = document.createElement('span');
      span.className = 'adzero-dislikes';
      span.title = t('yt_dislike_title');
      btn.appendChild(span);
      btn.classList.add('adzero-has-dislikes');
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
    hookVideo(video);
    const vid = currentVideoId();
    if (vid !== st.videoId) onVideoChange(vid);
    if (++tick % 4 === 0) renderDislikes(); // YouTube butonları yeniden çizerse geri ekle
  }

  function applyLang() {
    azSetLang(azResolveLang(s.lang));
    document.documentElement.style.setProperty('--az-home-msg', JSON.stringify(t('yt_home_hidden')));
  }

  chrome.storage.local.get(DEFAULTS, (settings) => {
    s = settings;
    applyLang();
    syncStyles();

    // Oynatıcı verisinden silinen reklamları say (youtube-main.js'ten gelir).
    window.addEventListener('adzero:yt-stripped', () => { if (adblockOn()) report('youtube'); });

    // Ayar değişince sayfayı yenilemeden uygula.
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== 'local') return;
      let relevant = false;
      for (const k of Object.keys(DEFAULTS)) {
        if (k in changes) { s[k] = changes[k].newValue ?? DEFAULTS[k]; relevant = true; }
      }
      if (!relevant) return;
      if ('lang' in changes) applyLang();
      syncStyles();
      if ('enabled' in changes || 'sponsor' in changes || 'sponsorCats' in changes) loadSegments(st.videoId);
      if ('enabled' in changes || 'dislikes' in changes) loadDislikes(st.videoId);
    });

    setInterval(loop, 250);
  });
})();
