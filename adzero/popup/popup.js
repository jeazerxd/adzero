let tab = null;
let host = null;
let settings = null;
const tabKey = () => `tab:${tab?.id}`;
const HOUR = 60 * 60 * 1000;

const matchesHost = (h, entry) => h === entry || h.endsWith('.' + entry);
// Bu site durdurulmuş mu? { forever, until } ya da null
function pauseState(s) {
  if (!host) return null;
  if (s.allowlist.some((e) => matchesHost(host, e))) return { forever: true };
  const now = Date.now();
  const until = Math.max(0, ...Object.entries(s.pauses || {})
    .filter(([e, u]) => u > now && matchesHost(host, e)).map(([, u]) => u));
  return until ? { until } : null;
}

function chip(text, value, cls = '') {
  const el = document.createElement('span');
  el.className = `chip ${cls}`.trim();
  const b = document.createElement('b');
  b.textContent = value;
  el.append(b, ` ${text}`);
  return el;
}

function renderPage(s, p) {
  const box = $('pageStats');
  box.textContent = '';
  if (!host || !s.enabled || pauseState(s)) return;
  p = { ...ZERO, ...p };
  const parts = [
    ['unit_ads', p.network],
    ['unit_trackers', p.trackers],
    ['unit_boxes', p.cosmetic],
    ['unit_yt_ads', p.youtube],
    ['unit_sponsors', p.sponsor],
    ['unit_cookies', p.cookies],
  ].filter(([, v]) => v > 0);
  if (parts.length === 0) {
    box.append(chip(t('page_clean'), '✓', 'clean'));
    return;
  }
  for (const [key, v] of parts) box.append(chip(t(key, { count: v }), num(v)));
}

function render(s, tabStats) {
  settings = s;
  $('enabled').checked = s.enabled;
  $('sponsor').checked = s.sponsor;
  $('dislikes').checked = s.dislikes;
  document.body.classList.toggle('disabled', !s.enabled);
  $('status').textContent = t(s.enabled ? 'status_on' : 'status_off');

  // Bugün
  const td = s.today.date === todayStr() ? s.today : { ...ZERO };
  $('todayCount').textContent = num(blockedOf(td));
  const tSaved = savedOf(td);
  $('todayTime').textContent = tSaved > 0
    ? t('time_saved_line', { time: fmtTime(tSaved) })
    : td.trackers > 0
      ? t('today_trackers', { n: fmt(td.trackers), count: td.trackers })
      : t('today_empty');

  // Toplam
  const tot = s.stats;
  $('ads').textContent = num(adsOf(tot));
  $('adsLabel').textContent = t('unit_ads', { count: adsOf(tot) });
  $('trackers').textContent = num(tot.trackers);
  $('trackersLabel').textContent = t('unit_trackers', { count: tot.trackers });
  $('yt').textContent = num(tot.youtube);
  $('ytLabel').textContent = t('unit_yt_ads', { count: tot.youtube });
  $('saved').textContent = fmtTime(savedOf(tot));

  // Bu sayfa
  const paused = pauseState(s);
  document.body.classList.toggle('paused', !!paused);
  if (!host) {
    $('site').textContent = t('this_page');
    $('siteState').textContent = t('page_unsupported');
    $('siteBtn').textContent = t('btn_pause_menu');
    for (const id of ['siteBtn', 'picker', 'broken']) $(id).disabled = true;
  } else {
    $('site').textContent = host;
    $('siteState').textContent = !paused ? t('page_protected')
      : paused.forever ? t('page_paused')
        : t('page_paused_until', { time: new Date(paused.until).toLocaleTimeString(AZ_LANG, { hour: '2-digit', minute: '2-digit' }) });
    $('siteBtn').textContent = t(paused ? 'btn_resume_site' : 'btn_pause_menu');
    $('picker').disabled = !!paused || !s.enabled;
    $('broken').disabled = !!paused || !s.enabled;
  }
  renderPage(s, tabStats);
}

async function refresh() {
  const s = await getAll();
  const sess = tab ? await chrome.storage.session.get(tabKey()) : {};
  render(s, sess[tabKey()]);
}

const askReload = () => { if (host) $('reloadBar').hidden = false; };
const closeMenu = () => { $('pauseMenu').hidden = true; $('siteBtn').setAttribute('aria-expanded', 'false'); };

async function setPause(kind) {
  const { allowlist, pauses } = await chrome.storage.local.get({ allowlist: [], pauses: {} });
  if (kind === 'resume') {
    await chrome.storage.local.set({
      allowlist: allowlist.filter((e) => !matchesHost(host, e)),
      pauses: Object.fromEntries(Object.entries(pauses).filter(([e]) => !matchesHost(host, e))),
    });
  } else if (kind === 'forever') {
    await chrome.storage.local.set({ allowlist: [...new Set([...allowlist, host])] });
  } else {
    await chrome.storage.local.set({ pauses: { ...pauses, [host]: Date.now() + HOUR } });
  }
  // Arka planın kuralları uygulamasını bekle (yenilemeden önce hazır olsun).
  await chrome.runtime.sendMessage({ type: 'apply' }).catch(() => {});
}

async function init() {
  await azReady;
  [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  try {
    const url = new URL(tab.url);
    if (url.protocol === 'http:' || url.protocol === 'https:') host = url.hostname.replace(/^www\./, '');
  } catch { /* chrome:// gibi sayfalar */ }

  await refresh();
  // Arka plandan en güncel engelleme kaydını iste, gelince yeniden çiz.
  chrome.runtime.sendMessage({ type: 'sync' }).then(refresh, () => {});

  $('enabled').addEventListener('change', async (e) => {
    await chrome.storage.local.set({ enabled: e.target.checked });
    askReload();
  });
  // Ekstralar sayfayı yenilemeden anında uygulanır.
  for (const id of ['sponsor', 'dislikes']) {
    $(id).addEventListener('change', (e) => chrome.storage.local.set({ [id]: e.target.checked }));
  }

  $('siteBtn').addEventListener('click', async () => {
    if (pauseState(settings)) {
      await setPause('resume');
      askReload();
      return;
    }
    const open = $('pauseMenu').hidden;
    $('pauseMenu').hidden = !open;
    $('siteBtn').setAttribute('aria-expanded', String(open));
  });
  $('pauseMenu').addEventListener('click', async (e) => {
    const kind = e.target.closest('[data-pause]')?.dataset.pause;
    if (!kind) return;
    closeMenu();
    await setPause(kind);
    askReload();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });
  document.addEventListener('click', (e) => { if (!e.target.closest('.pause')) closeMenu(); });

  // "Bu öğeyi gizle": seçiciyi sayfaya yükle, menüyü kapat.
  $('picker').addEventListener('click', async () => {
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ['shared/locales.js', 'shared/i18n.js', 'content/picker.js'],
    }).catch(() => {});
    window.close();
  });

  // "Site bozuk mu?": bu siteyi 1 saat durdur ve sayfayı yenile.
  $('broken').addEventListener('click', async () => {
    await setPause('hour');
    chrome.tabs.reload(tab.id);
    window.close();
  });

  $('reload').addEventListener('click', () => {
    chrome.tabs.reload(tab.id);
    window.close();
  });

  $('openReport').addEventListener('click', () => chrome.tabs.create({ url: chrome.runtime.getURL('report/report.html') }));
  $('openOptions').addEventListener('click', () => chrome.runtime.openOptionsPage());
  $('donate').addEventListener('click', () => { if (!openDonate()) $('donateNote').hidden = false; });

  // Menü açıkken sayaçlar ve ayarlar canlı güncellensin.
  chrome.storage.onChanged.addListener((changes) => {
    if (changes.stats || changes.today || changes.enabled || changes.allowlist || changes.pauses
      || changes.sponsor || changes.dislikes || changes[tabKey()]) refresh();
  });
}

init();
