let toastTimer = null;
function toast(text) {
  const el = $('toast');
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 1800);
}
const saved = () => toast(t('toast_saved'));

function listItem(label, meta, btnText, onClick) {
  const li = document.createElement('li');
  const left = document.createElement('span');
  left.textContent = label;
  if (meta) {
    const m = document.createElement('span');
    m.className = 'meta';
    m.textContent = meta;
    left.append(m);
  }
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.textContent = btnText;
  btn.addEventListener('click', onClick);
  li.append(left, btn);
  return li;
}

// Kalıcı ve süreli durdurulan siteler
function renderAllowlist({ allowlist, pauses }) {
  const ul = $('allowlist');
  ul.textContent = '';
  const now = Date.now();
  const temp = Object.entries(pauses || {}).filter(([, u]) => u > now);
  $('allowEmpty').hidden = allowlist.length + temp.length > 0;
  const time = (u) => new Date(u).toLocaleTimeString(AZ_LANG, { hour: '2-digit', minute: '2-digit' });
  for (const host of allowlist) {
    ul.append(listItem(host, '', t('btn_unpause'), async () => {
      const cur = await chrome.storage.local.get({ allowlist: [] });
      await chrome.storage.local.set({ allowlist: cur.allowlist.filter((h) => h !== host) });
      toast(t('toast_unpaused', { host }));
    }));
  }
  for (const [host, until] of temp) {
    ul.append(listItem(host, t('paused_until', { time: time(until) }), t('btn_unpause'), async () => {
      const cur = await chrome.storage.local.get({ pauses: {} });
      delete cur.pauses[host];
      await chrome.storage.local.set({ pauses: cur.pauses });
      toast(t('toast_unpaused', { host }));
    }));
  }
}

// "Bu öğeyi gizle" ile gizlenenler
function renderCustom(customHides) {
  const ul = $('customList');
  ul.textContent = '';
  const entries = Object.entries(customHides || {}).filter(([, sels]) => sels.length);
  $('customEmpty').hidden = entries.length > 0;
  for (const [host, sels] of entries) {
    const li = listItem(host, t('custom_count', { n: fmt(sels.length), count: sels.length }), t('btn_remove'), async () => {
      const cur = await chrome.storage.local.get({ customHides: {} });
      delete cur.customHides[host];
      await chrome.storage.local.set({ customHides: cur.customHides });
      saved();
    });
    li.title = sels.join('\n');
    ul.append(li);
  }
}

function renderListsStatus(s) {
  $('listsStatus').textContent = s.listsUpdatedAt
    ? t('lists_updated', { date: new Date(s.listsUpdatedAt).toLocaleString(AZ_LANG, { dateStyle: 'medium', timeStyle: 'short' }) })
    : t('lists_builtin');
}

// Dışa/içe aktarılan ayarlar (sayaçlar hariç)
const BACKUP_KEYS = ['ytMode', 'trackers', 'cookies', 'sponsor', 'sponsorCats', 'dislikes', 'hideShorts', 'hideComments',
  'hideEndscreen', 'hideHome', 'theme', 'accent', 'lang', 'allowlist', 'customHides'];

async function exportSettings() {
  const data = await chrome.storage.local.get(BACKUP_KEYS);
  const blob = new Blob([JSON.stringify({ app: 'AdZero', version: VERSION, settings: data }, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `adzero-ayarlar-${todayStr()}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

async function importSettings(file) {
  try {
    const parsed = JSON.parse(await file.text());
    const src = parsed?.settings && typeof parsed.settings === 'object' ? parsed.settings : null;
    if (!src) throw new Error('format');
    const out = {};
    for (const k of BACKUP_KEYS) {
      if (!(k in src)) continue;
      const def = DEFAULTS[k];
      const v = src[k];
      // Türü varsayılanla aynı olmayan değerleri alma.
      if (Array.isArray(def) ? Array.isArray(v) : typeof v === typeof def) out[k] = v;
    }
    if (!Object.keys(out).length) throw new Error('empty');
    await chrome.storage.local.set(out);
    toast(t('toast_imported'));
    setTimeout(() => location.reload(), 900);
  } catch {
    toast(t('toast_import_failed'));
  }
}

// Metindeki {sb}, {ryd}, {el}, {ep} yer tutucularını bağlantıya çevir.
const LINKS = {
  sb: ['SponsorBlock', 'https://sponsor.ajay.app'],
  ryd: ['Return YouTube Dislike', 'https://returnyoutubedislike.com'],
  el: ['EasyList', 'https://easylist.to'],
  ep: ['EasyPrivacy', 'https://easylist.to'],
};
function linkify(p, key) {
  p.textContent = '';
  for (const part of t(key).split(/(\{\w+\})/)) {
    const k = part.slice(1, -1);
    if (part.startsWith('{') && LINKS[k]) {
      const a = document.createElement('a');
      [a.textContent, a.href] = LINKS[k];
      a.target = '_blank';
      a.rel = 'noopener';
      p.append(a);
    } else {
      p.append(part);
    }
  }
}
function renderAbout() {
  linkify($('about'), 'about_text');
  linkify($('aboutLists'), 'about_lists');
}

function renderLangSelect(current) {
  const sel = $('lang');
  const auto = document.createElement('option');
  auto.value = 'auto';
  auto.textContent = t('lang_auto', { lang: AZ_LANGS[azDetectLang()] });
  sel.append(auto);
  for (const [code, name] of Object.entries(AZ_LANGS)) {
    if (!AZ_LOCALES[code]) continue;
    const o = document.createElement('option');
    o.value = code;
    o.textContent = name;
    o.lang = code;
    sel.append(o);
  }
  sel.value = AZ_LOCALES[current] ? current : 'auto';
  sel.addEventListener('change', () => chrome.storage.local.set({ lang: sel.value }));
}

async function init() {
  await azReady;
  document.title = t('opt_title');
  $('version').textContent = t('opt_version', { v: VERSION });
  renderAbout();
  const s = await getAll();
  renderLangSelect(s.lang);

  for (const id of ['trackers', 'cookies', 'syncSettings', 'sponsor', 'dislikes', 'hideShorts', 'hideComments', 'hideEndscreen', 'hideHome']) {
    $(id).checked = s[id];
    $(id).addEventListener('change', async (e) => {
      await chrome.storage.local.set({ [id]: e.target.checked });
      if (id === 'sponsor') $('sponsorCats').disabled = !e.target.checked;
      saved();
    });
  }

  $('sponsorCats').disabled = !s.sponsor;
  const catBoxes = [...$('sponsorCats').querySelectorAll('input')];
  catBoxes.forEach((box) => {
    box.checked = s.sponsorCats.includes(box.value);
    box.addEventListener('change', async () => {
      await chrome.storage.local.set({ sponsorCats: catBoxes.filter((b) => b.checked).map((b) => b.value) });
      saved();
    });
  });

  for (const name of ['ytMode', 'theme', 'accent']) {
    document.querySelectorAll(`input[name="${name}"]`).forEach((r) => {
      r.checked = r.value === s[name];
      r.addEventListener('change', async () => {
        await chrome.storage.local.set({ [name]: r.value });
        saved();
      });
    });
  }

  renderAllowlist(s);
  renderCustom(s.customHides);
  renderListsStatus(s);
  chrome.storage.onChanged.addListener(async (c) => {
    if (c.allowlist || c.pauses) renderAllowlist(await chrome.storage.local.get({ allowlist: [], pauses: {} }));
    if (c.customHides) renderCustom(c.customHides.newValue);
    if (c.listsUpdatedAt) renderListsStatus(await getAll());
  });

  $('updateLists').addEventListener('click', async () => {
    const btn = $('updateLists');
    btn.disabled = true;
    $('listsStatus').textContent = t('lists_updating');
    const r = await chrome.runtime.sendMessage({ type: 'updateLists' }).catch(() => null);
    btn.disabled = false;
    if (r?.ok) {
      renderListsStatus(await getAll());
      toast(t('lists_done', { n: fmt(r.rules) }));
    } else {
      $('listsStatus').textContent = t('lists_failed');
    }
  });

  $('export').addEventListener('click', exportSettings);
  $('import').addEventListener('click', () => $('importFile').click());
  $('importFile').addEventListener('change', (e) => { if (e.target.files[0]) importSettings(e.target.files[0]); });

  $('openReport').addEventListener('click', () => chrome.tabs.create({ url: chrome.runtime.getURL('report/report.html') }));
  $('donate').addEventListener('click', () => { if (!openDonate()) $('donateNote').hidden = false; });

  $('reset').addEventListener('click', async () => {
    if (!confirm(t('reset_confirm'))) return;
    await chrome.storage.local.set({ stats: { ...ZERO }, today: { date: '', ...ZERO }, months: {} });
    toast(t('toast_reset'));
  });
}

init();
