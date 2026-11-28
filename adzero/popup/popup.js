let tab = null;
let host = null;
const tabKey = () => `tab:${tab?.id}`;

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
  if (!host || !s.enabled || s.allowlist.includes(host)) return;
  p = { ...ZERO, ...p };
  const parts = [
    ['unit_ads', p.network],
    ['unit_trackers', p.trackers],
    ['unit_boxes', p.cosmetic],
    ['unit_yt_ads', p.youtube],
    ['unit_sponsors', p.sponsor],
  ].filter(([, v]) => v > 0);
  if (parts.length === 0) {
    box.append(chip(t('page_clean'), '✓', 'clean'));
    return;
  }
  for (const [key, v] of parts) box.append(chip(t(key, { count: v }), num(v)));
}

function render(s, tabStats) {
  // Ayarlar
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
  if (!host) {
    $('site').textContent = t('this_page');
    $('siteState').textContent = t('page_unsupported');
    $('siteBtn').textContent = t('btn_pause_site');
    $('siteBtn').disabled = true;
  } else {
    const paused = s.allowlist.includes(host);
    document.body.classList.toggle('paused', paused);
    $('site').textContent = host;
    $('siteState').textContent = t(paused ? 'page_paused' : 'page_protected');
    $('siteBtn').textContent = t(paused ? 'btn_resume_site' : 'btn_pause_site');
  }
  renderPage(s, tabStats);
}

async function refresh() {
  const s = await getAll();
  const sess = tab ? await chrome.storage.session.get(tabKey()) : {};
  render(s, sess[tabKey()]);
}

const askReload = () => { if (host) $('reloadBar').hidden = false; };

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
    const { allowlist } = await chrome.storage.local.get({ allowlist: [] });
    const next = allowlist.includes(host) ? allowlist.filter((h) => h !== host) : [...allowlist, host];
    await chrome.storage.local.set({ allowlist: next });
    askReload();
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
    if (changes.stats || changes.today || changes.enabled || changes.allowlist
      || changes.sponsor || changes.dislikes || changes[tabKey()]) refresh();
  });
}

init();
